require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const dataDir = path.join(__dirname, 'data');

function readJson(filename) {
  try {
    const filePath = path.join(dataDir, filename);
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Read JSON error:', filename, err.message);
    return null;
  }
}

// GET /api/shop — config boutique
app.get('/api/shop', (req, res) => {
  const shop = readJson('shop.json');
  if (!shop) return res.status(500).json({ error: 'Config non disponible' });
  res.json(shop);
});

// GET /api/products — liste des produits
app.get('/api/products', (req, res) => {
  const data = readJson('products.json');
  if (!data || !data.products) return res.status(500).json({ error: 'Produits non disponibles' });
  res.json(data.products);
});

// POST /api/order — recevoir une commande et notifier par WhatsApp (Twilio)
// Le numéro de destination est lu depuis shop.json (même que la page contact)
const { sendOrderNotification } = require('./services/whatsapp');

app.post('/api/order', async (req, res) => {
  const { items, total, customer } = req.body;
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, error: 'Panier vide' });
  }
  const shop = readJson('shop.json');
  const whatsappPhone = shop?.contact?.phone || null;
  const order = {
    date: new Date().toISOString(),
    items,
    total: total ?? 0,
    customer: customer ?? {},
    notifyTo: whatsappPhone,
  };
  console.log('Commande reçue:', JSON.stringify(order, null, 2));

  const waResult = await sendOrderNotification(order);
  if (!waResult.success) {
    console.warn('WhatsApp non envoyé:', waResult.error);
    // On répond quand même succès : la commande est enregistrée côté serveur
  } else {
    console.log('WhatsApp envoyé, sid:', waResult.sid);
  }

  res.json({ success: true, message: 'Commande reçue. Vous serez contacté par WhatsApp.' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

/**
 * Service d'envoi WhatsApp via Twilio.
 *
 * Variables d'environnement (fichier .env à la racine du projet) :
 *   TWILIO_ACCOUNT_SID=ACxxxx...
 *   TWILIO_AUTH_TOKEN=xxxx...
 *   TWILIO_WHATSAPP_FROM=whatsapp:+14155238886   (sandbox) ou whatsapp:+221781926337 (prod)
 * Le destinataire des commandes est lu depuis shop.json (contact.phone).
 */

function getClient() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  if (!accountSid || !authToken) return null;
  // eslint-disable-next-line global-require
  const twilio = require('twilio');
  return twilio(accountSid, authToken);
}

/**
 * Formate un numéro pour l'API WhatsApp (ex: +221781926337 -> whatsapp:+221781926337).
 * @param {string} phone - Numéro avec ou sans +
 * @returns {string}
 */
function formatWhatsAppTo(phone) {
  if (!phone || typeof phone !== 'string') return '';
  const cleaned = phone.replace(/\s/g, '').replace(/^\+/, '');
  return cleaned ? `whatsapp:+${cleaned}` : '';
}

/**
 * Construit le texte du message pour une commande.
 * @param {object} order - { date, items, total, customer }
 * @returns {string}
 */
function buildOrderMessage(order) {
  const { customer = {}, items = [], total } = order;
  const lines = [
    '🛒 *Nouvelle commande MyFlavourShop*',
    '',
    `*Client:* ${customer.name || '-'}`,
    `*Tél:* ${customer.phone || '-'}`,
    `*Adresse:* ${customer.address || '-'}`,
    '',
    '*Articles:*',
  ];
  items.forEach((item) => {
    lines.push(`• ${item.name || 'Produit'} x${item.quantity || 1} — ${(item.price * (item.quantity || 1)).toFixed(2)} €`);
  });
  lines.push('', `*Total:* ${Number(total || 0).toFixed(2)} €`);
  return lines.join('\n');
}

/**
 * Envoie une notification de commande sur WhatsApp.
 * @param {object} order - { date, items, total, customer, notifyTo }
 * @returns {Promise<{ success: boolean, sid?: string, error?: string }>}
 */
async function sendOrderNotification(order) {
  const client = getClient();
  if (!client) {
    return { success: false, error: 'Twilio non configuré (TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN)' };
  }

  const from = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886';
  const to = order.notifyTo ? formatWhatsAppTo(order.notifyTo) : '';
  if (!to) {
    return { success: false, error: 'Numéro de destination manquant (order.notifyTo)' };
  }

  const body = buildOrderMessage(order);

  try {
    const message = await client.messages.create({
      from,
      to,
      body,
    });
    return { success: true, sid: message.sid };
  } catch (err) {
    const error = err.message || String(err);
    console.error('Twilio WhatsApp error:', error);
    return { success: false, error };
  }
}

module.exports = {
  sendOrderNotification,
  formatWhatsAppTo,
  buildOrderMessage,
};

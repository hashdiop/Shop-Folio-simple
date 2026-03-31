const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export async function getShop() {
  const res = await fetch(`${API_BASE}/api/shop`);
  if (!res.ok) throw new Error('Config boutique indisponible');
  return res.json();
}

export async function getProducts() {
  const res = await fetch(`${API_BASE}/api/products`);
  if (!res.ok) throw new Error('Produits indisponibles');
  return res.json();
}

export async function submitOrder(payload) {
  const res = await fetch(`${API_BASE}/api/order`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Erreur lors de l\'envoi de la commande');
  return data;
}

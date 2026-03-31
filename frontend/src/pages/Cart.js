import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProducts, submitOrder } from '../services/api';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { cart, updateQty, removeFromCart, clearCart } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [orderSent, setOrderSent] = useState(false);
  const [orderError, setOrderError] = useState(null);
  const [sending, setSending] = useState(false);
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '' });

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const byId = Object.fromEntries((products || []).map((p) => [p.id, p]));
  const cartItems = cart
    .map((item) => ({ ...item, product: byId[item.productId] }))
    .filter((item) => item.product);
  const total = cartItems.reduce((sum, item) => sum + item.product.price * (item.quantity || 1), 0);
  const formatPrice = (price) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(price);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) return;
    setOrderError(null);
    setSending(true);
    try {
      const items = cartItems.map(({ product, quantity }) => ({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: quantity || 1,
      }));
      await submitOrder({
        items,
        total,
        customer: { name: customer.name, phone: customer.phone, address: customer.address },
      });
      setOrderSent(true);
      clearCart();
    } catch (err) {
      setOrderError(err.message || 'Erreur lors de l\'envoi');
    } finally {
      setSending(false);
    }
  };

  if (orderSent) {
    return (
      <main className="container mx-auto px-4 py-12 text-center">
        <div className="max-w-md mx-auto bg-white rounded-lg border border-gray-200 p-8">
          <p className="text-green-600 font-semibold text-lg">Commande envoyée avec succès.</p>
          <p className="text-gray-600 mt-2">Vous serez contacté par WhatsApp pour la suite.</p>
          <Link to="/products" className="mt-6 inline-block text-amber-600 font-medium hover:underline">
            Continuer mes achats
          </Link>
        </div>
        <footer className="bg-gray-800 text-gray-300 py-6 px-4 mt-12 -mx-4 -mb-8">
          <div className="container mx-auto text-center text-sm">© MyFlavourShop — Éveillez les sens</div>
        </footer>
      </main>
    );
  }

  if (loading) return <div className="container mx-auto px-4 py-12 text-center text-gray-500">Chargement…</div>;

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Votre panier</h1>

      {cartItems.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
          <p className="text-gray-500">Votre panier est vide.</p>
          <Link to="/products" className="mt-4 inline-block text-amber-600 font-medium hover:underline">
            Voir les produits
          </Link>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
            {cartItems.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="flex flex-wrap items-center gap-4 py-4 border-b border-gray-200 last:border-0"
              >
                <img src={product.image} alt={product.name} className="w-20 h-20 object-cover rounded" />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold">{product.name}</h3>
                  <p className="text-amber-600 font-medium">{formatPrice(product.price)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateQty(product.id, -1)}
                    className="w-8 h-8 rounded border border-gray-300 hover:bg-gray-100"
                  >
                    −
                  </button>
                  <span className="w-8 text-center font-medium">{quantity || 1}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(product.id, 1)}
                    className="w-8 h-8 rounded border border-gray-300 hover:bg-gray-100"
                  >
                    +
                  </button>
                </div>
                <div className="font-semibold w-20 text-right">
                  {formatPrice(product.price * (quantity || 1))}
                </div>
                <button
                  type="button"
                  onClick={() => removeFromCart(product.id)}
                  className="text-red-500 hover:text-red-700 text-sm"
                >
                  Retirer
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-end gap-4">
            <p className="text-lg font-semibold">
              Total : <span className="text-amber-600">{formatPrice(total)}</span>
            </p>

            <form onSubmit={handleSubmit} className="w-full max-w-md bg-white rounded-lg border border-gray-200 p-6 space-y-3">
              <p className="text-sm text-gray-600">
                Renseignez vos coordonnées. La commande sera reçue directement sur notre WhatsApp (sans redirection).
              </p>
              <label className="block text-sm font-medium">Nom</label>
              <input
                type="text"
                value={customer.name}
                onChange={(e) => setCustomer((c) => ({ ...c, name: e.target.value }))}
                placeholder="Votre nom"
                className="w-full border border-gray-300 rounded px-3 py-2"
              />
              <label className="block text-sm font-medium">Téléphone</label>
              <input
                type="text"
                value={customer.phone}
                onChange={(e) => setCustomer((c) => ({ ...c, phone: e.target.value }))}
                placeholder="Votre téléphone (WhatsApp)"
                className="w-full border border-gray-300 rounded px-3 py-2"
              />
              <label className="block text-sm font-medium">Adresse de livraison</label>
              <input
                type="text"
                value={customer.address}
                onChange={(e) => setCustomer((c) => ({ ...c, address: e.target.value }))}
                placeholder="Adresse"
                className="w-full border border-gray-300 rounded px-3 py-2"
              />
              {orderError && <p className="text-red-600 text-sm">{orderError}</p>}
              <button
                type="submit"
                disabled={sending}
                className="w-full mt-4 px-4 py-3 bg-green-500 text-white font-semibold rounded hover:bg-green-600 disabled:opacity-50"
              >
                {sending ? 'Envoi…' : 'Passer la commande (reçue par WhatsApp)'}
              </button>
            </form>
          </div>
        </>
      )}

      <footer className="bg-gray-800 text-gray-300 py-6 px-4 mt-12 -mx-4 -mb-8">
        <div className="container mx-auto text-center text-sm">© MyFlavourShop — Éveillez les sens</div>
      </footer>
    </main>
  );
}

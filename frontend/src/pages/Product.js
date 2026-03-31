import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProducts } from '../services/api';
import { useCart } from '../context/CartContext';

export default function Product() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addToCart } = useCart();

  useEffect(() => {
    const pid = parseInt(id, 10);
    if (!pid) {
      setError('Produit invalide');
      setLoading(false);
      return;
    }
    getProducts()
      .then((list) => {
        const p = list.find((x) => x.id === pid);
        setProduct(p || null);
        if (!p) setError('Produit introuvable');
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="container mx-auto px-4 py-12 text-center text-gray-500">Chargement…</div>;
  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p className="text-gray-500">{error || 'Produit introuvable'}</p>
        <Link to="/products" className="text-amber-600 hover:underline mt-2 inline-block">
          Retour aux produits
        </Link>
      </div>
    );
  }

  const formatPrice = (price) =>
    new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(price);

  return (
    <main className="container mx-auto px-4 py-8">
      <Link to="/products" className="text-amber-600 hover:underline mb-6 inline-block">
        ← Retour aux produits
      </Link>
      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex-shrink-0 w-full md:w-72">
          <img
            src={product.image}
            alt={product.name}
            className="w-full aspect-square object-cover rounded-lg border border-gray-200"
          />
        </div>
        <div className="flex-1">
          {product.category && (
            <span className="text-sm text-amber-600 font-medium uppercase">{product.category}</span>
          )}
          <h1 className="text-2xl font-bold mt-1">{product.name}</h1>
          <p className="text-xl font-bold text-amber-600 mt-2">{formatPrice(product.price)}</p>
          <p className="text-gray-600 mt-4 leading-relaxed">
            {product.longDescription || product.description}
          </p>
          <button
            type="button"
            onClick={() => addToCart(product.id)}
            className="mt-6 px-6 py-3 bg-amber-500 text-white font-semibold rounded hover:bg-amber-600"
          >
            Ajouter au panier
          </button>
        </div>
      </div>
      <footer className="bg-gray-800 text-gray-300 py-6 px-4 mt-12 -mx-4 -mb-8">
        <div className="container mx-auto text-center text-sm">© MyFlavourShop — Éveillez les sens</div>
      </footer>
    </main>
  );
}

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../services/api';
import { useCart } from '../context/CartContext';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addToCart } = useCart();

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="container mx-auto px-4 py-12 text-center text-gray-500">Chargement…</div>;
  if (error) return <div className="container mx-auto px-4 py-12 text-center text-amber-600">{error}</div>;

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Tous les produits</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} onAddToCart={addToCart} />
        ))}
      </div>
      <footer className="bg-gray-800 text-gray-300 py-6 px-4 mt-12 -mx-4 -mb-8">
        <div className="container mx-auto text-center text-sm">© MyFlavourShop — Éveillez les sens</div>
      </footer>
    </main>
  );
}

function ProductCard({ product, onAddToCart }) {
  const formatPrice = (price) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(price);
  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <Link to={`/products/${product.id}`} className="block aspect-square bg-gray-100">
        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
      </Link>
      <div className="p-4">
        {product.category && (
          <span className="text-xs text-amber-600 font-medium uppercase">{product.category}</span>
        )}
        <h3 className="font-semibold mt-1">{product.name}</h3>
        <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">{product.description}</p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="font-bold text-amber-600">{formatPrice(product.price)}</span>
          <button
            type="button"
            onClick={() => onAddToCart(product.id)}
            className="px-3 py-1.5 bg-amber-500 text-white text-sm font-medium rounded hover:bg-amber-600"
          >
            Au panier
          </button>
        </div>
        <Link to={`/products/${product.id}`} className="text-sm text-amber-600 hover:underline mt-2 inline-block">
          Voir le produit
        </Link>
      </div>
    </div>
  );
}

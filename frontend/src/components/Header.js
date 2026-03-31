import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { getShop } from '../services/api';

export default function Header() {
  const { count } = useCart();
  const [nav, setNav] = useState({ home: 'Accueil', products: 'Produits', cart: 'Panier' });

  useEffect(() => {
    getShop()
      .then((s) => s.nav && setNav(s.nav))
      .catch(() => {});
  }, []);

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="font-bold text-amber-600 text-xl">
          MyFlavourShop
        </Link>
        <nav className="flex items-center gap-6">
          <Link to="/" className="text-gray-700 hover:text-amber-600">
            {nav.home}
          </Link>
          <Link to="/products" className="text-gray-700 hover:text-amber-600">
            {nav.products}
          </Link>
          <Link to="/cart" className="text-gray-700 hover:text-amber-600 flex items-center gap-1">
            {nav.cart}
            <span className="bg-amber-500 text-white text-xs rounded-full px-2 min-w-[1.25rem] text-center">
              {count}
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

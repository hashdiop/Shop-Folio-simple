import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getShop, getProducts } from '../services/api';

function formatPrice(price) {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(price);
}

function ProductCard({ product }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <Link to={'/products/' + product.id} className="block aspect-square bg-gray-100">
        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
      </Link>
      <div className="p-4">
        {product.category && (
          <span className="text-xs text-amber-600 font-medium uppercase">{product.category}</span>
        )}
        <h3 className="font-semibold mt-1">{product.name}</h3>
        <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">{product.description}</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="font-bold text-amber-600">{formatPrice(product.price)}</span>
          <Link
            to={'/products/' + product.id}
            className="px-3 py-1.5 bg-amber-500 text-white text-sm font-medium rounded hover:bg-amber-600"
          >
            Voir
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([getShop(), getProducts()])
      .then(function (r) {
        setShop(r[0]);
        setProducts(Array.isArray(r[1]) ? r[1] : []);
      })
      .catch(function (e) {
        setError(e.message);
      })
      .finally(function () {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="container mx-auto px-4 py-12 text-center text-gray-500">Chargement…</div>;
  }
  if (error) {
    return (
      <div className="container mx-auto px-4 py-12 text-center max-w-lg">
        <p className="text-amber-600 font-medium">{error}</p>
        <p className="text-gray-500 text-sm mt-2">
          Assurez-vous que le backend tourne (à la racine : <code className="bg-gray-100 px-1 rounded">npm run dev</code>).
        </p>
      </div>
    );
  }

  const featured = products.filter(function (p) {
    return p.featured;
  }).slice(0, 6);
  const displayProducts = featured.length ? featured : products.slice(0, 4);

  const hero = shop && shop.hero ? shop.hero : {};
  const about = shop && shop.about ? shop.about : null;
  const whyUs = shop && shop.whyUs ? shop.whyUs : null;
  const contact = shop && shop.contact ? shop.contact : null;

  return (
    <main>
      <section className="py-16 px-4 bg-amber-50">
        <div className="container mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-bold text-gray-800">{hero.title || 'MyFlavourShop'}</h1>
          <p className="text-amber-700 mt-2 text-lg">{hero.subtitle || 'Éveillez les sens'}</p>
          <Link
            to="/products"
            className="inline-block mt-4 px-4 py-2 bg-amber-500 text-white font-medium rounded hover:bg-amber-600"
          >
            {hero.ctaText || 'Découvrir les produits'}
          </Link>
        </div>
      </section>

      {about && (
        <section className="py-12 px-4">
          <div className="container mx-auto max-w-2xl">
            <h2 className="text-xl font-bold mb-3">{about.title}</h2>
            <p className="text-gray-600 leading-relaxed">{about.content}</p>
          </div>
        </section>
      )}

      {whyUs && (
        <section className="py-12 px-4 bg-white">
          <div className="container mx-auto">
            <h2 className="text-xl font-bold text-center mb-8">{whyUs.title}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
              {whyUs.items.map(function (item, i) {
                return (
                  <div key={i} className="text-center p-4">
                    <h3 className="font-semibold text-amber-600 mb-1">{item.title}</h3>
                    <p className="text-gray-600 text-sm">{item.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="py-12 px-4">
        <div className="container mx-auto">
          <h2 className="text-xl font-bold text-center mb-6">
            {shop && shop.featuredProductsTitle ? shop.featuredProductsTitle : 'À découvrir'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayProducts.map(function (p) {
              return <ProductCard key={p.id} product={p} />;
            })}
          </div>
          <p className="text-center mt-6">
            <Link to="/products" className="text-amber-600 font-medium hover:underline">
              {shop && shop.allProductsLink ? shop.allProductsLink : 'Voir tout le catalogue'}
            </Link>
          </p>
        </div>
      </section>

      {contact && (
        <section className="py-12 px-4 bg-amber-50">
          <div className="container mx-auto text-center max-w-xl">
            <h2 className="text-xl font-bold mb-3">{contact.title}</h2>
            <a
              href={contact.waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-4 py-2 bg-green-500 text-white font-medium rounded hover:bg-green-600"
            >
              {contact.label}
            </a>
          </div>
        </section>
      )}

      <footer className="bg-gray-800 text-gray-300 py-6 px-4 mt-12">
        <div className="container mx-auto text-center text-sm">© MyFlavourShop — Éveillez les sens</div>
      </footer>
    </main>
  );
}

# Chat history — Spécifications projet Shop_Folio

Historique des décisions et spécifications issues des échanges sur le projet.

---

## Contexte initial

- **Objectif** : site e-commerce minimal pour une boutique (présentation + catalogue + panier).
- **Stack souhaitée** : HTML, CSS (Tailwind), JavaScript, puis passage à une architecture **MERN** (MongoDB, Express, React, Node) pour ajouter un backend.

---

## Contenu et données

- **Nom de la boutique** : MyFlavourShop.
- **Slogan / hero** : « Éveillez les sens ».
- **À propos** : texte en rapport avec le thème (épices, thés, cafés, saveurs).
- **Contact** : par **WhatsApp** (lien ou réception des commandes).
- **Données** : textes de sections et produits gérés via **JSON** (alléger le code) :
  - `shop.json` : hero, à propos, pourquoi nous choisir, contact, libellés nav, etc.
  - `products.json` : liste des produits (id, name, slug, price, image, description, category, featured).

---

## Commandes et WhatsApp

- **Besoin** : recevoir les commandes **directement sur WhatsApp**, **sans redirection** du client vers une autre plateforme (pas d’ouverture wa.me côté client si possible).
- **Options discutées** :
  1. **Lien wa.me** : message pré-rempli, mais le client est redirigé vers WhatsApp.
  2. **WhatsForm** : formulaire intégré (lien ou iframe), pas d’API ; les réponses arrivent sur WhatsApp via leur service. Pré-remplissage possible via paramètres d’URL si supporté.
  3. **Backend + API WhatsApp** (Meta / Twilio) : le client reste sur le site, le serveur envoie le message sur le WhatsApp du proprio ; **solution propre** à terme.
- **Décision** : **Twilio** retenu. Intégration en place : après `POST /api/order`, le backend envoie une notification WhatsApp (résumé commande) via le service `backend/services/whatsapp.js`. Variables d’environnement à la racine : `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_FROM`. Le client n'est pas redirigé ; notif succès affichée après envoi.

---

## Architecture MERN

- **Backend** (Node + Express) :
  - Packages : express, cors, dotenv, **twilio** ; optionnel : mongoose, axios, express-validator, morgan, helmet.
  - Routes : `GET /api/shop`, `GET /api/products`, `POST /api/order`.
  - Données : lecture depuis `backend/data/shop.json` et `backend/data/products.json` ; plus tard MongoDB si besoin.
  - `POST /api/order` : reçoit `{ items, total, customer }`, log la commande, appelle le service WhatsApp (Twilio) pour envoyer une notification au numéro défini dans `shop.json` (contact.phone), renvoie succès même si l’envoi WhatsApp échoue.

- **Frontend** (React, CRA) :
  - Tailwind v3 (compatible CRA), react-router-dom.
  - Pages : Accueil (hero, à propos, pourquoi nous, produits à la une, contact), Produits, Fiche produit, Panier.
  - Contexte panier (CartContext) avec persistance localStorage.
  - Au clic « Passer commande » : `POST /api/order` depuis le front, affichage d’une notif succès (pas de redirection).

- **Racine** : scripts `npm run server`, `npm run dev`, `npm run client`, `npm run dev:all` (backend + frontend avec concurrently).

---

## Erreur WebSocket (Live Preview)

- Message console : `WebSocket connection to 'ws://127.0.0.1:3001/...' failed`.
- **Cause** : extension **Live Preview** (VS Code / Cursor) qui injecte un script et tente de se connecter au serveur Live Preview sur le port 3001.
- **Solution** : ne pas utiliser Live Preview pour ce projet ; lancer le front avec `npm run client` et ouvrir **http://localhost:3000** dans le navigateur. Optionnel : désactiver l’extension pour le workspace pour supprimer l’erreur.

---

## Numéro unique (contact et commandes)

- **Numéro** : **+221781926337** (WhatsApp).
- **Source unique** : `backend/data/shop.json` → `contact.phone` et `contact.waLink`.
- Utilisé pour : lien « Nous contacter » sur la page d’accueil ; destination des notifications de commande envoyées par le backend (Twilio). Aucun autre numéro en dur dans le projet.

---

## Style (frontend)

- **Tailwind CSS v3** : installé et configuré (devDependencies : tailwindcss, postcss, autoprefixer). Directives dans `frontend/src/index.css` ; `tailwind.config.js` avec content sur `src/**/*.{js,jsx,ts,tsx}`. Prêt pour travailler le style des pages et composants.

---

## Fichiers clés

- **Backend** : `backend/server.js`, `backend/services/whatsapp.js`, `backend/data/shop.json`, `backend/data/products.json`.
- **Frontend** : `frontend/src/App.js`, `frontend/src/context/CartContext.js`, `frontend/src/services/api.js`, `frontend/src/components/Header.js`, `frontend/src/pages/Home.js`, `Products.js`, `Product.js`, `Cart.js`.
- **Config** : `frontend/tailwind.config.js`, `frontend/postcss.config.js`, `frontend/.env.example` (REACT_APP_API_URL). À la racine : `.env` (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM — ne pas committer).

---

*Dernière mise à jour : intégration Twilio WhatsApp, numéro unique +221781926337, Tailwind confirmé.*

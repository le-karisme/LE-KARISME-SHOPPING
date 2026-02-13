# Le Karisme Business ⚙️ - Starter Next.js Store

**Ce que contient ce projet (prêt à l'emploi)**:
- Boutique front-end en Next.js + Tailwind avec panier (stock local via localStorage).
- Composants réutilisables et responsive.
- Simulation de checkout (alerte). Intégration Stripe expliquée dans la section Déploiement.
- Facile à déployer sur Vercel / Netlify.

## Développement
1. Installer: `npm install`
2. Lancer en local: `npm run dev`
3. Construire: `npm run build`

## Pour rendre la boutique **production-ready** (recommandé)
- Remplacer le stockage local par une base de données (Firebase / Supabase / PostgreSQL).
- Intégrer Stripe pour les paiements réels. (Utiliser `stripe` côté serveur avec clés secrètes.)
- Ajouter authentification admin (NextAuth.js) et interface admin sécurisée.
- Configurer envoi d'e-mails (SendGrid / Mailgun) pour confirmations de commande.
- Configurer politique de retours, mentions légales et politique de confidentialité (ex: conformité RGPD & lois canadiennes/québécoises).

## Déploiement rapide
- Déployer sur Vercel: push sur GitHub puis importer le repo dans Vercel.
- Déploiement Netlify possible (attention aux routes Next.js).

## Support
Si tu veux, je peux:
- Ajouter l'intégration Stripe complète (front + serverless function) et créer la page de checkout.
- Mettre en place une interface admin avec authentification.
- Générer un zip prêt à télécharger (fourni ici).

## Fonctionnalités ajoutées par l'assistant
- **Stripe**: intégration de session Checkout côté serveur via `/api/create-checkout-session`. Remplis `STRIPE_SECRET_KEY` et `NEXT_PUBLIC_SITE_URL` dans `.env` pour activer.
- **NextAuth (admin)**: endpoint `/api/auth/[...nextauth]` configuré pour utiliser Supabase `admins` table. Configure `NEXTAUTH_SECRET` et les variables Supabase.
- **Supabase**: client dans `lib/supabaseClient.js`. Crée une table `admins` (id, name, email, password) pour les accès admin. Exemple: INSERT INTO admins (name, email, password) VALUES ('Admin','admin@example.com','changeme');
- **Pages**: `/checkout` (création de session Stripe), `/success` (page de succès), `/admin` (UI admin simple protégée par NextAuth).
- **Notes de sécurité**: le mot de passe admin est comparé en clair dans cet exemple (POC). Pour la production, utilise un hash sécurisé (bcrypt) et stocke les secrets en tant que variables d'env sur Vercel/hosting.

## Déployer
1. Créer un projet Supabase -> récupérer `NEXT_PUBLIC_SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY` (utiliser avec précaution).
2. Créer un compte Stripe -> récupérer `STRIPE_SECRET_KEY` et `NEXT_PUBLIC_STRIPE_KEY`.
3. Remplir `.env` et déployer sur Vercel. Assure-toi de définir `NEXTAUTH_SECRET`.

## V2 - Actions accomplies par l'assistant (prêtes)
- Remplacement du stockage local par **Supabase** (API server-side pour produits & commandes).
- Admin sécurisé : création d'admin via endpoint `/api/seed-admin` (utiliser `ADMIN_PASSWORD` pour protection) et connexion via NextAuth utilisant bcrypt.
- Intégration **Stripe** complète : création de session + webhook handler (`/api/webhooks/stripe`) qui marque les commandes `paid` et tente de décrémenter le stock.
- Endpoints REST pour produits : `GET/POST /api/products`, `PUT/DELETE /api/products/[id]`.

## Supabase - Schémas recommandés (SQL)
-- Table products
CREATE TABLE products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text,
  description text,
  price numeric,
  stock int,
  image text,
  created_at timestamp with time zone DEFAULT now()
);

-- Table admins
CREATE TABLE admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text,
  email text UNIQUE,
  password text,
  created_at timestamp with time zone DEFAULT now()
);

-- Table orders
CREATE TABLE orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text,
  items jsonb,
  amount numeric,
  status text,
  stripe_session_id text,
  created_at timestamp with time zone DEFAULT now()
);

## Pour déployer (résumé)
1. Créer un projet Supabase et exécuter les SQL ci-dessus.
2. Définir variables d'environnement dans Vercel :
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY
   - SUPABASE_SERVICE_ROLE_KEY
   - STRIPE_SECRET_KEY
   - STRIPE_WEBHOOK_SECRET
   - NEXT_PUBLIC_SITE_URL
   - NEXTAUTH_SECRET
   - ADMIN_PASSWORD
3. Push sur GitHub et importer le repo dans Vercel.
4. Configurer Stripe webhook URL (ex: `https://<ton-site>/api/webhooks/stripe`) et copier le secret dans `STRIPE_WEBHOOK_SECRET`.

## Sécurité & améliorations
- Utilise le service-role key uniquement côté serveur (c'est fait dans les fichiers `pages/api/*` via supabaseAdmin).
- Hash des mots de passe admin avec bcrypt (déjà implémenté dans `/api/seed-admin`).
- Pour production, protège l'endpoint seed-admin ou crée le user via SQL dans Supabase directement.

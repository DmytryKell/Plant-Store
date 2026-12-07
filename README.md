# Verdant House plant shop — React

React version of the `plant-store` static site. Same design (the original CSS is reused unchanged), same Supabase backend, same features: catalog with filters/search/sort, product details, cart, favourites, auth, profile, order history and simulated checkout.

## Stack

- [Vite](https://vite.dev) + React
- React Router: `/`, `/about`, `/plants`, `/care`, `/account` (old `*.html` URLs redirect)
- `@supabase/supabase-js`, `lucide-react` icons

## Getting started

```sh
npm install
npm run dev            # http://localhost
npm run build          # production build in dist/
```

Only the plant shop project's URL and publishable/anon key belong in `.env`. Every `VITE_` variable ships to the browser, so never put a service-role key, database password or Resend key there. Without the values, the site shows a configuration message and does not fall back to local product data.

When deploying `dist/`, configure the host to serve `index.html` for unknown paths (SPA fallback) so `/plants` etc. work on reload. In Supabase Auth → URL Configuration, allow `<your-site>/account` as a redirect URL (used for email confirmation and password reset).

## Deploy to Vercel

1. vercel.com → **Add New → Project** → import the GitHub repo. Vercel reads `vercel.json` (Vite preset, `npm ci`, `npm run build`, output `dist`). If `package.json` is not at the repo root, set **Root Directory** to that folder.
2. **Settings → Environment Variables** (Production and Preview): `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` — see `.env.example`. Only the publishable/anon key, never a secret key.
3. Deploy. `vercel.json` already adds the SPA fallback (so `/plants` survives a reload) and security headers (CSP, HSTS, X-Frame-Options, etc.).
4. Supabase → **Authentication → URL Configuration**: set **Site URL** to `https://<your-app>.vercel.app` and add `https://<your-app>.vercel.app/account` to **Redirect URLs** (email confirmation and password reset).
5. Run `SQL/07_security_hardening.sql` once in the Supabase SQL Editor.

## Project structure

```
src/
  main.jsx, App.jsx          entry point and routes
  context/StoreContext.jsx   auth, cart (per guest/account in localStorage), favourites, messages
  hooks/useCatalog.js        catalog loading per page
  hooks/useReveal.js         scroll-reveal animation
  lib/supabase.js            Supabase client from .env
  lib/catalog.js             product / category / image queries
  lib/utils.js               formatting, local product photos, cart storage
  components/                Header, Footer, Layout, Catalog, ProductCard, ProductDialog, CartDrawer…
  pages/                     Home, About, Plants, Care, Account
  styles/                    original CSS + fixes.css
public/assets/               images and logo
SQL/, supabase/              database scripts and Edge Function (unchanged)
```

## Backend setup

The backend is the same as the original project. In the dedicated plant-shop Supabase project's SQL Editor, run `SQL/01_schema.sql` … `SQL/05_seed.sql` in order (`06_welcome_email_setup.sql` is a guide, not executable). The welcome-email Edge Function is in `supabase/functions/send-welcome-email/`; deploy it with the Supabase CLI as described in the original project's README. Checkout is simulated; no payment is processed.

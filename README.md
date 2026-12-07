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

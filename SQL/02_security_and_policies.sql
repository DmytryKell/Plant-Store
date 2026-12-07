-- Plant Shop: Row Level Security and access policies
-- Run after 01_schema.sql.
-- Public visitors can read active catalog data. Authenticated users can only
-- access their own profile, favorites and orders.

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.favorites enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.welcome_email_events enable row level security;

-- Explicit Data API privileges. RLS policies below limit which rows are
-- visible; these grants make only the required table operations available.
-- Keeping the grants here also works in projects that disable automatic
-- privileges for newly created public tables.
grant usage on schema public to anon, authenticated, service_role;
grant select on public.categories, public.products, public.product_images
  to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, delete on public.favorites to authenticated;
grant select on public.orders, public.order_items to authenticated;
grant select, insert on public.welcome_email_events to service_role;

-- Profiles
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
on public.profiles for select to authenticated
using (id = (select auth.uid()));

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- Public catalog reads
drop policy if exists "Anyone can read active categories" on public.categories;
create policy "Anyone can read active categories"
on public.categories for select to anon, authenticated
using (is_active = true);

drop policy if exists "Anyone can read active products" on public.products;
create policy "Anyone can read active products"
on public.products for select to anon, authenticated
using (is_active = true);

drop policy if exists "Anyone can read images for active products" on public.product_images;
create policy "Anyone can read images for active products"
on public.product_images for select to anon, authenticated
using (
  exists (
    select 1 from public.products p
    where p.id = product_images.product_id and p.is_active = true
  )
);

-- Favorites: users manage only their own rows.
drop policy if exists "Users can read own favorites" on public.favorites;
create policy "Users can read own favorites"
on public.favorites for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Users can add own favorites" on public.favorites;
create policy "Users can add own favorites"
on public.favorites for insert to authenticated
with check (user_id = (select auth.uid()));

drop policy if exists "Users can remove own favorites" on public.favorites;
create policy "Users can remove own favorites"
on public.favorites for delete to authenticated
using (user_id = (select auth.uid()));

-- Orders: users can read only their own orders.
-- Direct client inserts/updates are intentionally not allowed; create orders
-- through the create_plant_shop_order RPC in 03_order_rpc.sql.
drop policy if exists "Users can read own orders" on public.orders;
create policy "Users can read own orders"
on public.orders for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Users can read own order items" on public.order_items;
create policy "Users can read own order items"
on public.order_items for select to authenticated
using (
  exists (
    select 1 from public.orders o
    where o.id = order_items.order_id
      and o.user_id = (select auth.uid())
  )
);

-- No client-facing policies for welcome_email_events.
-- Edge Function uses server-side service role credentials only.

-- Explicitly remove any broad policies that might have been created earlier
-- by prototypes or dashboard experimentation. Review custom policies manually.

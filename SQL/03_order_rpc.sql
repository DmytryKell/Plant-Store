-- Plant Shop: secure simulated checkout RPC
-- Run after 01_schema.sql and 02_security_and_policies.sql.
-- Frontend calls:
-- supabase.rpc('create_plant_shop_order', {
--   p_items: [{ product_id: 'UUID', quantity: 2 }, ...],
--   p_customer_name: 'Customer name',
--   p_customer_email: 'customer@example.com',
--   p_customer_phone: '+...',
--   p_shipping_address: { street: '...', city: '...', postal_code: '...', country: '...' },
--   p_customer_notes: '...'
-- })
--
-- Prices and totals are always read/calculated in the database, never trusted
-- from the browser. Inventory is locked and decremented transactionally.
-- This is a demo order flow: no real payment provider is contacted.

create or replace function public.create_plant_shop_order(
  p_items jsonb,
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text default null,
  p_shipping_address jsonb default '{}'::jsonb,
  p_customer_notes text default null
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_order_id uuid;
  v_subtotal numeric(12,2) := 0;
  v_shipping numeric(12,2) := 0;
  v_product record;
  v_qty integer;
  v_line_total numeric(12,2);
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0 then
    raise exception 'The cart is empty';
  end if;

  if length(trim(coalesce(p_customer_name, ''))) < 2 then
    raise exception 'A valid customer name is required';
  end if;

  if length(trim(coalesce(p_customer_email, ''))) < 5
     or position('@' in p_customer_email) = 0 then
    raise exception 'A valid customer email is required';
  end if;

  if p_shipping_address is null or jsonb_typeof(p_shipping_address) <> 'object' then
    raise exception 'A valid shipping address is required';
  end if;

  -- Reject unknown product IDs before creating an order.
  if (
    select count(distinct (item.value ->> 'product_id')::uuid)
    from jsonb_array_elements(p_items) as item(value)
  ) <> (
    select count(distinct p.id)
    from jsonb_array_elements(p_items) as item(value)
    join public.products p on p.id = (item.value ->> 'product_id')::uuid
  ) then
    raise exception 'One or more products could not be found';
  end if;

  -- Lock each product row in a stable order to prevent overselling.
  -- Do not use FOR UPDATE on an aggregate query; PostgreSQL cannot lock
  -- grouped/aggregate result rows.
  for v_product in
    select distinct (item.value ->> 'product_id')::uuid as id
    from jsonb_array_elements(p_items) as item(value)
    order by 1
  loop
    select p.id, p.name, p.price, p.stock_quantity, p.is_active
      into v_product
    from public.products p
    where p.id = v_product.id
    for update;

    select sum((item.value ->> 'quantity')::integer)::integer
      into v_qty
    from jsonb_array_elements(p_items) as item(value)
    where (item.value ->> 'product_id')::uuid = v_product.id;

    if v_product.is_active is not true then
      raise exception 'A product in your cart is unavailable';
    end if;

    if v_qty is null or v_qty < 1 or v_qty > 50 then
      raise exception 'Invalid product quantity';
    end if;

    if v_product.stock_quantity < v_qty then
      raise exception 'Insufficient stock for product: %', v_product.name;
    end if;
  end loop;

  insert into public.orders (
    user_id, customer_name, customer_email, customer_phone,
    shipping_address, customer_notes, subtotal, shipping_cost, total,
    status, payment_status
  )
  values (
    v_user_id, trim(p_customer_name), lower(trim(p_customer_email)),
    nullif(trim(coalesce(p_customer_phone, '')), ''),
    p_shipping_address, nullif(trim(coalesce(p_customer_notes, '')), ''),
    0, v_shipping, 0, 'placed', 'simulated_unpaid'
  )
  returning id into v_order_id;

  -- Aggregate duplicate product IDs, snapshot current database prices,
  -- insert order lines and decrement stock.
  for v_product in
    select p.id, p.name, p.price,
           sum((item.value ->> 'quantity')::integer)::integer as requested_qty
    from jsonb_array_elements(p_items) as item(value)
    join public.products p on p.id = (item.value ->> 'product_id')::uuid
    group by p.id, p.name, p.price
    order by p.id
  loop
    v_qty := v_product.requested_qty;
    v_line_total := round(v_product.price * v_qty, 2);
    v_subtotal := v_subtotal + v_line_total;

    insert into public.order_items (
      order_id, product_id, product_name, unit_price, quantity, line_total
    )
    values (
      v_order_id, v_product.id, v_product.name,
      v_product.price, v_qty, v_line_total
    );

    update public.products
    set stock_quantity = stock_quantity - v_qty,
        updated_at = now()
    where id = v_product.id;
  end loop;

  update public.orders
  set subtotal = v_subtotal,
      total = v_subtotal + v_shipping,
      updated_at = now()
  where id = v_order_id;

  return v_order_id;
end;
$$;

revoke all on function public.create_plant_shop_order(jsonb, text, text, text, jsonb, text) from public;
revoke all on function public.create_plant_shop_order(jsonb, text, text, text, jsonb, text) from anon;
grant execute on function public.create_plant_shop_order(jsonb, text, text, text, jsonb, text) to authenticated;

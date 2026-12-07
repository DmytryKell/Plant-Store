-- Plant Shop: starter catalog data
-- Run after 01_schema.sql.
-- These are demonstration products and prices. Replace/edit them before launch.
-- No image files are uploaded by this script; upload images to the Storage bucket
-- and then insert their paths into public.product_images.

insert into public.categories (name, slug, description, sort_order)
values
  ('Indoor plants', 'indoor-plants', 'Plants for living spaces and home offices.', 1),
  ('Pots & planters', 'pots-planters', 'Pots and planters in different styles and sizes.', 2),
  ('Soil & substrates', 'soil-substrates', 'Soil mixes and substrates for healthy roots.', 3),
  ('Fertilizers', 'fertilizers', 'Plant nutrition and fertilizers.', 4),
  ('Watering & spraying', 'watering-spraying', 'Watering cans, sprayers and care essentials.', 5),
  ('Tools & accessories', 'tools-accessories', 'Small tools and accessories for plant care.', 6)
on conflict (slug) do update
set name = excluded.name,
    description = excluded.description,
    sort_order = excluded.sort_order,
    is_active = true;

insert into public.products (
  category_id, name, slug, short_description, description, product_type,
  price, compare_at_price, stock_quantity, sku, is_featured, is_active,
  light_requirement, watering_guide, humidity_requirement, temperature_range, care_level
)
values
(
  (select id from public.categories where slug = 'indoor-plants'),
  'Monstera Deliciosa', 'monstera-deliciosa',
  'A statement tropical plant with iconic split leaves.',
  'A popular indoor plant that prefers bright, indirect light and moderate watering. Allow the top layer of soil to dry between waterings.',
  'plant', 34.90, 39.90, 18, 'PL-MON-001', true, true,
  'Bright, indirect light', 'Water when the top 2–3 cm of soil is dry.',
  'Moderate to high humidity', '18–27°C', 'easy'
),
(
  (select id from public.categories where slug = 'indoor-plants'),
  'Snake Plant', 'snake-plant',
  'A resilient architectural plant for modern interiors.',
  'A low-maintenance plant that tolerates lower light and prefers its soil to dry out between waterings.',
  'plant', 24.90, null, 25, 'PL-SNK-002', true, true,
  'Low to bright indirect light', 'Let the soil dry out completely between waterings.',
  'Average indoor humidity', '15–29°C', 'easy'
),
(
  (select id from public.categories where slug = 'indoor-plants'),
  'Pilea Peperomioides', 'pilea-peperomioides',
  'A compact plant with distinctive round leaves.',
  'Place in bright indirect light and rotate occasionally for balanced growth. Water when the top layer of soil becomes dry.',
  'plant', 19.90, null, 14, 'PL-PIL-003', false, true,
  'Bright, indirect light', 'Water when the top 2 cm of soil is dry.',
  'Average indoor humidity', '16–24°C', 'easy'
),
(
  (select id from public.categories where slug = 'pots-planters'),
  'Minimal Ceramic Pot', 'minimal-ceramic-pot',
  'A clean ceramic planter for everyday spaces.',
  'A timeless ceramic pot. Check product dimensions and drainage details before publishing final product information.',
  'pot', 18.50, null, 30, 'PT-CER-001', true, true,
  null, null, null, null, null
),
(
  (select id from public.categories where slug = 'soil-substrates'),
  'Universal Indoor Plant Mix', 'universal-indoor-plant-mix',
  'An all-purpose substrate for common indoor plants.',
  'A general-purpose soil mix for a range of indoor plants. Adjust the substrate to the needs of individual plant species.',
  'care', 9.90, null, 40, 'CR-SOI-001', false, true,
  null, null, null, null, null
),
(
  (select id from public.categories where slug = 'fertilizers'),
  'Balanced Plant Food', 'balanced-plant-food',
  'A general-purpose fertilizer for leafy indoor plants.',
  'Use according to the final manufacturer instructions. Do not publish application rates until the product label is confirmed.',
  'care', 12.90, null, 22, 'CR-FER-001', false, true,
  null, null, null, null, null
),
(
  (select id from public.categories where slug = 'watering-spraying'),
  'Matte Watering Can', 'matte-watering-can',
  'A practical watering can with a minimalist silhouette.',
  'A watering accessory for indoor plant care. Add verified capacity and material specifications before launch.',
  'tool', 21.00, null, 16, 'TL-WAT-001', false, true,
  null, null, null, null, null
),
(
  (select id from public.categories where slug = 'tools-accessories'),
  'Plant Care Tool Set', 'plant-care-tool-set',
  'A compact set of everyday plant care tools.',
  'A starter tool set for repotting and routine plant care. Confirm the exact contents before publishing.',
  'tool', 16.90, null, 12, 'TL-SET-001', false, true,
  null, null, null, null, null
)
on conflict (slug) do update
set category_id = excluded.category_id,
    name = excluded.name,
    short_description = excluded.short_description,
    description = excluded.description,
    product_type = excluded.product_type,
    price = excluded.price,
    compare_at_price = excluded.compare_at_price,
    stock_quantity = excluded.stock_quantity,
    is_featured = excluded.is_featured,
    is_active = excluded.is_active,
    light_requirement = excluded.light_requirement,
    watering_guide = excluded.watering_guide,
    humidity_requirement = excluded.humidity_requirement,
    temperature_range = excluded.temperature_range,
    care_level = excluded.care_level;

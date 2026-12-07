import { supabase, supabaseConnectionError } from "./supabase";

function requireClient() {
  if (!supabase)
    throw supabaseConnectionError || new Error("Store connection is not configured.");
  return supabase;
}

export async function getImages(productIds) {
  if (!productIds.length) return [];
  const { data, error } = await requireClient()
    .from("product_images")
    .select("id,product_id,storage_path,alt_text,sort_order,is_primary")
    .in("product_id", productIds)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return data || [];
}

function groupImages(images) {
  const map = new Map();
  images.forEach((image) => {
    if (!map.has(image.product_id)) map.set(image.product_id, []);
    map.get(image.product_id).push(image);
  });
  return map;
}

/* page: "home" | "plants" | "care" */
export async function fetchCatalog({ featuredOnly = false, page = "all" } = {}) {
  const client = requireClient();
  const categoryRequest = client
    .from("categories")
    .select("id,name,slug,description,image_path,sort_order,is_active")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  let productRequest = client
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("is_featured", { ascending: false })
    .order("name", { ascending: true });
  if (page === "plants") productRequest = productRequest.eq("product_type", "plant");
  if (page === "care")
    productRequest = productRequest.in("product_type", [
      "care",
      "pot",
      "tool",
      "accessory",
    ]);
  if (featuredOnly)
    productRequest = productRequest
      .eq("is_featured", true)
      .eq("product_type", "plant");

  const [
    { data: categories, error: categoryError },
    { data: products, error: productError },
  ] = await Promise.all([categoryRequest, productRequest]);
  if (categoryError) throw categoryError;
  if (productError) throw productError;

  const imageMap = groupImages(
    await getImages((products || []).map((product) => product.id)),
  );
  const categoryMap = new Map(
    (categories || []).map((category) => [category.id, category]),
  );
  return {
    categories: categories || [],
    products: (products || []).map((product) => ({
      ...product,
      categories: categoryMap.get(product.category_id) || null,
      product_images: imageMap.get(product.id) || [],
    })),
  };
}

/* Active products by id (cart, favourites). Category is not joined. */
export async function fetchProductsByIds(ids) {
  if (!ids.length) return [];
  const { data, error } = await requireClient()
    .from("products")
    .select("*")
    .in("id", ids)
    .eq("is_active", true);
  if (error) throw error;
  const imageMap = groupImages(
    await getImages((data || []).map((product) => product.id)),
  );
  return (data || []).map((product) => ({
    ...product,
    categories: null,
    product_images: imageMap.get(product.id) || [],
  }));
}

import { createClient } from "@supabase/supabase-js";

/* Public browser configuration for this plant shop's dedicated Supabase project.
   Values come from .env: VITE_SUPABASE_URL and the publishable key, named
   VITE_SUPABASE_PUBLISHABLE_KEY (new Supabase keys, sb_publishable_…) or
   VITE_SUPABASE_ANON_KEY (legacy anon key). Never add a secret/service_role key. */
const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const anonKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY
)?.trim();

let client = null;
let initialMessage = "";
let connectionError = null;

if (!url || !anonKey) {
  initialMessage =
    "Store connection is not configured yet. Add this plant shop’s Supabase URL and publishable key to .env (VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY) and restart the dev server.";
  connectionError = new Error("Supabase is not configured.");
} else {
  try {
    client = createClient(url, anonKey);
  } catch {
    initialMessage =
      "We couldn’t connect to the store right now. Please try again later.";
    connectionError = new Error("Supabase client initialization failed.");
  }
}

export const supabase = client;
export const supabaseConnectionError = connectionError;
export const initialConnectionMessage = initialMessage;
export const BUCKET = "plant-shop-media";

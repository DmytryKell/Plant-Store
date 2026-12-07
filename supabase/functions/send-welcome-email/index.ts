import { createClient } from "npm:@supabase/supabase-js@2";

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });

async function equalSecret(provided: string, expected: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(provided)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ]);
  const left = new Uint8Array(a);
  const right = new Uint8Array(b);
  let difference = 0;
  for (let i = 0; i < left.length; i += 1) difference |= left[i] ^ right[i];
  return difference === 0;
}

Deno.serve(async (request: Request) => {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const resendApiKey = Deno.env.get("RESEND_API_KEY") || "";
  const webhookSecret = Deno.env.get("WELCOME_WEBHOOK_SECRET") || "";
  const fromEmail = Deno.env.get("WELCOME_FROM_EMAIL") || "";
  if (!supabaseUrl || !serviceRoleKey || !resendApiKey || !webhookSecret || !fromEmail) {
    return json({ error: "Welcome email service is not fully configured" }, 500);
  }

  const suppliedSecret = request.headers.get("x-welcome-webhook-secret") || "";
  if (!suppliedSecret || !(await equalSecret(suppliedSecret, webhookSecret))) {
    return json({ error: "Unauthorized" }, 401);
  }

  let payload: unknown;
  try {
    const raw = await request.text();
    if (raw.length > 32_000) return json({ error: "Payload too large" }, 413);
    payload = JSON.parse(raw);
  } catch {
    return json({ error: "Invalid JSON payload" }, 400);
  }

  const webhook = payload as { type?: unknown; schema?: unknown; table?: unknown; record?: { id?: unknown } } | null;
  if (!webhook || webhook.type !== "INSERT" || webhook.schema !== "public" || webhook.table !== "profiles") {
    return json({ error: "Unexpected webhook event" }, 400);
  }
  const record = webhook.record;
  const userId = typeof record?.id === "string" ? record.id : "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(userId)) {
    return json({ error: "Invalid profile record" }, 400);
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: existing, error: existingError } = await admin
    .from("welcome_email_events")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (existingError) return json({ error: "Could not check welcome email status" }, 500);
  if (existing) return json({ ok: true, skipped: "already_sent" });

  const { data: authData, error: userError } = await admin.auth.admin.getUserById(userId);
  if (userError || !authData.user?.email) return json({ error: "Auth user email is unavailable" }, 404);
  const recipientEmail = authData.user.email;

  let resendResponse: Response;
  try {
    resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${resendApiKey}`,
        "content-type": "application/json",
        "Idempotency-Key": `plant-shop-welcome-${userId}`,
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [recipientEmail],
        subject: "Welcome to Verdant House",
        html: "<div style=\"font-family:Arial,sans-serif;color:#333;line-height:1.7\"><p style=\"color:#437223;font-weight:bold;letter-spacing:.12em\">VERDANT HOUSE</p><h1>Welcome to a little more green.</h1><p>Your account has been created. We’re glad you’re here — explore the collection and find a plant that feels at home with you.</p><p>Warmly,<br>The Verdant House team</p></div>",
        text: "Welcome to Verdant House. Your account has been created. We’re glad you’re here — explore the collection and find a plant that feels at home with you. Warmly, The Verdant House team.",
      }),
    });
  } catch {
    return json({ error: "Email provider is temporarily unavailable" }, 502);
  }

  if (!resendResponse.ok) return json({ error: "Email provider did not accept the welcome email" }, 502);
  let providerMessageId: string | null = null;
  try {
    const providerResult = await resendResponse.json();
    if (typeof providerResult?.id === "string") providerMessageId = providerResult.id;
  } catch {
    // A successful provider response is still recorded if it omits a message id.
  }

  const { error: insertError } = await admin.from("welcome_email_events").insert({
    user_id: userId,
    recipient_email: recipientEmail,
    provider_message_id: providerMessageId,
  });
  if (insertError && insertError.code !== "23505") {
    // Resend's stable idempotency key protects a webhook retry if this write fails.
    return json({ error: "Email sent, but the delivery record could not be saved" }, 500);
  }

  return json({ ok: true, sent: true });
});

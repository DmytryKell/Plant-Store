import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  ArrowUpRight,
  Check,
  ContactRound,
  Heart,
  LogIn,
  LogOut,
  Package,
  UserPlus,
  UserRound,
} from "lucide-react";
import ProductGrid from "../components/ProductGrid";
import StatusMessage from "../components/StatusMessage";
import { useStore } from "../context/StoreContext";
import { fetchProductsByIds } from "../lib/catalog";
import { money, reportError } from "../lib/utils";

const BUSY_TEXT = {
  login: "Signing in…",
  register: "Creating account…",
  "reset-request": "Sending…",
  "password-update": "Please wait…",
  profile: "Saving…",
};

function SubmitButton({ busy, kind, className, children }) {
  return (
    <button className={className} type="submit" disabled={busy === kind}>
      {busy === kind ? BUSY_TEXT[kind] : children}
    </button>
  );
}

const NAV = [
  ["auth", "#sign-in", LogIn, "Sign in"],
  ["register", "#register", UserPlus, "Create account"],
  ["profile", "#profile", ContactRound, "Profile"],
  ["orders", "#orders", Package, "Orders"],
  ["favorites", "#favorites", Heart, "Favorites"],
];

function OrderList({ orders }) {
  if (!orders) return null;
  if (!orders.length)
    return <p className="empty-state">Your order history will appear here.</p>;
  return orders.map((order) => (
    <article className="order-card" key={order.id}>
      <div className="order-card-head">
        <strong>Order {order.id.slice(0, 8)}</strong>
        <span>{new Date(order.created_at).toLocaleDateString()}</span>
      </div>
      <p>{order.status} · Demo / unpaid</p>
      {(order.order_items || []).map((item) => (
        <p className="order-line" key={item.id}>
          {item.quantity} × {item.product_name} · {money(item.line_total)}
        </p>
      ))}
      <strong className="order-total">Total {money(order.total)}</strong>
    </article>
  ));
}

export default function Account() {
  const {
    supabase,
    user,
    recoveryFlow,
    setRecoveryFlow,
    favorites,
    rememberProducts,
    setMessage,
    dataVersion,
  } = useStore();
  const { search } = useLocation();
  const loginEmailRef = useRef(null);
  const resetFormRef = useRef(null);

  const [busy, setBusy] = useState(null);
  const [showRecovery, setShowRecovery] = useState(() => search.includes("recovery=1"));
  const [resetEmail, setResetEmail] = useState("");
  const [profile, setProfile] = useState({ full_name: "", email: "", phone: "" });
  const [orders, setOrders] = useState(null);
  const [favoriteProducts, setFavoriteProducts] = useState(null);
  const [profileVersion, setProfileVersion] = useState(0);

  const signedIn = Boolean(user);
  const userId = user?.id ?? null;
  const showDashboard = signedIn && !recoveryFlow;

  /* Profile and order history */
  useEffect(() => {
    setOrders(null);
    setProfile({ full_name: "", email: "", phone: "" });
    if (!supabase || !userId) return undefined;
    let cancelled = false;
    Promise.all([
      supabase.from("profiles").select("id,email,full_name,phone").eq("id", userId).maybeSingle(),
      supabase
        .from("orders")
        .select(
          "id,status,payment_status,customer_name,subtotal,total,created_at,order_items(id,product_name,unit_price,quantity,line_total)",
        )
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
    ])
      .then(([profileResult, orderResult]) => {
        if (cancelled) return;
        if (profileResult.error) throw profileResult.error;
        if (orderResult.error) throw orderResult.error;
        const row = profileResult.data;
        if (row)
          setProfile({
            full_name: row.full_name || "",
            email: row.email || user?.email || "",
            phone: row.phone || "",
          });
        setOrders(orderResult.data || []);
      })
      .catch((error) => {
        if (!cancelled)
          setMessage(
            `Your account information couldn’t be loaded. ${reportError(error)}`,
            "error",
          );
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase, userId, dataVersion, profileVersion, setMessage]);

  /* Favourite products follow the shared favourites set */
  const favoriteKey = [...favorites].sort().join(",");
  useEffect(() => {
    if (!supabase || !userId) {
      setFavoriteProducts(null);
      return undefined;
    }
    const ids = favoriteKey ? favoriteKey.split(",") : [];
    let cancelled = false;
    fetchProductsByIds(ids)
      .then((products) => {
        if (cancelled) return;
        rememberProducts(products);
        setFavoriteProducts(products);
      })
      .catch((error) => {
        if (!cancelled)
          setMessage(
            `Your account information couldn’t be loaded. ${reportError(error)}`,
            "error",
          );
      });
    return () => {
      cancelled = true;
    };
  }, [supabase, userId, favoriteKey, rememberProducts, setMessage]);

  async function handleAuth(event, kind) {
    event.preventDefault();
    if (!supabase) {
      setMessage(
        "Account services are not configured yet. Add the plant shop Supabase URL and publishable key, then try again.",
        "error",
      );
      return;
    }
    const form = event.currentTarget;
    const values = new FormData(form);
    const redirect = `${window.location.origin}/account`;
    setBusy(kind);
    setMessage("");
    try {
      if (kind === "register") {
        const fullName = String(values.get("full_name") || "").trim();
        const password = String(values.get("password") || "");
        if (fullName.length < 2) throw new Error("Please enter your full name.");
        if (password.length < 8) throw new Error("Use a password with at least 8 characters.");
        if (password !== values.get("password_confirmation"))
          throw new Error("The passwords do not match.");
        const { data, error } = await supabase.auth.signUp({
          email: String(values.get("email")).trim(),
          password,
          options: { data: { full_name: fullName }, emailRedirectTo: redirect },
        });
        if (error) throw error;
        form.reset();
        setMessage(
          data.session
            ? "Your account is ready. Welcome to Verdant House."
            : "Check your inbox for the confirmation email. Your account will be available after you confirm your email.",
          "success",
        );
      } else if (kind === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: String(values.get("email")).trim(),
          password: String(values.get("password")),
        });
        if (error) throw error;
        form.reset();
        setMessage("You’re signed in.", "success");
      } else if (kind === "reset-request") {
        const { error } = await supabase.auth.resetPasswordForEmail(resetEmail.trim(), {
          redirectTo: `${redirect}?recovery=1`,
        });
        if (error) throw error;
        setMessage(
          "If an account exists for this address, a password reset link is on its way.",
          "success",
        );
      } else if (kind === "password-update") {
        const password = String(values.get("password") || "");
        if (password.length < 8) throw new Error("Use a password with at least 8 characters.");
        if (password !== values.get("password_confirmation"))
          throw new Error("The passwords do not match.");
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        form.reset();
        setRecoveryFlow(false);
        setMessage("Your password has been updated.", "success");
      }
    } catch (error) {
      setMessage(reportError(error, "We couldn’t complete that request."), "error");
    } finally {
      setBusy(null);
    }
  }

  async function handleProfileSave(event) {
    event.preventDefault();
    if (!supabase || !user) return;
    const fullName = profile.full_name.trim();
    const phone = profile.phone.trim();
    if (fullName.length < 2) {
      setMessage("Please enter your full name.", "error");
      return;
    }
    setBusy("profile");
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ full_name: fullName, phone: phone || null })
        .eq("id", user.id);
      if (error) throw error;
      setMessage("Your profile has been updated.", "success");
      await supabase.auth.updateUser({ data: { ...user.user_metadata, full_name: fullName } });
      setProfileVersion((version) => version + 1);
    } catch (error) {
      setMessage(`We couldn’t save your profile. ${reportError(error)}`, "error");
    } finally {
      setBusy(null);
    }
  }

  function openPasswordReset() {
    setShowRecovery(true);
    const email = loginEmailRef.current?.value;
    if (email) setResetEmail(email);
    setTimeout(
      () => resetFormRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }),
      0,
    );
  }

  async function signOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) setMessage(reportError(error), "error");
    else setMessage("You’re signed out.", "success");
  }

  const navHidden = (key) =>
    signedIn ? key === "auth" || key === "register" : ["profile", "orders", "favorites"].includes(key);

  return (
    <>
      <section className="account-hero wrap">
        <p className="eyebrow">A little place of your own</p>
        <h1>
          Your <span>account.</span>
        </h1>
        <p>Sign in to see your saved plants, orders and details.</p>
      </section>
      <section className="section wrap account-layout">
        <aside className="account-sidebar">
          <div className="account-avatar">
            <UserRound />
          </div>
          <strong>{signedIn ? user.user_metadata?.full_name || "Welcome back" : "Welcome, plant lover"}</strong>
          <small>{signedIn ? user.email || "" : "Your plant journey starts here."}</small>
          <nav aria-label="Account navigation">
            {NAV.map(([key, href, Icon, label], index) => (
              <a key={key} className={index === 0 ? "active" : undefined} href={href} hidden={navHidden(key)}>
                <Icon /> {label}
              </a>
            ))}
            <button type="button" className="account-signout" hidden={!signedIn} onClick={signOut}>
              <LogOut /> Sign out
            </button>
          </nav>
        </aside>
        <div className="account-content">
          <StatusMessage />
          <div className="auth-panels" hidden={showDashboard}>
            <section className="auth-card" id="sign-in">
              <p className="eyebrow">Welcome back</p>
              <h2>
                Sign in to your <span>account.</span>
              </h2>
              <form className="form-grid" onSubmit={(e) => handleAuth(e, "login")}>
                <label>
                  Email address
                  <input ref={loginEmailRef} name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
                </label>
                <label>
                  Password
                  <input name="password" type="password" placeholder="Enter your password" autoComplete="current-password" required />
                </label>
                <div className="form-row">
                  <label className="checkbox-label">
                    <input name="remember" type="checkbox" defaultChecked /> Remember me
                  </label>
                  <button className="link-button" type="button" onClick={openPasswordReset}>
                    Forgot password?
                  </button>
                </div>
                <SubmitButton busy={busy} kind="login" className="button button-primary">
                  Sign in <ArrowUpRight />
                </SubmitButton>
              </form>
            </section>
            <section className="auth-card register-card" id="register">
              <p className="eyebrow">New around here?</p>
              <h2>
                Create your <span>account.</span>
              </h2>
              <form className="form-grid" onSubmit={(e) => handleAuth(e, "register")}>
                <label>
                  Full name
                  <input name="full_name" type="text" placeholder="Your name" autoComplete="name" minLength={2} required />
                </label>
                <label>
                  Email address
                  <input name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
                </label>
                <label>
                  Password
                  <input name="password" type="password" placeholder="At least 8 characters" autoComplete="new-password" minLength={8} required />
                </label>
                <label>
                  Confirm password
                  <input name="password_confirmation" type="password" placeholder="Enter your password again" autoComplete="new-password" minLength={8} required />
                </label>
                <SubmitButton busy={busy} kind="register" className="button button-outline">
                  Create account <ArrowUpRight />
                </SubmitButton>
              </form>
            </section>
            <section className="auth-card recovery-card" data-recovery-panel hidden={!(showRecovery || recoveryFlow)}>
              <p className="eyebrow">Password help</p>
              <h2>
                Reset your <span>password.</span>
              </h2>
              <form ref={resetFormRef} className="form-grid" data-auth-form onSubmit={(e) => handleAuth(e, "reset-request")}>
                <label>
                  Email address
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                  />
                </label>
                <SubmitButton busy={busy} kind="reset-request" className="button button-outline">
                  Send reset link <ArrowUpRight />
                </SubmitButton>
              </form>
              <form className="form-grid" data-auth-form hidden={!recoveryFlow} onSubmit={(e) => handleAuth(e, "password-update")}>
                <label>
                  New password
                  <input name="password" type="password" minLength={8} autoComplete="new-password" required />
                </label>
                <label>
                  Confirm new password
                  <input name="password_confirmation" type="password" minLength={8} autoComplete="new-password" required />
                </label>
                <SubmitButton busy={busy} kind="password-update" className="button button-primary">
                  Update password <ArrowUpRight />
                </SubmitButton>
              </form>
            </section>
          </div>
          <div className="account-dashboard" hidden={!showDashboard}>
            <section className="auth-card" id="profile">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Your details</p>
                  <h2>
                    Profile <span>information.</span>
                  </h2>
                </div>
              </div>
              <form className="form-grid profile-form" onSubmit={handleProfileSave}>
                <label>
                  Full name
                  <input
                    name="full_name"
                    type="text"
                    autoComplete="name"
                    required
                    minLength={2}
                    value={profile.full_name}
                    onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                  />
                </label>
                <label>
                  Email address
                  <input name="email" type="email" disabled value={profile.email} readOnly />
                </label>
                <label>
                  Phone
                  <input
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  />
                </label>
                <SubmitButton busy={busy} kind="profile" className="button button-outline">
                  Save profile <Check />
                </SubmitButton>
              </form>
            </section>
            <section className="auth-card" id="orders">
              <p className="eyebrow">Your purchases</p>
              <h2>
                Order <span>history.</span>
              </h2>
              <div className="account-list">
                <OrderList orders={orders} />
              </div>
            </section>
            <section className="auth-card" id="favorites">
              <p className="eyebrow">Saved for later</p>
              <h2>
                Your <span>favourites.</span>
              </h2>
              {favoriteProducts && (
                <ProductGrid
                  className="product-grid account-favorites"
                  products={favoriteProducts}
                  emptyText="Your saved plants and care essentials will appear here."
                />
              )}
            </section>
          </div>
        </div>
      </section>
    </>
  );
}

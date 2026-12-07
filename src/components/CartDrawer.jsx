import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ProductImage from "./ProductImage";
import { useStore } from "../context/StoreContext";
import { money, reportError } from "../lib/utils";

const CHECKOUT_FIELDS = [
  ["customer_name", "Full name", "text", true],
  ["customer_email", "Email address", "email", true],
  ["customer_phone", "Phone (optional)", "tel", false],
  ["street", "Street address", "text", true],
  ["city", "City", "text", true],
  ["postal_code", "Postal code", "text", true],
  ["country", "Country", "text", true],
];

function CartView({ rows, error, onCheckout }) {
  const { cart, user, changeQuantity, removeCartItem } = useStore();

  if (error)
    return <p className="empty-state error-text">Your bag couldn’t load. {error}</p>;
  if (!rows) return <p className="cart-loading">Loading your bag…</p>;

  const visibleIds = new Set(rows.map(({ product }) => product.id));
  const unavailableIds = Object.keys(cart).filter((id) => !visibleIds.has(id));
  const subtotal = rows.reduce(
    (sum, { product, quantity }) => sum + Number(product.price) * quantity,
    0,
  );

  if (!rows.length && !unavailableIds.length)
    return (
      <>
        <p className="empty-state">Your bag is ready for something green.</p>
        <Link className="button button-outline" to="/plants">
          Explore plants
        </Link>
      </>
    );

  return (
    <>
      {unavailableIds.length > 0 && (
        <>
          <p className="cart-unavailable">
            An item in your bag is no longer available. Remove it before checkout.
          </p>
          {unavailableIds.map((id) => (
            <button
              key={id}
              type="button"
              className="remove-item unavailable-remove"
              onClick={() => removeCartItem(id)}
            >
              Remove unavailable item
            </button>
          ))}
        </>
      )}
      {rows.length > 0 && (
        <>
          <div className="cart-items">
            {rows.map(({ product, quantity }) => (
              <article className="cart-item" key={product.id}>
                <div className="cart-item-image">
                  <ProductImage product={product} placeholderClass="cart-placeholder" />
                </div>
                <div className="cart-item-info">
                  <h3>{product.name}</h3>
                  <p>{money(product.price)}</p>
                  <div className="quantity-control">
                    <button
                      type="button"
                      className="quantity-button"
                      aria-label={`Remove one ${product.name}`}
                      onClick={() => changeQuantity(product.id, -1)}
                    >
                      −
                    </button>
                    <span aria-live="polite">{quantity}</span>
                    <button
                      type="button"
                      className="quantity-button"
                      aria-label={`Add one ${product.name}`}
                      disabled={quantity >= Number(product.stock_quantity || 0) || quantity >= 50}
                      onClick={() => changeQuantity(product.id, 1)}
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    className="remove-item"
                    onClick={() => removeCartItem(product.id)}
                  >
                    Remove
                  </button>
                </div>
                <strong className="cart-line-total">
                  {money(Number(product.price) * quantity)}
                </strong>
              </article>
            ))}
          </div>
          <div className="cart-totals">
            <div className="cart-subtotal">
              <span>Subtotal</span>
              <strong>{money(subtotal)}</strong>
            </div>
            <small>Shipping and final totals are confirmed by the demo checkout.</small>
            <button
              type="button"
              className="button button-primary cart-checkout"
              onClick={onCheckout}
            >
              {user ? "Continue to demo checkout" : "Sign in to checkout"}
            </button>
          </div>
        </>
      )}
    </>
  );
}

function CheckoutForm({ onBack }) {
  const { supabase, user, cart, loadCartRows, clearCart, refreshData, setMessage } =
    useStore();
  const [busy, setBusy] = useState(false);
  const [message, setFormMessage] = useState("");
  const [orderId, setOrderId] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!supabase || !user) {
      setMessage("Please sign in before checkout.", "error");
      return;
    }
    if (busy) return;
    const form = event.currentTarget;
    let rows;
    try {
      rows = await loadCartRows();
    } catch (error) {
      setFormMessage(`We couldn’t check your bag. ${reportError(error)}`);
      return;
    }
    if (!rows.length) {
      setFormMessage("Your bag is empty or the item is unavailable.");
      return;
    }
    if (rows.length !== Object.keys(cart).length) {
      setFormMessage("Remove unavailable items from your bag before checkout.");
      return;
    }
    const unavailable = rows.find(
      ({ product, quantity }) =>
        !product.is_active || Number(product.stock_quantity) < quantity,
    );
    if (unavailable) {
      setFormMessage(
        `${unavailable.product.name} is no longer available in that quantity. Update your bag and try again.`,
      );
      return;
    }
    const data = new FormData(form);
    const value = (key) => String(data.get(key) || "").trim();
    const customerName = value("customer_name");
    const customerEmail = value("customer_email");
    const address = Object.fromEntries(
      ["street", "city", "postal_code", "country"].map((key) => [key, value(key)]),
    );
    if (
      customerName.length < 2 ||
      !customerEmail.includes("@") ||
      Object.values(address).some((item) => !item)
    ) {
      setFormMessage("Please complete your name, email and full shipping address.");
      return;
    }
    setBusy(true);
    setFormMessage("");
    try {
      const { data: id, error } = await supabase.rpc("create_plant_shop_order", {
        p_items: rows.map(({ product, quantity }) => ({ product_id: product.id, quantity })),
        p_customer_name: customerName,
        p_customer_email: customerEmail,
        p_customer_phone: value("customer_phone") || null,
        p_shipping_address: address,
        p_customer_notes: value("customer_notes") || null,
      });
      if (error) throw error;
      clearCart();
      setOrderId(id);
      refreshData();
    } catch (error) {
      setFormMessage(
        `We couldn’t place this demo order. ${reportError(error, "Please check availability and try again.")}`,
      );
    } finally {
      setBusy(false);
    }
  }

  if (orderId)
    return (
      <div className="checkout-form">
        <p className="eyebrow">Order confirmed</p>
        <h3>Your plants are on their way.</h3>
        <p className="checkout-message" role="status" aria-live="polite">
          Demo order placed — no payment was processed. Confirmation: {orderId}
        </p>
      </div>
    );

  return (
    <>
      <button type="button" className="text-link checkout-back" onClick={onBack}>
        ← Back to bag
      </button>
      <form className="checkout-form" onSubmit={handleSubmit}>
        <p className="eyebrow">No payment will be taken</p>
        <h3>Delivery details</h3>
        {CHECKOUT_FIELDS.map(([name, label, type, required]) => (
          <label className="checkout-field" key={name}>
            {label}
            <input
              name={name}
              type={type}
              autoComplete={name}
              required={required}
              defaultValue={
                name === "customer_name"
                  ? user?.user_metadata?.full_name || ""
                  : name === "customer_email"
                    ? user?.email || ""
                    : undefined
              }
            />
          </label>
        ))}
        <label className="checkout-field">
          Delivery notes (optional)
          <textarea name="customer_notes" rows={3} maxLength={500} />
        </label>
        <p className="demo-disclaimer">Demo order placed — no payment is processed.</p>
        <p className="checkout-message" role="status" aria-live="polite">
          {message}
        </p>
        <button className="button button-primary" type="submit" disabled={busy}>
          {busy ? "Placing demo order…" : "Place demo order"}
        </button>
      </form>
    </>
  );
}

export default function CartDrawer() {
  const { cart, user, cartOpen, closeCart, loadCartRows } = useStore();
  const navigate = useNavigate();
  const drawerRef = useRef(null);
  const [view, setView] = useState("bag");
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  // Every opening starts at the bag view, like the original drawer.
  useEffect(() => {
    if (!cartOpen) return undefined;
    setView("bag");
    drawerRef.current?.focus();
    const onKey = (event) => event.key === "Escape" && closeCart();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartOpen]);

  // Refresh product data whenever the bag is shown or its contents change.
  useEffect(() => {
    if (!cartOpen || view !== "bag") return undefined;
    let cancelled = false;
    setError("");
    loadCartRows()
      .then((result) => !cancelled && setRows(result))
      .catch((err) => !cancelled && setError(reportError(err)));
    return () => {
      cancelled = true;
    };
  }, [cartOpen, view, cart, loadCartRows]);

  function startCheckout() {
    if (!user) {
      closeCart();
      navigate("/account#sign-in");
      return;
    }
    setView("checkout");
  }

  return (
    <>
      <div className="cart-backdrop" onClick={closeCart} />
      <aside
        ref={drawerRef}
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        aria-labelledby="cart-title"
      >
        <div className="cart-header">
          <div>YOUR BAG</div>
          <h2 id="cart-title">Your bag</h2>
          <button
            type="button"
            className="icon-button"
            aria-label="Close shopping bag"
            onClick={closeCart}
          >
            Close
          </button>
        </div>
        <div className="cart-content">
          {cartOpen &&
            (view === "bag" ? (
              <CartView rows={rows} error={error} onCheckout={startCheckout} />
            ) : (
              <CheckoutForm onBack={() => setView("bag")} />
            ))}
        </div>
      </aside>
    </>
  );
}

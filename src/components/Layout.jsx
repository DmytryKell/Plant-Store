import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import CartDrawer from "./CartDrawer";
import ProductDialog from "./ProductDialog";
import StatusMessage from "./StatusMessage";
import { useStore } from "../context/StoreContext";
import { useReveal } from "../hooks/useReveal";
import { initialConnectionMessage } from "../lib/supabase";

const TITLES = {
  "/": "Home — Verdant House",
  "/about": "About us — Verdant House",
  "/plants": "Indoor plants — Verdant House",
  "/care": "Plant care & accessories — Verdant House",
  "/account": "Your account — Verdant House",
};

export default function Layout() {
  const { pathname, hash } = useLocation();
  const { connection, setConnection, setMessage, closeCart } = useStore();

  // Each route starts like a fresh page load: no leftover messages or drawer.
  useEffect(() => {
    document.title = TITLES[pathname] || "Verdant House";
    setMessage("");
    setConnection({ text: initialConnectionMessage, error: false });
    closeCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Scroll to the #anchor of a link (e.g. /#newsletter), otherwise to the top.
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return undefined;
    }
    const timer = setTimeout(() => {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 50);
    return () => clearTimeout(timer);
  }, [pathname, hash]);

  useReveal(pathname);

  return (
    <>
      <Header />
      <div
        className={`connection-status${connection.error ? " is-error" : ""}`}
        role="status"
        aria-live="polite"
        hidden={!connection.text}
      >
        {connection.text}
      </div>
      {pathname !== "/account" && <StatusMessage global />}
      <main>
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <ProductDialog />
    </>
  );
}

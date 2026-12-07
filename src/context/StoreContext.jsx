import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import { initialConnectionMessage, supabase } from "../lib/supabase";
import { fetchProductsByIds } from "../lib/catalog";
import { readCart, reportError, writeCart } from "../lib/utils";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const navigate = useNavigate();
  const productCache = useRef(new Map());

  const [user, setUser] = useState(null);
  const [recoveryFlow, setRecoveryFlow] = useState(false);
  const [cartState, setCartState] = useState(() => ({
    owner: "guest",
    items: readCart("guest"),
  }));
  const [favorites, setFavorites] = useState(() => new Set());
  const [message, setMessageState] = useState({ text: "", kind: "success" });
  const [connection, setConnection] = useState({
    text: initialConnectionMessage,
    error: false,
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [detailProduct, setDetailProduct] = useState(null);
  // Bumped after a successful order so catalogs and the account page refetch.
  const [dataVersion, setDataVersion] = useState(0);

  const userId = user?.id ?? null;
  const cart = cartState.items;

  const setMessage = useCallback((text, kind = "success") => {
    setMessageState({ text: text || "", kind });
  }, []);

  /* ---------- Auth ---------- */
  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") {
        setRecoveryFlow(true);
        setMessage("Choose a new password for your account.", "info");
      }
      setUser(session?.user ?? null);
    });
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error)
        setMessage(
          "Your session could not be restored. Please sign in again.",
          "error",
        );
      else setUser(data.session?.user ?? null);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [setMessage]);

  /* ---------- Cart: separate saved bag per guest / account ---------- */
  useEffect(() => {
    const owner = userId || "guest";
    setCartState((current) =>
      current.owner === owner ? current : { owner, items: readCart(owner) },
    );
  }, [userId]);

  useEffect(() => {
    writeCart(cartState.owner, cartState.items);
  }, [cartState]);

  const updateCart = useCallback((change) => {
    setCartState((current) => ({ ...current, items: change(current.items) }));
  }, []);

  const addCartItem = useCallback(
    (product) => {
      const stock = Number(product.stock_quantity);
      if (stock < 1) return;
      productCache.current.set(product.id, product);
      updateCart((items) => ({
        ...items,
        [product.id]: Math.min(50, Number(items[product.id] || 0) + 1, stock),
      }));
    },
    [updateCart],
  );

  const changeQuantity = useCallback(
    (productId, delta) => {
      const product = productCache.current.get(productId);
      updateCart((items) => {
        const current = Number(items[productId] || 0);
        const next = { ...items };
        if (delta > 0) {
          const stock = Number(product?.stock_quantity || 0);
          if (current >= 50 || current >= stock) return items;
          next[productId] = Math.min(current + 1, stock);
        } else if (current - 1 < 1) delete next[productId];
        else next[productId] = current - 1;
        return next;
      });
    },
    [updateCart],
  );

  const removeCartItem = useCallback(
    (productId) =>
      updateCart((items) => {
        const next = { ...items };
        delete next[productId];
        return next;
      }),
    [updateCart],
  );

  const clearCart = useCallback(() => updateCart(() => ({})), [updateCart]);

  const cartCount = useMemo(
    () => Object.values(cart).reduce((sum, qty) => sum + qty, 0),
    [cart],
  );

  /* Refreshes cart products from the store and returns visible rows. */
  const loadCartRows = useCallback(async () => {
    const ids = Object.keys(cart).filter((id) => Number(cart[id]) > 0);
    const cache = productCache.current;
    if (ids.length && supabase) {
      const products = await fetchProductsByIds(ids);
      const activeIds = new Set(products.map((product) => product.id));
      ids.filter((id) => !activeIds.has(id)).forEach((id) => cache.delete(id));
      products.forEach((product) =>
        cache.set(product.id, {
          ...product,
          categories: cache.get(product.id)?.categories || null,
        }),
      );
    }
    return ids
      .map((id) => ({ product: cache.get(id), quantity: Number(cart[id]) }))
      .filter((row) => row.product?.is_active);
  }, [cart]);

  const rememberProducts = useCallback((products) => {
    products.forEach((product) => productCache.current.set(product.id, product));
  }, []);

  /* ---------- Favourites ---------- */
  useEffect(() => {
    setFavorites(new Set());
    if (!supabase || !userId) return undefined;
    let cancelled = false;
    supabase
      .from("favorites")
      .select("product_id")
      .eq("user_id", userId)
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error)
          setMessage(
            `Your account information couldn’t be loaded. ${reportError(error)}`,
            "error",
          );
        else setFavorites(new Set((data || []).map((row) => row.product_id)));
      });
    return () => {
      cancelled = true;
    };
  }, [userId, dataVersion, setMessage]);

  const toggleFavorite = useCallback(
    async (productId) => {
      if (!supabase || !user) {
        setMessage("Sign in to save favourites to your account.", "info");
        if (!user) {
          setDetailProduct(null);
          navigate("/account#sign-in");
        }
        return;
      }
      const wasSaved = favorites.has(productId);
      const flip = (saved) =>
        setFavorites((previous) => {
          const next = new Set(previous);
          if (saved) next.add(productId);
          else next.delete(productId);
          return next;
        });
      flip(!wasSaved);
      try {
        const result = wasSaved
          ? await supabase
              .from("favorites")
              .delete()
              .eq("user_id", user.id)
              .eq("product_id", productId)
          : await supabase
              .from("favorites")
              .insert({ user_id: user.id, product_id: productId });
        if (result.error) throw result.error;
      } catch (error) {
        flip(wasSaved);
        setMessage(
          `Your favourites couldn’t be updated. ${reportError(error)}`,
          "error",
        );
      }
    },
    [user, favorites, navigate, setMessage],
  );

  /* ---------- UI ---------- */
  useEffect(() => {
    document.body.classList.toggle("cart-open", cartOpen);
  }, [cartOpen]);

  const value = {
    supabase,
    user,
    recoveryFlow,
    setRecoveryFlow,
    cart,
    cartCount,
    addCartItem,
    changeQuantity,
    removeCartItem,
    clearCart,
    loadCartRows,
    rememberProducts,
    favorites,
    toggleFavorite,
    message,
    setMessage,
    connection,
    setConnection,
    cartOpen,
    openCart: () => setCartOpen(true),
    closeCart: () => setCartOpen(false),
    detailProduct,
    openProduct: setDetailProduct,
    closeProduct: () => setDetailProduct(null),
    dataVersion,
    refreshData: () => setDataVersion((version) => version + 1),
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}

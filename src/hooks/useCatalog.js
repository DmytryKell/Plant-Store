import { useEffect, useState } from "react";
import { fetchCatalog } from "../lib/catalog";
import { reportError } from "../lib/utils";
import { useStore } from "../context/StoreContext";

/* Loads the product catalog for a page ("home" | "plants" | "care").
   status: "loading" | "ready" | "error" */
export function useCatalog(page) {
  const { rememberProducts, setConnection, dataVersion } = useStore();
  const [state, setState] = useState({
    status: "loading",
    products: [],
    categories: [],
  });

  useEffect(() => {
    let cancelled = false;
    setState((current) => ({ ...current, status: "loading" }));
    fetchCatalog({ featuredOnly: page === "home", page })
      .then(({ products, categories }) => {
        if (cancelled) return;
        rememberProducts(products);
        setConnection({ text: "", error: false });
        setState({ status: "ready", products, categories });
      })
      .catch((error) => {
        if (cancelled) return;
        setConnection({
          text: `We couldn’t load the catalog. ${reportError(error, "Please check the store connection and try again.")}`,
          error: true,
        });
        setState({ status: "error", products: [], categories: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [page, dataVersion, rememberProducts, setConnection]);

  return state;
}

import { ArrowUpRight, Heart, PackageCheck, PackageX, Sun } from "lucide-react";
import ProductImage from "./ProductImage";
import { useStore } from "../context/StoreContext";
import { money, productAvailability } from "../lib/utils";

export default function ProductCard({ product }) {
  const { favorites, toggleFavorite, openProduct } = useStore();
  const saved = favorites.has(product.id);
  const href = `#product-${encodeURIComponent(product.slug || product.id)}`;
  const open = (event) => {
    event.preventDefault();
    openProduct(product);
  };

  return (
    // Cards render after the page's reveal scan, so they start visible.
    <article className="product-card reveal is-visible" data-product-id={product.id}>
      <a className="product-visual" href={href} aria-label={`View ${product.name}`} onClick={open}>
        <ProductImage product={product} />
        <span className="product-tag">
          {product.categories?.name ||
            (product.product_type === "plant" ? "Indoor plants" : "Plant care")}
        </span>
      </a>
      <button
        type="button"
        className="favorite-toggle"
        aria-pressed={saved}
        aria-label={
          saved
            ? `Remove ${product.name} from favourites`
            : `Add ${product.name} to favourites`
        }
        onClick={(event) => {
          event.stopPropagation();
          toggleFavorite(product.id);
        }}
      >
        <Heart />
        {saved ? "Saved" : "Save"}
      </button>
      <div className="product-info">
        <div>
          <h3>{product.name}</h3>
          <p>{product.short_description || "Discover more about this product."}</p>
        </div>
        <strong className="price">{money(product.price)}</strong>
      </div>
      <div className="product-meta">
        <span className="product-care-facts">
          <Sun />
          {[product.light_requirement, product.care_level].filter(Boolean).join(" · ") ||
            product.product_type}
        </span>
        <span className="product-availability">
          {product.stock_quantity > 0 ? <PackageCheck /> : <PackageX />}
          {productAvailability(product)}
        </span>
        <a className="text-link" href={href} onClick={open}>
          View details
          <ArrowUpRight />
        </a>
      </div>
    </article>
  );
}

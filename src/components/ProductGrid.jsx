import ProductCard from "./ProductCard";

export default function ProductGrid({
  products,
  status = "ready",
  className = "product-grid",
  id,
  emptyText = "No products match those choices yet.",
}) {
  let content;
  if (status === "error")
    content = (
      <p className="empty-state">
        Products are temporarily unavailable. Please try again later.
      </p>
    );
  else if (status === "loading" && !products.length) content = null;
  else if (!products.length) content = <p className="empty-state">{emptyText}</p>;
  else content = products.map((product) => <ProductCard key={product.id} product={product} />);

  return (
    <div className={className} id={id}>
      {content}
    </div>
  );
}

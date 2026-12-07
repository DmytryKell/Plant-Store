import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Photo, Placeholder } from "./ProductImage";
import { useStore } from "../context/StoreContext";
import { money, productAvailability, productPhotos } from "../lib/utils";

function ProductDetail({ product }) {
  const { favorites, toggleFavorite, addCartItem, closeProduct, openCart } = useStore();
  const photos = productPhotos(product);
  const [active, setActive] = useState(0);
  const saved = favorites.has(product.id);

  return (
    <div className="product-detail-layout">
      <div className="product-gallery">
        <div className="product-detail-image">
          {photos.length ? (
            <Photo
              photo={photos[active]}
              placeholderClass="product-detail-placeholder"
              lazy={false}
            />
          ) : (
            <Placeholder
              className="product-detail-placeholder"
              purpose={`product-detail-${product.id}`}
            />
          )}
        </div>
        {photos.length > 1 && (
          <div className="gallery-thumbnails">
            {photos.map((photo, index) => (
              <button
                key={photo.src || photo.path}
                type="button"
                className="gallery-thumbnail"
                aria-label={`Show image ${index + 1}`}
                onClick={() => setActive(index)}
              >
                <Photo photo={photo} placeholderClass="gallery-thumb-placeholder" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="product-detail-copy">
        <p className="eyebrow">{product.categories?.name || "Verdant House"}</p>
        <h2>{product.name}</h2>
        <p className="detail-price">{money(product.price)}</p>
        <p>{product.description || product.short_description || "Details coming soon."}</p>
        <p className="product-availability">{productAvailability(product)}</p>
        {product.light_requirement && (
          <p className="detail-fact">Light: {product.light_requirement}</p>
        )}
        {product.watering_guide && (
          <p className="detail-fact">Watering: {product.watering_guide}</p>
        )}
        {product.care_level && <p className="detail-fact">Care level: {product.care_level}</p>}
        <div className="product-detail-actions">
          <button
            type="button"
            className="button button-primary"
            disabled={Number(product.stock_quantity) < 1}
            onClick={() => {
              addCartItem(product);
              closeProduct();
              openCart();
            }}
          >
            Add to bag
          </button>
          <button
            type="button"
            className="button button-outline"
            onClick={() => toggleFavorite(product.id)}
          >
            {saved ? "Saved to favourites" : "Save to favourites"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProductDialog() {
  const { detailProduct, closeProduct } = useStore();
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (detailProduct && !dialog.open) dialog.showModal();
    if (!detailProduct && dialog.open) dialog.close();
  }, [detailProduct]);

  return (
    <dialog
      ref={dialogRef}
      className="product-dialog"
      aria-label="Product details"
      onClose={closeProduct}
      onClick={(event) => {
        if (event.target === dialogRef.current) closeProduct();
      }}
    >
      <button
        type="button"
        className="icon-button product-dialog-close"
        aria-label="Close product details"
        onClick={closeProduct}
      >
        <X />
      </button>
      <div className="product-dialog-body">
        {detailProduct && <ProductDetail key={detailProduct.id} product={detailProduct} />}
      </div>
    </dialog>
  );
}

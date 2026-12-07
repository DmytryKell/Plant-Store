import { useState } from "react";
import { BUCKET, supabase } from "../lib/supabase";
import { productPhotos } from "../lib/utils";

export function Placeholder({
  className = "product-placeholder",
  purpose = "product-image",
}) {
  return (
    <div className={`placeholder ${className}`} data-image-purpose={purpose}>
      <span>
        IMAGE NOT AVAILABLE<small>Image not available</small>
      </span>
    </div>
  );
}

function StorageImage({ path, alt, placeholderClass }) {
  const [failed, setFailed] = useState(false);
  const url = supabase?.storage.from(BUCKET).getPublicUrl(path).data?.publicUrl;
  if (!url || failed) return <Placeholder className={placeholderClass} />;
  return (
    <img
      className="storage-image"
      src={url}
      alt={alt || "Plant shop product"}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

/* One photo: a bundled local file ({src}) or a Supabase Storage path ({path}). */
export function Photo({ photo, placeholderClass = "product-placeholder", lazy = true }) {
  if (photo.src)
    return (
      <img
        className="storage-image"
        src={photo.src}
        alt={photo.alt}
        loading={lazy ? "lazy" : undefined}
      />
    );
  return (
    <StorageImage
      key={photo.path}
      path={photo.path}
      alt={photo.alt}
      placeholderClass={placeholderClass}
    />
  );
}

export default function ProductImage({ product, placeholderClass = "product-placeholder" }) {
  const [first] = productPhotos(product);
  return (
    <div className="product-image-frame">
      {first ? (
        <Photo photo={first} placeholderClass={placeholderClass} />
      ) : (
        <Placeholder className={placeholderClass} purpose={`product-${product.id}`} />
      )}
    </div>
  );
}

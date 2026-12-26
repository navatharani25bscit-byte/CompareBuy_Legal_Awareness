import { useState, useEffect } from 'react';
import { getProductImage, FALLBACK_PRODUCT_IMAGE } from '../../utils/productImages.js';

export default function ProductImage({ productName, brand, category, className = '', size = 56 }) {
  const { src, fallback, alt } = getProductImage({ productName, brand, category });
  const [current, setCurrent] = useState(src);

  useEffect(() => {
    setCurrent(src);
  }, [src]);

  return (
    <img
      src={current}
      alt={alt}
      loading="lazy"
      width={size}
      height={size}
      className={`product-image ${className}`.trim()}
      onError={() => {
        if (current !== fallback) setCurrent(fallback);
        else if (current !== FALLBACK_PRODUCT_IMAGE) setCurrent(FALLBACK_PRODUCT_IMAGE);
      }}
      style={{ width: size, height: size }}
    />
  );
}

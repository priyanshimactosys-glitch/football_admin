import React, { useMemo, useEffect, useState } from "react";
import DOMPurify from "dompurify";
import { LazyLoadImage } from "react-lazy-load-image-component";
import "react-lazy-load-image-component/src/effects/blur.css";
import Images from "components/images";

const LazyImage = ({ alt = '', src, fallbackSrc, ...props }) => {
  const sanitizedSrc = useMemo(() => DOMPurify.sanitize(src), [src]);
  const sanitizedFallback = useMemo(() => DOMPurify.sanitize(fallbackSrc), [fallbackSrc]);

  const [finalSrc, setFinalSrc] = useState(sanitizedSrc);

  useEffect(() => {
    if (!sanitizedFallback) {
      // No fallback provided, use src directly
      setFinalSrc(sanitizedSrc);
      return;
    }

    // If fallback is provided, try loading the main src first
    if (sanitizedSrc && sanitizedSrc.trim()) {
      const img = new Image();
      img.onload = () => setFinalSrc(sanitizedSrc);
      img.onerror = () => {
        console.warn("Image failed to load:", sanitizedSrc);
        setFinalSrc(sanitizedFallback);
      };
      img.src = sanitizedSrc;
    } else {
      setFinalSrc(sanitizedFallback);
    }
  }, [sanitizedSrc, sanitizedFallback]);

  return (
    <LazyLoadImage
      alt={alt}
      src={finalSrc}
      decoding="async"
      loading="lazy"
      fetchpriority="auto"
      {...props}
    />
  );
};

export default LazyImage;
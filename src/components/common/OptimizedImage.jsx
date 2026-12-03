import React, { useState, useEffect } from "react";
import { getThumbnailUrl } from "@/utils/imageHelper";

const OptimizedImage = ({
  src,
  fallback,
  alt = "",
  className = "",
  width = 400,
  height,
  quality = 75,
  isThumbnail = true,
  loading = "lazy",
  decoding = "async",
  ...rest
}) => {
  const [currentSrc, setCurrentSrc] = useState(() => {
    if (!src) return fallback || "";
    return isThumbnail ? getThumbnailUrl(src, { width, height, quality }) : src;
  });
  const [hasTriedOriginal, setHasTriedOriginal] = useState(false);

  useEffect(() => {
    if (!src) {
      setCurrentSrc(fallback || "");
      return;
    }
    const targetSrc = isThumbnail
      ? getThumbnailUrl(src, { width, height, quality })
      : src;
    setCurrentSrc(targetSrc);
    setHasTriedOriginal(false);
  }, [src, isThumbnail, width, height, quality, fallback]);

  const handleError = () => {
    // If the thumbnail proxy fails, fall back to the raw original source
    if (isThumbnail && !hasTriedOriginal && src && currentSrc !== src) {
      setHasTriedOriginal(true);
      setCurrentSrc(src);
      return;
    }
    // If original also fails or isn't available, use fallback
    if (fallback && currentSrc !== fallback) {
      setCurrentSrc(fallback);
    }
  };

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading={loading}
      decoding={decoding}
      onError={handleError}
      className={className}
      {...rest}
    />
  );
};

export default OptimizedImage;

import React, { useEffect, useState } from "react";
import { api } from "@/api/axios";

/**
 * Normalize an ad redirect link so external domains without protocol still open properly.
 */
export const normalizeAdLink = (link) => {
  if (!link || typeof link !== "string") return "";
  const trimmed = link.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("/")) {
    return trimmed;
  }
  return `https://${trimmed}`;
};

/**
 * Fetch active advertisements from the backend API.
 * Highlighted ads are returned first.
 */
export const useAdvertisements = ({ category = null, highlightedOnly = false } = {}) => {
  const [ads, setAds] = useState([]);

  useEffect(() => {
    let isMounted = true;

    const fetchAds = async () => {
      try {
        const params = { type: "ad" };
        if (category) params.category = category;
        if (highlightedOnly) params.highlighted = 1;

        const res = await api.get("/advertisements", { params });
        const list = Array.isArray(res?.data?.data) ? res.data.data : [];
        const sorted = [...list].sort(
          (a, b) => Number(Boolean(b.is_highlighted)) - Number(Boolean(a.is_highlighted))
        );
        if (isMounted) {
          setAds(sorted);
        }
      } catch (err) {
        console.error("Failed to fetch advertisements:", err);
      }
    };

    fetchAds();
    return () => {
      isMounted = false;
    };
  }, [category, highlightedOnly]);

  return ads;
};

/**
 * Displays ads in a 2-column grid on desktop and 1-column (1 by 1) on mobile.
 * Renders nothing when there are no active ads.
 */
const AdsGrid = ({ ads = [], className = "my-6" }) => {
  if (!ads || ads.length === 0) return null;

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${className}`}>
      {ads.map((ad) => {
        const href = normalizeAdLink(ad.link);
        const card = (
          <div className="relative w-full overflow-hidden rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 bg-white border border-gray-100">
            <img
              src={ad.image_url}
              alt={ad.title || "Advertisement"}
              className="w-full h-56 sm:h-52 object-cover block"
              loading="lazy"
            />
          </div>
        );

        return href ? (
          <a
            key={ad.id}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full"
            aria-label={ad.title || "Advertisement"}
          >
            {card}
          </a>
        ) : (
          <div key={ad.id} className="w-full">
            {card}
          </div>
        );
      })}
    </div>
  );
};

export const InlineAdCard = ({ ad, isHomeGrid = false }) => {
  const href = normalizeAdLink(ad.link);
  const spanClass = isHomeGrid ? "col-span-2" : "md:col-span-2";

  const card = (
    <div className="relative w-full h-56 md:h-70 overflow-hidden rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 bg-white border border-gray-100">
      <img
        src={ad.image_url}
        alt={ad.title || "Advertisement"}
        className="w-full h-full object-cover block"
        loading="lazy"
      />
    </div>
  );

  return href ? (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`block w-full md:h-full ${spanClass}`}
      aria-label={ad.title || "Advertisement"}
    >
      {card}
    </a>
  ) : (
    <div className={`w-full md:h-full ${spanClass}`}>{card}</div>
  );
};

/**
 * Renders items and ads inside a single unified CSS grid so ads sit cleanly
 * next to products on desktop (no orphan rows) and 1-by-1 on mobile.
 */
export const ChunkedProductGrid = ({
  items = [],
  chunkSize = 10,
  ads = [],
  hasMore = false,
  isHomeGrid = false,
  gridClassName = "",
  renderItem,
}) => {
  if (!items || items.length === 0) return null;

  const elements = [];
  items.forEach((item, index) => {
    elements.push(renderItem(item, index));

    const isBoundary = (index + 1) % chunkSize === 0;
    const isLastItem = index === items.length - 1;

    if (isBoundary) {
      const batchIdx = (index + 1) / chunkSize - 1;
      const batchAds = ads.slice(batchIdx * 2, batchIdx * 2 + 2);
      batchAds.forEach((ad) => {
        elements.push(
          <InlineAdCard key={`ad-batch-${batchIdx}-${ad.id}`} ad={ad} isHomeGrid={isHomeGrid} />
        );
      });
    }

    if (isLastItem && !hasMore) {
      const fullBatches = Math.floor(items.length / chunkSize);
      const trailingAds = ads.slice(fullBatches * 2);
      trailingAds.forEach((ad) => {
        elements.push(
          <InlineAdCard key={`ad-trail-${ad.id}`} ad={ad} isHomeGrid={isHomeGrid} />
        );
      });
    }
  });

  return <div className={gridClassName}>{elements}</div>;
};

export default AdsGrid;

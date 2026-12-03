import React, { useState } from "react";
import { Card, CardContent, Skeleton } from "@mui/material";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import SpeedIcon from "@mui/icons-material/Speed";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import { red } from "@mui/material/colors";
import { useNavigate } from "react-router-dom";
import IMAGES from "../../utils/images";
import OptimizedImage from "./OptimizedImage";
import { api } from "@/api/axios";
import { ChunkedProductGrid, useAdvertisements } from "./AdsGrid";

const formatPrice = (price) => {
  if (!price && price !== 0) return "Price on request";
  const cleanStr = String(price).replace(/₹|,/g, "").trim();
  const num = parseFloat(cleanStr);
  if (isNaN(num)) return `₹ ${price}`;
  return `₹ ${num.toLocaleString("en-IN")}`;
};

const formatDate = (dateStr) => {
  if (!dateStr) return "Today";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return String(dateStr);
    const now = new Date();
    const diffDays = Math.floor((now - d) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  } catch {
    return "Today";
  }
};

const BikeCard = ({ item }) => {
  const navigate = useNavigate();
  const [isFavorite, setIsFavorite] = useState(item.wishlist || false);
  const [favLoading, setFavLoading] = useState(false);

  const handleCardClick = () => {
    navigate(`/bike/${item.action_slug}`);
  };

  const handleFavoriteClick = async (e) => {
    e.stopPropagation();
    if (favLoading) return;
    try {
      setFavLoading(true);
      if (isFavorite) {
        await api.delete("/wishlist", { data: { type: "bike", id: item.id } });
        setIsFavorite(false);
      } else {
        await api.post("/wishlist", { type: "bike", id: item.id });
        setIsFavorite(true);
      }
    } catch (err) {
      console.error("Failed to update wishlist:", err);
    } finally {
      setFavLoading(false);
    }
  };

  const getLocation = () => {
    if (item.address && typeof item.address === "string" && item.address.trim()) {
      return item.address.trim();
    }
    if (item.location && typeof item.location === "string" && item.location.trim()) {
      return item.location.trim();
    }
    const parts = [item.locality, item.city, item.district, item.state].filter(Boolean);
    return parts.length > 0 ? parts.join(", ") : "Location not specified";
  };

  const getSubtitle = () => {
    const parts = [];
    if (item.year) parts.push(item.year);
    const km = item.kilometers || item.kilometers_driven;
    if (km) {
      const numKm = parseFloat(String(km).replace(/,/g, ""));
      parts.push(!isNaN(numKm) ? `${numKm.toLocaleString("en-IN")} km` : `${km} km`);
    }
    return parts.length > 0
      ? parts.join(" - ")
      : [item.brand || item.brand_name, item.model].filter(Boolean).join(" ");
  };

  return (
    <>
      {/* Mobile View - OLX Style Horizontal Card */}
      <div
        onClick={handleCardClick}
        className="block md:hidden w-full bg-white rounded-xl border border-gray-200/90 shadow-xs hover:shadow-md cursor-pointer transition-all duration-200 overflow-hidden p-2.5"
      >
        <div className="flex flex-row gap-3 items-center">
          {/* Left: Image Container (without active badge, increased height) */}
          <div className="w-[130px] sm:w-[150px] h-[115px] sm:h-[125px] shrink-0 relative rounded-lg overflow-hidden bg-gray-100">
            <OptimizedImage
              src={item.image_url}
              fallback={IMAGES.placeholderimg}
              alt={item.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Right: Details (Title on Top, Subtitle, Price, Location with icon & Date) */}
          <div className="flex-1 flex flex-col justify-between min-h-[115px] sm:min-h-[125px] py-0.5 min-w-0 pr-1">
            <div>
              {/* Title */}
              <div className="text-sm sm:text-base font-bold text-gray-900 line-clamp-1 leading-snug tracking-tight" title={item.title}>
                {item.title}
              </div>
              {/* Year - Km Driven */}
              <div className="text-xs text-gray-600 font-normal mt-0.5 truncate">
                {getSubtitle()}
              </div>
              {/* Description (2 lines) */}
              {item.description && (
                <p className="text-xs text-gray-500 line-clamp-2 mt-0.5 leading-snug">
                  {item.description}
                </p>
              )}
              {/* Price */}
              <div className="text-base sm:text-lg font-bold text-gray-900 tracking-tight leading-tight mt-1">
                {formatPrice(item.price)}
              </div>
            </div>

            {/* Below the Price: Location with Icon & Date */}
            <div className="flex items-center justify-between text-xs text-gray-500 mt-2 pt-1 border-t border-gray-100">
              <div className="flex items-center gap-0.5 min-w-0 max-w-[65%]">
                <LocationOnIcon sx={{ fontSize: 13, color: red[500] }} className="shrink-0" />
                <span className="truncate text-gray-600 font-normal" title={getLocation()}>
                  {getLocation()}
                </span>
              </div>
              <span className="shrink-0 text-[11px] text-gray-400">
                {formatDate(item.created_at || item.post_date || item.post_year || item.year)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop View - Standard Vertical Grid Card */}
      <Card
        onClick={handleCardClick}
        className="hidden md:block max-w-[275px] w-full rounded-lg shadow-md overflow-hidden hover:shadow-lg mx-auto cursor-pointer"
      >
        <div className="relative">
          <OptimizedImage
            src={item.image_url}
            fallback={IMAGES.placeholderimg}
            alt={item.title}
            className="w-full h-36 object-cover"
          />
          <button
            type="button"
            onClick={handleFavoriteClick}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center transition-colors z-10 cursor-pointer"
            aria-label="Wishlist"
          >
            {isFavorite ? (
              <FavoriteIcon sx={{ fontSize: 16, color: "#ef4444" }} />
            ) : (
              <FavoriteBorderIcon sx={{ fontSize: 16, color: "#ffffff" }} />
            )}
          </button>
        </div>

        <CardContent className="p-3">
          <h3 className="font-bold text-lg line-clamp-1" title={item.title}>
            {item.title}
          </h3>

          <div className="flex items-center text-sm text-gray-500 mt-1">
            <LocationOnIcon sx={{ color: red[500], fontSize: 16 }} className="mr-0.5" />
            <span className="truncate">
              {item.district}, {item.state}
            </span>
          </div>

          {/* Additional bike info */}
          <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
            {item.brand !== null ? (
              <div className="flex items-center">
                <SpeedIcon sx={{ fontSize: 14, marginRight: 0.5 }} />
                <span>{item.brand}</span>
              </div>
            ) : (
              <div className="flex items-center">
                <SpeedIcon sx={{ fontSize: 14, marginRight: 0.5 }} />
                <span>{item.brand_name}</span>
              </div>
            )}
            {item.kilometers && (
              <div className="flex items-center">
                <SpeedIcon sx={{ fontSize: 14, marginRight: 0.5 }} />
                <span>{item.kilometers} km</span>
              </div>
            )}
          </div>

          <div className="mt-3 pt-3 border-t border-gray-200 flex justify-between items-center">
            {item.year && (
              <div className="flex items-center">
                <CalendarTodayIcon sx={{ fontSize: 14, marginRight: 0.5 }} />
                <span>{item.year}</span>
              </div>
            )}
            <span className="font-bold text-lg text-black">
              {formatPrice(item.price)}
            </span>
          </div>
        </CardContent>
      </Card>
    </>
  );
};

const SkeletonCard = () => (
  <>
    {/* Mobile Skeleton */}
    <div className="block md:hidden w-full bg-white rounded-xl border border-gray-200 p-2.5 shadow-xs">
      <div className="flex flex-row gap-3 items-center">
        <Skeleton variant="rectangular" width={130} height={115} className="rounded-lg shrink-0" />
        <div className="flex-1 flex flex-col justify-between py-1">
          <div>
            <Skeleton variant="text" width="55%" height={24} />
            <Skeleton variant="text" width="40%" height={16} />
            <Skeleton variant="text" width="80%" height={20} />
          </div>
          <div className="flex justify-between items-center mt-2">
            <Skeleton variant="text" width="35%" height={16} />
            <Skeleton variant="text" width="20%" height={16} />
          </div>
        </div>
      </div>
    </div>

    {/* Desktop Skeleton */}
    <Card className="hidden md:block max-w-[275px] w-full rounded-lg shadow-md mx-auto">
      <Skeleton variant="rectangular" width="100%" height={140} />
      <CardContent>
        <Skeleton variant="text" width="60%" height={24} />
        <Skeleton variant="text" width="80%" height={20} />
        <Skeleton variant="text" width="40%" height={20} />
        <Skeleton variant="text" width="60%" height={20} />
        <Skeleton variant="text" width="50%" height={20} />
      </CardContent>
    </Card>
  </>
);

const BikeListingGrid = ({ bikes = [], loading = false }) => {
  const skeletonCount = 6;
  const ads = useAdvertisements({ category: "bike" });
  const gridClassName =
    "flex flex-col gap-3 w-full md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 md:gap-4 justify-items-center";

  return (
    <div className="container mx-auto px-2 sm:px-4 py-4 md:py-8 pt-[10px]">
      {loading ? (
        <div className={gridClassName}>
          {Array.from({ length: skeletonCount }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      ) : (
        <ChunkedProductGrid
          items={bikes}
          chunkSize={10}
          ads={ads}
          gridClassName={gridClassName}
          renderItem={(item) => <BikeCard key={item.id} item={item} />}
        />
      )}

      {/* Show message when no bikes found */}
      {!loading && bikes.length === 0 && (
        <div className="text-center py-8">
          <div className="text-gray-500 text-lg">No bikes found</div>
          <div className="text-gray-400 text-sm mt-2">
            Try adjusting your search filters or location
          </div>
        </div>
      )}
    </div>
  );
};

export default BikeListingGrid;
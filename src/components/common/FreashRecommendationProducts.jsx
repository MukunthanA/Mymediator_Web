// Updated FreashRecommendationProducts component using your LoadMoreButton

import { Card, CardContent } from "@mui/material";
import SquareFootIcon from "@mui/icons-material/SquareFoot";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import BedIcon from "@mui/icons-material/Bed";
import TwoWheelerIcon from "@mui/icons-material/TwoWheeler";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import DevicesIcon from "@mui/icons-material/Devices";
import CompassCalibrationOutlinedIcon from "@mui/icons-material/CompassCalibrationOutlined";
import SpeedIcon from "@mui/icons-material/Speed";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import { red } from "@mui/material/colors";
import { useMediaQuery } from "react-responsive";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/api/axios";
import { toast } from "react-toastify";
import IMAGES from "@/utils/images";
import OptimizedImage from "./OptimizedImage";
import LoadMoreButton from "@/components/common/LoadMoreButton"; // Your existing component
import { InlineAdCard, useAdvertisements } from "@/components/common/AdsGrid";

const PropertyCard = ({ item, category }) => {
  const isMobile = useMediaQuery({ maxWidth: 767 });
  const navigate = useNavigate();

  const handleClick = () => {
    switch (category) {
      case "property":
        navigate(`/properties/${item.action_slug || item.id}`);
        break;
      case "bike":
        navigate(`/bike/${item.action_slug || item.id}`);
        break;
      case "car":
        navigate(`/car/${item.action_slug || item.id}`);
        break;
      case "electronics":
        navigate(`/electronic/${item.action_slug || item.id}`);
        break;
      default:
        console.warn("Unknown category:", category);
    }
  };

  const formatPrice = (price) => {
    if (!price && price !== 0) return "Price on request";

    const cleanStr = String(price).replace(/₹|,/g, "").trim();
    const numPrice = parseFloat(cleanStr);

    if (Number.isNaN(numPrice)) {
      return price ? `₹ ${price}` : "Price on request";
    }

    return `₹ ${numPrice.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;
  };

  const getLocation = () => {
    if (item.address && typeof item.address === "string" && item.address.trim()) {
      return item.address.trim();
    }
    const parts = [item.city, item.district, item.state].filter(Boolean);
    return parts.join(", ") || "Location not specified";
  };

  const getFallbackImage = () => {
    switch (category) {
      case "property":
        return IMAGES.property1;
      case "bike":
        return IMAGES.bike1;
      case "car":
        return IMAGES.car1;
      case "electronics":
        return IMAGES.mac1;
      default:
        return IMAGES.propertybanner1;
    }
  };

  return (
    <Card
      className="w-full max-w-full sm:max-w-[275px] rounded-lg shadow-md overflow-hidden hover:shadow-lg mx-auto cursor-pointer transition-shadow duration-200 flex flex-col justify-between"
      onClick={handleClick}
    >
      <div className="relative">
        <OptimizedImage
          src={item.image_url}
          fallback={getFallbackImage()}
          alt={item.title || item.property_name}
          className="w-full h-32 sm:h-36 object-cover"
        />
        <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2">
          <span className="bg-blue-900/90 text-white px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[10px] sm:text-xs font-medium capitalize">
            {item.subcategory || category}
          </span>
        </div>
        {item.status === "sold" && (
          <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2">
            <span className="bg-red-600 text-white px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[10px] sm:text-xs font-medium">
              Sold
            </span>
          </div>
        )}
      </div>

      <CardContent className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between">
        <div>
          <h3
            className="font-bold text-sm sm:text-base truncate"
            title={item.title || item.property_name}
          >
            {item.title || item.property_name}
          </h3>

          <div
            className="flex items-center text-xs sm:text-sm text-gray-500 mt-1 min-w-0"
            title={getLocation()}
          >
            <LocationOnIcon sx={{ color: red[500], fontSize: 15 }} className="shrink-0" />
            <span className="truncate ml-1">{getLocation()}</span>
          </div>
        </div>



        {category === "property" &&
          (() => {
            const area =
              item.super_builtup_area ||
              item.plot_area ||
              item.builtup_area ||
              item.carpet_area ||
              item.sqft;
            const direction = item.building_direction || item.direction;
            if (!area && !direction) return null;

            return (
              <div className="flex items-center mt-2 space-x-2 text-xs sm:text-sm text-gray-600 min-w-0">
                {area && (
                  <div
                    className="flex items-center min-w-0 truncate max-w-[90px] sm:max-w-[110px] text-xs"
                    title={`${area} Sq.ft`}
                  >
                    <SquareFootIcon style={{ fontSize: 13 }} className="shrink-0" />
                    <span className="ml-0.5 truncate">{area} Sq.ft</span>
                  </div>
                )}
                {direction && (
                  <div
                    className="flex items-center min-w-0 truncate max-w-[90px] sm:max-w-[110px] text-xs"
                    title={direction}
                  >
                    <CompassCalibrationOutlinedIcon style={{ fontSize: 13 }} className="shrink-0" />
                    <span className="ml-0.5 truncate">{direction}</span>
                  </div>
                )}
              </div>
            );
          })()}

        {(category === "bike" || category === "car") && (
          <div className="flex items-center mt-2 space-x-2 text-xs sm:text-sm text-gray-600 flex-wrap gap-1">
            {item.brand && (
              <span className="font-medium truncate max-w-[80px] sm:max-w-[120px] overflow-hidden whitespace-nowrap text-xs">
                {item.brand}
              </span>
            )}

            {item.kilometers && (
              <div className="flex items-center text-xs">
                <SpeedIcon style={{ fontSize: 13 }} />
                <span className="ml-0.5">{item.kilometers}k km</span>
              </div>
            )}
          </div>
        )}

        {category === "electronics" && (
          <div className="flex items-center mt-2 space-x-2 text-xs sm:text-sm text-gray-600">
            {item.brand && (
              <span className="font-medium truncate max-w-[70px] overflow-hidden whitespace-nowrap text-xs">
                {item.brand}
              </span>
            )}
            {item.subcategory && (
              <div className="flex items-center truncate max-w-[90px] overflow-hidden whitespace-nowrap text-xs">
                <DevicesIcon style={{ fontSize: 13 }} />
                <span className="ml-0.5 truncate">{item.subcategory}</span>
              </div>
            )}
          </div>
        )}

        <div className="mt-2.5 pt-2 border-t border-gray-100 flex justify-between items-center">
          {item.year && (
            <div className="flex items-center text-gray-500 text-xs">
              <CalendarTodayIcon style={{ fontSize: 12 }} />
              <span className="ml-1">{item.year}</span>
            </div>
          )}
          <span className="font-bold text-sm sm:text-base text-gray-900 ml-auto">
            {formatPrice(item.price || item.amount)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
};

const FreashRecommendationProducts = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [hasMoreData, setHasMoreData] = useState(false);
  const [error, setError] = useState(null);
  const isMobile = useMediaQuery({ maxWidth: 767 });
  const adThreshold = isMobile ? 8 : 10;
  const ads = useAdvertisements();

  // ✅ Helper function
  const getLocationFromStorage = () => {
    try {
      const selectedLocationStr = localStorage.getItem("selectedLocation");

      if (!selectedLocationStr) {
        return null;
      }

      const selectedLocation = JSON.parse(selectedLocationStr);

      if (!selectedLocation.latitude || !selectedLocation.longitude) {
        return null;
      }

      return {
        latitude: parseFloat(selectedLocation.latitude),
        longitude: parseFloat(selectedLocation.longitude),
      };
    } catch (error) {
      console.error("Error reading selectedLocation from localStorage:", error);
      return null;
    }
  };

  // Fetch listings from API
  const fetchListings = async (page = 1, loadMore = false) => {
    if (loadMore) setLoadingMore(true);
    else setLoading(true);

    setError(null);

    try {
      // Get location from localStorage
      const location = getLocationFromStorage();
      // Build query params
      const params = { page };
      if (location) {
        params.latitude = location.latitude;
        params.longitude = location.longitude;
      }
      // const response = await api.get(`/all-listings?page=${page}`);
        const response = await api.get("/all-listings", { params });
      const result = response.data?.data;

      if (result) {
        const newListings = result.data || [];

        setListings((prev) =>
          page === 1 ? newListings : [...prev, ...newListings]
        );

        setCurrentPage(result.current_page || page);
        setLastPage(result.last_page || 1);
        setTotal(result.total || 0);
        setHasMoreData(
          result.next_page_url !== null &&
            result.current_page < result.last_page &&
            newListings.length > 0
        );

        console.log(
          `✅ Loaded ${newListings.length} listings from page ${page}`
        );
      } else {
        throw new Error("Invalid response format");
      }
    } catch (err) {
      console.error("❌ Failed to fetch listings:", err);
      setError(err.message || "Failed to load listings");

      if (page === 1) {
        setListings([]);
      }
      setHasMoreData(false);

      if (page === 1 || !err.response) {
        toast.error("Failed to load fresh recommendations");
      }
    } finally {
      if (loadMore) setLoadingMore(false);
      else setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings(1);
  }, []);

  const handleLoadMore = () => {
    if (hasMoreData && !loadingMore && currentPage < lastPage) {
      fetchListings(currentPage + 1, true);
    }
  };

  const handleRetry = () => {
    setListings([]);
    setCurrentPage(1);
    fetchListings(1);
  };

  // Loading skeleton component
  const LoadingSkeleton = ({ count = 10 }) => (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-4 justify-items-center">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="w-full max-w-full sm:max-w-[275px]">
          <div className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
            <div className="h-32 sm:h-36 bg-gray-200"></div>
            <div className="p-2.5 sm:p-3">
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2 mb-3"></div>
              <div className="flex justify-between items-center pt-2 sm:pt-3 border-t border-gray-200">
                <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="container mx-auto px-1 sm:px-4 py-6 sm:py-10 pt-[10px]">
      {loading ? (
        <LoadingSkeleton />
      ) : error && listings.length === 0 ? (
        <div className="text-center py-12">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
            <h3 className="text-lg font-medium text-red-800 mb-2">
              Please Select your Location  and reload
            </h3>
            {/* <p className="text-red-600 mb-4">{error}</p> */}
            <button
              onClick={handleRetry}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      ) : listings.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">
            No listings available at the moment.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-4 justify-items-center">
            {listings.map((item, index) => {
              const els = [
                <PropertyCard
                  key={`${item.type}-${item.id}`}
                  item={item}
                  category={item.type}
                />,
              ];

              const isFirstBatch = index + 1 === adThreshold;
              const isNextTenBoundary =
                index + 1 > adThreshold &&
                (index + 1 - adThreshold) % 10 === 0;
              const isLastItem = index === listings.length - 1;

              if (isFirstBatch) {
                ads.slice(0, 2).forEach((ad) => {
                  els.push(
                    <InlineAdCard
                      key={`home-ad-0-${ad.id}`}
                      ad={ad}
                      isHomeGrid
                    />
                  );
                });
              } else if (isNextTenBoundary) {
                const batchIdx = (index + 1 - adThreshold) / 10;
                ads.slice(batchIdx * 2, batchIdx * 2 + 2).forEach((ad) => {
                  els.push(
                    <InlineAdCard
                      key={`home-ad-${batchIdx}-${ad.id}`}
                      ad={ad}
                      isHomeGrid
                    />
                  );
                });
              }

              if (isLastItem && !hasMoreData) {
                const shownBatches =
                  listings.length >= adThreshold
                    ? 1 + Math.floor((listings.length - adThreshold) / 10)
                    : 0;
                ads.slice(shownBatches * 2).forEach((ad) => {
                  els.push(
                    <InlineAdCard
                      key={`home-ad-trail-${ad.id}`}
                      ad={ad}
                      isHomeGrid
                    />
                  );
                });
              }

              return els;
            })}
          </div>

          {/* Using your LoadMoreButton component */}
          {hasMoreData && (
            <LoadMoreButton
              onClick={handleLoadMore}
              loading={loadingMore}
              disabled={!hasMoreData}
              loadingText="Loading ..."
              // buttonText={`Load More (${total - listings.length} remaining)`}
              buttonText="Load More"
              className="mt-8"
            />
          )}

          {/* Stats */}
          <div className="text-center mt-4 text-gray-600 text-sm">
            Showing {listings.length} of {total} listings
          </div>

          {/* End message */}
          {!hasMoreData && listings.length > 0 && (
            <div className="text-center mt-4 text-gray-500 text-sm">
              🎉 You've seen all available listings!
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default FreashRecommendationProducts;
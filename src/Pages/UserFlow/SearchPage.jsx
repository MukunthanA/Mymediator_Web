import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Card, CardContent } from "@mui/material";
import SquareFootIcon from "@mui/icons-material/SquareFoot";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import BedIcon from "@mui/icons-material/Bed";
import DevicesIcon from "@mui/icons-material/Devices";
import SpeedIcon from "@mui/icons-material/Speed";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import { red } from "@mui/material/colors";
import { useMediaQuery } from "react-responsive";
import IMAGES from "@/utils/images";
import OptimizedImage from "@/components/common/OptimizedImage";
import { useNavigate as useNavForCard } from "react-router-dom";
import { api } from "../../api/axios";
import { ChevronLeft, ChevronRight } from "lucide-react";

const useQueryParams = () => new URLSearchParams(useLocation().search);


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

const SearchLoadingSkeleton = ({ count = 10 }) => (
  <div className="mt-4 flex flex-col gap-3 w-full sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 md:gap-4 justify-items-center">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="w-full max-w-[275px]">
        {/* Mobile Skeleton */}
        <div className="block sm:hidden w-full bg-white rounded-xl border border-gray-200 p-2.5 shadow-xs">
          <div className="flex flex-row gap-3 items-center">
            <div className="w-[130px] h-[115px] bg-gray-200 rounded-lg shrink-0 animate-pulse" />
            <div className="flex-1 flex flex-col justify-between py-1 animate-pulse">
              <div className="space-y-1.5">
                <div className="h-4 bg-gray-200 rounded w-3/5" />
                <div className="h-3 bg-gray-200 rounded w-2/5" />
                <div className="h-3.5 bg-gray-200 rounded w-4/5" />
              </div>
              <div className="flex justify-between items-center mt-2">
                <div className="h-3 bg-gray-200 rounded w-1/3" />
                <div className="h-3 bg-gray-200 rounded w-1/5" />
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Skeleton */}
        <div className="hidden sm:block w-full">
          <div className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
            <div className="h-36 bg-gray-200" />
            <div className="p-3 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-3/4" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
              <div className="h-3 bg-gray-200 rounded w-2/3" />
              <div className="mt-3 pt-3 border-t border-gray-200 flex justify-between items-center">
                <div className="h-3 bg-gray-200 rounded w-1/4" />
                <div className="h-4 bg-gray-200 rounded w-1/3" />
              </div>
            </div>
          </div>
        </div>
      </div>
    ))}
  </div>
);

// Card component
const PropertyCard = ({ item, category: rawCategory }) => {
  const navigate = useNavForCard();

  const category = (() => {
    const c = rawCategory || item?.type;
    if (c === "electronics" || c === "electronic") return "electronics";
    return c;
  })();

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

    // Clean any existing commas, currency symbols, and extra spaces
    const cleanStr = String(price).replace(/₹|,/g, "").trim();
    const numPrice = parseFloat(cleanStr);

    if (Number.isNaN(numPrice)) {
      return price ? `₹ ${price}` : "Price on request";
    }

    // Format properly using Indian numbering system (e.g. ₹ 12,447, ₹ 1,50,000)
    const formatted = numPrice.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });

    return `₹ ${formatted}`;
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

  const getRawPrice = () => {
    if (item.price && parseFloat(String(item.price).replace(/,/g, "")) > 0) {
      return item.price;
    }
    if (item.amount && parseFloat(String(item.amount).replace(/,/g, "")) > 0) {
      return item.amount;
    }
    return item.price || item.amount;
  };

  const displayPrice = formatPrice(getRawPrice());

  const getSubtitle = () => {
    if (category === "property") {
      const parts = [];
      const bhk = item.bhk || item.bedrooms;
      if (bhk) parts.push(String(bhk).toLowerCase().includes("bhk") ? bhk : `${bhk} BHK`);
      const area = item.plot_area || item.super_builtup_area;
      if (area) {
        const numArea = parseFloat(String(area).replace(/,/g, ""));
        parts.push(!isNaN(numArea) ? `${numArea.toLocaleString("en-IN")} Sq.ft` : `${area} Sq.ft`);
      }
      return parts.length > 0 ? parts.join(" - ") : item.subcategory || "Property";
    }
    if (category === "bike" || category === "car") {
      const parts = [];
      if (item.year) parts.push(item.year);
      const km = item.kilometers || item.kilometers_driven;
      if (km) {
        const numKm = parseFloat(String(km).replace(/,/g, ""));
        parts.push(!isNaN(numKm) ? `${numKm.toLocaleString("en-IN")} km` : `${km} km`);
      }
      return parts.length > 0 ? parts.join(" - ") : item.brand || category;
    }
    if (category === "electronics") {
      const parts = [];
      if (item.brand) parts.push(item.brand);
      if (item.model) parts.push(item.model);
      else if (item.subcategory) parts.push(item.subcategory);
      return parts.length > 0 ? parts.join(" - ") : item.subcategory || "Electronics";
    }
    return item.subcategory || "";
  };

  const displayTitle = item.title || item.property_name;

  return (
    <>
      {/* Mobile View - OLX Style Horizontal Card */}
      <div
        onClick={handleClick}
        className="block sm:hidden w-full bg-white rounded-xl border border-gray-200/90 shadow-xs hover:shadow-md cursor-pointer transition-all duration-200 overflow-hidden p-2.5"
      >
        <div className="flex flex-row gap-3 items-center">
          {/* Left: Image Container (increased height) */}
          <div className="w-[130px] sm:w-[150px] h-[115px] sm:h-[125px] shrink-0 relative rounded-lg overflow-hidden bg-gray-100">
            <OptimizedImage
              src={item.image_url}
              alt={displayTitle}
              className="w-full h-full object-cover"
              fallbackSrc={getFallbackImage()}
            />
          </div>

          {/* Right: Details (Title on Top, Subtitle, Price, Location with icon & Date) */}
          <div className="flex-1 flex flex-col justify-between min-h-[115px] sm:min-h-[125px] py-0.5 min-w-0 pr-1">
            <div>
              {/* Title */}
              <div className="text-sm font-bold text-gray-900 line-clamp-1 leading-snug tracking-tight" title={displayTitle}>
                {displayTitle}
              </div>
              {/* Subtitle */}
              <div className="text-xs text-gray-600 font-normal mt-0.5 truncate">
                {getSubtitle()}
              </div>
              {/* Price */}
              <div className="text-base font-bold text-gray-900 tracking-tight leading-tight mt-1">
                {displayPrice}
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
        className="hidden sm:block max-w-[275px] w-full rounded-lg shadow-md overflow-hidden hover:shadow-lg mx-auto cursor-pointer transition-shadow duration-200"
        onClick={handleClick}
      >
        <div className="relative">
          <OptimizedImage
            src={item.image_url}
            alt={displayTitle}
            className="w-full h-36 object-cover"
            fallbackSrc={getFallbackImage()}
          />
          <div className="absolute top-2 left-2">
            <span className="bg-blue-900 text-white px-2 py-1 rounded-full text-xs font-medium capitalize">
              {item.subcategory || category}
            </span>
          </div>
          {item.status === "sold" && (
            <div className="absolute top-2 right-2">
              <span className="bg-red-600 text-white px-2 py-1 rounded-full text-xs font-medium">
                Sold
              </span>
            </div>
          )}
        </div>

        <CardContent className="p-3">
          <h3
            className="font-bold text-lg truncate"
            title={displayTitle}
          >
            {displayTitle}
          </h3>

          <div className="flex items-center text-sm text-gray-500 mt-1">
            <LocationOnIcon sx={{ color: red[500], fontSize: 16 }} />
            <span className="truncate ml-1">{getLocation()}</span>
          </div>

          {category === "property" && (
            <div className="flex items-center mt-2 space-x-4">
              {item.plot_area && (
                <div className="flex items-center">
                  <SquareFootIcon style={{ fontSize: 14 }} />
                  <span className="ml-1 text-sm">{item.plot_area} Sq.ft</span>
                </div>
              )}
              {item.bhk && (
                <div className="flex items-center">
                  <BedIcon style={{ fontSize: 14 }} />
                  <span className="ml-1 text-sm">{item.bhk}</span>
                </div>
              )}
            </div>
          )}

          {(category === "bike" || category === "car") && (
            <div className="flex items-center mt-2 space-x-4 text-sm text-gray-600 flex-wrap gap-2">
              {item.brand && (
                <span className="font-medium truncate max-w-[120px] overflow-hidden whitespace-nowrap">
                  {item.brand}
                </span>
              )}

              {item.kilometers && (
                <div className="flex items-center">
                  <SpeedIcon style={{ fontSize: 14 }} />
                  <span className="ml-1">{item.kilometers}k km</span>
                </div>
              )}
            </div>
          )}

          {category === "electronics" && (
            <div className="flex items-center mt-2 space-x-4 text-sm text-gray-600">
              {item.brand && (
                <span className="font-medium truncate max-w-[80px] overflow-hidden whitespace-nowrap">
                  {item.brand}
                </span>
              )}
              {item.subcategory && (
                <div className="flex items-center truncate max-w-[100px] overflow-hidden whitespace-nowrap">
                  <DevicesIcon style={{ fontSize: 14 }} />
                  <span className="ml-1 truncate">{item.subcategory}</span>
                </div>
              )}
            </div>
          )}

          <div className="mt-3 pt-3 border-t border-gray-200 flex justify-between items-center">
            {item.year && (
              <div className="flex items-center">
                <CalendarTodayIcon style={{ fontSize: 14 }} />
                <span className="ml-1">{item.year}</span>
              </div>
            )}
            <span className="font-bold text-lg">{displayPrice}</span>
          </div>
        </CardContent>
      </Card>
    </>
  );
};

// Search page
const SearchPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useQueryParams();

  const initialQuery = params.get("query") || "";
  const initialPage = Number(params.get("page") || 1);

  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [page, setPage] = useState(initialPage);
  const [listings, setListings] = useState([]);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // Sync local state with URL when it changes externally
  useEffect(() => {
    const q = params.get("query") || "";
    const p = Number(params.get("page") || 1);
    setSearchTerm(q);
    setPage(p);
  }, [location.search]); // eslint-disable-line react-hooks/exhaustive-deps

   // ✅ Helper function
 const getLocationFromStorage = () => {
  try {
    const selectedLocationStr = localStorage.getItem("selectedLocation");
    if (!selectedLocationStr) return null;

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



const fetchSearch = async (q, p) => {
  if (!q.trim()) {
    setListings([]);
    setTotal(0);
    setLastPage(1);
     setPage(1);
    return;
  }
  setLoading(true);
  try {
    const location = getLocationFromStorage();
    const params = { search: q, page: p };

    if (location) {
      params.latitude = location.latitude;
      params.longitude = location.longitude;
    }

    const res = await api.get("/search-all-listings", { params });
    const result = res.data?.data;
    setListings(result?.data || []);
    setTotal(result?.total || 0);
    setLastPage(result?.last_page || 1);
    setPage(result?.current_page || 1);
  } catch (err) {
    console.error("Search failed", err);
    toast.error("Failed to load search results");
    setListings([]);
    setTotal(0);
    setLastPage(1);
      setPage(1);
  } finally {
    setLoading(false);
  }
};


  // Refetch whenever query/page from URL changes
  useEffect(() => {
    const q = params.get("query") || "";
    const p = Number(params.get("page") || 1);
    fetchSearch(q, p);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (!q) return;
    navigate(`/search?query=${encodeURIComponent(q)}&page=1`);
  };

  // const handlePageChange = (newPage) => {
  //   navigate(
  //     `/search?query=${encodeURIComponent(searchTerm)}&page=${newPage}`
  //   );
  // };

  const handlePageChange = (newPage) => {
  if (newPage < 1 || newPage > lastPage) return;

  navigate(
    `/search?query=${encodeURIComponent(searchTerm)}&page=${newPage}`
  );
};


  const currentQuery = params.get("query") || "";

  return (
    <div className="container mx-auto px-4 py-6 pt-[10px]">
      <h1 className="text-xl font-semibold mb-4 mt-2">
        Search results for:{" "}
        <span className="text-blue-600">{currentQuery}</span>
      </h1>

      {loading ? (
         <SearchLoadingSkeleton count={10} />
      ) : listings.length === 0 ? (
        <p className="text-gray-500">No results found.</p>
      ) : (
        <>
          <div className="mt-4 flex flex-col gap-3 w-full sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 md:gap-4 justify-items-center">
            {listings.map((item) => (
              <PropertyCard
                key={`${item.type}-${item.id}`}
                item={item}
                category={item.type}
              />
            ))}
          </div>
<div className="flex items-center justify-center gap-4 flex-col">
          <div className="flex items-center justify-center gap-4 mt-6">
            <button
              onClick={() => handlePageChange(page - 1)}
              disabled={page <= 1}
              className="w-10 h-10 cursor-pointer flex justify-center items-center rounded-[50%] border text-sm disabled:opacity-50 bg-blue-900 text-white"
            >
            <ChevronLeft/>  
            </button>
           
            <button
              onClick={() => handlePageChange(page + 1)}
              disabled={page >= lastPage}
              className="w-10 h-10 cursor-pointer flex justify-center items-center  rounded-[50%] border text-sm disabled:opacity-50  bg-blue-900 text-white"
            >
             <ChevronRight/> 
            </button>
          </div>
           <span className="text-sm text-gray-600">
              Page {page} of {lastPage} (showing {listings.length} of {total})
            </span>
          </div>
        </>
      )}
    </div>
  );
};

export default SearchPage;

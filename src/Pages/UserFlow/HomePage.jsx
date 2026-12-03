
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import MenuIcon from "@mui/icons-material/Menu";
import {
  BannerSlider,
  LoadMoreButton,
  FreashRecommendationProducts,
  LoginFormModel,
  SignupFormModel,
} from "@/components";
import { useMediaQuery } from "react-responsive";
import IMAGES from "@/utils/images.js";
import { api } from "@/api/axios";
import { toast } from "react-toastify";
import { useTour } from "@reactour/tour";

import { useSelector, useDispatch } from "react-redux";
import { fetchNotifications } from "@/redux/notificationSlice";




const HomePage = () => {
  const dispatch = useDispatch();
  const { unreadCount } = useSelector(
    (state) => state.notifications || { unreadCount: 0 }
  );
  const isMobile = useMediaQuery({ maxWidth: 767 });

  // State for slider images
  const [sliderImages, setSliderImages] = useState([]);
  const [loadingImages, setLoadingImages] = useState(false);
  const [imageError, setImageError] = useState(false);




  const { setIsOpen } = useTour();

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    const tourDone = localStorage.getItem("homeTourDone");

    if (token && !tourDone) {
      setTimeout(() => {
        setIsOpen(true);
        localStorage.setItem("homeTourDone", "true");
      }, 500);
    }
  }, [setIsOpen]);

  // Fallback images in case API fails
  const fallbackImages = [
    IMAGES.placeholderimg,
    IMAGES.placeholderimg,
    IMAGES.placeholderimg,
    IMAGES.placeholderimg,
  ];

  // Fetch slider images from API
  const fetchSliderImages = async () => {
    setLoadingImages(true);
    setImageError(false);

    try {
      const response = await api.get("/sliderimage");
      const result = response.data;

      // Handle different API response structures
      let images = [];

      if (result.data && Array.isArray(result.data)) {
        images = result.data;
      } else if (Array.isArray(result)) {
        images = result;
      } else if (result.images && Array.isArray(result.images)) {
        images = result.images;
      }

      // Extract image URLs from the response
      const imageUrls = images
        .map((item) => {
          return (
            item.image_url ||
            item.url ||
            item.image ||
            item.path ||
            item.src ||
            item
          );
        })
        .filter((url) => url);

      if (imageUrls.length > 0) {
        setSliderImages(imageUrls);
        console.log(
          "✅ Slider images loaded successfully:",
          imageUrls.length,
          "images"
        );
      } else {
        console.warn("⚠️ No valid image URLs found in API response");
        setSliderImages(fallbackImages);
        setImageError(true);
      }
    } catch (error) {
      console.error("❌ Failed to fetch slider images:", error);
      setSliderImages(fallbackImages);
      setImageError(true);

      // Only show error toast for network errors or 500 errors
      if (error.response?.status >= 500 || !error.response) {
        toast.error("Failed to load slider images");
      }
    } finally {
      setLoadingImages(false);
    }
  };

  // Load images on component mount
  useEffect(() => {
    fetchSliderImages();
  }, []);

  // Loading skeleton for slider
  const SliderSkeleton = () => (
    <div className="max-w-[1200px] mx-auto my-8">
      <div className="flex gap-4">
        {[1, 2, 3].map((_, index) => (
          <div
            key={index}
            className="flex-1 bg-gray-200 rounded-lg animate-pulse"
            style={{ height: "270px" }}
          >
            <div className="w-full h-full bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded-lg"></div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <div className="max-w-screen-xl max-w-[1200px] mx-auto px-4">
        {/* Show loading skeleton while fetching images */}
        {loadingImages ? (
          <SliderSkeleton />
        ) : (
          <>
            <BannerSlider
              images={sliderImages}
              isLoading={loadingImages}
              hasError={imageError}
            />

            {/* Show retry button if there was an error */}
            {imageError && (
              <div className="text-center mb-4">
                <button
                  onClick={fetchSliderImages}
                  className="text-blue-600 hover:text-blue-800 text-sm underline"
                >
                  Retry loading images
                </button>
              </div>
            )}
          </>
        )}

        {/* Explore Categories (Mobile App Style) */}
        <div className="mt-2 mb-4 px-2 sm:px-3">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-lg sm:text-xl font-bold text-[#1E293B]">
              Explore Categories
            </h2>
            <button
              type="button"
              onClick={() => {
                if (isMobile) {
                  window.dispatchEvent(new CustomEvent("openMobileMenu"));
                } else {
                  window.scrollTo({ top: 0, behavior: "smooth" });
                  window.dispatchEvent(new CustomEvent("openDesktopMegaMenu"));
                }
              }}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-[#02487C] bg-[#02487C]/10 border border-[#02487C]/20 hover:bg-[#02487C]/15 transition-colors cursor-pointer"
            >
              <span>All Categories</span>
              <MenuIcon sx={{ fontSize: 15 }} />
            </button>
          </div>

          <div className="grid grid-cols-4 gap-1.5 sm:flex sm:items-center sm:gap-3 overflow-x-auto pb-1 scrollbar-none no-scrollbar">
            {[
              { id: 1, name: "Properties", icon: IMAGES.propertycategory, path: "/property" },
              { id: 2, name: "Electronics", icon: IMAGES.electronicscategory, path: "/electronics" },
              { id: 3, name: "Cars", icon: IMAGES.carcategory, path: "/cars" },
              { id: 4, name: "Bikes", icon: IMAGES.bikecategory || IMAGES.sellerbike, path: "/bikes" },
            ].map((cat) => (
              <Link
                key={cat.id}
                to={cat.path}
                className="flex items-center justify-center sm:justify-start gap-1 sm:gap-2 px-1.5 sm:px-4 py-2 rounded-full border border-gray-200 bg-white shadow-xs hover:border-[#02487C] hover:bg-blue-50/40 transition-all active:scale-95 text-gray-800"
              >
                <img
                  src={cat.icon}
                  alt={cat.name}
                  className="w-4 h-4 sm:w-5 sm:h-5 object-contain shrink-0"
                />
                <span className="text-[11px] sm:text-sm font-semibold truncate">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <h1 className="text-left text-black text-xl sm:text-[24px] font-semibold px-2 sm:px-3 py-2">
          Fresh recommendations
        </h1>

        <FreashRecommendationProducts />
      </div>


    </>
  );
};

export default HomePage;
import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import "../../assets/css/header.css";
import Logo from "../../assets/images/common/logo1.png";
import SearchIcon from "@mui/icons-material/Search";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import NotificationsIcon from "@mui/icons-material/Notifications";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import Badge from "@mui/material/Badge";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import GpsFixedIcon from "@mui/icons-material/GpsFixed";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import AddIcon from "@mui/icons-material/Add";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import FormatListBulletedIcon from "@mui/icons-material/FormatListBulleted";
import CardMembershipIcon from "@mui/icons-material/CardMembership";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import LogoutIcon from "@mui/icons-material/Logout";
import LoginIcon from "@mui/icons-material/Login";
import QuestionAnswerIcon from "@mui/icons-material/QuestionAnswer";
import LoginFormModel from "./LoginFormModel";
import SignupFormModel from "./SignupFormModel";
import ForgotPassword from "./ForgotPassword";
import OTPVerificationModal from "./OTPVerificationModal";
import PasswordResetModel from "./PasswordResetModel";
import LocationSearchAutocomplete from "./LocationSearchAutocomplete";
import {
  getDistrictFromCoords,
  getDistrictFromAddress,
} from "../../services/placesService";
import { api } from "../../api/axios"; // Import API
import { Skeleton, Avatar } from "@mui/material"; // Import Skeleton and Avatar
import { deepPurple } from "@mui/material/colors";
import IMAGES from "../../utils/images";
import { useAuth } from "../../auth/AuthContext";

import {
  fetchNotifications,
  markAsRead,
  markAsUnread,
} from "../../redux/notificationSlice";
import { useDispatch, useSelector } from "react-redux";

const MobileHeader = ({ isFixed, userProfile: propUserProfile }) => {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout, loading } = useAuth(); // Get auth state
  const dispatch = useDispatch();

  // Local state for user profile
  const [userProfile, setUserProfile] = useState(propUserProfile || null);

  useEffect(() => {
    if (propUserProfile) {
      setUserProfile(propUserProfile);
    }
  }, [propUserProfile]);

  const fetchUserProfile = async () => {
    if (!isAuthenticated) {
      setUserProfile(null);
      return;
    }
    try {
      const response = await api.get("/getuser/profile");
      const userData = response?.data?.data;
      if (userData && typeof userData === "object") {
        setUserProfile(userData);
      }
    } catch (error) {
      console.error("Error fetching user profile in mobile header:", error);
    }
  };

  useEffect(() => {
    if (!propUserProfile && isAuthenticated) {
      fetchUserProfile();
    }
  }, [isAuthenticated, propUserProfile]);

  useEffect(() => {
    const handleProfileUpdate = () => {
      fetchUserProfile();
    };
    window.addEventListener("profileUpdated", handleProfileUpdate);
    window.addEventListener("storage", handleProfileUpdate);
    return () => {
      window.removeEventListener("profileUpdated", handleProfileUpdate);
      window.removeEventListener("storage", handleProfileUpdate);
    };
  }, [isAuthenticated]);

  useEffect(() => {
    const handleOpenMenu = () => {
      if (window.innerWidth < 768) {
        setIsMenuOpen(true);
      }
    };
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsMenuOpen(false);
        setIsLocationOpen(false);
        setIsSearchOpen(false);
      }
    };
    window.addEventListener("openMobileMenu", handleOpenMenu);
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("openMobileMenu", handleOpenMenu);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const getCategoryIcon = (name) => {
    const lower = (name || "").toLowerCase();
    if (lower.includes("prop") || lower.includes("house") || lower.includes("land")) {
      return IMAGES.propertycategory;
    }
    if (lower.includes("elect") || lower.includes("gadget") || lower.includes("phone")) {
      return IMAGES.electronicscategory;
    }
    if (lower.includes("car")) {
      return IMAGES.carcategory;
    }
    if (lower.includes("bike") || lower.includes("cycle")) {
      return IMAGES.bikecategory;
    }
    return IMAGES.propertycategory;
  };

  const getUserDisplayName = () =>
    userProfile?.name || user?.name || "User";

  const getUserAvatar = () =>
    userProfile?.image_url || user?.image_url || IMAGES.placeholderprofile;

  const getUserPhone = () =>
    userProfile?.mobile_number || user?.mobile_number || "";

  // Get state from Redux
  const { messages, unreadCount, error } = useSelector(
    (state) => state.notifications,
  );
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("Select Location");
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [activeCategory, setActiveCategory] = useState(null);
  const mobileLocationRef = useRef(null);
  const mobileAutocompleteRef = useRef(null);
  const autocompleteRef = useRef(null);
  const [recentLocations, setRecentLocations] = useState([]);

  const [locationLoading, setLocationLoading] = useState(false);
  const [forgotPhone, setForgotPhone] = useState("");

  // Dynamic data states
  const [categories, setCategories] = useState([]);
  const [megaMenuData, setMegaMenuData] = useState({});
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchNotifications());
    }
  }, [dispatch, isAuthenticated]);

  // Fetch categories and subcategories for mobile menu
  useEffect(() => {
    const fetchCategoriesAndSubcategories = async () => {
      try {
        setIsLoadingCategories(true);
        const response = await api.get("/categories");

        if (response.data.status && response.data.data) {
          const categoriesData = response.data.data;
          setCategories(categoriesData);

          // Create megamenu data structure for mobile
          const megaMenuStructure = {};

          for (const category of categoriesData) {
            try {
              // Fetch subcategories for each category
              const subResponse = await api.get(
                `/categories/${category.id}/subcategories`,
              );

              if (subResponse.data.status && subResponse.data.data) {
                megaMenuStructure[category.name] = {
                  title: category.name,
                  slug: category.slug,
                  id: category.id,
                  items: subResponse.data.data.map((sub) => ({
                    name: sub.name,
                    slug: sub.slug,
                    id: sub.id,
                  })),
                };
              } else {
                // If no subcategories, add empty items array
                megaMenuStructure[category.name] = {
                  title: category.name,
                  slug: category.slug,
                  id: category.id,
                  items: [],
                };
              }
            } catch (subError) {
              console.error(
                `Error fetching subcategories for ${category.name}:`,
                subError,
              );
              megaMenuStructure[category.name] = {
                title: category.name,
                slug: category.slug,
                id: category.id,
                items: [],
              };
            }
          }

          setMegaMenuData(megaMenuStructure);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      } finally {
        setIsLoadingCategories(false);
      }
    };

    fetchCategoriesAndSubcategories();
  }, []);

  const popularLocations = [
    {
      address: "Kanniyakumari, Tamil Nadu",
      city: "Kanniyakumari",
      state: "Tamil Nadu",
      latitude: "8.0883",
      longitude: "77.5385",
    },
    {
      address: "Chennai, Tamil Nadu",
      city: "Chennai",
      state: "Tamil Nadu",
      latitude: "13.0827",
      longitude: "80.2707",
    },
    {
      address: "Coimbatore, Tamil Nadu",
      city: "Coimbatore",
      state: "Tamil Nadu",
      latitude: "11.0168",
      longitude: "76.9558",
    },
  ];

  const fetchAndSetCurrentLocation = async () => {
    setLocationLoading(true);

    try {
      // Check if geolocation is supported
      if (!navigator.geolocation) {
        throw new Error("Geolocation is not supported by this browser.");
      }

      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        });
      });

      const { latitude, longitude } = position.coords;

      // Use Google Maps Geocoding API
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}`,
      );

      if (!response.ok) {
        throw new Error("Failed to fetch location data");
      }

      const data = await response.json();

      if (data.status !== "OK" || !data.results || data.results.length === 0) {
        throw new Error("No location data found");
      }

      const result = data.results[0];
      const components = result.address_components;

      const getComponent = (type) =>
        components.find((c) => c.types.includes(type))?.long_name || "";

      const city =
        getComponent("locality") ||
        getComponent("sublocality") ||
        getComponent("administrative_area_level_2");

      const district = getComponent("administrative_area_level_2");
      const state = getComponent("administrative_area_level_1");
      const country = getComponent("country");

      const newLocation = {
        address: result.formatted_address,
        city:
          getComponent("locality") ||
          getComponent("sublocality") ||
          getComponent("administrative_area_level_2"),
        district,
        state: getComponent("administrative_area_level_1"),
        country: getComponent("country"),
        //  latitude: lat,
        //  longitude: lng,
        latitude, // ✅ correct
        longitude, // ✅ correct
      };
      // Create location object
      const locationData = {
        address: result.formatted_address,
        city,
        district,
        state,
        country,
        latitude,
        longitude,
      };

      // Update states and localStorage
      const displayLocation = result.formatted_address || `${city}, ${state}`;
      setSelectedLocation(displayLocation);
      setLocationQuery(displayLocation);
      localStorage.setItem("user_location", JSON.stringify(locationData));
      localStorage.setItem("selectedLocation", JSON.stringify(locationData));

      // Close location modal
      setIsLocationOpen(false);
    } catch (error) {
      console.error("Geolocation error:", error);

      let errorMessage = "Unable to get your location. ";

      if (error.code === 1) {
        errorMessage +=
          "Please enable location access in your browser settings.";
      } else if (error.code === 2) {
        errorMessage += "Location information is unavailable.";
      } else if (error.code === 3) {
        errorMessage += "Location request timed out.";
      } else {
        errorMessage += "Please try again or select location manually.";
      }

      alert(errorMessage);
    } finally {
      setLocationLoading(false);
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem("selectedLocation");
    if (saved) {
      const loc = JSON.parse(saved);
      setSelectedLocation(loc.address || `${loc.city}, ${loc.state}`);
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isLocationOpen &&
        mobileLocationRef.current &&
        !mobileLocationRef.current.contains(event.target)
      ) {
        setIsLocationOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isLocationOpen]);

  const handleLocationSelect = async (location) => {
    try {
      const address =
        location.address ||
        `${location.city || ""}, ${location.state || ""}`.trim();

      // Ensure we have a valid address
      if (!address || address === ", ") {
        console.error("Invalid location data:", location);
        return;
      }

      const city =
        location.city ||
        (address ? address.split(",")[0]?.trim() : "") ||
        "";
      const state =
        location.state ||
        (address && address.split(",")[1] ? address.split(",")[1]?.trim() : "") ||
        "";

      let district = location.district || "";
      if (!district) {
        district =
          (location.latitude && location.longitude
            ? await getDistrictFromCoords(location.latitude, location.longitude)
            : "") ||
          (await getDistrictFromAddress(address)) ||
          city;
      }

      // Create complete location object
      const completeLocation = {
        address: address,
        city: city,
        district: district,
        state: state,
        country: location.country || "India",
        latitude: location.latitude || "",
        longitude: location.longitude || "",
      };

      // Update state
      setSelectedLocation(address);
      setIsLocationOpen(false);

      // Save to localStorage
      localStorage.setItem(
        "selectedLocation",
        JSON.stringify(completeLocation),
      );
      window.location.reload();

      // Update recent locations
      const saved = JSON.parse(localStorage.getItem("recentLocations")) || [];
      const updated = [
        address,
        ...saved.filter((loc) => loc !== address),
      ].slice(0, 5);
      localStorage.setItem("recentLocations", JSON.stringify(updated));
      setRecentLocations(updated);

      console.log("Location updated:", completeLocation);
    } catch (error) {
      console.error("Error in handleLocationSelect:", error);
    }
  };

  const handleCategoryClick = (categoryName) => {
    if (activeCategory === categoryName) {
      setActiveCategory(null); // Close if already open
    } else {
      setActiveCategory(categoryName); // Open if closed
    }
  };

  // Handle subcategory click
  const handleSubcategoryClick = (
    categorySlug,
    subcategorySlug,
    subcategoryId,
  ) => {
    setIsMenuOpen(false);
    navigate(`/filter/${categorySlug}/${subcategorySlug}/${subcategoryId}`);
  };

  // Handle category main click (when no subcategories)
  const handleCategoryMainClick = (categorySlug) => {
    setIsMenuOpen(false);
    navigate(`/${categorySlug}`);
  };

  useEffect(() => {
    if (categories.length > 0) {
      const interval = setInterval(() => {
        setPlaceholderIndex((prevIndex) =>
          prevIndex === categories.length - 1 ? 0 : prevIndex + 1,
        );
      }, 2500);

      return () => clearInterval(interval);
    }
  }, [categories.length]);

  const handleSearchSubmit = (searchTerm) => {
    const q = (searchTerm !== undefined ? searchTerm : searchQuery).trim();
    if (!q) return;
    navigate(`/search?query=${encodeURIComponent(q)}`);
    setIsSearchOpen(false);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearchSubmit();
    }
  };

  const [loginFormModel, setLoginFormModel] = useState(false);
  const [signupFormModel, setSignupFormModel] = useState(false);
  const [otpVerificationModal, setOtpVerificationModal] = useState(false);
  const [forgotPasswordModal, setForgotPasswordModal] = useState(false);
  const [passwordResetModel, setPasswordResetModel] = useState(false);

  const location = useLocation();

  // Listen for query params or session flag to open login modal
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    if (
      searchParams.get("login") === "true" ||
      sessionStorage.getItem("open_login_modal") === "true"
    ) {
      sessionStorage.removeItem("open_login_modal");
      setIsLocationOpen(false);
      setLoginFormModel(true);

      if (searchParams.get("login") === "true") {
        searchParams.delete("login");
        const newSearch = searchParams.toString();
        const newUrl =
          window.location.pathname + (newSearch ? `?${newSearch}` : "");
        window.history.replaceState({}, document.title, newUrl);
      }
    }
  }, [location.search]);

  // Support custom event from anywhere in the app
  useEffect(() => {
    const handleOpenLogin = () => {
      setLoginFormModel(true);
    };
    window.addEventListener("open_login_modal", handleOpenLogin);
    return () => {
      window.removeEventListener("open_login_modal", handleOpenLogin);
    };
  }, []);

  const handleLoginClick = () => {
    setLoginFormModel(true);
    setIsMenuOpen(false);
  };

  const handleSellBtnClick = () => {
    setIsMenuOpen(false);
    if (!isAuthenticated) {
      setLoginFormModel(true);
    } else {
      navigate("/sell");
    }
  };

  const handleNotificationClick = () => {
    navigate("/notification");
  };

  // Handle logout
  const handleLogout = async () => {
    await logout();
    setIsMenuOpen(false);
    navigate("/");
  };

  // Handle profile navigation
  const handleProfileNavigation = (path) => {
    navigate(path);
    setIsMenuOpen(false);
  };

  // Lock body scroll when mobile menu, location, or search overlay is open
  useEffect(() => {
    if (isMenuOpen || isLocationOpen || isSearchOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen, isLocationOpen, isSearchOpen]);

  // Categories skeleton loader for mobile
  const CategoriesSkeleton = () => (
    <div className="space-y-2">
      {[1, 2, 3, 4, 5].map((item) => (
        <div key={item} className="flex items-center gap-3 p-3">
          <Skeleton variant="rectangular" width={24} height={24} />
          <Skeleton variant="text" width="60%" height={20} />
          <Skeleton
            variant="rectangular"
            width={20}
            height={20}
            className="ml-auto"
          />
        </div>
      ))}
    </div>
  );

  const handleGuideClick = () => {
    navigate("/guide");
  };

  return (
    <>
      {/* Main Header */}
      <header
        className={`${
          isFixed ? "fixed" : "relative"
        } top-0 left-0 right-0 bg-white shadow-sm z-50`}
      >
        <div className="flex items-center justify-between px-4 py-2">
          {/* Menu and Logo */}
          <div className="flex items-center gap-4">
            <button onClick={() => setIsMenuOpen(true)}>
              <MenuIcon className="text-gray-700" />
            </button>
            <Link to="/">
              <img src={Logo} alt="logo" className="w-[80px]" />
            </Link>
          </div>

          {/* Location */}
          <div
            className="flex items-center gap-1 text-sm cursor-pointer"
            onClick={() => setIsLocationOpen(true)}
          >
            <LocationOnIcon className="text-gray-600 w-5 h-5" />
            <span className="truncate max-w-[120px]">{selectedLocation}</span>
            <KeyboardArrowDownIcon className="text-gray-600 w-5 h-5" />
          </div>

          {/* Notification */}
          <div className="flex items-center gap-4">
            {isAuthenticated && (
              <Badge
                badgeContent={unreadCount}
                sx={{
                  "& .MuiBadge-badge": {
                    backgroundColor: "#ef4444",
                    color: "white",
                  },
                }}
              >
                <NotificationsIcon
                  style={{ color: "black" }}
                  onClick={handleNotificationClick}
                />
              </Badge>
            )}
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="px-4 pb-2.5 pt-0.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSearchSubmit();
            }}
            className="flex items-center w-full px-3.5 py-1.5 border border-gray-300 rounded-full bg-white shadow-sm search-container relative"
          >
            <SearchIcon className="text-gray-500 mr-2 text-[20px] shrink-0" />
            <div className="w-full relative flex items-center min-w-0">
              <AnimatePresence>
                {!searchQuery && (
                  <div className="search-placeholder absolute inset-y-0 left-0 flex items-center pointer-events-none truncate">
                    <span className="text-sm text-gray-500">Search</span>
                    <div className="placeholder-animation ml-1">
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={placeholderIndex}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                          className="text-sm text-gray-500 block truncate"
                        >
                          {categories.length > 0
                            ? categories[placeholderIndex]?.name
                            : "properties, bikes..."}
                        </motion.span>
                      </AnimatePresence>
                    </div>
                  </div>
                )}
              </AnimatePresence>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                className="w-full text-sm text-gray-700 focus:outline-none bg-transparent search-input pr-5"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="p-0.5 text-gray-400 hover:text-gray-600 shrink-0"
                  aria-label="Clear search"
                >
                  <CloseIcon className="text-base" />
                </button>
              )}
            </div>
          </form>
        </div>
      </header>

      {/* Search Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 bg-white z-[60]"
          >
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="flex items-center gap-3 p-4 border-b">
                <button onClick={() => setIsSearchOpen(false)}>
                  <ArrowBackIcon className="text-gray-700" />
                </button>
                <div className="flex-1 relative">
                  <div className="flex items-center">
                    <SearchIcon className="text-gray-400 absolute left-3" />
                    <div className="relative flex-1">
                      <AnimatePresence>
                        {!searchQuery && (
                          <motion.div
                            className="absolute inset-y-0 left-0 flex items-center pl-10 pointer-events-none"
                            initial={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <span className="text-gray-500">Search</span>
                            <div className="ml-1">
                              <AnimatePresence mode="wait">
                                <motion.span
                                  key={placeholderIndex}
                                  initial={{ opacity: 0, y: 20 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: -20 }}
                                  transition={{ duration: 0.3 }}
                                  className="text-gray-500"
                                >
                                  {categories.length > 0
                                    ? categories[placeholderIndex]?.name
                                    : "Loading"}
                                </motion.span>
                              </AnimatePresence>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={handleSearchKeyDown}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 bg-[#f2f3f5] focus:bg-white"
                        style={{ boxShadow: "none" }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Searches */}
              {!searchQuery && (
                <div className="p-4">
                  <h3 className="text-sm text-gray-500 mb-3">
                    RECENT SEARCHES
                  </h3>
                  <div className="space-y-3">
                    {categories.map((category) => (
                      <div
                        key={category.id}
                        className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer"
                        onClick={() => {
                          setSearchQuery(category.name);
                          handleSearchSubmit(category.name);
                        }}
                      >
                        <SearchIcon className="text-gray-400" />
                        <span className="text-gray-700">{category.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Location Selection Overlay */}
      <AnimatePresence>
        {isLocationOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 bg-white z-[60]"
          >
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="flex items-center gap-3 p-4 border-b">
                <button onClick={() => setIsLocationOpen(false)}>
                  <ArrowBackIcon className="text-gray-700" />
                </button>
                <h2 className="text-lg font-medium">LOCATION</h2>
              </div>

              {/* Search */}
              <div className="p-4">
                {isLocationOpen && (
                  <LocationSearchAutocomplete
                    onLocationSelect={handleLocationSelect}
                    placeholder="Search city, area or locality"
                  />
                )}
              </div>

              {/* Use Current Location */}
              <div className="px-4 pb-4 border-b">
                <div
                  className="flex items-center gap-3 text-blue-600 cursor-pointer hover:bg-blue-50 p-3 rounded-lg"
                  onClick={fetchAndSetCurrentLocation}
                >
                  {locationLoading ? (
                    <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <GpsFixedIcon />
                  )}
                  <div>
                    <div className="font-medium">
                      {locationLoading
                        ? "Getting location..."
                        : "Use current location"}
                    </div>
                    <div className="text-sm text-gray-500">
                      {locationLoading
                        ? "Please wait..."
                        : "Get your current location automatically"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Popular Locations */}
              {/* <div className="flex-1 overflow-auto">
                <div className="p-4">
                  <h3 className="text-sm text-gray-500 mb-3">
                    POPULAR LOCATIONS
                  </h3>
                  <div className="space-y-4">
                    {popularLocations.map((location) => (
                      <div
                        key={location}
                        className="flex items-center gap-3 cursor-pointer"
                        onClick={() => handleLocationSelect(location)}
                      >
                        <LocationOnIcon className="text-gray-400" />
                        <span className="text-gray-700">{location}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div> */}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]"
              style={{ backgroundColor: "rgba(0, 0, 0, 0.4)" }}
              onClick={() => setIsMenuOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween" }}
              className="fixed top-0 left-0 bottom-0 w-[280px] bg-white z-50 overflow-y-auto no-scrollbar mobile-menu"
              style={{
                scrollbarWidth: "none",
                msOverflowStyle: "none",
              }}
            >
              <div className="p-4">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-gray-800">Menu</h2>
                  <button onClick={() => setIsMenuOpen(false)}>
                    <CloseIcon className="text-gray-700" />
                  </button>
                </div>

                {/* When User is NOT Logged In (Guest View) */}
                {!isAuthenticated ? (
                  <>
                    {/* 1. Location First */}
                    <div
                      className="flex items-center gap-2.5 p-2.5 mb-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl cursor-pointer border border-slate-200/80 transition-colors"
                      onClick={() => {
                        setIsLocationOpen(true);
                        setIsMenuOpen(false);
                      }}
                    >
                      <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-[#02487C] shrink-0">
                        <LocationOnIcon className="text-sm text-red-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider leading-tight">
                          Location
                        </div>
                        <div className="text-xs text-gray-800 font-semibold truncate">
                          {selectedLocation || "Select Location"}
                        </div>
                      </div>
                      <KeyboardArrowRightIcon className="text-gray-400 text-sm ml-auto" />
                    </div>

                    {/* 2. Sell Button */}
                    <div className="mb-2.5">
                      <button
                        onClick={handleSellBtnClick}
                        className="mymediator__sell_button flex items-center justify-center gap-1.5 py-2.5 cursor-pointer font-bold text-sm shadow-xs active:scale-98 transition-transform"
                        style={{ width: "100%" }}
                      >
                        <span>+ Sell</span>
                      </button>
                    </div>

                    {/* 3. Login / Registration Button */}
                    <div
                      className="flex items-center gap-3 p-3 mb-2.5 hover:bg-blue-50 rounded-xl cursor-pointer text-blue-600 font-medium border border-blue-100 bg-blue-50/40"
                      onClick={handleLoginClick}
                    >
                      <LoginIcon className="text-blue-600 text-xl" />
                      <span className="font-semibold text-sm">LOGIN / REGISTRATION</span>
                    </div>

                    {/* 4. User Guide Button */}
                    <Link
                      to="/guide"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-3 p-2.5 mb-3 hover:bg-gray-50 rounded-lg cursor-pointer text-gray-700 font-medium text-sm transition-colors"
                    >
                      <MenuBookIcon className="text-gray-500 text-lg" />
                      <span>User Guide</span>
                      <KeyboardArrowRightIcon className="text-gray-400 ml-auto text-sm" />
                    </Link>
                  </>
                ) : (
                  <>
                    {/* 1. Profile Card */}
                    <div
                      className="flex items-center gap-3 p-3 mb-2.5 bg-gray-50 hover:bg-gray-100 rounded-xl cursor-pointer border border-gray-100 transition-colors"
                      onClick={() => handleProfileNavigation("/profile-edit")}
                    >
                      <Avatar
                        sx={{ bgcolor: deepPurple[500], width: 44, height: 44 }}
                        alt={getUserDisplayName()}
                        src={getUserAvatar()}
                      >
                        {!getUserAvatar() &&
                          getUserDisplayName().charAt(0).toUpperCase()}
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-gray-800 truncate">
                          {getUserDisplayName()}
                        </div>
                        <div className="text-xs text-gray-500 truncate">
                          {getUserPhone() || "View Profile"}
                        </div>
                      </div>
                      <KeyboardArrowRightIcon className="text-gray-400 text-sm" />
                    </div>

                    {/* 2. Location Card */}
                    <div
                      className="flex items-center gap-2.5 p-2.5 mb-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl cursor-pointer border border-slate-200/80 transition-colors"
                      onClick={() => {
                        setIsLocationOpen(true);
                        setIsMenuOpen(false);
                      }}
                    >
                      <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-[#02487C] shrink-0">
                        <LocationOnIcon className="text-sm text-red-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider leading-tight">
                          Location
                        </div>
                        <div className="text-xs text-gray-800 font-semibold truncate">
                          {selectedLocation || "Select Location"}
                        </div>
                      </div>
                      <KeyboardArrowRightIcon className="text-gray-400 text-sm ml-auto" />
                    </div>

                    {/* 3. Sell Button */}
                    <div className="mb-2.5">
                      <button
                        onClick={handleSellBtnClick}
                        className="mymediator__sell_button flex items-center justify-center gap-1.5 py-2.5 cursor-pointer font-bold text-sm shadow-xs active:scale-98 transition-transform"
                        style={{ width: "100%" }}
                      >
                        <span>+ Sell</span>
                      </button>
                    </div>

                    {/* 4. Authenticated Links */}
                    <div className="space-y-1 mb-3">
                      <div
                        className="flex items-center gap-3 p-2.5 hover:bg-gray-50 rounded-lg cursor-pointer"
                        onClick={() => handleProfileNavigation("/profile-edit")}
                      >
                        <PersonOutlineIcon className="text-gray-500 text-lg" />
                        <span className="text-gray-700 font-medium text-sm">My Profile</span>
                        <KeyboardArrowRightIcon className="text-gray-400 ml-auto text-sm" />
                      </div>
                      <div
                        className="flex items-center gap-3 p-2.5 hover:bg-gray-50 rounded-lg cursor-pointer"
                        onClick={() => handleProfileNavigation("/seller-post-details")}
                      >
                        <FormatListBulletedIcon className="text-gray-500 text-lg" />
                        <span className="text-gray-700 font-medium text-sm">My Listings</span>
                        <KeyboardArrowRightIcon className="text-gray-400 ml-auto text-sm" />
                      </div>
                      <div
                        className="flex items-center gap-3 p-2.5 hover:bg-gray-50 rounded-lg cursor-pointer"
                        onClick={() => handleProfileNavigation("/seller-enquiry-list")}
                      >
                        <QuestionAnswerIcon className="text-gray-500 text-lg" />
                        <span className="text-gray-700 font-medium text-sm">Enquiry List</span>
                        <KeyboardArrowRightIcon className="text-gray-400 ml-auto text-sm" />
                      </div>
                      <div
                        className="flex items-center gap-3 p-2.5 hover:bg-gray-50 rounded-lg cursor-pointer"
                        onClick={() => handleProfileNavigation("/subscription-plan")}
                      >
                        <CardMembershipIcon className="text-gray-500 text-lg" />
                        <span className="text-gray-700 font-medium text-sm">Subscription</span>
                        <KeyboardArrowRightIcon className="text-gray-400 ml-auto text-sm" />
                      </div>
                      <div
                        className="flex items-center gap-3 p-2.5 hover:bg-gray-50 rounded-lg cursor-pointer"
                        onClick={() => handleProfileNavigation("/wishlist")}
                      >
                        <FavoriteBorderIcon className="text-gray-500 text-lg" />
                        <span className="text-gray-700 font-medium text-sm">My Wishlist</span>
                        <KeyboardArrowRightIcon className="text-gray-400 ml-auto text-sm" />
                      </div>

                      {/* User Guide directly below My Wishlist */}
                      <Link
                        to="/guide"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center gap-3 p-2.5 hover:bg-gray-50 rounded-lg cursor-pointer text-gray-700 font-medium text-sm transition-colors"
                      >
                        <MenuBookIcon className="text-gray-500 text-lg" />
                        <span>User Guide</span>
                        <KeyboardArrowRightIcon className="text-gray-400 ml-auto text-sm" />
                      </Link>

                      {/* Sign Out */}
                      <div
                        className="flex items-center gap-3 p-2.5 hover:bg-red-50 rounded-lg cursor-pointer border-t border-gray-100 mt-2"
                        onClick={handleLogout}
                      >
                        <LogoutIcon className="text-red-600 text-lg" />
                        <span className="text-red-600 font-semibold text-sm">Sign Out</span>
                      </div>
                    </div>
                  </>
                )}

                  {/* Categories Section - App style UI */}
                  <div className="text-xs font-bold text-gray-400 tracking-wider mb-2 px-1 uppercase">
                    CATEGORIES
                  </div>

                  {isLoadingCategories ? (
                    <CategoriesSkeleton />
                  ) : (
                    <div className="space-y-2">
                      {Object.entries(megaMenuData).map(([categoryName, categoryData]) => {
                        const isExpanded = activeCategory === categoryName;
                        const iconSrc = getCategoryIcon(categoryName);
                        const hasSub = categoryData.items && categoryData.items.length > 0;

                        return (
                          <div
                            key={categoryName}
                            className={`rounded-xl border transition-all overflow-hidden ${
                              isExpanded
                                ? "border-[#02487C]/30 bg-[#02487C]/[0.02]"
                                : "border-slate-200 bg-white"
                            }`}
                          >
                            {/* Category Header Row */}
                            <div
                              onClick={() => {
                                if (hasSub) {
                                  setActiveCategory(isExpanded ? null : categoryName);
                                } else {
                                  handleCategoryMainClick(categoryData.slug);
                                }
                              }}
                              className="flex items-center gap-3 p-2.5 cursor-pointer hover:bg-slate-50 select-none"
                            >
                              <div className="w-8 h-8 rounded-lg bg-slate-100 p-1 flex items-center justify-center shrink-0">
                                <img
                                  src={iconSrc}
                                  alt={categoryName}
                                  className="w-full h-full object-contain"
                                />
                              </div>
                              <span className={`text-xs font-bold flex-1 ${
                                isExpanded ? "text-[#02487C]" : "text-gray-800"
                              }`}>
                                {categoryData.title || categoryName}
                              </span>
                              {hasSub ? (
                                <KeyboardArrowDownIcon
                                  className={`text-gray-400 text-sm transition-transform duration-200 ${
                                    isExpanded ? "rotate-180 text-[#02487C]" : ""
                                  }`}
                                />
                              ) : (
                                <KeyboardArrowRightIcon className="text-gray-400 text-sm" />
                              )}
                            </div>

                            {/* Expanded Subcategories Dropdown */}
                            <AnimatePresence>
                              {isExpanded && hasSub && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.2 }}
                                  className="border-t border-slate-100 bg-slate-50/70 px-3 py-2 text-xs"
                                >
                                  {/* View All Button */}
                                  <div
                                    onClick={() => handleCategoryMainClick(categoryData.slug)}
                                    className="flex items-center gap-2 py-1.5 text-[#02487C] font-bold cursor-pointer hover:underline"
                                  >
                                    <FormatListBulletedIcon className="text-xs" />
                                    <span>View All {categoryData.title}</span>
                                  </div>
                                  <div className="h-px bg-slate-200 my-1.5" />
                                  {/* Subcategory List */}
                                  <div className="space-y-1">
                                    {categoryData.items.map((sub) => (
                                      <div
                                        key={sub.id}
                                        onClick={() =>
                                          handleSubcategoryClick(
                                            categoryData.slug,
                                            sub.slug,
                                            sub.id
                                          )
                                        }
                                        className="flex items-center justify-between py-1.5 px-2 rounded-md text-gray-700 hover:bg-slate-200/60 hover:text-gray-900 cursor-pointer transition-colors"
                                      >
                                        <span className="font-medium">{sub.name}</span>
                                        <KeyboardArrowRightIcon className="text-gray-400 text-xs" />
                                      </div>
                                    ))}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Modal Components */}
      {loginFormModel && (
        <LoginFormModel
          setLoginFormModel={setLoginFormModel}
          setSignupFormModel={setSignupFormModel}
          setForgotPasswordModal={setForgotPasswordModal}
        />
      )}

      {signupFormModel && (
        <SignupFormModel
          setLoginFormModel={setLoginFormModel}
          setSignupFormModel={setSignupFormModel}
        />
      )}

      {forgotPasswordModal && (
        <ForgotPassword
          setForgotPasswordModal={setForgotPasswordModal}
          setLoginFormModel={setLoginFormModel}
          setOtpVerificationModal={setOtpVerificationModal}
          setForgotPhone={setForgotPhone}
        />
      )}

      {otpVerificationModal && (
        <OTPVerificationModal
          setOtpVerificationModal={setOtpVerificationModal}
          setForgotPasswordModal={setForgotPasswordModal}
          setPasswordResetModel={setPasswordResetModel}
          phone={forgotPhone}
        />
      )}

      {passwordResetModel && (
        <PasswordResetModel
          setOtpVerificationModal={setOtpVerificationModal}
          setPasswordResetModel={setPasswordResetModel}
          setLoginFormModel={setLoginFormModel}
          phone={forgotPhone} 
        />
      )}
    </>
  );
};

export default MobileHeader;

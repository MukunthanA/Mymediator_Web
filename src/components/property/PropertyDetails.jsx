import React, { useState, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination, Thumbs } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/thumbs";
import { IconButton, Snackbar, Alert } from "@mui/material";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import ShareIcon from "@mui/icons-material/Share";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import StarIcon from "@mui/icons-material/Star";
import CallIcon from "@mui/icons-material/Call";
import QuestionAnswerIcon from "@mui/icons-material/QuestionAnswer";
import VerifiedIcon from "@mui/icons-material/Verified";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import CloseIcon from "@mui/icons-material/Close";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import { red } from "@mui/material/colors";
import IMAGES from "../../utils/images.js";
import { useMediaQuery } from "react-responsive";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import EnquiryForm from "../../features/EnquiryForm.jsx";
import { Link } from "react-router-dom";
import { api } from "@/api/axios";
import ShareModal from "../../components/common/ShareModal"; // Import reusable ShareModal
import LoginFormModel from "../common/LoginFormModel.jsx";
import SignupFormModel from "../common/SignupFormModel.jsx";
import ForgotPassword from "../common/ForgotPassword.jsx";
import { useAuth } from "../../auth/AuthContext.jsx";
import OTPVerificationModal from "../common/OTPVerificationModal.jsx";
import PasswordResetModel from "../common/PasswordResetModel.jsx";
import ForumIcon from "@mui/icons-material/Forum";
import ChatPage from "../common/ChatPage.jsx";

const PropertyDetails = ({ property }) => {
  const { isAuthenticated, user, logout, loading } = useAuth(); // Get auth state

  const isMobile = useMediaQuery({ maxWidth: 767 });
  const [isFavorite, setIsFavorite] = useState(property.wishlist || false);
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [mainSwiper, setMainSwiper] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showZoom, setShowZoom] = useState(false);
  const [zoomedImageSrc, setZoomedImageSrc] = useState("");
  const [zoomedMediaType, setZoomedMediaType] = useState("image");
  const [zoomPosition, setZoomPosition] = useState({ x: 50, y: 50 });
  const [zoomLevel, setZoomLevel] = useState(1);
  const mainImageRef = useRef(null);
  const [touchStart, setTouchStart] = useState({ x: 0, y: 0 });
  const [showEnquiryPopup, setShowEnquiryPopup] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [loginFormModel, setLoginFormModel] = useState(false);
  const [signupFormModel, setSignupFormModel] = useState(false);
  const [forgotPasswordModal, setForgotPasswordModal] = useState(false);
  const [otpVerificationModal, setOtpVerificationModal] = useState(false);
  const [passwordResetModel, setPasswordResetModel] = useState(false);
  const [forgotPhone, setForgotPhone] = useState("");
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  // Default map coordinates
  const defaultLocation = { lat: 13.0827, lng: 80.2707 };

  // Prepare images - handle both single image and array, fallback to dummy images
  const dummyImages = [
    IMAGES.placeholderimg,
    IMAGES.placeholderimg,
    IMAGES.placeholderimg,
    IMAGES.placeholderimg,
    IMAGES.placeholderimg,
    IMAGES.placeholderimg,
    IMAGES.placeholderimg,
  ];

  // Combine images and videos into a single media array
  const imageUrls = property.image_url
    ? Array.isArray(property.image_url)
      ? property.image_url
      : [property.image_url]
    : [];

  const videoUrls = property.video_url
    ? Array.isArray(property.video_url)
      ? property.video_url
      : [property.video_url]
    : [];

  // Create media array with type identification
  const mediaItems = [
    ...imageUrls.map(url => ({ type: 'image', url })),
    ...videoUrls.map(url => ({ type: 'video', url }))
  ];

  // Use dummy images if no media available
  const images = mediaItems.length > 0
    ? mediaItems
    : dummyImages.map(url => ({ type: 'image', url }));

  // Map coordinates
  const mapCenter = {
    lat: property.latitude || defaultLocation.lat,
    lng: property.longtitude || defaultLocation.lng, // Note: API uses 'longtitude'
  };

  // Wishlist functionality
  // const handleWishlistClick = async (e) => {
  //   e.stopPropagation();
  //   setIsWishlistLoading(true);

  //   try {
  //     if (isFavorite) {
  //       // Remove from wishlist
  //       await api.delete('/wishlist', {
  //         data: {
  //           wishable_type: "property",
  //           wishable_id: property.id.toString()
  //         }
  //       });
  //       setIsFavorite(false);
  //       setSnackbar({ open: true, message: 'Removed from wishlist', severity: 'info' });
  //     } else {
  //       // Add to wishlist
  //       await api.post('/wishlist', {
  //         wishable_type: "property",
  //         wishable_id: property.id
  //       });
  //       setIsFavorite(true);
  //       setSnackbar({ open: true, message: 'Added to wishlist', severity: 'success' });
  //     }
  //   } catch (error) {
  //     console.error('Wishlist error:', error);
  //     setSnackbar({ open: true, message: 'Failed to update wishlist', severity: 'error' });
  //   } finally {
  //     setIsWishlistLoading(false);
  //   }
  // };

  // Wishlist functionality with authentication check
  const handleWishlistClick = async (e) => {
    e.stopPropagation();
    setIsWishlistLoading(true);

    try {
      if (isFavorite) {
        // Remove from wishlist
        await api.delete("/wishlist", {
          data: {
            wishable_type: "property",
            wishable_id: property.id.toString(),
          },
        });
        setIsFavorite(false);
        setSnackbar({
          open: true,
          message: "Removed from wishlist",
          severity: "info",
        });
      } else {
        // Add to wishlist
        await api.post("/wishlist", {
          wishable_type: "property",
          wishable_id: property.id,
        });
        setIsFavorite(true);
        setSnackbar({
          open: true,
          message: "Added to wishlist",
          severity: "success",
        });
      }
    } catch (error) {
      console.error("Wishlist error:", error);

      // Check if it's an authentication error (401 Unauthorized)
      if (error.response && error.response.status === 401) {
        // User is not authenticated, show login modal
        setSnackbar({
          open: true,
          message: "Please login to add items to wishlist",
          severity: "warning",
        });

        // Show login modal
        setLoginFormModel(true);

        // Optional: You can also close any other modals that might be open
        // setSignupFormModel(false);
        // setForgotPasswordModal(false);
      } else {
        // Other errors (network, server error, etc.)
        const errorMessage =
          error.response?.data?.message || "Failed to update wishlist";
        setSnackbar({
          open: true,
          message: errorMessage,
          severity: "error",
        });
      }
    } finally {
      setIsWishlistLoading(false);
    }
  };

  // Alternative approach with more detailed error handling
  const handleWishlistClickDetailed = async (e) => {
    e.stopPropagation();
    setIsWishlistLoading(true);

    try {
      if (isFavorite) {
        // Remove from wishlist
        const response = await api.delete("/wishlist", {
          data: {
            wishable_type: "property",
            wishable_id: property.id.toString(),
          },
        });

        setIsFavorite(false);
        setSnackbar({
          open: true,
          message: response.data?.message || "Removed from wishlist",
          severity: "info",
        });
      } else {
        // Add to wishlist
        const response = await api.post("/wishlist", {
          wishable_type: "property",
          wishable_id: property.id,
        });

        setIsFavorite(true);
        setSnackbar({
          open: true,
          message: response.data?.message || "Added to wishlist",
          severity: "success",
        });
      }
    } catch (error) {
      console.error("Wishlist error:", error);

      // Handle different types of errors
      if (error.response) {
        const { status, data } = error.response;

        switch (status) {
          case 401:
            // Unauthorized - user needs to login
            setSnackbar({
              open: true,
              message: data?.message || "Please login to manage your wishlist",
              severity: "warning",
            });
            setLoginFormModel(true);
            break;

          case 403:
            // Forbidden - user doesn't have permission
            setSnackbar({
              open: true,
              message:
                data?.message ||
                "You don't have permission to perform this action",
              severity: "error",
            });
            break;

          case 404:
            // Not found - property might not exist
            setSnackbar({
              open: true,
              message: data?.message || "Property not found",
              severity: "error",
            });
            break;

          case 422:
            // Validation error
            setSnackbar({
              open: true,
              message: data?.message || "Invalid data provided",
              severity: "error",
            });
            break;

          case 429:
            // Rate limit exceeded
            setSnackbar({
              open: true,
              message:
                data?.message || "Too many requests. Please try again later.",
              severity: "warning",
            });
            break;

          case 500:
            // Server error
            setSnackbar({
              open: true,
              message: "Server error. Please try again later.",
              severity: "error",
            });
            break;

          default:
            // Other HTTP errors
            setSnackbar({
              open: true,
              message: data?.message || "Failed to update wishlist",
              severity: "error",
            });
        }
      } else if (error.request) {
        // Network error - no response received
        setSnackbar({
          open: true,
          message: "Network error. Please check your connection and try again.",
          severity: "error",
        });
      } else {
        // Other errors
        setSnackbar({
          open: true,
          message: "An unexpected error occurred. Please try again.",
          severity: "error",
        });
      }
    } finally {
      setIsWishlistLoading(false);
    }
  };

  // Helper function to check authentication status
  const checkAuthBeforeWishlist = () => {
    // Check if user is authenticated (adjust based on your auth system)
    const token = localStorage.getItem("authToken");
    const isLoggedIn = !!token; // or use your auth context: const { isAuthenticated } = useAuth();

    if (!isLoggedIn) {
      setSnackbar({
        open: true,
        message: "Please login to manage your wishlist",
        severity: "warning",
      });
      setLoginFormModel(true);
      return false;
    }
    return true;
  };

  // Wishlist handler with pre-authentication check
  const handleWishlistClickWithPreCheck = async (e) => {
    e.stopPropagation();

    // Check authentication before making API call
    if (!checkAuthBeforeWishlist()) {
      return;
    }

    setIsWishlistLoading(true);

    try {
      if (isFavorite) {
        // Remove from wishlist
        await api.delete("/wishlist", {
          data: {
            wishable_type: "property",
            wishable_id: property.id.toString(),
          },
        });
        setIsFavorite(false);
        setSnackbar({
          open: true,
          message: "Removed from wishlist",
          severity: "info",
        });
      } else {
        // Add to wishlist
        await api.post("/wishlist", {
          wishable_type: "property",
          wishable_id: property.id,
        });
        setIsFavorite(true);
        setSnackbar({
          open: true,
          message: "Added to wishlist",
          severity: "success",
        });
      }
    } catch (error) {
      console.error("Wishlist error:", error);

      if (error.response && error.response.status === 401) {
        // Even with pre-check, token might have expired
        setSnackbar({
          open: true,
          message: "Session expired. Please login again.",
          severity: "warning",
        });
        setLoginFormModel(true);

        // Optional: Clear expired token
        localStorage.removeItem("authToken");
      } else {
        const errorMessage =
          error.response?.data?.message || "Failed to update wishlist";
        setSnackbar({
          open: true,
          message: errorMessage,
          severity: "error",
        });
      }
    } finally {
      setIsWishlistLoading(false);
    }
  };

  // Share functionality
  const handleShareClick = (e) => {
    e.stopPropagation();
    setShowShareModal(true);
  };

  const handleShareClose = () => {
    setShowShareModal(false);
  };

  const getCurrentUrl = () => {
    return window.location.href;
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Handle touch events for mobile zoom
  const handleTouchStart = (e) => {
    const touch = e.touches[0];
    setTouchStart({ x: touch.clientX, y: touch.clientY });
  };

  const handleTouchMove = (e) => {
    if (!showZoom) return;

    const touch = e.touches[0];
    const container = e.currentTarget;
    const rect = container.getBoundingClientRect();

    const x = ((touch.clientX - rect.left) / rect.width) * 100;
    const y = ((touch.clientY - rect.top) / rect.height) * 100;

    setZoomPosition({ x, y });
  };

  const handleZoomIn = (mediaSrc, mediaType, index) => {
    setZoomedImageSrc(mediaSrc);
    setZoomedMediaType(mediaType);
    setZoomLevel(1);
    setZoomPosition({ x: 50, y: 50 });
    setShowZoom(true);

    if (mainSwiper && !mainSwiper.destroyed) {
      if (mainSwiper.autoplay) {
        mainSwiper.autoplay.stop();
      }
      mainSwiper.slideToLoop(index);
    }
  };

  const handleZoomOut = () => {
    setShowZoom(false);
    setZoomLevel(1);
    setZoomPosition({ x: 50, y: 50 });

    if (mainSwiper && !mainSwiper.destroyed && mainSwiper.autoplay && !isVideoPlaying) {
      mainSwiper.autoplay.start();
    }
  };

  const handleImageClick = (e) => {
    if (zoomedMediaType === "video") return;
    if (zoomLevel === 1) {
      const container = e.currentTarget;
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setZoomPosition({ x, y });
      setZoomLevel(2.5);
    } else {
      setZoomLevel(1);
      setZoomPosition({ x: 50, y: 50 });
    }
  };

  const handleZoomMouseMove = (e) => {
    if (!showZoom || zoomLevel <= 1) return;

    const container = e.currentTarget;
    const rect = container.getBoundingClientRect();

    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setZoomPosition({ x, y });
  };

  const handleSlideChange = (swiper) => {
    const newIndex = swiper.realIndex;
    setActiveIndex(newIndex);

    if (thumbsSwiper && !thumbsSwiper.destroyed) {
      if (thumbsSwiper.params?.loop) {
        thumbsSwiper.slideToLoop(newIndex);
      } else {
        thumbsSwiper.slideTo(newIndex);
      }
    }

    if (showZoom) {
      setZoomedImageSrc(images[newIndex].url);
      setZoomedMediaType(images[newIndex].type);
      setZoomLevel(1);
      setZoomPosition({ x: 50, y: 50 });
    }
  };

  // Function to open Google Maps in new tab
  const openGoogleMaps = () => {
    const { lat, lng } = mapCenter;
    const googleMapsUrl = `https://www.google.com/maps?q=${lat},${lng}&z=15`;
    window.open(googleMapsUrl, "_blank");
  };

  // Video event handlers to control autoplay
  const handleVideoPlay = () => {
    setIsVideoPlaying(true);
    if (mainSwiper && mainSwiper.autoplay) {
      mainSwiper.autoplay.stop();
    }
  };

  const handleVideoPause = () => {
    setIsVideoPlaying(false);
    if (mainSwiper && mainSwiper.autoplay) {
      mainSwiper.autoplay.start();
    }
  };

  const handleVideoEnded = () => {
    setIsVideoPlaying(false);
    if (mainSwiper && mainSwiper.autoplay) {
      mainSwiper.autoplay.start();
    }
  };

  return (
    <>
      {loginFormModel && (
        <LoginFormModel
          setSignupFormModel={setSignupFormModel}
          setLoginFormModel={setLoginFormModel}
          setForgotPasswordModal={setForgotPasswordModal}
        />
      )}

      {signupFormModel && (
        <SignupFormModel
          setSignupFormModel={setSignupFormModel}
          setLoginFormModel={setLoginFormModel}
          setForgotPasswordModal={setForgotPasswordModal}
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
          phone={forgotPhone} // phone saved from ForgotPassword
        />
      )}





      {/* Enquiry Modal */}
      {showEnquiryPopup && (
        <EnquiryForm
          onClose={() => {
            setShowEnquiryPopup(false);
          }}
          propertyData={property}
          enquirableType="property"
        />
      )}

      <div className="">
        <div className="flex flex-col md:flex-row py-10">
          {/* Left Section - Images */}
          <div className="w-full md:w-1/2 p-2">
            <div className="flex flex-col-reverse md:flex-row gap-3">
              {/* Thumbnails */}
              <div className="w-full md:w-24 md:shrink-0">
                <Swiper
                  onSwiper={setThumbsSwiper}
                  watchSlidesProgress={true}
                  observer={true}
                  observeParents={true}
                  resizeObserver={true}
                  slidesPerView={images.length < 4 ? images.length : 4}
                  spaceBetween={8}
                  direction="horizontal"
                  breakpoints={{
                    768: {
                      direction: "vertical",
                      slidesPerView: 3,
                      spaceBetween: 10,
                    },
                  }}
                  className="w-full h-[72px] sm:h-[80px] md:w-24 md:h-[280px] rounded-lg"
                >
                  {images.map((media, index) => (
                    <SwiperSlide key={index} className="cursor-pointer">
                      <div
                        onClick={() => {
                          setActiveIndex(index);
                          if (mainSwiper && !mainSwiper.destroyed) {
                            if (mainSwiper.params?.loop) {
                              mainSwiper.slideToLoop(index);
                            } else {
                              mainSwiper.slideTo(index);
                            }
                          }
                        }}
                        className={`w-full h-full rounded-lg overflow-hidden cursor-pointer border-2 transition-all duration-200 relative bg-gray-100 ${
                          activeIndex === index
                            ? "border-blue-600 shadow-sm opacity-100 ring-2 ring-blue-500/20"
                            : "border-gray-200 opacity-60 hover:opacity-100"
                        }`}
                      >
                        {media.type === 'video' ? (
                          <>
                            <video
                              src={media.url}
                              className="w-full h-full object-cover"
                              muted
                              playsInline
                            />
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/25">
                              <PlayArrowIcon
                                sx={{
                                  fontSize: 22,
                                  color: 'white',
                                  backgroundColor: 'rgba(0, 0, 0, 0.5)',
                                  borderRadius: '50%',
                                  padding: '2px'
                                }}
                              />
                            </div>
                          </>
                        ) : (
                          <img
                            src={media.url}
                            alt={`Thumbnail ${index + 1}`}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        )}
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div>

              {/* Main Image with Swiper */}
              <div className="w-full md:flex-1 max-w-full md:max-w-[450px] h-[260px] sm:h-[280px] md:h-[280px] max-h-[280px] relative rounded-xl overflow-hidden shadow-xs bg-black">
                <Swiper
                  onSwiper={setMainSwiper}
                  slidesPerView={1}
                  spaceBetween={0}
                  observer={true}
                  observeParents={true}
                  resizeObserver={true}
                  loop={images.length > 1}
                  autoplay={
                    images.length > 1
                      ? {
                          delay: 4000,
                          disableOnInteraction: false,
                        }
                      : false
                  }
                  pagination={{
                    clickable: true,
                  }}
                  navigation={false}
                  noSwipingSelector="input, textarea"
                  onSlideChange={handleSlideChange}
                  modules={[Autoplay, Pagination, Navigation]}
                  className="w-full h-full rounded-xl overflow-hidden"
                >
                  {images.map((media, index) => (
                    <SwiperSlide key={index} className="w-full h-full">
                      <div className="relative w-full h-full bg-black flex items-center justify-center overflow-hidden">
                        {media.type === 'video' ? (
                          <video
                            src={media.url}
                            controls
                            className="w-full h-full object-contain"
                            preload="metadata"
                            playsInline
                            onPlay={handleVideoPlay}
                            onPause={handleVideoPause}
                            onEnded={handleVideoEnded}
                          />
                        ) : (
                          <img
                            src={media.url}
                            alt={`Property view ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        )}
                        <div className="absolute top-2 right-2 flex flex-col gap-2">
                          <IconButton
                            size="small"
                            onClick={handleShareClick}
                            className="bg-white bg-opacity-80 hover:bg-opacity-100"
                            sx={{
                              width: 36,
                              height: 36,
                              backgroundColor: "rgba(255, 255, 255, 0.9)",
                              "&:hover": {
                                backgroundColor: "rgba(255, 255, 255, 1)",
                              },
                            }}
                          >
                            <ShareIcon sx={{ fontSize: 20, color: "gray" }} />
                          </IconButton>

                          <IconButton
                            size="small"
                            onClick={handleWishlistClick}
                            disabled={isWishlistLoading}
                            className="bg-white bg-opacity-80 hover:bg-opacity-100"
                            sx={{
                              width: 36,
                              height: 36,
                              backgroundColor: "rgba(255, 255, 255, 0.9)",
                              "&:hover": {
                                backgroundColor: "rgba(255, 255, 255, 1)",
                              },
                            }}
                          >
                            {isFavorite ? (
                              <FavoriteIcon
                                sx={{
                                  fontSize: 20,
                                  color: red[500],
                                }}
                              />
                            ) : (
                              <FavoriteBorderIcon
                                sx={{
                                  fontSize: 20,
                                  color: "gray",
                                }}
                              />
                            )}
                          </IconButton>

                          <IconButton
                            size="small"
                            onClick={() => handleZoomIn(media.url, media.type, index)}
                            className="bg-white bg-opacity-80 hover:bg-opacity-100"
                            sx={{
                              width: 36,
                              height: 36,
                              backgroundColor: "rgba(255, 255, 255, 0.9)",
                              "&:hover": {
                                backgroundColor: "rgba(255, 255, 255, 1)",
                              },
                            }}
                          >
                            <ZoomInIcon sx={{ fontSize: 20, color: "gray" }} />
                          </IconButton>
                        </div>
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div>
            </div>
          </div>

          {/* Right Section - Details */}
          <div className="w-full md:w-1/2 flex flex-col items-center">
            <div className="p-4 rounded-lg shadow-lg bg-white w-full max-w-[440px]">
              {/* Owner profile section */}
              <div className="flex items-center mb-4 p-3 bg-gray-50 rounded-lg">
                <div className="w-12 h-12 rounded-full overflow-hidden">
                  <img
                    src={property.profile_image || IMAGES.placeholderprofile}
                    alt="Owner"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="ml-3">
                  <h3 className="font-semibold text-lg">
                    {property.vendor_name}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {(!property.listed_by || property.listed_by.toLowerCase() === "user") ? "Owner" : property.listed_by}
                  </p>
                </div>
                <div className="ml-auto">
                  <div
                    // to={`/seller-profile/${property.vendor_id}`}
                    onClick={() => {
                      if (!isAuthenticated) {
                        setLoginFormModel(true);
                      } else {
                        window.location.href = `/seller-profile/${property.vendor_id}`;
                      }
                    }}
                    className="text-blue-600 text-sm font-medium cursor-pointer"
                  >
                    See Profile
                  </div>
                </div>
              </div>

              {/* Location and map section */}
              <div className="border-t border-gray-200 pt-4 mt-4">
                <div className="flex items-start">
                  <LocationOnIcon
                    className="text-black mt-1 w-5 h-5"
                    sx={{ color: "red" }}
                  />
                  <div className="ml-2">
                    <p className="text-gray-500 text-sm">{property.district}</p>
                    <p className="font-semibold text-xl ">{property.state}</p>
                  </div>
                  <div className="ml-auto">
                    <div
                      className="w-[150px] h-[150px] rounded-lg overflow-hidden cursor-pointer"
                      onClick={openGoogleMaps}
                    >
                      <MapContainer
                        center={[mapCenter.lat, mapCenter.lng]}
                        zoom={13}
                        scrollWheelZoom={false}
                        className="w-[150px] h-[150px] rounded-[10px]"
                      >
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <Marker position={[mapCenter.lat, mapCenter.lng]}>
                          <Popup>
                            {property.subcategory} <br /> {property.city}
                          </Popup>
                        </Marker>
                      </MapContainer>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-b border-gray-200 p-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div className="w-full md:w-1/2">
              <div className="flex items-center py-2">
                <h2 className="md:text-2xl text-[20px] font-bold">
                  {property.property_name}
                </h2>
                <div className="w-[fit-content] ml-4 bg-blue-100 text-blue-800 px-2 py-1 rounded-md flex items-center text-xs">
                  <VerifiedIcon fontSize="small" className="mr-1" />
                  VERIFIED SELLER
                </div>
              </div>

              <div className="flex items-center mt-2 mb-2">
                {property.bhk && <p className="mr-4">({property.bhk})</p>}
                {property.total_ratings !== null ? (
                  <div className="flex items-center">
                    <StarIcon className="text-orange-500" />
                    <span className="ml-1">{property.total_ratings}</span>
                  </div>
                ) : (
                  ""
                )}
              </div>

              <div className="flex items-center text-red-500 mt-4 gap-[10px]">
                <LocationOnIcon fontSize="small" />
                <p className="text-sm text-black">
                  {property.district}, {property.state}
                </p>
              </div>
            </div>
            <div className="w-full md:w-1/2 flex flex-col items-center md:items-center mt-3 md:mt-[10px]">
              <div className="w-full max-w-[480px]">
                <h3 className="text-xl md:text-2xl font-bold text-center text-black">
                  ₹ {property.amount}
                </h3>
                <div className="flex w-full mt-3 sm:mt-4 gap-2 sm:gap-3 md:gap-4 justify-center items-center">
                  <button
                    onClick={() => {
                      if (!isAuthenticated) {
                        setLoginFormModel(true);
                      } else {
                        setShowEnquiryPopup(true);
                      }
                    }}
                    className="flex-1 min-w-0 bg-[#02487C] text-white px-2 py-2.5 sm:px-4 sm:py-3 rounded-full cursor-pointer flex items-center justify-center text-xs sm:text-sm md:text-base font-semibold shadow-xs hover:bg-[#01355c] active:scale-95 transition-all"
                  >
                    <QuestionAnswerIcon sx={{ fontSize: { xs: 16, sm: 18, md: 20 } }} className="mr-1 sm:mr-1.5 md:mr-2 shrink-0" />
                    <span className="truncate">Enquiry</span>
                  </button>

                  {/* <button
                    className="flex-1 min-w-0 bg-[#02487C] text-white px-2 py-2.5 sm:px-4 sm:py-3 rounded-full cursor-pointer flex items-center justify-center text-xs sm:text-sm md:text-base font-semibold shadow-xs hover:bg-[#01355c] active:scale-95 transition-all"
                    onClick={() => {
                      if (!isAuthenticated) {
                        setLoginFormModel(true);
                      } else {
                        window.location.href = `tel:${property.mobile_number}`;
                      }
                    }}
                  >
                    <CallIcon sx={{ fontSize: { xs: 16, sm: 18, md: 20 } }} className="mr-1 sm:mr-1.5 md:mr-2 shrink-0" />
                    <span className="truncate">Call</span>
                  </button> */}

                  <button
                    className="flex-1 min-w-0 bg-[#02487C] text-white px-2 py-2.5 sm:px-4 sm:py-3 rounded-full cursor-pointer flex items-center justify-center text-xs sm:text-sm md:text-base font-semibold shadow-xs hover:bg-[#01355c] active:scale-95 transition-all"
                    onClick={() => {
                      if (!isAuthenticated) {
                        setLoginFormModel(true);
                      } else {
                        setIsChatOpen(true);
                      }
                    }}
                  >
                    <ForumIcon sx={{ fontSize: { xs: 16, sm: 18, md: 20 } }} className="mr-1 sm:mr-1.5 md:mr-2 shrink-0" />
                    <span className="truncate">Chat</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reusable Share Modal */}
      <ShareModal
        isOpen={showShareModal}
        onClose={handleShareClose}
        url={getCurrentUrl()}
        title={`Check out this ${property.property_name} in ${property.city} - ₹${property.amount}`}
        description={
          property.description ||
          `Beautiful ${property.bhk} property in ${property.city}`
        }
        modalTitle="Share this property"
        showPlatforms={[
          "whatsapp",
          "pinterest",
          "twitter",
          "instagram",
          "facebook",
          "telegram",

        ]}
      />

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Zoom Modal */}
      {showZoom && images.length > 0 && (
        <div className="fixed inset-0 bg-black/90 z-[9999] flex items-center justify-center p-2 md:p-6">
          <div className="relative w-full max-w-5xl h-[85vh] bg-black rounded-lg overflow-hidden flex flex-col items-center justify-center">
            {/* Zoom Controls */}
            {zoomedMediaType === "image" && (
              <div className="absolute top-4 left-4 z-20 flex items-center gap-1.5 bg-neutral-900/80 backdrop-blur-sm px-3 py-1.5 rounded-full text-white text-xs border border-white/10 shadow-lg">
                <button
                  type="button"
                  onClick={() => setZoomLevel((prev) => Math.min(prev + 0.5, 3.5))}
                  className="w-6 h-6 flex items-center justify-center hover:bg-white/20 rounded-full font-bold text-sm cursor-pointer"
                  title="Zoom In"
                >
                  +
                </button>
                <span className="w-12 text-center select-none">{Math.round(zoomLevel * 100)}%</span>
                <button
                  type="button"
                  onClick={() => setZoomLevel((prev) => Math.max(prev - 0.5, 1))}
                  className="w-6 h-6 flex items-center justify-center hover:bg-white/20 rounded-full font-bold text-sm cursor-pointer"
                  title="Zoom Out"
                >
                  -
                </button>
                {zoomLevel > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      setZoomLevel(1);
                      setZoomPosition({ x: 50, y: 50 });
                    }}
                    className="px-2 py-0.5 bg-white/20 hover:bg-white/30 rounded text-[11px] ml-1 transition cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
            )}

            {/* Close Button */}
            <button
              onClick={handleZoomOut}
              className="absolute top-4 right-4 bg-neutral-900/80 hover:bg-neutral-800 text-white rounded-full z-20 w-8 h-8 flex items-center justify-center cursor-pointer border border-white/10 transition"
              title="Close"
            >
              <CloseIcon fontSize="small" />
            </button>

            {/* Media Viewport */}
            <div
              className={`w-full h-full overflow-hidden flex items-center justify-center select-none ${
                zoomedMediaType === "image" ? (zoomLevel === 1 ? "cursor-zoom-in" : "cursor-zoom-out") : ""
              }`}
              onClick={handleImageClick}
              onMouseMove={zoomedMediaType === "image" ? handleZoomMouseMove : undefined}
            >
              {zoomedMediaType === "video" ? (
                <video
                  src={zoomedImageSrc}
                  controls
                  autoPlay
                  className="w-full h-full max-h-[72vh] object-contain"
                  onPlay={handleVideoPlay}
                  onPause={handleVideoPause}
                  onEnded={handleVideoEnded}
                />
              ) : (
                <img
                  src={zoomedImageSrc}
                  alt="Zoomed property view"
                  className="w-full h-full max-h-[72vh] object-contain select-none pointer-events-none"
                  style={{
                    transform: `scale(${zoomLevel})`,
                    transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                    transition:
                      zoomLevel === 1
                        ? "transform 0.2s ease, transform-origin 0.2s ease"
                        : "transform-origin 0.05s ease-out",
                  }}
                />
              )}
            </div>

            {/* Thumbnail navigation in zoom view */}
            <div className="absolute bottom-3 left-0 right-0 px-4 z-20 pointer-events-auto">
              <div className="overflow-x-auto pb-1 max-w-full scrollbar-hide">
                <div
                  className="flex space-x-2 justify-center min-w-max mx-auto bg-black/60 backdrop-blur-sm p-1.5 rounded-xl border border-white/10"
                  style={{ scrollbarWidth: "none" }}
                >
                  {images.map((media, idx) => (
                    <div
                      key={idx}
                      className={`w-12 h-12 md:w-16 md:h-16 rounded-md overflow-hidden cursor-pointer border-2 flex-shrink-0 transition ${
                        zoomedImageSrc === media.url
                          ? "border-blue-500 scale-105"
                          : "border-transparent opacity-60 hover:opacity-100"
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setZoomedImageSrc(media.url);
                        setZoomedMediaType(media.type);
                        setZoomLevel(1);
                        setZoomPosition({ x: 50, y: 50 });
                        if (mainSwiper && !mainSwiper.destroyed) {
                          mainSwiper.slideToLoop(idx);
                        }
                      }}
                    >
                      <div className="relative w-full h-full">
                        {media.type === 'video' ? (
                          <>
                            <video
                              src={media.url}
                              className="w-24 h-24 object-cover"
                              muted
                            />
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <PlayArrowIcon
                                sx={{
                                  fontSize: 24,
                                  color: 'white',
                                  backgroundColor: 'rgba(231, 229, 229, 0.6)',
                                  borderRadius: '50%',
                                  padding: '2px'
                                }}
                              />
                            </div>
                          </>
                        ) : (
                          <img
                            src={media.url}
                            alt={`Thumbnail ${idx}`}
                            className="w-24 h-24 object-cover"
                          />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Chat Sidebar */}
      <ChatPage
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        propertyId={property.id}
        propertyName={property.property_name || property.title}
        propertyImage={imageUrls?.[0] || images?.[0]?.url || ""}
        propertyPrice={property.amount ? `₹ ${property.amount}` : ""}
        propertyUrl={window.location.href}
        ownerId={property.vendor_id || property.user_id || property.user?.id || property.vendor?.id || property.created_by || property.seller_id}
        ownerName={property.vendor_name || property.user?.name || property.vendor?.name || "Seller"}
      />
    </>
  );
};

export default PropertyDetails;

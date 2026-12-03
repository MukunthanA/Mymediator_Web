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
import ForumIcon from "@mui/icons-material/Forum";
import VerifiedIcon from "@mui/icons-material/Verified";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import CloseIcon from "@mui/icons-material/Close";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import { red } from "@mui/material/colors";
import IMAGES from "../../utils/images.js";
import { useMediaQuery } from "react-responsive";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import EnquiryForm from "../../features/EnquiryForm.jsx";
import { Link } from "react-router-dom";
import { api } from "@/api/axios";
import ShareModal from "../../components/common/ShareModal"; // Import reusable ShareModal
import LoginFormModel from "../common/LoginFormModel.jsx";
import SignupFormModel from "../common/SignupFormModel.jsx";
import { useAuth } from "../../auth/AuthContext.jsx";
import PasswordResetModel from "../common/PasswordResetModel.jsx";
import OTPVerificationModal from "../common/OTPVerificationModal.jsx";
import ForgotPassword from "../common/ForgotPassword.jsx";
import ChatPage from "../common/ChatPage.jsx";

// Fix for default markers in React Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const ElectronicsDetails = ({ electronics }) => {
  const { isAuthenticated, user, logout, loading } = useAuth(); // Get auth state

  const isMobile = useMediaQuery({ maxWidth: 767 });
  const [isFavorite, setIsFavorite] = useState(electronics.wishlist || false);
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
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
  const imageUrls = electronics.image_url
    ? Array.isArray(electronics.image_url)
      ? electronics.image_url
      : [electronics.image_url]
    : [];

  const videoUrls = electronics.video_url
    ? Array.isArray(electronics.video_url)
      ? electronics.video_url
      : [electronics.video_url]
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

  // Get map coordinates - use default if null
  const mapCenter = {
    lat: electronics.latitude || defaultLocation.lat,
    lng: electronics.longitude || defaultLocation.lng,
  };

  const wishType = electronics.form_type;
  // Wishlist functionality
  const handleWishlistClick = async (e) => {
    e.stopPropagation();
    setIsWishlistLoading(true);

    try {
      if (isFavorite) {
        // Remove from wishlist
        await api.delete('/wishlist', {
          data: {
            // wishable_type: "electronics",
            wishable_type: wishType,
            wishable_id: electronics.id.toString()
          }
        });
        setIsFavorite(false);
        setSnackbar({ open: true, message: 'Removed from wishlist', severity: 'info' });
      } else {
        // Add to wishlist
        await api.post("/wishlist", {
          // wishable_type: "electronics",
          wishable_type: wishType,
          wishable_id: electronics.id,
        });
        setIsFavorite(true);
        setSnackbar({ open: true, message: 'Added to wishlist', severity: 'success' });
      }
    } catch (error) {
      console.error('Wishlist error:', error);
      // Check if it's an authentication error (401 Unauthorized)
      if (error.response && error.response.status === 401) {
        // User is not authenticated, show login modal
        setSnackbar({
          open: true,
          message: 'Please login to add items to wishlist',
          severity: 'warning'
        });

        // Show login modal
        setLoginFormModel(true);

        // Optional: You can also close any other modals that might be open
        // setSignupFormModel(false);
        // setForgotPasswordModal(false);
      } else {
        // Other errors (network, server error, etc.)
        const errorMessage = error.response?.data?.message || 'Failed to update wishlist';
        setSnackbar({
          open: true,
          message: errorMessage,
          severity: 'error'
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

  // Function to open Google Maps in new tab
  const openGoogleMaps = () => {
    const { lat, lng } = mapCenter;
    const googleMapsUrl = `https://www.google.com/maps?q=${lat},${lng}&z=15`;
    window.open(googleMapsUrl, '_blank');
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
      setZoomedImageSrc(images[newIndex]?.url);
      setZoomedMediaType(images[newIndex]?.type);
    }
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
          phone={forgotPhone}
        />
      )}



      {/* Enquiry Modal */}
      {showEnquiryPopup && (
        <EnquiryForm
          onClose={() => {
            setShowEnquiryPopup(false);
          }}
          propertyData={electronics}
          enquirableType={electronics.form_type}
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
                            alt={`Electronics view ${index + 1}`}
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
              {/* Seller profile section */}
              <div className="flex items-center mb-4 p-3 bg-gray-50 rounded-lg">
                <div className="w-12 h-12 rounded-full overflow-hidden">
                  <img
                    src={electronics.profile_image || IMAGES.placeholderprofile}
                    alt="Seller"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="ml-3">
                  <h3 className="font-semibold text-lg">
                    {electronics.vendor_name || "Seller"}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {electronics.listed_by}
                  </p>
                </div>
                <div className="ml-auto">
                  {/* <Link
                    to={`/seller-profile/${electronics.vendor_id}`}
                    className="text-blue-600 text-sm font-medium cursor-pointer"
                  >
                    See Profile
                  </Link> */}

                  <div
                    onClick={() => {
                      if (!isAuthenticated) {
                        setLoginFormModel(true);
                      } else {
                        window.location.href = `/seller-profile/${electronics.vendor_id}`;
                      }
                    }}
                    className="text-blue-600 text-sm font-medium cursor-pointer"
                  >
                    See Profile
                  </div>
                </div>
              </div>

              {/* Location and map section with clickable map */}
              <div className="border-t border-gray-200 pt-4 mt-4">
                <div className="flex items-start">
                  <LocationOnIcon
                    className="text-black mt-1 w-5 h-5"
                    sx={{ color: "red" }}
                  />
                  <div className="ml-2">
                    <p className="text-sm text-gray-500">
                      {electronics.district}
                    </p>
                    <p className="font-semibold text-xl">{electronics.state}</p>
                  </div>
                  <div className="ml-auto">
                    <div
                      className="w-[150px] h-[150px] rounded-lg overflow-hidden cursor-pointer hover:opacity-80 transition-opacity duration-200 relative group"
                      onClick={openGoogleMaps}
                      title="Click to open in Google Maps"
                    >
                      <MapContainer
                        center={[mapCenter.lat, mapCenter.lng]}
                        zoom={13}
                        scrollWheelZoom={false}
                        className="w-[150px] h-[150px] rounded-[10px]"
                        style={{ height: "150px", width: "150px" }}
                      >
                        <TileLayer
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        />
                        <Marker position={[mapCenter.lat, mapCenter.lng]}>
                          <Popup>
                            {electronics.brand} {electronics.model} <br />{" "}
                            {electronics.subcategory}
                          </Popup>
                        </Marker>
                      </MapContainer>

                      {/* Overlay with Google Maps icon - appears on hover */}
                      {/* <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <div className="text-white text-center">
                          <svg
                            className="w-8 h-8 mx-auto mb-1"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                          </svg>
                          <span className="text-xs">Open in Google Maps</span>
                        </div>
                      </div> */}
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
                  {electronics.title ||
                    `${electronics.brand} ${electronics.model}`}{" "}
                </h2>
                <div className="w-[fit-content] ml-4 bg-blue-100 text-blue-800 px-2 py-1 rounded-md flex items-center text-xs">
                  <VerifiedIcon fontSize="small" className="mr-1" />
                  VERIFIED SELLER
                </div>
              </div>

              <div className="flex items-center mt-2 mb-2">
                <p className="mr-4">
                  {electronics.brand !== null
                    ? electronics.brand
                    : electronics.brand_name}
                </p>
                {electronics.total_ratings !== null ? (
                  <div className="flex items-center">
                    <StarIcon className="text-orange-500" />
                    <span className="ml-1">{electronics.total_ratings}</span>
                  </div>
                ) : (
                  ""
                )}
              </div>

              <div className="flex items-center text-red-500 mt-4 gap-[10px]">
                <LocationOnIcon fontSize="small" />
                <p className="text-sm text-black">
                  {electronics.district} , {electronics.state},
                </p>
              </div>
            </div>
            <div className="w-full md:w-1/2 flex flex-col items-center md:items-center mt-3 md:mt-[10px]">
              <div className="w-full max-w-[480px]">
                <h3 className="text-xl md:text-2xl font-bold text-center text-black">
                  ₹ {electronics.price}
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
                        window.location.href = `tel:${electronics.mobile_number}`;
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
        title={`Check out this ${electronics.brand} ${electronics.model} - ₹${electronics.price
          ? parseFloat(electronics.price).toLocaleString()
          : "N/A"
          }`}
        description={
          electronics.description ||
          `${electronics.subcategory} in excellent condition`
        }
        modalTitle="Share this electronics item"
        showPlatforms={[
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
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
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
      {showZoom && (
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
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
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
                  alt="Zoomed electronics view"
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
        propertyId={`electronics-${electronics.id}`}
        propertyName={electronics.title || `${electronics.brand || "Electronics"} ${electronics.model || "Listing"}`.trim()}
        propertyImage={imageUrls?.[0] || images?.[0]?.url || ""}
        propertyPrice={electronics?.price ? `₹ ${electronics.price}` : ""}
        propertyUrl={window.location.href}
        ownerId={electronics.vendor_id || electronics.user_id || electronics.user?.id || electronics.vendor?.id || electronics.created_by}
        ownerName={electronics.vendor_name || electronics.user?.name || electronics.vendor?.name || "Seller"}
      />
    </>
  );
};

export default ElectronicsDetails;
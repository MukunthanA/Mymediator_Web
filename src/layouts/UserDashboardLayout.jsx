import { Outlet, Link, useLocation } from "react-router-dom";
import { Header, Footer, HeroSection,AccountDeleteModel } from "@/components";
import IMAGES from "@/utils/images.js";
import { useMediaQuery } from "react-responsive";
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import LogoutIcon from "@mui/icons-material/Logout";
import {
  FaUser,
  FaListAlt,
  FaHistory,
  FaClipboardList,
  FaFileContract,
  FaShieldAlt,
  FaTrash,
  FaBars,
  FaTimes,
  FaEdit,
} from "react-icons/fa";
import { Heart, Lock,  } from 'lucide-react';
import { useAuth } from "../auth/AuthContext"; 
import { api } from "../api/axios";
import { toast } from "react-toastify";
const UserDashboardLayout = () => {
  const isMobile = useMediaQuery({ maxWidth: 767 });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const menuItems = [
    {
      icon: <FaUser className="w-5 h-5" />,
      title: "My details",
      path: "/profile-edit",
    },
    {
      icon: <FaListAlt className="w-5 h-5" />,
      title: "Enquiry list",
      path: "/seller-enquiry-list",
    },
    {
      icon: <FaHistory className="w-5 h-5" />,
      title: "Subscription History",
      path: "/seller-subscription-history-plan",
    },
    {
      icon: <FaClipboardList className="w-5 h-5" />,
      title: "My ads details ",
      path: "/seller-post-details",
    },
    {
      icon: <Heart className="w-5 h-5" />,
      title: "Wishlist",
      path: "/wishlist",
    },
    {
      icon: <Lock className="w-5 h-5" />,
      title: "Change Password",
      path: "/change-password",
    },
    {
      icon: <FaFileContract className="w-5 h-5" />,
      title: "Terms and Conditions",
      path: "/terms-and-conditions",
    },
    {
      icon: <FaShieldAlt className="w-5 h-5" />,
      title: "Privacy policy",
      path: "/privacy-policy",
    },
    // {
    //   icon: <FaTrash className="w-5 h-5" />,
    //   title: "Delete Account",
    //   path: "/delete-account",
    // },
  ];

  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setLoading(true);
        const response = await api.get("/getuser/profile");
        const userData = response?.data?.data;
        if (userData && typeof userData === "object") {
          setUserProfile(userData);
          console.log("User profile fetched:", userData);
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Close sidebar when clicking outside on mobile
  const closeSidebarOnMobile = () => {
    if (sidebarOpen && window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  const [accountDelete, setAccountDelete] = useState(false);

  const handleDeleteAccount = () => {
    setAccountDelete(true);
  };

  // Delete account API call
  const handleConfirmDeleteAccount = async () => {
    if (isDeletingAccount) return; // Prevent multiple clicks

    setIsDeletingAccount(true);

    try {
      console.log("Initiating account deletion...");

      // Call the delete account API (using DELETE method as required by backend)
      const response = await api.delete("/deleteacount");
      console.log("Delete account response:", response?.data);

      // 1. Immediately close the modal so it disappears from screen
      setAccountDelete(false);

      // 2. Clear all local authentication storage immediately (preserve selectedLocation so location popup does not appear)
      const savedLocation = localStorage.getItem("selectedLocation");
      localStorage.clear();
      sessionStorage.clear();
      if (savedLocation) {
        localStorage.setItem("selectedLocation", savedLocation);
      }

      // 3. Set triggers for home page
      sessionStorage.setItem("account_deleted_toast", "Account deleted successfully");
      sessionStorage.setItem("open_login_modal", "true");

      // 4. Revoke auth state
      try {
        await logout();
      } catch (logoutError) {
        console.warn("Logout error after deletion:", logoutError);
      }

      // 5. Hard redirect to home page and trigger login popup
      window.location.replace("/?login=true");
    } catch (error) {
      console.error("Error deleting account:", error);
      setAccountDelete(false);

      // If token is already invalid (e.g. user was already deleted on server)
      if (error.response?.status === 401 || error.response?.status === 404) {
        localStorage.clear();
        sessionStorage.clear();
        sessionStorage.setItem("account_deleted_toast", "Account deleted successfully");
        sessionStorage.setItem("open_login_modal", "true");
        window.location.replace("/?login=true");
        return;
      }

      const errorMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to delete account. Please try again.";

      try {
        toast.error(errorMsg);
      } catch (toastErr) {
        alert(errorMsg);
      }
    } finally {
      setIsDeletingAccount(false);
    }
  };

  const handleCancelDeleteAccount = () => {
    setAccountDelete(false);
  };

  const handleLogout = async () => {
    if (isLoggingOut) return; // Prevent multiple clicks

    setIsLoggingOut(true);

    try {
      await logout();
      // The logout function will handle clearing localStorage and redirecting
      // You might want to show a success message here if needed
      console.log("Logout successful");
    } catch (error) {
      console.error("Logout error:", error);
      // Handle logout error if needed
      // Even if the API call fails, the local logout should still work
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      {/* Header with fixed height */}
      <Header />
      {!isMobile && <HeroSection tittle={userProfile?.name} />}

      <div className="flex flex-col min-h-screen max-w-[1200px] mx-auto">
        <div className="flex flex-1">
          {/* Overlay for mobile */}
          {sidebarOpen && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
              onClick={closeSidebarOnMobile}
            ></div>
          )}

          {/* Sidebar - styled to match the image */}
          <aside
            className={`fixed inset-y-0 left-0  w-72 transform  
          transition-transform duration-300 ease-in-out top-[-100px] md:mt-[10px] md:relative md:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          } ${isMobile ? "z-1000 top-[80px] bg-[#fff] " : "z-100"}`}
          >
            {isMobile && (
              <button
                className="absolute top-[20px] right-[10px] bg-white rounded-full p-1"
                onClick={() => setSidebarOpen(false)}
              >
                <FaTimes className="text-black w-5 h-5 " />
              </button>
            )}

            {/* User Profile */}
            <div className="bg-navy-900 text-white p-6">
              <div className="flex flex-col items-center">
                <div className="relative">
                  <img
                    src={userProfile?.image_url || IMAGES.placeholderprofile}
                    alt="User Profile"
                    className="w-[90px] h-[90px] rounded-full border-4 border-white"
                  />
                  <button className="absolute top-0 right-0 bg-white rounded-full p-1">
                    <FaEdit className="text-black w-4 h-4" />
                  </button>
                </div>
                {/* <h2 className="mt-4 text-xl font-semibold">Dinesh Kumar</h2> */}
              </div>
            </div>

            {/* Navigation - styled to match the image */}
            <nav className="p-4">
              <ul className="space-y-2">
                {menuItems.map((item, index) => (
                  <li key={index}>
                    <Link
                      to={item.path}
                      className={`flex items-center p-3 rounded-md transition-colors duration-200 ${
                        location.pathname === item.path
                          ? "bg-[#0b1645] text-white"
                          : "text-gray-700 hover:bg-gray-100 hover:text-[#0b1645]"
                      }`}
                      onClick={closeSidebarOnMobile}
                    >
                      <span className="mr-3">{item.icon}</span>
                      <span className="font-medium">{item.title}</span>
                    </Link>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    className={`w-full text-left flex items-center p-3 rounded-md transition-colors duration-200 cursor-pointer ${
                      accountDelete === true
                        ? "bg-[#0b1645] text-white"
                        : "text-gray-700 hover:bg-gray-100 hover:text-[#0b1645]"
                    }`}
                    onClick={() => {
                      closeSidebarOnMobile();
                      handleDeleteAccount();
                    }}
                  >
                    <span className="mr-3">
                      <FaTrash className="w-5 h-5 text-red-500" />
                    </span>
                    <span className="font-medium text-red-600">Delete Account</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className={`cursor-pointer flex items-center p-3 rounded-md transition-colors duration-200 w-full ${
                      isLoggingOut === true
                        ? "bg-[#0b1645] text-white"
                        : "text-gray-700 hover:bg-gray-100 hover:text-[#0b1645]"
                    } ${
                      isLoggingOut
                        ? "opacity-50 cursor-not-allowed bg-[#0b1645] text-white"
                        : "text-gray-700 hover:bg-gray-100 hover:text-[#0b1645]"
                    }`}
                  >
                    <span className="mr-3">
                      <LogoutIcon className="w-5 h-5" />
                    </span>
                    <span className="font-medium">
                      {isLoggingOut ? "Logging out..." : "Logout"}
                    </span>
                  </button>
                </li>
              </ul>
            </nav>
          </aside>

          {/* Main Content */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Mobile Header */}
            <header
              className="h-[96px] w-[100%] relative  shadow-sm z-10 md:hidden h-16 bg-cover bg-center"
              style={{
                backgroundImage: `url(${IMAGES.heroBanner})`, // Replace with your image path
              }}
            >
              {/* Background Overlay */}
              <div className="absolute inset-0 bg-[#00000052] bg-opacity-50"></div>
              <div className="px-4 h-full flex items-center justify-between relative z-10">
                {/* <button
                className="p-2 rounded-md text-[#fff] hover:bg-[#fff] focus:outline-none"
                onClick={toggleSidebar}
              >
                {sidebarOpen ? <FaTimes /> : <FaBars />}
              </button> */}
                <motion.button
                  animate={{
                    scale: [1, 1.1, 1],
                    boxShadow: [
                      "0 0 0 0 rgba(255, 255, 255, 0.7)",
                      "0 0 0 4px rgba(255, 255, 255, 0.7)",
                      "0 0 0 0 rgba(255, 255, 255, 0.7)",
                    ],
                  }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    repeatDelay: 2,
                  }}
                  className="w-15 h-15 rounded-full   text-[#fff] hover:bg-[#fff] focus:outline-none"
                  onClick={toggleSidebar}
                >
                  <img
                    src={userProfile?.image_url || IMAGES.placeholderprofile}
                    alt="User Profile"
                    className="w-15 h-15 rounded-full"
                  />
                </motion.button>
                <div className="text-xl font-semibold text-[#fff]">
                  {userProfile?.name}
                </div>
                <div className="w-10"></div> {/* Spacer for alignment */}
              </div>
            </header>

            {/* Page Content */}
            <main className="flex-1 overflow-y-auto p-4   border-l-2 border-l-solid border-l-gray-300">
              <Outlet />
            </main>
          </div>
        </div>
      </div>

      <Footer />
      {accountDelete && (
        <AccountDeleteModel
          onClose={handleCancelDeleteAccount}
          onConfirm={handleConfirmDeleteAccount}
          isDeleting={isDeletingAccount}
        />
      )}
    </>
  );
};

export default UserDashboardLayout;

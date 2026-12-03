import { useState, useEffect, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { api } from "@/api/axios";
import { useAuth } from "@/auth/AuthContext";
import MyChats from "@/components/common/MyChats";
import ChatPage from "@/components/common/ChatPage";
import LoginFormModel from "./LoginFormModel";
import SignupFormModel from "./SignupFormModel";
import ForgotPassword from "./ForgotPassword";
import OTPVerificationModal from "./OTPVerificationModal";
import PasswordResetModel from "./PasswordResetModel";

const isDetailPage = (pathname) => {
  if (!pathname) return false;
  const cleanPath =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;

  // Property detail pages: /properties/:slug or /property/:slug
  if (cleanPath.startsWith("/properties/")) return true;
  if (cleanPath.startsWith("/property/") && cleanPath !== "/property")
    return true;

  // Electronic detail pages: /electronic/:slug or /electronics/:slug
  if (cleanPath.startsWith("/electronic/")) return true;
  if (
    cleanPath.startsWith("/electronics/") &&
    cleanPath !== "/electronics"
  )
    return true;

  // Car detail pages: /car/:slug or /cars/:slug
  if (
    cleanPath.startsWith("/car/") &&
    cleanPath !== "/car" &&
    cleanPath !== "/cars"
  )
    return true;
  if (cleanPath.startsWith("/cars/") && cleanPath !== "/cars") return true;

  // Bike detail pages: /bike/:slug or /bikes/:slug
  if (
    cleanPath.startsWith("/bike/") &&
    cleanPath !== "/bike" &&
    cleanPath !== "/bikes"
  )
    return true;
  if (cleanPath.startsWith("/bikes/") && cleanPath !== "/bikes") return true;

  return false;
};

const parseNumericId = (val) => {
  if (!val) return null;
  if (typeof val === "number" && !isNaN(val)) return val;
  const str = String(val);
  const match = str.match(/\d+/);
  return match ? parseInt(match[0], 10) : null;
};

const FloatingChatWidget = () => {
  const location = useLocation();
  const { isAuthenticated, user: authUser } = useAuth();

  // My Chats states
  const [isMyChatsOpen, setIsMyChatsOpen] = useState(false);
  const [activeChat, setActiveChat] = useState(null);
  const [hasUnreadChats, setHasUnreadChats] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);

  // Auth modal states
  const [loginFormModel, setLoginFormModel] = useState(false);
  const [signupFormModel, setSignupFormModel] = useState(false);
  const [forgotPasswordModal, setForgotPasswordModal] = useState(false);
  const [otpVerificationModal, setOtpVerificationModal] = useState(false);
  const [passwordResetModel, setPasswordResetModel] = useState(false);
  const [forgotPhone, setForgotPhone] = useState("");

  // Load current user
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    const isLoggedIn = isAuthenticated || !!token;

    if (!isLoggedIn) {
      setCurrentUserId(null);
      return;
    }

    if (authUser?.id) {
      const id = parseNumericId(authUser.id);
      if (id) {
        setCurrentUserId(id);
        return;
      }
    }

    const loadCurrentUser = async () => {
      try {
        const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
        if (storedUser?.id) {
          const id = parseNumericId(storedUser.id);
          if (id) {
            setCurrentUserId(id);
            return;
          }
        }

        const response = await api.get("/getuser/profile");
        const userId = parseNumericId(
          response.data?.id || response.data?.data?.id
        );
        if (userId) {
          setCurrentUserId(userId);
        }
      } catch {
        // Silently fail if not logged in
      }
    };

    loadCurrentUser();
  }, [isAuthenticated, authUser]);

  // Check unread messages
  const checkUnreadMessages = useCallback(async () => {
    const token = localStorage.getItem("access_token");
    const isLoggedIn = isAuthenticated || !!token;
    if (!isLoggedIn || !currentUserId) return;

    try {
      const response = await api.get(
        `/chat/conversations?in_user_id=${currentUserId}`
      );
      const data = response.data;

      if (data?.status && Array.isArray(data.conversations)) {
        const hasUnread = data.conversations.some(
          (conversation) => Number(conversation.unread_count) > 0
        );
        setHasUnreadChats(hasUnread);
      } else {
        setHasUnreadChats(false);
      }
    } catch {
      setHasUnreadChats(false);
    }
  }, [currentUserId, isAuthenticated]);

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    const isLoggedIn = isAuthenticated || !!token;
    if (!isLoggedIn || !currentUserId) {
      setHasUnreadChats(false);
      return;
    }

    checkUnreadMessages();
    const interval = setInterval(() => {
      checkUnreadMessages();
    }, 5000);

    return () => clearInterval(interval);
  }, [currentUserId, isAuthenticated, checkUnreadMessages]);

  const handleChatButtonClick = () => {
    const token = localStorage.getItem("access_token");
    const isLoggedIn = isAuthenticated || !!token;

    if (!isLoggedIn) {
      setLoginFormModel(true);
      return;
    }

    setIsMyChatsOpen(true);
  };

  const handleCloseActiveChat = () => {
    setActiveChat(null);
    setIsMyChatsOpen(true);
  };

  // If on a detail page, do not render the floating chat button or modal
  if (isDetailPage(location.pathname)) {
    return null;
  }

  return (
    <>
      {/* Floating My Chats Button (positioned above WhatsApp widget) */}
      <button
        type="button"
        onClick={handleChatButtonClick}
        aria-label="Open My Chats"
        title="My Chats"
        className="fixed bottom-[115px] right-9 z-[9998] flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition-transform hover:scale-105 hover:bg-blue-700"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z" />
        </svg>

        {/* Red Dot Badge for unseen messages */}
        {hasUnreadChats && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 border-2 border-white"></span>
          </span>
        )}
      </button>

      {/* My Chats Inbox */}
      <MyChats
        isOpen={isMyChatsOpen}
        onClose={() => setIsMyChatsOpen(false)}
        onSelectConversation={(chat) => {
          setIsMyChatsOpen(false);
          setActiveChat(chat);
        }}
      />

      {/* Selected Active Conversation */}
      {activeChat && (
        <ChatPage
          isOpen={true}
          onClose={handleCloseActiveChat}
          propertyId={activeChat.propertyId}
          propertyName={activeChat.property || "Listing"}
          ownerId={activeChat.ownerId}
          ownerName={activeChat.name || "Seller"}
        />
      )}

      {/* Auth Modals */}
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
    </>
  );
};

export default FloatingChatWidget;

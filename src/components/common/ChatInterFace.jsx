// ============================================
// 3. ChatInterface.jsx (Updated Component)
// ============================================
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Delete, MailOutline, Drafts, ArrowForward } from "@mui/icons-material";

import {
  fetchNotifications,
  markAsRead,
  markAsUnread,
  deleteNotification,
  addNotification,
} from "../../redux/notificationSlice";

const ChatInterface = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Get state from Redux
  const { messages, unreadCount, loading, error } = useSelector(
    (state) => state.notifications
  );

  useEffect(() => {
    // Initial load
    dispatch(fetchNotifications());

    // Refresh when user returns to tab
    const handleFocus = () => dispatch(fetchNotifications());
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [dispatch]);

  // ==========================
  //   HANDLE NOTIFICATION CLICK & NAVIGATION
  // ==========================
  const handleNotificationClick = (message) => {
    if (!message) return;

    // Mark as read if unread
    if (message.is_read === 0) {
      dispatch(markAsRead(message.id));
    }

    // 1. Direct URL if provided
    const directUrl = message.url || message.link || message.data?.url;
    if (directUrl) {
      navigate(directUrl);
      return;
    }

    const titleText = (message.title || "").toLowerCase();
    const msgText = (message.message || "").toLowerCase();
    const fullText = `${titleText} ${msgText}`;

    // 2. Enquiry notification navigation
    if (fullText.includes("enquiry")) {
      // Determine category (property, electronic, car, bike)
      let category = "property";
      if (
        fullText.includes("electronic") ||
        fullText.includes("laptop") ||
        fullText.includes("tv") ||
        fullText.includes("television")
      ) {
        category = "electronic";
      } else if (fullText.includes("car")) {
        category = "car";
      } else if (
        fullText.includes("bike") ||
        fullText.includes("motorcycle") ||
        fullText.includes("bicycle")
      ) {
        category = "bike";
      }

      // "You received a new enquiry..." -> vendor received enquiry on their post ("post")
      // "Your enquiry for..." -> user sent enquiry ("property")
      let enquiryType = "post";
      if (
        fullText.includes("your enquiry") ||
        fullText.includes("enquiry sent") ||
        fullText.includes("you submitted")
      ) {
        enquiryType = "property";
      }

      navigate(`/seller-enquiry-list?type=${enquiryType}&category=${category}`, {
        state: { enquiryType, category },
      });
      return;
    }

    // 3. Chat message notification navigation
    if (fullText.includes("chat") || fullText.includes("message")) {
      navigate("/chat");
      return;
    }

    // Default fallback to enquiry list
    navigate("/seller-enquiry-list?type=post&category=property");
  };

  // ==========================
  //   TOGGLE READ/UNREAD
  // ==========================
  const toggleReadStatus = (id, currentStatus) => {
    if (currentStatus === 1) {
      dispatch(markAsUnread(id));
    } else {
      dispatch(markAsRead(id));
    }
  };

  // ==========================
  //    DELETE NOTIFICATION
  // ==========================
  const handleDelete = (id) => {
    dispatch(deleteNotification(id));
  };

  if (loading) {
    return (
      <div className="w-full flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Loading notifications...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full flex items-center justify-center min-h-screen">
        <p className="text-red-500">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="w-full bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Notifications</h1>
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-sm px-3 py-1 rounded-full">
              {unreadCount} Unread
            </span>
          )}
        </div>

        {messages.map((message) => (
          <div
            key={message.id}
            onClick={() => handleNotificationClick(message)}
            className={`p-4 mb-3 rounded-lg border flex justify-between items-start gap-4 transition-all cursor-pointer hover:shadow-md ${
              message.is_read === 0
                ? "bg-blue-50/70 border-blue-200 hover:bg-blue-100/70"
                : "bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300"
            }`}
          >
            {/* LEFT SIDE */}
            <div className="flex-grow">
              <div className="flex items-center mb-1">
                <h3 className="font-semibold text-lg mr-2 text-gray-900">{message.title}</h3>
                {message.status === "new" && (
                  <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded font-medium">
                    NEW
                  </span>
                )}
              </div>
              <p className="text-gray-700 text-sm mb-2">{message.message}</p>
              <div className="flex items-center gap-4 text-xs text-gray-400">
                <span>{new Date(message.created_at).toLocaleString()}</span>
                <span className="text-blue-600 font-medium hover:underline flex items-center gap-1">
                  View details &rarr;
                </span>
              </div>
            </div>

            {/* RIGHT SIDE - ACTION BUTTONS */}
            <div className="flex gap-2 flex-shrink-0">
              {/* READ/UNREAD TOGGLE */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleReadStatus(message.id, message.is_read);
                }}
                className="p-2 rounded-lg hover:bg-gray-200 transition-colors"
                title={
                  message.is_read === 0 ? "Mark as read" : "Mark as unread"
                }
              >
                {message.is_read === 0 ? (
                  <MailOutline className="text-blue-600" />
                ) : (
                  <Drafts className="text-gray-600" />
                )}
              </button>

              {/* DELETE BUTTON */}
              {/* <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(message.id);
                }}
                className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                title="Delete notification"
              >
                <Delete className="text-red-500" />
              </button> */}
            </div>
          </div>
        ))}

        {/* No Data */}
        {messages.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No notifications found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatInterface;

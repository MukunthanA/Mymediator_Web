
import React, { useEffect, useState } from "react";
import { Avatar, IconButton } from "@mui/material";
import { Close, Search, Forum } from "@mui/icons-material";
import { api } from "@/api/axios";
import { useAuth } from "@/auth/AuthContext";
import { getPlainMessagePreview } from "@/utils/chatProductCard";

const parseNumericId = (val) => {
  if (!val) return null;
  if (typeof val === "number" && !isNaN(val)) return val;
  const str = String(val);
  const match = str.match(/\d+/);
  return match ? parseInt(match[0], 10) : null;
};

const getTime = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const MyChats = ({ isOpen, onClose, onSelectConversation }) => {
  const { user: authUser } = useAuth();
  const [chats, setChats] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(
    authUser?.id ? parseNumericId(authUser.id) : null
  );

  useEffect(() => {
    if (authUser?.id) {
      setCurrentUserId(parseNumericId(authUser.id));
    } else {
      api
        .get("/getuser/profile")
        .then((res) => {
          const profileId = parseNumericId(res.data?.id || res.data?.data?.id);
          if (profileId) setCurrentUserId(profileId);
        })
        .catch(() => {
          try {
            const u = JSON.parse(localStorage.getItem("user") || "{}");
            const localId = parseNumericId(u?.id);
            if (localId) setCurrentUserId(localId);
          } catch (e) {}
        });
    }
  }, [authUser]);

  // Load conversations from DB whenever the inbox opens
  useEffect(() => {
    if (!isOpen) return;

    const loadChatsFromDb = async () => {
      const effectiveUserId =
        currentUserId || parseNumericId(authUser?.id);
      if (!effectiveUserId) {
        setChats([]);
        return;
      }
      setLoading(true);

      try {
        const res = await api.get(
          `/chat/conversations?in_user_id=${effectiveUserId}`
        );
        const data = res.data;

        if (data.status && Array.isArray(data.conversations)) {
          const formatted = data.conversations.map((item) => {
            const partner = item.partner || {};
            const pId = partner.id;
            return {
              id: `user-${pId}`,
              ownerId: pId,
              name: partner.name || `User #${pId}`,
              property: "Listing Enquiry",
              propertyId: "0",
              lastMessage: getPlainMessagePreview(item.last_message || ""),
              time: item.last_message_at ? getTime(item.last_message_at) : "",
              unread: item.unread_count || 0,
            };
          });

          setChats(formatted);
        }
      } catch (err) {
        console.error("Error loading chats from DB:", err);
      } finally {
        setLoading(false);
      }
    };

    loadChatsFromDb();
  }, [isOpen, currentUserId, authUser]);

  // Close inbox with Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  /*
   * Keep only one conversation per seller.
   * Multiple properties belonging to the same seller
   * should always use the same conversation.
   */
  const uniqueChats = chats.filter((chat, index, allChats) => {
    const ownerId = String(chat.ownerId ?? "").trim();

    // Primary identification: seller ID
    if (ownerId) {
      return (
        allChats.findIndex(
          (item) =>
            String(item.ownerId ?? "").trim() === ownerId
        ) === index
      );
    }

    // Fallback for older conversations without seller IDs
    const name = String(chat.name || "").trim().toLowerCase();

    if (name) {
      return (
        allChats.findIndex(
          (item) =>
            String(item.name || "").trim().toLowerCase() === name
        ) === index
      );
    }

    // Keep unidentified conversations separate
    return (
      allChats.findIndex((item) => item.id === chat.id) === index
    );
  });

  // Search conversations
  const filteredChats = uniqueChats.filter((chat) => {
    const query = searchText.trim().toLowerCase();

    if (!query) return true;

    return [
      chat.name,
      chat.property,
      chat.lastMessage,
    ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query));
  });

  return (
    <div
      className="fixed inset-0 z-[10000] flex justify-end bg-black/40"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="My Chats"
        className="flex h-full w-full max-w-full flex-col bg-white shadow-2xl sm:w-[420px]"
        onMouseDown={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 p-5">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              My Chats
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Your conversations with sellers
            </p>
          </div>

          <IconButton onClick={onClose} aria-label="Close My Chats">
            <Close />
          </IconButton>
        </div>

        {/* Search */}
        <div className="border-b border-gray-100 p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

            <input
              type="search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Search conversations..."
              className="w-full rounded-full bg-gray-100 py-3 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>
        </div>

        {/* Conversation list */}
        <div className="flex-1 overflow-y-auto">
          {filteredChats.map((chat) => (
            <button
              key={chat.id}
              type="button"
              onClick={() => onSelectConversation(chat)}
              className="flex w-full items-center gap-3 border-b border-gray-100 p-4 text-left transition hover:bg-gray-50"
            >
              <Avatar className="!bg-blue-700">
                {chat.name?.charAt(0)?.toUpperCase() || "S"}
              </Avatar>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate font-semibold text-gray-800">
                    {chat.name || "Seller"}
                  </h3>

                  <span className="whitespace-nowrap text-xs text-gray-400">
                    {chat.time || ""}
                  </span>
                </div>

                <p className="mt-1 truncate text-xs text-gray-500">
                  {chat.property || "Listing"}
                </p>

                <p className="mt-1 truncate text-sm text-gray-500">
                  {chat.lastMessage || "No messages yet"}
                </p>
              </div>

              {chat.unread > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs text-white">
                  {chat.unread}
                </span>
              )}
            </button>
          ))}

          {filteredChats.length === 0 && (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <Forum className="mb-3 !text-5xl text-gray-300" />

              <h3 className="font-semibold text-gray-700">
                {searchText
                  ? "No conversations found"
                  : "No chats yet"}
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                {searchText
                  ? "Try searching with another name or listing."
                  : "Start a conversation from any listing to see it here."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyChats;
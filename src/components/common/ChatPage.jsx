import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
  Avatar,
  IconButton,
} from "@mui/material";
import {
  Send,
  Search,
  ArrowBack,
  DoneAll,
  Forum,
  Close,
  Call,
} from "@mui/icons-material";
import { api } from "../../api/axios";
import { useAuth } from "../../auth/AuthContext";
import {
  encodeProductCardMessage,
  parseProductCardMessage,
  getPlainMessagePreview,
} from "../../utils/chatProductCard";

const getTime = (dateStr) => {
  const d = dateStr ? new Date(dateStr) : new Date();
  const valid = isNaN(d.getTime()) ? new Date() : d;
  return valid.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const formatDateLabel = (dateStr) => {
  const date = dateStr ? new Date(dateStr) : new Date();
  const d = isNaN(date.getTime()) ? new Date() : date;
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const isSameDay = (d1, d2) =>
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate();

  if (isSameDay(d, today)) return "Today";
  if (isSameDay(d, yesterday)) return "Yesterday";

  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getDateKey = (dateStr) => {
  const date = dateStr ? new Date(dateStr) : new Date();
  const d = isNaN(date.getTime()) ? new Date() : date;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const parseNumericId = (val) => {
  if (val === null || val === undefined || val === "") return null;
  if (typeof val === "number" && !isNaN(val)) return val;
  const str = String(val);
  const match = str.match(/\d+/);
  return match ? parseInt(match[0], 10) : null;
};

const ChatPage = ({
  isOpen = true,
  onClose = () => {},
  propertyId,
  propertyName,
  propertyImage = "",
  propertyPrice = "",
  propertyUrl = "",
  ownerId,
  ownerName = "Seller",
  initialMessage = "",
}) => {
  const { user: authUser } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [messageText, setMessageText] = useState("");
  const [searchText, setSearchText] = useState("");
  const [showSidebar, setShowSidebar] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [notice, setNotice] = useState("");
  const [currentUserId, setCurrentUserId] = useState(
    authUser?.id ? parseNumericId(authUser.id) : null
  );
  const [loading, setLoading] = useState(false);
  const [showCallConfirm, setShowCallConfirm] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const messageInputRef = useRef(null);
  const sentCardForSessionRef = useRef(false);

  // Clear legacy mock chats
  useEffect(() => {
    try {
      window.localStorage.removeItem("mymediator_property_chats_v1");
      window.localStorage.removeItem("Mymediator_property_chats_v1");
    } catch {}
  }, []);

  // Fetch logged in user profile ID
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
          } catch {}
        });
    }
  }, [authUser]);

  const currentPropertyId = String(
    propertyId ??
      new URLSearchParams(window.location.search).get("property_id") ??
      ""
  );
  const currentPropertyName = propertyName || "Listing";
  const currentOwnerName = ownerName || "Seller";

  const targetPartnerId = parseNumericId(ownerId);
  const effectiveUserId =
    currentUserId ||
    parseNumericId(authUser?.id) ||
    parseNumericId(JSON.parse(localStorage.getItem("user") || "{}")?.id);

  const activeTargetConvId = targetPartnerId ? `user-${targetPartnerId}` : null;

  // Active target conversation derived from props
  const activeTargetConv = useMemo(() => {
    if (!targetPartnerId) return null;
    return {
      id: `user-${targetPartnerId}`,
      ownerId: targetPartnerId,
      name: currentOwnerName,
      property: currentPropertyName,
      propertyId: currentPropertyId,
      propertyImage: propertyImage || "",
      propertyPrice: propertyPrice || "",
      propertyUrl: propertyUrl || "",
      lastMessage: "",
      time: "",
      unread: 0,
      online: true,
      messages: [],
    };
  }, [
    targetPartnerId,
    currentOwnerName,
    currentPropertyName,
    currentPropertyId,
    propertyImage,
    propertyPrice,
    propertyUrl,
  ]);

  // Selected conversation resolution:
  // 1. If selectedId is set, find in conversations or fallback to activeTargetConv
  // 2. Otherwise default to activeTargetConv if opened for a specific listing
  // 3. Otherwise first conversation in list
  const selectedConversation = useMemo(() => {
    if (selectedId) {
      const found = conversations.find((item) => item.id === selectedId);
      if (found) return found;
      if (activeTargetConv && selectedId === activeTargetConv.id) {
        return activeTargetConv;
      }
    }
    if (activeTargetConv) {
      return activeTargetConv;
    }
    return conversations[0] || null;
  }, [selectedId, conversations, activeTargetConv]);

  const activePartnerId = useMemo(() => {
    return (
      parseNumericId(selectedConversation?.ownerId) ||
      targetPartnerId ||
      null
    );
  }, [selectedConversation, targetPartnerId]);

  // Initialize selected chat and view state as soon as modal opens
  useEffect(() => {
    if (!isOpen) {
      sentCardForSessionRef.current = false;
      return;
    }
    sentCardForSessionRef.current = false;
    if (initialMessage && initialMessage.trim()) {
      setMessageText(initialMessage);
    }

    if (activeTargetConvId && activeTargetConv) {
      setSelectedId(activeTargetConvId);
      setShowSidebar(false); // Mobile opens straight into the active chat

      setConversations((prev) => {
        const exists = prev.some(
          (c) =>
            c.id === activeTargetConvId ||
            parseNumericId(c.ownerId) === targetPartnerId
        );
        if (exists) {
          return prev.map((c) =>
            c.id === activeTargetConvId ||
            parseNumericId(c.ownerId) === targetPartnerId
              ? {
                  ...c,
                  name: currentOwnerName || c.name,
                  property: currentPropertyName || c.property,
                  propertyId: currentPropertyId || c.propertyId,
                }
              : c
          );
        }
        return [activeTargetConv, ...prev];
      });
    } else {
      if (!selectedId) {
        setShowSidebar(true); // Mobile shows conversation list if no specific partner
      }
    }
    setNotice("");
  }, [
    isOpen,
    activeTargetConvId,
    activeTargetConv,
    targetPartnerId,
    currentOwnerName,
    currentPropertyName,
    currentPropertyId,
  ]);

  // Fetch thread messages from Database
  const fetchThreadMessages = useCallback(
    async (partnerId) => {
      const numericPartnerId = parseNumericId(partnerId);
      if (!numericPartnerId || !effectiveUserId) return;

      try {
        const res = await api.get(
          `/chat/messages/${numericPartnerId}?in_user_id=${effectiveUserId}`
        );
        const data = res.data || {};

        let rawMessages = [];
        if (Array.isArray(data.messages)) {
          rawMessages = data.messages;
        } else if (Array.isArray(data.data)) {
          rawMessages = data.data;
        } else if (Array.isArray(data)) {
          rawMessages = data;
        }

        const formatted = rawMessages.map((m) => ({
          id: m.id || `msg-${Math.random()}`,
          text: m.message || m.text || "",
          sender:
            parseNumericId(m.in_user_id || m.sender_id) === effectiveUserId
              ? "me"
              : "owner",
          time: getTime(m.created_at),
          createdAt: m.created_at || new Date().toISOString(),
          status: m.seen ? "seen" : "sent",
        }));

        const convId = `user-${numericPartnerId}`;
        const partnerName =
          data.partner?.name ||
          data.partner_name ||
          (numericPartnerId === targetPartnerId
            ? currentOwnerName
            : `User #${numericPartnerId}`);

        setConversations((prev) => {
          const exists = prev.some(
            (c) =>
              parseNumericId(c.ownerId) === numericPartnerId || c.id === convId
          );
          if (exists) {
            return prev.map((c) =>
              parseNumericId(c.ownerId) === numericPartnerId || c.id === convId
                ? {
                    ...c,
                    name: partnerName || c.name,
                    messages: formatted,
                    lastMessage:
                      getPlainMessagePreview(formatted[formatted.length - 1]?.text) ||
                      c.lastMessage,
                    time:
                      formatted[formatted.length - 1]?.time || c.time,
                  }
                : c
            );
          } else {
            return [
              {
                id: convId,
                ownerId: numericPartnerId,
                name: partnerName,
                property:
                  numericPartnerId === targetPartnerId
                    ? currentPropertyName
                    : "Property Enquiry",
                propertyId:
                  numericPartnerId === targetPartnerId
                    ? currentPropertyId
                    : "0",
                propertyImage:
                  numericPartnerId === targetPartnerId ? propertyImage : "",
                propertyPrice:
                  numericPartnerId === targetPartnerId ? propertyPrice : "",
                propertyUrl:
                  numericPartnerId === targetPartnerId ? propertyUrl : "",
                lastMessage:
                  getPlainMessagePreview(formatted[formatted.length - 1]?.text) ||
                  "",
                time: formatted[formatted.length - 1]?.time || "",
                unread: 0,
                online: true,
                messages: formatted,
              },
              ...prev,
            ];
          }
        });
      } catch (err) {
        console.error("Error loading chat thread from DB:", err);
      }
    },
    [
      effectiveUserId,
      targetPartnerId,
      currentOwnerName,
      currentPropertyName,
      currentPropertyId,
    ]
  );

  // Sync conversation threads from database
  const fetchDbConversations = useCallback(async () => {
    if (!effectiveUserId) return;
    setLoading(true);
    try {
      const res = await api.get(
        `/chat/conversations?in_user_id=${effectiveUserId}`
      );
      const data = res.data || {};

      let rawList = [];
      if (Array.isArray(data.conversations)) {
        rawList = data.conversations;
      } else if (Array.isArray(data.data)) {
        rawList = data.data;
      } else if (Array.isArray(data)) {
        rawList = data;
      }

      const loadedConvs = rawList.map((item) => {
        const partner = item.partner || item.user || {};
        const pId = parseNumericId(
          partner.id || item.out_user_id || item.partner_id
        );
        return {
          id: `user-${pId}`,
          ownerId: pId,
          name: partner.name || item.partner_name || `User #${pId}`,
          property: item.property_name || item.title || "Property Enquiry",
          propertyId: String(item.property_id || "0"),
          lastMessage: getPlainMessagePreview(
            item.last_message || item.message || ""
          ),
          time: item.last_message_at ? getTime(item.last_message_at) : "",
          unread: Number(item.unread_count) || 0,
          online: true,
          messages: [],
        };
      });

      setConversations((prev) => {
        const map = new Map();

        // 1. Preserve active target conversation at the top
        if (activeTargetConv) {
          const inPrev = prev.find(
            (c) =>
              c.id === activeTargetConv.id ||
              parseNumericId(c.ownerId) === activeTargetConv.ownerId
          );
          map.set(activeTargetConv.id, inPrev || activeTargetConv);
        }

        // 2. Preserve any previously fetched messages
        prev.forEach((c) => {
          if (!map.has(c.id)) {
            map.set(c.id, c);
          } else {
            const current = map.get(c.id);
            map.set(c.id, {
              ...current,
              messages: c.messages?.length ? c.messages : current.messages,
            });
          }
        });

        // 3. Merge loaded DB conversations
        loadedConvs.forEach((conv) => {
          if (map.has(conv.id)) {
            const existing = map.get(conv.id);
            map.set(conv.id, {
              ...existing,
              lastMessage: conv.lastMessage || existing.lastMessage,
              time: conv.time || existing.time,
              unread: conv.unread,
            });
          } else {
            map.set(conv.id, conv);
          }
        });

        return Array.from(map.values());
      });
    } catch (err) {
      console.error("Error loading conversations from DB:", err);
    } finally {
      setLoading(false);
    }
  }, [effectiveUserId, activeTargetConv]);

  // When active partner is set or changes, load thread messages from DB
  useEffect(() => {
    if (!isOpen || !activePartnerId || !effectiveUserId) return;
    fetchThreadMessages(activePartnerId);
  }, [isOpen, activePartnerId, effectiveUserId, fetchThreadMessages]);

  // Sync conversation list from DB
  useEffect(() => {
    if (!isOpen || !effectiveUserId) return;
    fetchDbConversations();
  }, [isOpen, effectiveUserId, fetchDbConversations]);

  // Scroll to bottom when messages update
  useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [isOpen, selectedConversation?.messages]);

  // Close with Escape key
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  const isOwnListing = Boolean(
    targetPartnerId &&
      effectiveUserId &&
      targetPartnerId === effectiveUserId
  );

  const handleSendMessage = async (event) => {
    event.preventDefault();
    const trimmedMessage = messageText.trim();
    if (!trimmedMessage && !selectedFile) return;

    const partnerId = activePartnerId || targetPartnerId;

    if (!partnerId) {
      setNotice("Cannot send message: no recipient selected.");
      return;
    }

    if (effectiveUserId === partnerId) {
      setNotice("You cannot send messages to yourself on your own listing.");
      return;
    }

    const hasProductContext =
      Boolean(currentPropertyId) &&
      partnerId === targetPartnerId &&
      Boolean(propertyImage || currentPropertyName);

    const shouldAttachProductCard =
      hasProductContext && !sentCardForSessionRef.current;

    const outgoingMessage = shouldAttachProductCard
      ? encodeProductCardMessage(
          {
            id: currentPropertyId,
            name: currentPropertyName,
            price: propertyPrice,
            image: propertyImage,
            url: propertyUrl || window.location.href,
          },
          trimmedMessage
        )
      : trimmedMessage;

    if (shouldAttachProductCard) {
      sentCardForSessionRef.current = true;
    }

    const optimisticMsg = {
      id: "temp-" + Date.now(),
      text: outgoingMessage,
      sender: "me",
      time: getTime(),
      createdAt: new Date().toISOString(),
      status: "sent",
    };

    // Optimistic UI update
    setConversations((prev) =>
      prev.map((c) => {
        if (
          parseNumericId(c.ownerId) === partnerId ||
          c.id === selectedConversation?.id
        ) {
          const newMsgs = [...(c.messages || []), optimisticMsg];
          return {
            ...c,
            messages: newMsgs,
            lastMessage: getPlainMessagePreview(outgoingMessage),
            time: getTime(),
          };
        }
        return c;
      })
    );

    setMessageText("");
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";

    try {
      await api.post("/chat/send", {
        in_user_id: effectiveUserId,
        out_user_id: partnerId,
        message: outgoingMessage,
      });

      // Sync fresh messages from server
      await fetchThreadMessages(partnerId);
    } catch (err) {
      console.error("Failed to save chat to database:", err);
      setNotice("Could not send message. Please check your connection.");
    }
  };

  const handleConversationSelect = (conversation) => {
    setSelectedId(conversation.id);
    setShowSidebar(false);
    fetchThreadMessages(conversation.ownerId);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex justify-end bg-black/50 backdrop-blur-xs transition-opacity"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Chat"
        className="flex h-full w-full min-w-0 max-w-full overflow-hidden bg-white shadow-2xl md:w-[900px] md:max-w-[85vw]"
        onMouseDown={(event) => event.stopPropagation()}
      >
        {/* Conversation list (Sidebar) */}
        <div
          className={`${
            showSidebar ? "flex" : "hidden md:flex"
          } w-full md:w-[350px] shrink-0 min-w-0 flex-col border-r border-gray-200 bg-white h-full`}
        >
          {/* Header */}
          <div className="border-b border-gray-200 p-4 shrink-0">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xl font-bold text-gray-800">Messages</h2>
              <IconButton
                onClick={onClose}
                size="small"
                aria-label="Close chat"
                className="text-gray-500 hover:text-gray-700 cursor-pointer"
              >
                <Close fontSize="small" />
              </IconButton>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search conversations..."
                aria-label="Search conversations by owner or property"
                className="w-full rounded-full bg-gray-100 py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>
          </div>

          {/* List items */}
          <div className="flex-1 overflow-y-auto">
            {conversations
              .filter(
                (c) =>
                  !searchText ||
                  c.name?.toLowerCase().includes(searchText.toLowerCase()) ||
                  c.property?.toLowerCase().includes(searchText.toLowerCase()) ||
                  c.lastMessage?.toLowerCase().includes(searchText.toLowerCase())
              )
              .map((conversation) => (
                <button
                  key={conversation.id}
                  type="button"
                  onClick={() => handleConversationSelect(conversation)}
                  className={`flex w-full items-center gap-3 border-b border-gray-100 p-4 text-left transition hover:bg-gray-50 cursor-pointer ${
                    selectedConversation?.id === conversation.id
                      ? "bg-blue-50/70"
                      : "bg-white"
                  }`}
                >
                  <Avatar className="bg-blue-700 text-white font-semibold">
                    {conversation.name?.charAt(0) || "S"}
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between items-baseline gap-2">
                      <h3 className="truncate font-semibold text-gray-800 text-sm">
                        {conversation.name}
                      </h3>
                      <span className="whitespace-nowrap text-[11px] text-gray-400">
                        {conversation.time}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-blue-700 font-medium">
                      {conversation.property}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-gray-500">
                      {conversation.lastMessage || "No messages yet"}
                    </p>
                  </div>
                  {conversation.unread > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[11px] font-bold text-white">
                      {conversation.unread}
                    </span>
                  )}
                </button>
              ))}

            {conversations.length === 0 && (
              <p className="p-8 text-center text-sm text-gray-400">
                {loading ? "Loading conversations..." : "No conversations yet"}
              </p>
            )}
          </div>
        </div>

        {/* Chat window */}
        <div
          className={`${
            showSidebar ? "hidden md:flex" : "flex"
          } min-w-0 flex-1 flex-col bg-white h-full`}
        >
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="flex items-center justify-between gap-2 border-b border-gray-200 px-3 py-3 md:px-4 md:py-3.5 bg-white shrink-0">
                <div className="flex min-w-0 items-center gap-2 md:gap-3">
                  {/* On mobile: Back button to return to conversation list */}
                  <button
                    type="button"
                    onClick={() => setShowSidebar(true)}
                    className="flex md:hidden shrink-0 items-center gap-1 text-sm font-medium text-blue-700 hover:text-blue-900 py-1 pr-1 cursor-pointer"
                    title="View all conversations"
                  >
                    <ArrowBack fontSize="small" />
                    <span className="text-xs font-semibold">Chats</span>
                  </button>

                  <Avatar className="bg-blue-700 text-white font-semibold">
                    {selectedConversation.name?.charAt(0) || "S"}
                  </Avatar>

                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-gray-800 text-sm md:text-base leading-tight">
                      {selectedConversation.name}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      if (isOwnListing) return;
                      setShowCallConfirm(true);
                    }}
                    disabled={isOwnListing}
                    className="flex items-center gap-1 rounded-full bg-[#02487C] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#01355c] disabled:opacity-40 cursor-pointer"
                    title="Ask for phone number"
                  >
                    <Call sx={{ fontSize: 15 }} />
                    <span>Call</span>
                  </button>

                  {/* Close Button */}
                  <IconButton
                    onClick={onClose}
                    size="small"
                    aria-label="Close chat"
                    className="text-gray-500 hover:text-gray-700 cursor-pointer"
                  >
                    <Close fontSize="small" />
                  </IconButton>
                </div>
              </div>

              {/* Listing Context Subheader */}
              {selectedConversation.property && (
                <div className="border-b border-blue-100 bg-blue-50/80 px-4 py-2.5 shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    {selectedConversation.propertyImage ? (
                      <img
                        src={selectedConversation.propertyImage}
                        alt={selectedConversation.property}
                        className="w-10 h-10 rounded-md object-cover border border-blue-200 shrink-0 bg-white"
                      />
                    ) : (
                      <Forum className="text-blue-700 shrink-0" fontSize="small" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">
                        Chat regarding listing
                      </p>
                      <p className="text-xs md:text-sm font-semibold text-gray-800 truncate">
                        {selectedConversation.property}
                      </p>
                      {selectedConversation.propertyPrice && (
                        <p className="text-xs font-bold text-[#02487C]">
                          {selectedConversation.propertyPrice}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto bg-gray-50 p-3 md:p-6">
                <div className="space-y-4">
                  {isOwnListing && (
                    <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-3 text-center text-xs font-medium text-yellow-800">
                      This is your own listing. You cannot chat with yourself.
                    </div>
                  )}

                  {notice && !isOwnListing && (
                    <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-3 text-center text-xs font-medium text-yellow-800">
                      {notice}
                    </div>
                  )}

                  {selectedConversation.messages &&
                    selectedConversation.messages.map((message, index) => {
                      const prevMessage =
                        selectedConversation.messages[index - 1];
                      const isFirstOfDay =
                        index === 0 ||
                        getDateKey(message.createdAt) !==
                          getDateKey(prevMessage?.createdAt);

                      const { productCard, text: displayText } =
                        parseProductCardMessage(message.text);

                      return (
                        <React.Fragment key={message.id}>
                          {isFirstOfDay && (
                            <div className="my-3 flex justify-center">
                              <span className="rounded-full border border-gray-200 bg-white/90 px-3 py-1 text-[11px] font-medium text-gray-500 shadow-xs">
                                {formatDateLabel(message.createdAt)}
                              </span>
                            </div>
                          )}

                          <div
                            className={`flex ${
                              message.sender === "me"
                                ? "justify-end"
                                : "justify-start"
                            }`}
                          >
                            <div
                              className={`max-w-[85%] break-words rounded-2xl px-4 py-2.5 shadow-xs md:max-w-[70%] ${
                                message.sender === "me"
                                  ? "rounded-br-xs bg-blue-700 text-white"
                                  : "rounded-bl-xs bg-white text-gray-800 border border-gray-100"
                              }`}
                            >
                              {productCard && (
                                <div className="mb-2 flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white p-2 text-gray-800 shadow-xs">
                                  {productCard.image && (
                                    <img
                                      src={productCard.image}
                                      alt={productCard.name || "Product"}
                                      className="h-12 w-12 shrink-0 rounded-lg object-cover border border-gray-200 bg-gray-50"
                                    />
                                  )}
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-xs font-semibold text-gray-900">
                                      {productCard.name || "Listing"}
                                    </p>
                                    {productCard.price && (
                                      <p className="text-xs font-bold text-[#02487C]">
                                        {productCard.price}
                                      </p>
                                    )}
                                    {productCard.url && (
                                      <a
                                        href={productCard.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-block text-[11px] font-medium text-blue-600 hover:underline"
                                      >
                                        View Listing ↗
                                      </a>
                                    )}
                                  </div>
                                </div>
                              )}
                              {displayText && (
                                <p className="whitespace-pre-wrap text-sm leading-relaxed">
                                  {displayText}
                                </p>
                              )}
                              <div
                                className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                                  message.sender === "me"
                                    ? "text-blue-100"
                                    : "text-gray-400"
                                }`}
                              >
                                <span>{message.time}</span>
                                {message.sender === "me" && (
                                  <DoneAll fontSize="inherit" />
                                )}
                              </div>
                            </div>
                          </div>
                        </React.Fragment>
                      );
                    })}

                  {(!selectedConversation.messages ||
                    selectedConversation.messages.length === 0) && (
                    <div className="py-16 text-center text-gray-400">
                      <Forum
                        sx={{ fontSize: 48 }}
                        className="mx-auto mb-2 text-gray-300"
                      />
                      <p className="text-sm font-medium">No messages yet.</p>
                      <p className="text-xs text-gray-400 mt-1">
                        Send a message to start chatting with{" "}
                        {selectedConversation.name}!
                      </p>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              </div>

              {/* Message Input Bar */}
              <form
                onSubmit={handleSendMessage}
                className="border-t border-gray-200 bg-white p-3 md:p-4 shrink-0"
              >
                <div className="flex items-center gap-2">
                  <input
                    ref={messageInputRef}
                    type="text"
                    value={messageText}
                    onChange={(event) => setMessageText(event.target.value)}
                    placeholder={
                      isOwnListing
                        ? "You cannot chat on your own listing"
                        : "Type your message..."
                    }
                    disabled={isOwnListing}
                    className="flex-1 rounded-full bg-gray-100 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-200 disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={!messageText.trim() || isOwnListing}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-700 text-white transition hover:bg-blue-800 disabled:opacity-40 cursor-pointer"
                    title="Send message"
                  >
                    <Send fontSize="small" />
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center text-gray-400 p-6 text-center">
              {/* Mobile top bar to navigate back to list or close */}
              <div className="w-full flex md:hidden items-center justify-between p-3 border-b border-gray-200 self-start mb-auto">
                <button
                  type="button"
                  onClick={() => setShowSidebar(true)}
                  className="flex items-center gap-1 text-sm font-medium text-blue-700 hover:text-blue-900 cursor-pointer"
                >
                  <ArrowBack fontSize="small" />
                  <span>View Chats</span>
                </button>
                <IconButton
                  onClick={onClose}
                  size="small"
                  aria-label="Close chat"
                  className="cursor-pointer"
                >
                  <Close fontSize="small" />
                </IconButton>
              </div>
              <div className="my-auto flex flex-col items-center">
                <Forum sx={{ fontSize: 56 }} className="text-gray-300 mb-2" />
                <p className="text-sm font-medium">
                  Select a conversation to start chatting
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Request Phone Number Confirmation Popup */}
      {showCallConfirm && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowCallConfirm(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Request phone number confirmation"
            className="w-full max-w-xs rounded-2xl bg-white p-5 shadow-xl border border-gray-100"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 mb-2">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#02487C]">
                <Call fontSize="small" />
              </div>
              <h4 className="text-sm font-bold text-gray-900">
                Request Phone Number
              </h4>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed mb-4">
              Are you sure you want to request the seller&apos;s phone number?
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCallConfirm(false)}
                className="rounded-lg border border-gray-200 px-3.5 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCallConfirm(false);
                  setMessageText("Hello,Can i get your number please");
                  messageInputRef.current?.focus();
                }}
                className="rounded-lg bg-[#02487C] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#01355c] cursor-pointer"
              >
                Yes, Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatPage;
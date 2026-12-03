
const CHAT_STORAGE_KEY = "mymediator_property_chats_v1";

const normalizeId = (value) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  return String(value).trim();
};

// Identify a conversation by seller, not by property.
const getChatIdentity = (chat) => {
  const ownerId = normalizeId(chat?.ownerId);

  if (ownerId) {
    return `owner_${ownerId}`;
  }

  // Fallback for older records that have no seller ID.
  const name = String(chat?.name || "").trim().toLowerCase();

  return name ? `name_${name}` : null;
};

// Merge messages while preventing duplicate message IDs.
const mergeMessages = (...messageGroups) => {
  const merged = [];
  const seen = new Set();

  messageGroups.forEach((group) => {
    if (!Array.isArray(group)) return;

    group.forEach((message) => {
      if (!message) return;

      const key =
        message.id !== undefined && message.id !== null
          ? `id_${message.id}`
          : `content_${JSON.stringify(message)}`;

      if (seen.has(key)) return;

      seen.add(key);
      merged.push(message);
    });
  });

  return merged;
};

// Merge duplicate seller conversations without losing messages.
const mergeDuplicateChats = (existingChat, duplicateChat) => {
  const messages = mergeMessages(
    existingChat.messages,
    duplicateChat.messages
  );

  const existingTime = existingChat.time || "";
  const duplicateTime = duplicateChat.time || "";

  const latest =
    duplicateTime >= existingTime ? duplicateChat : existingChat;

  return {
    ...existingChat,
    ...duplicateChat,

    // Keep one stable conversation ID.
    id: existingChat.id || duplicateChat.id,

    // Keep seller identity.
    ownerId: existingChat.ownerId ?? duplicateChat.ownerId,

    // Use the latest property details viewed for this seller.
    propertyId: latest.propertyId ?? existingChat.propertyId ?? duplicateChat.propertyId,
    property: latest.property || existingChat.property || duplicateChat.property || "Listing",

    name: duplicateChat.name || existingChat.name || "Seller",
    category: duplicateChat.category || existingChat.category || "",
    image: duplicateChat.image || existingChat.image || "",

    // Preserve all unique messages.
    messages,

    lastMessage:
      latest.lastMessage ||
      existingChat.lastMessage ||
      duplicateChat.lastMessage ||
      "",

    time: latest.time || existingTime || duplicateTime,

    unread: Math.max(
      Number(existingChat.unread) || 0,
      Number(duplicateChat.unread) || 0
    ),
  };
};

// Keep only one conversation per seller.
const consolidateChats = (chats) => {
  if (!Array.isArray(chats)) return [];

  const result = [];
  const identityMap = new Map();

  chats.forEach((chat) => {
    if (!chat || typeof chat !== "object") return;

    const identity = getChatIdentity(chat);

    // Keep records without any usable seller identity separate.
    if (!identity) {
      result.push(chat);
      return;
    }

    if (!identityMap.has(identity)) {
      identityMap.set(identity, result.length);
      result.push(chat);
      return;
    }

    const existingIndex = identityMap.get(identity);

    result[existingIndex] = mergeDuplicateChats(
      result[existingIndex],
      chat
    );
  });

  return result;
};

// Get all saved conversations and clean up old duplicates.
export const getChats = () => {
  try {
    const savedChats = localStorage.getItem(CHAT_STORAGE_KEY);

    if (!savedChats) return [];

    const parsedChats = JSON.parse(savedChats);

    if (!Array.isArray(parsedChats)) return [];

    const uniqueChats = consolidateChats(parsedChats);

    // Persist the cleaned list so old duplicates do not return.
    localStorage.setItem(
      CHAT_STORAGE_KEY,
      JSON.stringify(uniqueChats)
    );

    return uniqueChats;
  } catch (error) {
    console.error("Failed to load chats:", error);
    return [];
  }
};

// Save all conversations.
export const saveChats = (chats) => {
  try {
    const uniqueChats = consolidateChats(chats);

    localStorage.setItem(
      CHAT_STORAGE_KEY,
      JSON.stringify(uniqueChats)
    );

    window.dispatchEvent(new Event("myChatsUpdated"));

    return true;
  } catch (error) {
    console.error("Failed to save chats:", error);
    return false;
  }
};

// Find an existing conversation by seller ID.
export const findExistingChat = (propertyId, ownerId) => {
  const normalizedOwnerId = normalizeId(ownerId);

  if (!normalizedOwnerId) return null;

  return (
    getChats().find(
      (chat) => normalizeId(chat.ownerId) === normalizedOwnerId
    ) || null
  );
};

// Reuse an existing seller conversation or create a new one.
export const createOrGetChat = (chatDetails) => {
  const propertyId = normalizeId(chatDetails?.propertyId);
  const ownerId = normalizeId(chatDetails?.ownerId);

  if (!ownerId) {
    console.error(
      "Cannot create chat: seller ID is missing.",
      chatDetails
    );
    return null;
  }

  const chats = getChats();

  const existingIndex = chats.findIndex(
    (chat) => normalizeId(chat.ownerId) === ownerId
  );

  // Reuse the existing conversation for this seller.
  if (existingIndex !== -1) {
    const existingChat = chats[existingIndex];

    const updatedChat = {
      ...existingChat,

      name: chatDetails.name || existingChat.name || "Seller",
      property: chatDetails.property || existingChat.property || "Listing",
      propertyId: propertyId || existingChat.propertyId,
      ownerId,

      category: chatDetails.category || existingChat.category || "",
      image: chatDetails.image || existingChat.image || "",
    };

    const updatedChats = [...chats];
    updatedChats[existingIndex] = updatedChat;

    saveChats(updatedChats);

    return updatedChat;
  }

  // Create a conversation only if this seller has no existing chat.
  const newChat = {
    id: `chat_${Date.now()}_${Math.random()
      .toString(36)
      .slice(2, 9)}`,

    ownerId,
    name: chatDetails.name || "Seller",
    property: chatDetails.property || "Listing",
    propertyId,
    category: chatDetails.category || "",
    image: chatDetails.image || "",

    lastMessage: "",
    time: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),

    unread: 0,
    online: false,
    messages: [],
  };

  saveChats([newChat, ...chats]);

  return newChat;
};
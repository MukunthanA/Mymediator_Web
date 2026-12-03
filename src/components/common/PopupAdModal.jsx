import React, { useEffect, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import { api } from "@/api/axios";
import { normalizeAdLink } from "./AdsGrid";

const POPUP_DELAY_MS = 20000;
const SESSION_KEY = "mymediator_popup_ad_closed";

const PopupAdModal = () => {
  const [popupAd, setPopupAd] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY) === "1") {
      return undefined;
    }

    let isMounted = true;
    const timer = setTimeout(async () => {
      try {
        const res = await api.get("/popup-ad");
        const ad = res?.data?.top || (Array.isArray(res?.data?.data) ? res.data.data[0] : null);
        if (isMounted && ad && ad.image_url) {
          setPopupAd(ad);
          setIsOpen(true);
        }
      } catch (err) {
        console.error("Failed to fetch popup ad:", err);
      }
    }, POPUP_DELAY_MS);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    sessionStorage.setItem(SESSION_KEY, "1");
  };

  if (!isOpen || !popupAd) return null;

  const href = normalizeAdLink(popupAd.link);

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label={popupAd.title || "Advertisement"}
    >
      <div
        className="relative w-full max-w-lg rounded-xl overflow-hidden bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close advertisement"
          className="absolute top-2.5 right-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black transition-colors cursor-pointer"
        >
          <CloseIcon fontSize="small" />
        </button>

        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleClose}
            className="block w-full"
          >
            <img
              src={popupAd.image_url}
              alt={popupAd.title || "Popup Advertisement"}
              className="w-full max-h-[80vh] object-contain bg-black/5 block"
            />
          </a>
        ) : (
          <img
            src={popupAd.image_url}
            alt={popupAd.title || "Popup Advertisement"}
            className="w-full max-h-[80vh] object-contain bg-black/5 block"
          />
        )}
      </div>
    </div>
  );
};

export default PopupAdModal;

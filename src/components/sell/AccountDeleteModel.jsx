import React from "react";
import CloseIcon from "@mui/icons-material/Close";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { Link } from "react-router-dom";

const AccountDeleteModal = ({ onClose, onConfirm, isDeleting }) => {
  return (
    <div
      style={{ backdropFilter: "blur(10px)" }}
      className="fixed inset-0 bg-[#31303085] bg-opacity-50 flex items-center justify-center p-4 z-999"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full relative overflow-hidden p-6 z-99 border border-gray-100">
        {/* Close button */}
        <button
          onClick={onClose}
          disabled={isDeleting}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100 disabled:opacity-50"
          aria-label="Close"
        >
          <CloseIcon size={20} />
        </button>

        {/* Warning Icon */}
        <div className="flex justify-center mb-3">
          <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center text-red-600">
            <WarningAmberIcon sx={{ fontSize: 34 }} />
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-3">
          <h2 className="text-xl font-bold text-gray-900">Delete Account</h2>
        </div>

        {/* Content */}
        <div className="text-center px-2">
          <p className="text-gray-700 text-sm mb-6 leading-relaxed">
            Are you sure you want to delete your account? This action cannot be
            undone and will permanently delete your account, listings, and all
            associated data. If your data changes afterwards, you won't be able
            to recover your account again.
          </p>

          {/* Yes / No Buttons */}
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              className="cursor-pointer flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2.5 px-6 rounded-xl transition-colors disabled:opacity-50 text-sm"
            >
              No, Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isDeleting}
              className="cursor-pointer flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 px-6 rounded-xl transition-colors disabled:opacity-50 min-w-[120px] flex items-center justify-center text-sm shadow-sm"
            >
              {isDeleting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                  Deleting...
                </>
              ) : (
                "Yes, Delete"
              )}
            </button>
          </div>

          {/* Alternative Link to Delete Account Form */}
          <div className="mt-5 pt-4 border-t border-gray-100">
            <Link
              to="/delete-account"
              onClick={onClose}
              className="text-xs text-[#0f1c5e] hover:underline font-medium"
            >
              Need to request deletion via form or contact support? Click here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountDeleteModal;
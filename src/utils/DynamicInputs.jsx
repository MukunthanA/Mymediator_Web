import React, { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { clearFocusedField } from "../redux/salehouseformslice";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import FileUploadIcon from "@mui/icons-material/FileUpload";
import ImageIcon from "@mui/icons-material/Image";
import VideoCameraBackIcon from "@mui/icons-material/VideoCameraBack";
import VideoCompressionProgress from "@/components/common/VideoCompressionProgress";
import { subscribeVideoCompression } from "@/utils/videoCompressor";

const DynamicInputs = ({
  type,
  id,
  name,
  value,
  onChange,
  onBlur,
  error,
  touched,
  className,
  options = [],
  placeholder,
  focusedField,
  onDrop,
  onDragOver,
  onDragLeave,
  isDragging,
  handleFileChange,
  accept,
  disabled,
  readOnly,
  ...rest
}) => {
  // Get dispatch from Redux
  const dispatch = useDispatch();

  // Append error class if needed
  const inputClasses = `${className} ${touched && error ? "border border-red-500" : ""
    }`;

  const inputRef = useRef(null);
  const [compressState, setCompressState] = useState({
    isCompressing: false,
    progress: 0,
    fileName: "",
  });

  useEffect(() => {
    if (type !== "file-video") return undefined;
    return subscribeVideoCompression(setCompressState);
  }, [type]);

  useEffect(() => {
    if (focusedField === name && inputRef.current) {
      // Always scroll smoothly to the element
      inputRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      // Focus the element after a slight delay to ensure smooth scrolling completes
      setTimeout(() => {
        inputRef.current.focus();

        // Clear focused field after focusing
        setTimeout(() => {
          dispatch(clearFocusedField());
        }, 100);
      }, 300);
    }
  }, [focusedField, name, dispatch]);

  if (type === "file-image") {
    return (
      <>
        <div
          className={`w-full max-w-sm h-14 px-6 rounded-[10px] border border-[#bfbfbf] 
          bg-white h-[100px] flex items-center justify-center space-x-4 ${isDragging ? "border-blue-500 bg-blue-50" : ""
            } ${touched && error ? "border-red-500" : ""}`}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
        >
          <input
            ref={inputRef}
            type="file"
            name={name}
            id={id}
            multiple
            className="hidden"
            onChange={handleFileChange}
            accept={accept || "image/*"}
          />
          <label
            htmlFor={id}
            className="cursor-pointer flex items-center justify-center"
          >
            <FileUploadIcon className="text-gray-700 mr-2" />
            <span className="text-gray-700">Upload Images</span>
          </label>
          <ImageIcon className="text-gray-700" />
        </div>
        {touched && error && !isDragging && (
          <p className="text-red-500 text-xs mt-2 px-4">
            {Array.isArray(error) ? error : error}
          </p>
        )}

        {/* {touched &&
          error &&
          !isDragging &&
          (Array.isArray(error) ? (
            <ul className="text-red-500 text-xs mt-2 px-4 space-y-1">
              {error.map((errMsg, index) => (
                <li key={index}>• {errMsg}</li>
              ))}
            </ul>
          ) : (
            <p className="text-red-500 text-xs mt-2 px-4">{error}</p>
          ))} */}
      </>
    );
  }

  if (type === "file-video") {
    return (
      <>
        <div
          className={`w-full max-w-sm h-14 px-6 rounded-[10px] border border-[#bfbfbf] 
          bg-white h-[100px] flex items-center justify-center space-x-4 ${isDragging ? "border-blue-500 bg-blue-50" : ""
            } ${touched && error ? "border-red-500" : ""}`}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
        >
          <input
            ref={inputRef}
            type="file"
            name={name}
            id={id}
            multiple
            className="hidden"
            onChange={handleFileChange}
            accept={accept || "video/*"}
          />
          <label htmlFor={id} className="cursor-pointer flex flex-col items-center justify-center text-center">
            <div className="flex items-center justify-center">
              <FileUploadIcon className="text-gray-700 mr-2" />
              <span className="text-gray-700 text-sm font-medium">Upload Videos</span>
            </div>
            <span className="text-[11px] text-gray-500 mt-1 font-normal">
              (Below 20 MB &bull; MP4, MOV, AVI)
            </span>
          </label>
          <VideoCameraBackIcon className="text-gray-700" />
        </div>
        <VideoCompressionProgress {...compressState} />
        {touched && error && !isDragging && (
          <p className="text-red-500 text-xs mt-2 px-4">
            {Array.isArray(error) ? error[0] : error}
          </p>
        )}
      </>
    );
  }

  return (
    <>
      {type === "select" ? (
        <div className="relative">
          <select
            ref={inputRef}
            id={id}
            name={name}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            disabled={disabled}
            className={`${inputClasses} ${disabled ? "cursor-not-allowed bg-gray-100" : ""}`}
            placeholder={placeholder}
          >
            <option value="" disabled>
              {placeholder || "Select an option"}
            </option>
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 h-[50px]">
            <KeyboardArrowDownIcon className="text-gray-500" />
          </div>
        </div>
      ) : type === "textarea" ? (
        <textarea
          ref={inputRef}
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
          readOnly={readOnly}
          className={`${inputClasses} ${disabled || readOnly ? "cursor-not-allowed bg-gray-100" : ""}`}
          placeholder={placeholder}
        />
      ) : (
        <input
          type={type}
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
          readOnly={readOnly}
          className={`${inputClasses} ${disabled || readOnly ? "cursor-not-allowed bg-gray-100" : ""}`}
          ref={inputRef}
          placeholder={placeholder}
        />
      )}

      {/* Show error message if field is touched and has error */}
      {touched && error && (
        <p className="text-red-500 text-xs mt-2 px-4">{error}</p>
      )}
    </>
  );
};

export default DynamicInputs;
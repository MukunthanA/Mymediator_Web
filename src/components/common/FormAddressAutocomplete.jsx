import React, { useState, useEffect, useRef } from "react";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CloseIcon from "@mui/icons-material/Close";
import { getAutocompletePredictions, getPlaceDetails } from "../../services/placesService";

const FormAddressAutocomplete = ({
  value = "",
  name = "address",
  id = "address",
  placeholder = "Type address or click map button",
  className = "",
  onChange,
  onBlur,
  onPlaceSelect,
  error,
  touched,
  focusedField,
}) => {
  const [query, setQuery] = useState(value || "");
  const [predictions, setPredictions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const debounceTimerRef = useRef(null);

  // Sync internal query when value prop changes externally (e.g. from map picker)
  useEffect(() => {
    setQuery(value || "");
  }, [value]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch predictions with 300ms debounce
  const handleInputChange = (e) => {
    const newVal = e.target.value;
    setQuery(newVal);
    if (onChange) onChange(e);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    const trimmed = newVal.trim();
    if (!trimmed || trimmed.length < 2) {
      setPredictions([]);
      setIsOpen(false);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    debounceTimerRef.current = setTimeout(async () => {
      try {
        const results = await getAutocompletePredictions(trimmed);
        setPredictions(results);
        setIsOpen(results.length > 0);
      } catch (err) {
        console.error("Form autocomplete search error:", err);
        setPredictions([]);
      } finally {
        setIsLoading(false);
      }
    }, 300);
  };

  const handleSelectPrediction = async (item) => {
    const displayAddr = item.description || item.mainText;
    setQuery(displayAddr);
    setIsOpen(false);

    // Trigger synthetic change event for formik/form state
    if (onChange) {
      onChange({
        target: { name, value: displayAddr },
      });
    }

    try {
      const details = await getPlaceDetails(item.placeId);
      if (details && onPlaceSelect) {
        onPlaceSelect(details);
      } else if (onPlaceSelect) {
        onPlaceSelect({
          address: displayAddr,
          latitude: null,
          longitude: null,
        });
      }
    } catch (err) {
      console.error("Failed to get place details:", err);
    }
  };

  const handleClear = () => {
    setQuery("");
    setPredictions([]);
    setIsOpen(false);
    if (onChange) {
      onChange({ target: { name, value: "" } });
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-sm">
      <div className="relative flex items-center">
        <input
          type="text"
          name={name}
          id={id}
          value={query}
          onChange={handleInputChange}
          onBlur={onBlur}
          onFocus={() => {
            if (predictions.length > 0) setIsOpen(true);
          }}
          placeholder={placeholder}
          className={
            className ||
            "appearance-none w-full max-w-sm px-4 py-3 rounded-full border border-[#bfbfbf] bg-white focus:outline-none pr-9"
          }
        />
        {isLoading ? (
          <div className="absolute right-3 w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin pointer-events-none" />
        ) : query ? (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 text-gray-400 hover:text-gray-600 focus:outline-none"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        ) : null}
      </div>

      {error && touched && (
        <span className="text-red-500 text-xs mt-1 block px-4">{error}</span>
      )}

      {/* Dropdown Suggestions */}
      {isOpen && predictions.length > 0 && (
        <ul className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-56 overflow-y-auto divide-y divide-gray-100">
          {predictions.map((item, index) => (
            <li
              key={item.placeId || index}
              onClick={() => handleSelectPrediction(item)}
              className="flex items-start gap-2.5 px-3 py-2 hover:bg-blue-50 cursor-pointer transition-colors text-left"
            >
              <LocationOnIcon className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-800 truncate">
                  {item.mainText}
                </div>
                {item.secondaryText && (
                  <div className="text-xs text-gray-500 truncate">
                    {item.secondaryText}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default FormAddressAutocomplete;

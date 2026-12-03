import React, { useState, useEffect, useRef } from "react";
import SearchIcon from "@mui/icons-material/Search";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CloseIcon from "@mui/icons-material/Close";
import { getAutocompletePredictions, getPlaceDetails } from "../../services/placesService";

const LocationSearchAutocomplete = ({
  onLocationSelect,
  placeholder = "Search for area, street name...",
  className = "",
  inputClassName = "",
  autoFocus = false,
}) => {
  const [query, setQuery] = useState("");
  const [predictions, setPredictions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);
  const containerRef = useRef(null);
  const debounceTimerRef = useRef(null);

  // Close dropdown on click outside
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
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    const trimmed = query.trim();
    if (!trimmed || trimmed.length < 2) {
      setPredictions([]);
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
        console.error("Autocomplete search error:", err);
        setPredictions([]);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [query]);

  const handleSelectPrediction = async (item) => {
    if (isSelecting) return;
    setIsSelecting(true);
    setQuery(item.description || item.mainText);
    setIsOpen(false);

    try {
      const details = await getPlaceDetails(item.placeId);
      if (details) {
        onLocationSelect(details);
      } else {
        // Fallback with basic prediction info
        onLocationSelect({
          address: item.description,
          city: item.mainText,
          state: item.secondaryText,
          country: "India",
          latitude: "",
          longitude: "",
        });
      }
    } catch (err) {
      console.error("Failed to get place details:", err);
    } finally {
      setIsSelecting(false);
    }
  };

  const handleClear = () => {
    setQuery("");
    setPredictions([]);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <div className="relative flex items-center">
        <SearchIcon className="absolute left-3 text-gray-400 pointer-events-none w-5 h-5" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => {
            if (predictions.length > 0) setIsOpen(true);
          }}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className={`w-full pl-10 pr-9 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm ${inputClassName}`}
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

      {/* Predictions Dropdown */}
      {isOpen && predictions.length > 0 && (
        <ul className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 max-h-60 overflow-y-auto divide-y divide-gray-100">
          {predictions.map((item, index) => (
            <li
              key={item.placeId || index}
              onClick={() => handleSelectPrediction(item)}
              className="flex items-start gap-2.5 px-3 py-2.5 hover:bg-blue-50 cursor-pointer transition-colors text-left"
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

export default LocationSearchAutocomplete;

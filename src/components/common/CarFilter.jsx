import React, { useState, useEffect } from "react";
import styles from "@/styles/Home.module.css";
import IMAGES from "@/utils/images.js";
import CarCategoryFilter from "./filter/car/CarCategoryFilter";
import CarBrandModelSection from "./filter/car/CarBrandModelSection";
import CarPrizeFilter from "./filter/car/CarPrizeFilter";
import CarKilometersFilter from "./filter/car/CarKilometersFilter";
import CarYearFilter from "./filter/car/CarYearFilter";
import ListedBySection from "./filter/property/ListedBySection";
import CarTransmissionFilter from "./filter/car/CarTransmissionFilter";
import CarOwnerFilter from "./filter/car/CarOwnerFilter";
import CarFuelTypeFilter from "./filter/car/CarFuelTypeFilter";
import { useLocation } from "react-router-dom";
const CarFilter = ({
  isFilterOpen,
  isMobile,
  onApplyFilters,
  currentFilters,
  autoApply = false,
  onClose,
}) => {
  const location = useLocation();
  const prevPathRef = React.useRef(location.pathname);

  // Clear filters when URL changes
  useEffect(() => {
    if (prevPathRef.current !== location.pathname) {
      prevPathRef.current = location.pathname;
      handleClearAllFilters();
      console.log("URL changed, filters cleared.");
    }
  }, [location.pathname]);

  const [expandedSections, setExpandedSections] = useState({
    categories: true,
    location: true,
    brand: true,
    price: true,
    kmDriven: true,
    year: true,
    owners: true,
    fuel: true,
    transmission: true,
  });

  const toggleSection = (section) => {
    setExpandedSections({
      ...expandedSections,
      [section]: !expandedSections[section],
    });
  };

  // Initialize filters state with current filters or default values
  const [filters, setFilters] = useState({
    type: "car",
    price_range: "",
    subcategory_id: "",
    listed_by_id:"",
    year_filter: "",

    brand_id: "",
    model_id: "",
    fuel_type_id: "",
    transmission_id: "",
    number_of_owner_id: "",
    kilometer_range: "",
    latitude: "",
    longitude: "",
    ...currentFilters, // Override with current filters from parent
  });

  // Disable auto-apply on mobile devices
  const shouldAutoApply = autoApply && !isMobile;

  // Function to handle filter application
  const handleApplyFilters = (shouldCloseFilter = true) => {
    console.log("=== HANDLE APPLY FILTERS ===");
    console.log("Current filters state:", filters);

    // Clean up filters - remove empty values
    const cleanedFilters = Object.entries(filters).reduce(
      (acc, [key, value]) => {
        if (value && value !== "" && value !== null && value !== undefined) {
          // Handle arrays
          if (Array.isArray(value)) {
            if (value.length > 0) {
              acc[key] = value;
            }
          } else {
            acc[key] = value;
          }
        }
        return acc;
      },
      {}
    );

    console.log("Cleaned filters to send:", cleanedFilters);

    // Call the parent's apply filters function
    if (onApplyFilters) {
      onApplyFilters(cleanedFilters, shouldCloseFilter);
    } else {
      console.error("onApplyFilters function not provided!");
    }
  };

  // Clear all filters function
  const handleClearAllFilters = () => {
    const clearedFilters = {
      type: "car",
      listed_by_id:"",
      price_range: "",
      brand_id: "",
      model_id: "",
      year_filter: "",
      fuel_type_id: "",
      transmission_id: "",
      number_of_owner_id: "",
      subcategory_id: "",
      latitude: filters.latitude, // Keep location
      longitude: filters.longitude, // Keep location
      kilometer_range: "",
    };

    setFilters(clearedFilters);

    // Apply the cleared filters immediately if auto-apply is disabled
    if (!autoApply && onApplyFilters) {
      onApplyFilters(clearedFilters);
    }
  };

  // Update local filters when currentFilters prop changes
  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      ...currentFilters,
    }));
  }, [currentFilters]);

  // Auto-apply filters when filters change (with debounce) - only if autoApply is enabled
  useEffect(() => {
    if (!shouldAutoApply) return; // Skip auto-apply if disabled or on mobile

    const timeoutId = setTimeout(() => {
      handleApplyFilters();
    }, 500); // 500ms debounce to prevent too many API calls

    return () => clearTimeout(timeoutId);
  }, [
    filters.price_range,
    filters.listed_by_id,
    filters.brand_id,
    filters.model_id,
    filters.year_filter,
    filters.fuel_type_id,
    filters.transmission_id,
    filters.subcategory_id,
    filters.kilometer_range,
    filters.number_of_owner_id,
    shouldAutoApply,
  ]); // Dependencies: all filter values that should trigger auto-apply

  const [locationData, setLocationData] = useState({
    address: "",
    city: "",
    state: "",
    latitude: "",
    longitude: "",
  });

  // Helper functions for extracting city and state
  const extractCityFromAddress = (address) => {
    if (!address) return "";
    const parts = address.split(",");
    return parts[0]?.trim() || "";
  };

  const extractStateFromAddress = (address) => {
    if (!address) return "";
    const parts = address.split(",");
    return parts[1]?.trim() || "";
  };

  // Function to get location from localStorage
  const loadLocationFromStorage = () => {
    try {
      const selectedLocationStr = localStorage.getItem("selectedLocation");

      if (!selectedLocationStr) {
        return;
      }

      const selectedLocation = JSON.parse(selectedLocationStr);

      if (selectedLocation.latitude && selectedLocation.longitude) {
        const newLocationData = {
          address:
            selectedLocation.address ||
            selectedLocation.formatted_address ||
            "",
          city:
            selectedLocation.city ||
            extractCityFromAddress(selectedLocation.address) ||
            "",
          state:
            selectedLocation.state ||
            extractStateFromAddress(selectedLocation.address) ||
            "",
          latitude: parseFloat(selectedLocation.latitude),
          longitude: parseFloat(selectedLocation.longitude),
        };

        setLocationData(newLocationData);

        // Update filters with latitude and longitude (hidden values)
        setFilters((prev) => ({
          ...prev,
          latitude: newLocationData.latitude,
          longitude: newLocationData.longitude,
        }));
      }
    } catch (error) {
      console.error("Error reading selectedLocation from localStorage:", error);
    }
  };

  // Load location from localStorage on component mount
  useEffect(() => {
    loadLocationFromStorage();
  }, []);

  return (
    <div
      className={`${
        styles.mymediator__filterContainer
      } bg-white rounded-lg shadow-sm no-scrollbar ${
        isMobile
          ? "w-full max-w-sm transform transition-transform duration-300 ease-in-out z-40 p-4 h-full"
          : "h-[600px] overflow-y-auto sticky top-[150px]"
      } ${
        isFilterOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      }`}
    >
      <div className={`${isMobile ? "h-full" : "h-[600px]"} overflow-y-auto pb-4 px-2 no-scrollbar`}>
        <div className="pt-2 pb-4 sticky top-0 bg-[#fff] z-40">
          {isMobile && onClose && (
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-gray-200">
              <span className="text-lg font-bold text-gray-800">Filter</span>
              <button
                type="button"
                onClick={onClose}
                className="w-[30px] h-[30px] bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center text-xl font-bold transition-colors cursor-pointer shadow-sm"
                aria-label="Close Filter"
              >
                &times;
              </button>
            </div>
          )}
          <div className="flex gap-2">
            <button
              onClick={() => handleApplyFilters(true)}
              className="flex-1 bg-blue-900 cursor-pointer text-white py-2 px-4 rounded hover:bg-blue-700 transition-colors"
            >
              Apply Filters
            </button>
            <button
              onClick={handleClearAllFilters}
              className="flex-1 bg-gray-500 cursor-pointer text-white py-2 px-4 rounded hover:bg-gray-600 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Categories Section */}
        <CarCategoryFilter
          filters={filters}
          setFilters={setFilters}
          expandedSections={expandedSections}
          toggleSection={toggleSection}
        />

        {/* Location Section */}
        <div className="mb-4 sticky top-0">
          <div
            className="flex justify-between items-center cursor-pointer py-2 border-b"
            onClick={() => toggleSection("location")}
          >
            <h2 className="font-medium text-gray-800">Location</h2>
            <svg
              className={`w-5 h-5 transition-transform duration-300 ${
                expandedSections.location ? "rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>

          <div
            className={`transition-all duration-300 ease-in-out overflow-hidden custom-scrollbar ${
              expandedSections.location ? "max-h-20 py-2" : "max-h-0"
            }`}
          >
            <div className="flex items-center">
              <svg
                className="w-4 h-4 mr-2 text-blue-500"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                  clipRule="evenodd"
                />
              </svg>
              {locationData.city && locationData.state ? (
                <span>
                  {locationData.city}, {locationData.state}
                </span>
              ) : locationData.city || locationData.address ? (
                <span>{locationData.city || locationData.address}</span>
              ) : (
                <span className="text-gray-500">All Locations</span>
              )}
            </div>
          </div>
        </div>

        <div className="py-1 text-sm font-medium">Filter</div>

        {/* Brand & Model Section */}

        <CarBrandModelSection
          filters={filters}
          setFilters={setFilters}
          expandedSections={expandedSections}
          toggleSection={toggleSection}
        />

        {/* Price Section */}

        <CarPrizeFilter
          filters={filters}
          setFilters={setFilters}
          expandedSections={expandedSections}
          toggleSection={toggleSection}
        />

        {/* KM Driven Section */}

        <CarKilometersFilter
          filters={filters}
          setFilters={setFilters}
          expandedSections={expandedSections}
          toggleSection={toggleSection}
        />

        {/* Year Section */}

        <CarYearFilter
          filters={filters}
          setFilters={setFilters}
          expandedSections={expandedSections}
          toggleSection={toggleSection}
        />

        <ListedBySection
          filters={filters}
          setFilters={setFilters}
          expandedSections={expandedSections}
          toggleSection={toggleSection}
        />

        <CarTransmissionFilter
          filters={filters}
          setFilters={setFilters}
          expandedSections={expandedSections}
          toggleSection={toggleSection}
        />

        {/* No of owner Section */}
        <CarOwnerFilter
          filters={filters}
          setFilters={setFilters}
          expandedSections={expandedSections}
          toggleSection={toggleSection}
        />

        {/* Fuel Section */}
        <CarFuelTypeFilter
          filters={filters}
          setFilters={setFilters}
          expandedSections={expandedSections}
          toggleSection={toggleSection}
        />


      </div>
    </div>
  );
};

export default CarFilter;

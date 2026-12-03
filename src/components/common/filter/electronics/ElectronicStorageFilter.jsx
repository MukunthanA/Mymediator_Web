import React, { useState, useEffect } from "react";

const STORAGE_OPTIONS = [
  { label: "32 GB", value: "32 GB" },
  { label: "64 GB", value: "64 GB" },
  { label: "128 GB", value: "128 GB" },
  { label: "256 GB", value: "256 GB" },
  { label: "512 GB", value: "512 GB" },
  { label: "1 TB", value: "1 TB" },
  { label: "2 TB", value: "2 TB" },
];

const ElectronicStorageFilter = ({
  filters,
  setFilters,
  expandedSections,
  toggleSection,
}) => {
  const [selectedStorage, setSelectedStorage] = useState([]);

  // Sync selected values from filters prop
  useEffect(() => {
    if (filters.storage) {
      const filterValues = Array.isArray(filters.storage)
        ? filters.storage
        : filters.storage.split(",").map((s) => s.trim());
      setSelectedStorage(filterValues.filter((val) => val && val !== ""));
    } else {
      setSelectedStorage([]);
    }
  }, [filters.storage]);

  const handleStorageSelect = (storageValue) => {
    const isCurrentlySelected = selectedStorage.includes(storageValue);
    let newSelectedStorage;

    if (isCurrentlySelected) {
      newSelectedStorage = selectedStorage.filter((val) => val !== storageValue);
    } else {
      newSelectedStorage = [...selectedStorage, storageValue];
    }

    setSelectedStorage(newSelectedStorage);

    const filterValue =
      newSelectedStorage.length === 0
        ? ""
        : newSelectedStorage.length === 1
        ? newSelectedStorage[0]
        : newSelectedStorage;

    setFilters((prev) => ({
      ...prev,
      storage: filterValue,
    }));
  };

  const clearAllSelections = () => {
    setSelectedStorage([]);
    setFilters((prev) => ({
      ...prev,
      storage: "",
    }));
  };

  const isExpanded = expandedSections?.storage ?? true;

  // If user selected only TV (6) or Camera (10), do not display Storage filter
  const subIds = Array.isArray(filters.subcategory_id)
    ? filters.subcategory_id.map(String)
    : filters.subcategory_id
    ? [String(filters.subcategory_id)]
    : [];

  const isOnlyTVorCamera =
    subIds.length > 0 && subIds.every((id) => ["6", "10"].includes(id));

  if (isOnlyTVorCamera) {
    return null;
  }

  return (
    <div className="mb-4">
      <div
        className="flex justify-between items-center cursor-pointer py-2 border-b"
        onClick={() => toggleSection("storage")}
      >
        <h2 className="font-medium text-gray-800 flex items-center">
          Storage
          {selectedStorage.length > 0 && (
            <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-semibold">
              {selectedStorage.length} selected
            </span>
          )}
        </h2>
        <svg
          className={`w-5 h-5 transition-transform duration-300 ${
            isExpanded ? "rotate-180" : ""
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
        className={`transition-all duration-300 ease-in-out overflow-y-auto custom-scrollbar ${
          isExpanded ? "max-h-96 py-2" : "max-h-0"
        }`}
      >
        {selectedStorage.length > 0 && (
          <div className="mb-3 p-2 bg-green-50 border border-green-200 rounded text-sm flex justify-between items-center">
            <span className="text-green-800 text-xs font-medium">
              Selected: {selectedStorage.join(", ")}
            </span>
            <button
              onClick={clearAllSelections}
              className="text-green-700 hover:text-green-900 text-xs underline font-medium"
            >
              Clear All
            </button>
          </div>
        )}

        <div className="space-y-2">
          {STORAGE_OPTIONS.map((option) => {
            const isSelected = selectedStorage.includes(option.value);

            return (
              <div
                key={option.value}
                className={`rounded text-sm p-2.5 cursor-pointer transition-all duration-200 border-2 ${
                  isSelected
                    ? "bg-green-100 border-green-500 shadow-sm"
                    : "bg-gray-50 hover:bg-green-50 hover:border-green-300 border-transparent"
                }`}
                onClick={() => handleStorageSelect(option.value)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div
                      className={`w-4 h-4 mr-3 rounded-full flex items-center justify-center ${
                        isSelected ? "bg-green-500" : "bg-gray-400"
                      }`}
                    >
                      {isSelected && (
                        <svg
                          className="w-2.5 h-2.5 text-white"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </div>
                    <span
                      className={`font-medium ${
                        isSelected ? "text-green-800 font-semibold" : "text-gray-700"
                      }`}
                    >
                      {option.label}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ElectronicStorageFilter;

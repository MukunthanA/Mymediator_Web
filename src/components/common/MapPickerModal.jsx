import React, { useState, useEffect, useCallback } from "react";
import GoogleMapPicker from "./GoogleMapPicker";
import ClearIcon from "@mui/icons-material/Clear";
import GpsFixedIcon from "@mui/icons-material/GpsFixed";
import SearchIcon from "@mui/icons-material/Search";

const MapPickerModal = ({
    isOpen,
    onClose,
    onConfirm,
    initialLat,
    initialLng,
}) => {
    const hasInitialCoords = Boolean(
        initialLat &&
        initialLng &&
        !isNaN(parseFloat(initialLat)) &&
        !isNaN(parseFloat(initialLng)) &&
        !(Math.abs(parseFloat(initialLat) - 28.6139) < 0.01 && Math.abs(parseFloat(initialLng) - 77.209) < 0.01)
    );

    const [selectedLocation, setSelectedLocation] = useState({
        address: "",
        latitude: hasInitialCoords ? parseFloat(initialLat) : null,
        longitude: hasInitialCoords ? parseFloat(initialLng) : null,
    });

    const [isLocating, setIsLocating] = useState(false);
    const [locationError, setLocationError] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [isSearching, setIsSearching] = useState(false);

    // Live GPS detection function - ONLY detects actual device location
    const detectCurrentLocation = useCallback(() => {
        if (!navigator.geolocation) {
            setLocationError("Geolocation is not supported by your browser.");
            return;
        }

        setIsLocating(true);
        setLocationError(null);

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                setSelectedLocation({
                    address: "",
                    latitude: lat,
                    longitude: lng,
                });
                setIsLocating(false);
                setLocationError(null);
            },
            (error) => {
                console.error("Geolocation error:", error);
                setIsLocating(false);
                if (error.code === 1) {
                    setLocationError("Location permission denied. Please allow location access in your browser to detect your current location.");
                } else if (error.code === 2) {
                    setLocationError("Location information unavailable. Please check your device GPS/network.");
                } else if (error.code === 3) {
                    setLocationError("Location request timed out. Please click retry.");
                } else {
                    setLocationError("Unable to detect your location. Please check browser permissions.");
                }
            },
            {
                enableHighAccuracy: true,
                timeout: 12000,
                maximumAge: 0,
            }
        );
    }, []);

    // When modal opens: if no existing post coords, ALWAYS detect current location alone
    useEffect(() => {
        if (!isOpen) {
            setLocationError(null);
            return;
        }

        if (hasInitialCoords) {
            setSelectedLocation({
                address: "",
                latitude: parseFloat(initialLat),
                longitude: parseFloat(initialLng),
            });
        } else {
            // Strictly detect live current location (no fake defaults)
            detectCurrentLocation();
        }
    }, [isOpen, hasInitialCoords, initialLat, initialLng, detectCurrentLocation]);

    // Search for a location by text
    const handleSearch = async (e) => {
        if (e) e.preventDefault();
        const query = searchQuery.trim();
        if (!query) return;

        setIsSearching(true);
        setLocationError(null);

        if (window.google?.maps?.Geocoder) {
            const geocoder = new window.google.maps.Geocoder();
            geocoder.geocode({ address: query }, (results, status) => {
                if (status === "OK" && results && results[0]?.geometry?.location) {
                    const loc = results[0].geometry.location;
                    setSelectedLocation({
                        address: results[0].formatted_address,
                        latitude: loc.lat(),
                        longitude: loc.lng(),
                    });
                    setIsSearching(false);
                } else {
                    fallbackSearch(query);
                }
            });
        } else {
            fallbackSearch(query);
        }
    };

    const fallbackSearch = async (query) => {
        try {
            const res = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
                    query
                )}&limit=1`
            );
            const data = await res.json();
            if (data && data.length > 0) {
                setSelectedLocation({
                    address: data[0].display_name,
                    latitude: parseFloat(data[0].lat),
                    longitude: parseFloat(data[0].lon),
                });
            } else {
                alert("Location not found. Please try with city or area name.");
            }
        } catch (err) {
            console.error("Search error:", err);
            alert("Unable to search location. Please try again.");
        } finally {
            setIsSearching(false);
        }
    };

    // Handle location change from map
    const handleLocationChange = useCallback((locationData) => {
        setSelectedLocation((prev) => {
            if (
                prev.address === locationData.address &&
                prev.latitude &&
                locationData.latitude &&
                Math.abs(prev.latitude - locationData.latitude) < 0.00001 &&
                Math.abs(prev.longitude - locationData.longitude) < 0.00001
            ) {
                return prev;
            }
            return {
                ...prev,
                ...locationData,
            };
        });
    }, []);

    // Handle confirm button click
    const handleConfirm = () => {
        if (onConfirm && selectedLocation.latitude && selectedLocation.longitude) {
            onConfirm({
                ...selectedLocation,
                address:
                    selectedLocation.address ||
                    `${selectedLocation.latitude.toFixed(6)}, ${selectedLocation.longitude.toFixed(6)}`,
            });
        }
    };

    if (!isOpen) return null;

    const hasCoordinates = Boolean(selectedLocation.latitude && selectedLocation.longitude);

    return (
        <div className="fixed inset-0 z-999 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black bg-opacity-50"
                onClick={onClose}
            ></div>

            {/* Modal Content */}
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl mx-4 overflow-y-auto max-h-[92vh]">
                {/* Header */}
                <div className="sticky top-0 z-10 flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-blue-100">
                    <div className="flex items-center gap-2">
                        <span className="text-xl">📍</span>
                        <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
                            Select Location on Map
                        </h2>
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Use Current Location Button */}
                        <button
                            type="button"
                            onClick={detectCurrentLocation}
                            disabled={isLocating}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium text-blue-700 bg-white hover:bg-blue-50 border border-blue-200 rounded-full shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                            title="Detect my current location"
                        >
                            <GpsFixedIcon
                                className={`text-blue-600 ${isLocating ? "animate-spin" : ""}`}
                                style={{ fontSize: 16 }}
                            />
                            <span>{isLocating ? "Detecting Location..." : "Use Current Location"}</span>
                        </button>

                        <button
                            onClick={onClose}
                            className="text-gray-500 hover:text-gray-700 transition-colors p-1.5 rounded-full hover:bg-white cursor-pointer"
                            aria-label="Close"
                        >
                            <ClearIcon />
                        </button>
                    </div>
                </div>

                {/* Search Bar & Map Container */}
                <div className="p-4">
                    {/* Search Area / Street Bar */}
                    <form onSubmit={handleSearch} className="mb-3 flex gap-2">
                        <div className="relative flex-1">
                            <SearchIcon
                                className="absolute left-3 top-2.5 text-gray-400"
                                style={{ fontSize: 20 }}
                            />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search area, landmark or street (e.g. Gandhima Nagar, Coimbatore)..."
                                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={isSearching || !searchQuery.trim()}
                            className="px-4 py-2 bg-[#02487c] text-white text-sm font-medium rounded-lg hover:bg-blue-900 transition-colors disabled:opacity-50 cursor-pointer"
                        >
                            {isSearching ? "Searching..." : "Search"}
                        </button>
                    </form>

                    {/* Map Box or Detecting State (NO DEFAULT FALLBACK) */}
                    <div className="rounded-lg overflow-hidden border border-gray-200 shadow-sm min-h-[450px]">
                        {isLocating ? (
                            <div className="flex flex-col items-center justify-center h-[450px] bg-gray-50 p-6 text-center">
                                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                                <h3 className="text-gray-800 font-semibold text-base mb-1">
                                    📍 Detecting Your Current Location...
                                </h3>
                                <p className="text-xs text-gray-500 max-w-sm">
                                    Please allow location access if prompted by your browser so we can center the map exactly where you are.
                                </p>
                            </div>
                        ) : locationError && !hasCoordinates ? (
                            <div className="flex flex-col items-center justify-center h-[450px] bg-red-50 p-6 text-center border border-red-200 rounded-lg">
                                <span className="text-4xl mb-3">⚠️</span>
                                <h3 className="text-red-700 font-semibold text-base mb-2">
                                    Current Location Required
                                </h3>
                                <p className="text-xs text-red-600 max-w-md mb-4">
                                    {locationError}
                                </p>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={detectCurrentLocation}
                                        className="px-5 py-2 bg-blue-600 text-white text-sm font-medium rounded-full hover:bg-blue-700 transition-colors shadow-sm cursor-pointer"
                                    >
                                        🔄 Retry Detecting Location
                                    </button>
                                </div>
                            </div>
                        ) : hasCoordinates ? (
                            <GoogleMapPicker
                                initialLat={selectedLocation.latitude}
                                initialLng={selectedLocation.longitude}
                                onLocationChange={handleLocationChange}
                                height="450px"
                            />
                        ) : (
                            <div className="flex flex-col items-center justify-center h-[450px] bg-gray-50 p-6 text-center">
                                <button
                                    type="button"
                                    onClick={detectCurrentLocation}
                                    className="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-full hover:bg-blue-700 transition-colors shadow-sm cursor-pointer"
                                >
                                    📍 Detect Current Location
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Selected Address Display */}
                    {selectedLocation.address && (
                        <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                            <p className="text-xs text-gray-500 mb-0.5 font-medium">Selected Address:</p>
                            <p className="text-gray-800 font-medium text-sm">
                                {selectedLocation.address}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                                Coordinates: {selectedLocation.latitude?.toFixed(6)},{" "}
                                {selectedLocation.longitude?.toFixed(6)}
                            </p>
                        </div>
                    )}

                    {/* Instructions */}
                    <div className="mt-2 p-2.5 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-600">
                            💡 <strong>Tip:</strong> Click anywhere on the map or drag the red pin to adjust your exact spot.
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <div className="sticky bottom-0 z-10 flex items-center justify-end gap-3 px-6 py-3 border-t border-gray-200 bg-gray-50">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-full hover:bg-gray-100 transition-colors font-medium cursor-pointer"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleConfirm}
                        disabled={!hasCoordinates}
                        className="px-6 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                        Confirm Location
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MapPickerModal;

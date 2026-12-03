import React, { useState, useCallback, useEffect, useRef } from "react";
import { GoogleMap, Marker, useLoadScript } from "@react-google-maps/api";

const GOOGLE_MAP_LIBRARIES = [];

const mapContainerStyle = {
    width: "100%",
    height: "100%",
};

const GoogleMapPicker = ({
    initialLat,
    initialLng,
    onLocationChange,
    height = "450px",
}) => {
    const mapRef = useRef(null);
    const onLocationChangeRef = useRef(onLocationChange);

    // Keep onLocationChange reference updated without triggering re-renders
    useEffect(() => {
        onLocationChangeRef.current = onLocationChange;
    });

    const parsedInitialLat = parseFloat(initialLat);
    const parsedInitialLng = parseFloat(initialLng);

    // Track latest coordinates to prevent feedback loops
    const lastLatRef = useRef(parsedInitialLat);
    const lastLngRef = useRef(parsedInitialLng);
    const hasGeocodedInitial = useRef(false);

    const [markerPosition, setMarkerPosition] = useState({
        lat: parsedInitialLat,
        lng: parsedInitialLng,
    });

    const [mapCenter, setMapCenter] = useState({
        lat: parsedInitialLat,
        lng: parsedInitialLng,
    });

    const { isLoaded, loadError } = useLoadScript({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
        libraries: GOOGLE_MAP_LIBRARIES,
    });

    // Reverse geocoding function (completely stable, no dependency loops)
    const reverseGeocode = useCallback((lat, lng) => {
        try {
            if (!window.google?.maps?.Geocoder) {
                if (onLocationChangeRef.current) {
                    onLocationChangeRef.current({
                        address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
                        latitude: lat,
                        longitude: lng,
                    });
                }
                return;
            }

            const geocoder = new window.google.maps.Geocoder();
            const latlng = { lat, lng };

            geocoder.geocode({ location: latlng }, (results, status) => {
                if (status === "OK" && results && results[0]) {
                    const address = results[0].formatted_address;
                    console.log("Reverse geocoded address:", address);

                    if (onLocationChangeRef.current) {
                        onLocationChangeRef.current({
                            address,
                            latitude: lat,
                            longitude: lng,
                        });
                    }
                } else {
                    console.warn("Geocoder status:", status);
                    if (onLocationChangeRef.current) {
                        onLocationChangeRef.current({
                            address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
                            latitude: lat,
                            longitude: lng,
                        });
                    }
                }
            });
        } catch (error) {
            console.error("Error in reverse geocoding:", error);
            if (onLocationChangeRef.current) {
                onLocationChangeRef.current({
                    address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
                    latitude: lat,
                    longitude: lng,
                });
            }
        }
    }, []);

    // Center map on initial load
    const onMapLoad = useCallback((map) => {
        mapRef.current = map;
        const targetPos = { lat: lastLatRef.current, lng: lastLngRef.current };
        map.setCenter(targetPos);
        map.panTo(targetPos);
    }, []);

    // Reverse geocode ONCE on initial load
    useEffect(() => {
        if (isLoaded && !hasGeocodedInitial.current) {
            hasGeocodedInitial.current = true;
            reverseGeocode(lastLatRef.current, lastLngRef.current);
        }
    }, [isLoaded, reverseGeocode]);

    // Only respond to EXTERNAL prop changes (e.g. "Use Current Location" or Search)
    useEffect(() => {
        if (initialLat && initialLng) {
            const lat = parseFloat(initialLat);
            const lng = parseFloat(initialLng);

            const diffLat = Math.abs(lastLatRef.current - lat);
            const diffLng = Math.abs(lastLngRef.current - lng);

            // If coordinates genuinely changed from outside, update map
            if (diffLat > 0.0001 || diffLng > 0.0001) {
                lastLatRef.current = lat;
                lastLngRef.current = lng;
                const newPos = { lat, lng };

                setMarkerPosition(newPos);
                setMapCenter(newPos);

                if (mapRef.current) {
                    mapRef.current.panTo(newPos);
                }

                if (isLoaded) {
                    reverseGeocode(lat, lng);
                }
            }
        }
    }, [initialLat, initialLng, isLoaded, reverseGeocode]);

    // Handle marker drag end - user directly dragged the pin
    const onMarkerDragEnd = useCallback(
        (event) => {
            if (!event.latLng) return;
            const newLat = event.latLng.lat();
            const newLng = event.latLng.lng();

            // Record coordinates to prevent feedback loop
            lastLatRef.current = newLat;
            lastLngRef.current = newLng;

            console.log("Marker dragged to:", newLat, newLng);
            setMarkerPosition({ lat: newLat, lng: newLng });
            reverseGeocode(newLat, newLng);
        },
        [reverseGeocode]
    );

    // Handle map click - user clicked somewhere on the map
    const onMapClick = useCallback(
        (event) => {
            if (!event.latLng) return;
            const newLat = event.latLng.lat();
            const newLng = event.latLng.lng();

            // Record coordinates to prevent feedback loop
            lastLatRef.current = newLat;
            lastLngRef.current = newLng;

            console.log("Map clicked at:", newLat, newLng);
            const newPos = { lat: newLat, lng: newLng };
            setMarkerPosition(newPos);
            setMapCenter(newPos);
            reverseGeocode(newLat, newLng);
        },
        [reverseGeocode]
    );

    // Keep mapCenter in sync when user freely drags / pans the map
    const onMapDragEnd = useCallback(() => {
        if (mapRef.current) {
            const center = mapRef.current.getCenter();
            if (center) {
                setMapCenter({ lat: center.lat(), lng: center.lng() });
            }
        }
    }, []);

    if (loadError) {
        return (
            <div className="flex items-center justify-center h-64 bg-gray-100 rounded-lg">
                <p className="text-red-500">Error loading Google Maps</p>
            </div>
        );
    }

    if (!isLoaded) {
        return (
            <div className="flex items-center justify-center h-64 bg-gray-100 rounded-lg">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                <span className="ml-4 text-gray-600">Loading map...</span>
            </div>
        );
    }

    return (
        <div style={{ height }}>
            <GoogleMap
                mapContainerStyle={mapContainerStyle}
                zoom={16}
                center={mapCenter}
                onLoad={onMapLoad}
                onClick={onMapClick}
                onDragEnd={onMapDragEnd}
                options={{
                    streetViewControl: false,
                    mapTypeControl: false,
                    fullscreenControl: true,
                    clickableIcons: false,
                    gestureHandling: "greedy",
                    draggable: true,
                    cursor: "crosshair",
                }}
            >
                <Marker
                    position={markerPosition}
                    draggable={true}
                    onDragEnd={onMarkerDragEnd}
                    cursor="grab"
                    title="Drag me to your exact location"
                />
            </GoogleMap>
        </div>
    );
};

export default GoogleMapPicker;

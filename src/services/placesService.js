/**
 * Service to handle Google Places Autocomplete and Details using Places API (New).
 * Matches the mobile app implementation in `mymediator app/mymediator/lib/conts/places_service.dart`.
 */

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "AIzaSyDpAwWixX0RpZRLKOibcQmEVS65XVVM_mY";

/**
 * Fetch autocomplete predictions from Google Places API (New)
 * @param {string} query - The search text
 * @param {string[]} [regionCodes=['in']] - Country codes to restrict results to
 * @returns {Promise<Array<{placeId: string, description: string, mainText: string, secondaryText: string}>>}
 */
export const getAutocompletePredictions = async (query, regionCodes = ["in"]) => {
  const trimmed = (query || "").trim();
  if (!trimmed) return [];

  const url = "https://places.googleapis.com/v1/places:autocomplete";
  const requestBody = {
    input: trimmed,
  };
  if (regionCodes && regionCodes.length > 0) {
    requestBody.includedRegionCodes = regionCodes;
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": API_KEY,
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      console.warn("Places API (New) error response:", response.status, await response.text());
      return [];
    }

    const data = await response.json();
    let suggestions = data.suggestions || [];

    // Fallback if restricted search returned nothing
    if (suggestions.length === 0 && regionCodes && regionCodes.length > 0) {
      try {
        const fallbackRes = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": API_KEY,
          },
          body: JSON.stringify({ input: trimmed }),
        });
        if (fallbackRes.ok) {
          const fallbackData = await fallbackRes.json();
          suggestions = fallbackData.suggestions || [];
        }
      } catch (_) {}
    }

    return suggestions
      .map((item) => {
        const pred = item.placePrediction;
        if (!pred) return null;
        const placeId = pred.placeId || (pred.place ? pred.place.replace("places/", "") : "");
        const description = pred.text?.text || "";
        const mainText = pred.structuredFormat?.mainText?.text || description;
        const secondaryText = pred.structuredFormat?.secondaryText?.text || "";

        return {
          placeId,
          description,
          mainText,
          secondaryText,
        };
      })
      .filter(Boolean);
  } catch (error) {
    console.error("Places API (New) autocomplete error:", error);
    return [];
  }
};

/**
 * Fetch place details (coordinates, address components) from Google Places API (New)
 * @param {string} placeId - The place ID from autocomplete prediction
 * @returns {Promise<{address: string, city: string, state: string, country: string, latitude: number, longitude: number}|null>}
 */
export const getPlaceDetails = async (placeId) => {
  if (!placeId) return null;
  const cleanId = placeId.replace(/^places\//, "");

  const fields = "id,displayName,location,formattedAddress,addressComponents";
  const url = `https://places.googleapis.com/v1/places/${cleanId}?fields=${fields}`;

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": API_KEY,
      },
    });

    if (!response.ok) {
      console.warn("Places API (New) Details error response:", response.status, await response.text());
      return null;
    }

    const data = await response.json();
    const addressComponents = data.addressComponents || [];

    const getComponent = (types) => {
      const match = addressComponents.find((c) =>
        c.types && c.types.some((t) => types.includes(t))
      );
      return match?.longText || match?.shortText || "";
    };

    const city =
      getComponent(["locality", "sublocality", "administrative_area_level_2"]) || "";
    let district = getComponent(["administrative_area_level_2"]) || "";
    const state = getComponent(["administrative_area_level_1"]) || "";
    const country = getComponent(["country"]) || "";

    const formattedAddress =
      data.formattedAddress ||
      data.displayName?.text ||
      `${city}${city && state ? ", " : ""}${state}`;

    const latitude = data.location?.latitude || 0;
    const longitude = data.location?.longitude || 0;

    if (!district && latitude && longitude) {
      district = await getDistrictFromCoords(latitude, longitude);
    }

    return {
      address: formattedAddress,
      city,
      district,
      state,
      country,
      latitude,
      longitude,
    };
  } catch (error) {
    console.error("Places API (New) Details error:", error);
    return null;
  }
};

const cleanDistrictName = (name) =>
  (name || "").replace(/\s+district$/i, "").trim();

const extractDistrictFromGoogleResults = (results = []) => {
  for (const result of results) {
    const components = result.address_components || [];
    const match = components.find((c) =>
      c.types?.includes("administrative_area_level_2")
    );
    if (match?.long_name) {
      return cleanDistrictName(match.long_name);
    }
  }
  return "";
};

/**
 * Resolve district (administrative_area_level_2) from coordinates via Google Geocoding API,
 * falling back to OpenStreetMap Nominatim if unavailable.
 */
export const getDistrictFromCoords = async (latitude, longitude) => {
  if (!latitude || !longitude) return "";

  if (API_KEY) {
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${API_KEY}`
      );
      if (res.ok) {
        const data = await res.json();
        const district = extractDistrictFromGoogleResults(data.results);
        if (district) return district;
      }
    } catch {}
  }

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&addressdetails=1`
    );
    if (!res.ok) return "";
    const data = await res.json();
    const raw = data.address?.state_district || data.address?.county || "";
    return cleanDistrictName(raw);
  } catch {
    return "";
  }
};

/**
 * Resolve district (administrative_area_level_2) from an address string via Google Geocoding API,
 * falling back to OpenStreetMap Nominatim if unavailable.
 */
export const getDistrictFromAddress = async (address) => {
  if (!address) return "";

  if (API_KEY) {
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
          address
        )}&key=${API_KEY}`
      );
      if (res.ok) {
        const data = await res.json();
        const district = extractDistrictFromGoogleResults(data.results);
        if (district) return district;
      }
    } catch {}
  }

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=1&q=${encodeURIComponent(
        address
      )}`
    );
    if (!res.ok) return "";
    const data = await res.json();
    const addr = data?.[0]?.address || {};
    const raw = addr.state_district || addr.county || "";
    return cleanDistrictName(raw);
  } catch {
    return "";
  }
};

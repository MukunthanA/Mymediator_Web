import React from "react";
import LocationSearchAutocomplete from "./LocationSearchAutocomplete";

const AddressAutocomplete = ({ onSelect }) => {
  const handleLocationSelect = (loc) => {
    const old = JSON.parse(localStorage.getItem("address")) || {};
    localStorage.setItem(
      "address",
      JSON.stringify({
        ...old,
        address: loc.address,
        latitude: loc.latitude,
        longitude: loc.longitude,
      })
    );
    if (onSelect) onSelect(loc);
  };

  return (
    <div className="mb-3">
      <LocationSearchAutocomplete onLocationSelect={handleLocationSelect} />
    </div>
  );
};

export default AddressAutocomplete;

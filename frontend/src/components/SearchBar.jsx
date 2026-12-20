
import React from "react";
import {
  Search,
  MapPin,
  SlidersHorizontal,
  X,
  Home,
  Users,
  Building2,
  BedDouble,
} from "lucide-react";

export const AMENITIES = [
  "WiFi",
  "Attached Bathroom",
  "Bed",
  "Study Table",
  "Kitchen",
  "Parking",
  "AC",
  "Furnished",
];

export const ROOM_TYPES = [
  "Single",
  "Double",
  "Shared",
  "Studio",
];

function SearchBar({
  location,
  setLocation,
  maxRent,
  setMaxRent,
  selectedAmenities = [],
  setSelectedAmenities,
  selectedRoomType = "",
  setSelectedRoomType,
  onClear,
  resultCount,
}) {
  const toggleAmenity = (amenity) => {
    if (!setSelectedAmenities) return;

    setSelectedAmenities((previous) =>
      previous.includes(amenity)
        ? previous.filter((item) => item !== amenity)
        : [...previous, amenity]
    );
  };

  const hasFilters =
    location ||
    maxRent ||
    selectedRoomType ||
    selectedAmenities.length > 0;

  return (
    <section className="rs-search-wrapper">
      <div className="rs-search-heading">
        <div>
          <span className="rs-search-eyebrow">
            FIND YOUR PERFECT SPACE
          </span>
          <h3>Find a room that feels like home</h3>
          <p>Explore rooms that match your needs and budget.</p>
        </div>

        <div className="rs-result-count">
          <Home size={17} />
          <span>{resultCount ?? 0} rooms found</span>
        </div>
      </div>

      <div className="rs-search-main">
        <div className="rs-search-field">
          <label>
            <MapPin size={16} />
            Location
          </label>

          <input
            type="text"
            placeholder="Enter city or location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>

        <div className="rs-search-field">
          <label>
            <SlidersHorizontal size={16} />
            Maximum monthly rent
          </label>

          <input
            type="number"
            min="0"
            placeholder="Enter your budget"
            value={maxRent}
            onChange={(e) => setMaxRent(e.target.value)}
          />
        </div>

        <button
          type="button"
          className="rs-search-button"
          onClick={() => {}}
        >
          <Search size={18} />
          Search Rooms
        </button>
      </div>

      <div className="rs-filter-section">
        <div className="rs-filter-title">
          <BedDouble size={17} />
          <span>Room Type</span>
        </div>

        <div className="rs-filter-options">
          {ROOM_TYPES.map((type) => (
            <button
              type="button"
              key={type}
              className={`rs-filter-chip ${
                selectedRoomType === type ? "active" : ""
              }`}
              onClick={() =>
                setSelectedRoomType?.(
                  selectedRoomType === type ? "" : type
                )
              }
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="rs-filter-section">
        <div className="rs-filter-title">
          <SlidersHorizontal size={17} />
          <span>Amenities</span>
        </div>

        <div className="rs-filter-options">
          {AMENITIES.map((amenity) => (
            <button
              type="button"
              key={amenity}
              className={`rs-filter-chip ${
                selectedAmenities.includes(amenity) ? "active" : ""
              }`}
              onClick={() => toggleAmenity(amenity)}
            >
              {selectedAmenities.includes(amenity) ? "✓ " : "+ "}
              {amenity}
            </button>
          ))}
        </div>
      </div>

      {hasFilters && (
        <div className="rs-filter-footer">
          <span>
            <Users size={15} />
            Filters applied
          </span>

          <button
            type="button"
            onClick={onClear}
            className="rs-clear-button"
          >
            <X size={15} />
            Clear All Filters
          </button>
        </div>
      )}
    </section>
  );
}

export default SearchBar;

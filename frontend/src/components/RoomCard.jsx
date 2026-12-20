import React from "react";
import { useNavigate } from "react-router-dom";
import {
  MapPin,
  Wifi,
  BedDouble,
  Bath,
  ArrowUpRight,
} from "lucide-react";
import { API_URL } from "../services/propertyService";

function RoomCard({ property }) {
  const navigate = useNavigate();

  const propertyId = property.id ?? property.property_id;

  const rent = Number(property.rent ?? property.monthly_rent ?? 0);

  const amenities = Array.isArray(property.amenities)
    ? property.amenities
    : [];

  const rawImage =
    property.image_url ||
    property.image ||
    property.photo_url ||
    (Array.isArray(property.images) ? property.images[0] : null);

  const imageUrl = rawImage
    ? rawImage.startsWith("http")
      ? rawImage
      : `${API_URL}/${rawImage.replace(/^\/+/, "")}`
    : null;

  const openDetails = () => {
    if (propertyId !== undefined && propertyId !== null) {
      navigate(`/property/${propertyId}`);
    }
  };

  const getAmenityIcon = (amenity) => {
    const value = String(amenity).toLowerCase();

    if (value.includes("wifi")) return <Wifi size={15} />;
    if (value.includes("bathroom")) return <Bath size={15} />;
    if (value.includes("bed")) return <BedDouble size={15} />;

    return null;
  };

  return (
    <article
      onClick={openDetails}
      onKeyDown={(e) => {
        if (e.key === "Enter" && propertyId != null) openDetails();
      }}
      role="button"
      tabIndex={0}
      className="group cursor-pointer overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      {/* Property Image */}
      <div className="relative h-52 overflow-hidden bg-emerald-50">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={property.title || "Rental property"}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-emerald-100 to-teal-50">
            <BedDouble size={55} className="text-emerald-400" />
          </div>
        )}

        <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-700 shadow">
          Available Room
        </span>
      </div>

      {/* Property Information */}
      <div className="p-5">
        <div className="mb-2 flex items-start justify-between gap-3">
          <h3 className="text-lg font-bold text-gray-900 transition group-hover:text-emerald-700">
            {property.title || "Rental Room"}
          </h3>

          <ArrowUpRight
            size={20}
            className="shrink-0 text-emerald-600"
          />
        </div>

        <p className="mb-4 flex items-center gap-2 text-sm text-gray-500">
          <MapPin size={16} className="shrink-0 text-emerald-600" />
          {property.location || "Location not specified"}
        </p>

        <div className="mb-4">
          <span className="text-2xl font-extrabold text-emerald-700">
            ₹{rent.toLocaleString("en-IN")}
          </span>
          <span className="text-sm text-gray-500"> / month</span>
        </div>

        {/* Amenities */}
        {amenities.length > 0 && (
          <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-4">
            {amenities.slice(0, 4).map((amenity, index) => (
              <span
                key={`${amenity}-${index}`}
                className="flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-800"
              >
                {getAmenityIcon(amenity)}
                {amenity}
              </span>
            ))}

            {amenities.length > 4 && (
              <span className="rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs text-gray-600">
                +{amenities.length - 4} more
              </span>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openDetails();
          }}
          disabled={propertyId == null}
          className="mt-5 w-full rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          View Property Details
        </button>
      </div>
    </article>
  );
}

export default RoomCard;

import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Home, MapPin, ArrowLeft, Wifi, ShieldCheck,
  Wallet, BedDouble, Phone, CheckCircle
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function PropertyDetails() {
  const { propertyId } = useParams();
  const navigate = useNavigate();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/properties/${propertyId}`)
      .then((response) => {
        if (!response.ok) throw new Error("Property not found");
        return response.json();
      })
      .then(setProperty)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [propertyId]);

  if (loading) return <div className="details-message">Loading property...</div>;

  if (error || !property) {
    return (
      <div className="details-message">
        <h2>Property not found</h2>
        <button onClick={() => navigate("/")}>Back to Home</button>
      </div>
    );
  }

  const totalCost =
    Number(property.rent || 0) +
    Number(property.electricity || 0) +
    Number(property.water || 0) +
    Number(property.maintenance || 0);

  return (
    <div className="details-page">
      <nav className="details-navbar">
        <button onClick={() => navigate("/")}>
          <ArrowLeft size={18} /> Back to Home
        </button>
        <div className="logo"><Home size={22} /> RentSaathi</div>
      </nav>

      <main className="details-container">
        <div className="details-image">
          {property.image_url ? (
            <img src={property.image_url} alt={property.title} />
          ) : (
            <Home size={65} />
          )}
          <span className="available-tag">Available</span>
        </div>

        <div className="details-layout">
          <section className="details-main">
            <span className="room-type">{property.room_type} Room</span>
            <h1>{property.title}</h1>

            <p className="room-location">
              <MapPin size={18} /> {property.location}
            </p>

            <div className="details-section">
              <h2>About this property</h2>
              <p>{property.description}</p>
            </div>

            <div className="details-section">
              <h2>Room Amenities</h2>
              <div className="details-amenities">
                {(property.amenities || []).map((amenity) => (
                  <span key={amenity}>
                    <CheckCircle size={17} /> {amenity}
                  </span>
                ))}
                {(!property.amenities || property.amenities.length === 0) && (
                  <p>No amenities listed.</p>
                )}
              </div>
            </div>

            <div className="details-section">
              <h2>Why RentSaathi?</h2>
              <p>
                <ShieldCheck size={18} /> Transparent pricing helps you
                understand the expected monthly cost before contacting
                the landlord.
              </p>
            </div>
          </section>

          <aside className="cost-card">
            <span>Estimated monthly cost</span>
            <h2>₹{totalCost.toLocaleString("en-IN")}</h2>
            <p>Complete cost breakdown</p>

            <div className="cost-row">
              <span>Monthly Rent</span>
              <strong>₹{Number(property.rent).toLocaleString("en-IN")}</strong>
            </div>
            <div className="cost-row">
              <span>Electricity</span>
              <strong>₹{Number(property.electricity || 0).toLocaleString("en-IN")}</strong>
            </div>
            <div className="cost-row">
              <span>Water</span>
              <strong>₹{Number(property.water || 0).toLocaleString("en-IN")}</strong>
            </div>
            <div className="cost-row">
              <span>Maintenance</span>
              <strong>₹{Number(property.maintenance || 0).toLocaleString("en-IN")}</strong>
            </div>

            <div className="cost-total">
              <span>Total / month</span>
              <strong>₹{totalCost.toLocaleString("en-IN")}</strong>
            </div>

            <button
              className="contact-landlord"
              onClick={() => alert("Landlord contact feature will be added next!")}
            >
              <Phone size={18} /> Contact Landlord
            </button>

            <p className="cost-note">
              Confirm final charges and availability directly with the landlord.
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default PropertyDetails;

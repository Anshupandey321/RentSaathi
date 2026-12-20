
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Star,
  ArrowLeft,
  MessageSquare,
  Building2,
  TrendingUp,
  Users,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  MapPin
} from "lucide-react";
import "./LandlordReviews.css";

const API_URL = "http://127.0.0.1:8000";

function LandlordReviews() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("access_token");

  useEffect(() => {
    try {
      const savedUser = JSON.parse(localStorage.getItem("user") || "null");

      if (!token || !savedUser) {
        navigate("/login");
        return;
      }

      if (savedUser.role !== "landlord") {
        navigate("/tenant");
        return;
      }

      setUser(savedUser);
      fetchLandlordReviews(savedUser);
    } catch {
      setError("Unable to read account details.");
      setLoading(false);
    }
  }, []);

  async function fetchLandlordReviews(currentUser) {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/properties/`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error("Could not load your properties.");
      }

      const allProperties = await response.json();

      const ownProperties = allProperties.filter((property) => {
        const ownerId =
          property.landlord_id ??
          property.owner_id ??
          property.user_id;

        return String(ownerId) === String(currentUser.user_id);
      });

      const results = await Promise.all(
        ownProperties.map(async (property) => {
          try {
            const reviewResponse = await fetch(
              `${API_URL}/reviews/property/${property.property_id}`
            );

            if (!reviewResponse.ok) {
              return {
                ...property,
                average_rating: 0,
                total_reviews: 0,
                reviews: []
              };
            }

            const data = await reviewResponse.json();

            return {
              ...property,
              average_rating: Number(data.average_rating || 0),
              total_reviews: Number(data.total_reviews || 0),
              reviews: data.reviews || []
            };
          } catch {
            return {
              ...property,
              average_rating: 0,
              total_reviews: 0,
              reviews: []
            };
          }
        })
      );

      setProperties(results);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const allReviews = useMemo(
    () =>
      properties
        .flatMap((property) =>
          (property.reviews || []).map((review) => ({
            ...review,
            property_title: property.title,
            property_id: property.property_id
          }))
        )
        .sort(
          (a, b) =>
            new Date(b.created_at || 0) -
            new Date(a.created_at || 0)
        ),
    [properties]
  );

  const totalReviews = allReviews.length;

  const averageRating =
    totalReviews > 0
      ? (
          allReviews.reduce(
            (sum, review) => sum + Number(review.rating || 0),
            0
          ) / totalReviews
        ).toFixed(1)
      : "0.0";

  const ratedProperties = properties.filter(
    (property) => property.total_reviews > 0
  ).length;

  if (loading) {
    return (
      <div className="lr-loading">
        <LoaderCircle size={25} />
        Loading reviews...
      </div>
    );
  }

  return (
    <div className="lr-page">
      <header className="lr-header">
        <div className="lr-heading">
          <h1>Reviews & Reputation</h1>
          <p>See what tenants think about your properties.</p>
        </div>

        <div>
          <button
            className="lr-back"
            onClick={() => navigate("/landlord")}
          >
            <ArrowLeft size={17} />
            Dashboard
          </button>

          <button
            className="lr-refresh"
            onClick={() => user && fetchLandlordReviews(user)}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </header>

      {error && (
        <div className="lr-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <section className="lr-stats">
        <div className="lr-stat-card">
          <h3>Average Rating</h3>
          <strong>{averageRating} / 5</strong>
        </div>

        <div className="lr-stat-card">
          <h3>Total Reviews</h3>
          <strong>{totalReviews}</strong>
        </div>

        <div className="lr-stat-card">
          <h3>My Properties</h3>
          <strong>{properties.length}</strong>
        </div>

        <div className="lr-stat-card">
          <h3>Rated Properties</h3>
          <strong>{ratedProperties}</strong>
        </div>
      </section>

      <section className="lr-section">
        <h2>
          <Building2 size={21} />
          Property Ratings
        </h2>

        <div className="lr-property-list">
          {properties.length === 0 ? (
            <div className="lr-empty">
              No properties found for this landlord account.
            </div>
          ) : (
            properties.map((property) => (
              <div
                className="lr-property-card"
                key={property.property_id}
              >
                <h3>{property.title}</h3>

                <p>
                  <MapPin size={15} />
                  {property.location}
                </p>

                <div className="lr-rating">
                  <Star size={19} fill="currentColor" />
                  {property.total_reviews > 0
                    ? property.average_rating.toFixed(1)
                    : "No ratings yet"}
                  <span>
                    ({property.total_reviews} reviews)
                  </span>
                </div>

                <button
                  className="lr-back"
                  onClick={() =>
                    navigate(`/property/${property.property_id}`)
                  }
                >
                  View Property
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="lr-section">
        <h2>
          <MessageSquare size={21} />
          Recent Tenant Reviews
        </h2>

        <div className="lr-review-list">
          {allReviews.length === 0 ? (
            <div className="lr-empty">
              <MessageSquare size={30} />
              <h3>No reviews yet</h3>
              <p>
                Tenant reviews will appear here when tenants submit
                feedback on your properties.
              </p>
            </div>
          ) : (
            allReviews.map((review) => (
              <article
                className="lr-review-card"
                key={review.review_id}
              >
                <div className="lr-review-meta">
                  <strong>{review.tenant_name || "Tenant"}</strong>
                  <span>
                    {review.created_at
                      ? new Date(review.created_at).toLocaleDateString()
                      : ""}
                  </span>
                </div>

                <h3>{review.property_title}</h3>

                <div className="lr-rating">
                  <Star size={17} fill="currentColor" />
                  {review.rating} / 5
                </div>

                <p>{review.comment}</p>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default LandlordReviews;

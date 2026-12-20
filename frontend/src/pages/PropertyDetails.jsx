import "./PropertyDetails.css";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Home, MapPin, ArrowLeft, ShieldCheck,
  Phone, CheckCircle, Star, Trash2,
  Send, UserRound, MessageSquare, LoaderCircle
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function PropertyDetails() {
  const { propertyId } = useParams();
  const navigate = useNavigate();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Reviews
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  // Review form
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");

  const token = localStorage.getItem("access_token");

  let currentUser = null;
  try {
    currentUser = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    currentUser = null;
  }

  const isTenant = currentUser?.role === "tenant" && Boolean(token);

  const myReview = reviews.find(
    (review) => review.tenant_id === currentUser?.user_id
  );

  // Fetch property details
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

  // Fetch reviews
  const fetchReviews = async () => {
    setReviewsLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/reviews/property/${propertyId}`
      );

      if (!response.ok) {
        throw new Error("Unable to load reviews.");
      }

      const data = await response.json();

      setReviews(data.reviews || []);
      setAverageRating(data.average_rating || 0);
      setTotalReviews(data.total_reviews || 0);
    } catch (err) {
      setReviewError(err.message);
    } finally {
      setReviewsLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [propertyId]);

  // Submit review
  const handleReviewSubmit = async (event) => {
    event.preventDefault();

    setReviewMessage("");
    setReviewError("");

    if (!isTenant) {
      navigate("/login");
      return;
    }

    if (rating < 1 || rating > 5) {
      setReviewError("Please select a star rating.");
      return;
    }

    if (comment.trim().length < 5) {
      setReviewError("Please write at least 5 characters.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(
        `${API_URL}/reviews/property/${propertyId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            rating,
            comment: comment.trim()
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to submit your review."
        );
      }

      setComment("");
      setRating(0);
      setReviewMessage("Your review has been submitted successfully!");

      await fetchReviews();
    } catch (err) {
      setReviewError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Delete own review
  const handleDeleteReview = async (reviewId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your review?"
    );

    if (!confirmed) return;

    setReviewMessage("");
    setReviewError("");

    try {
      const response = await fetch(
        `${API_URL}/reviews/${reviewId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to delete review.");
      }

      setReviewMessage("Your review has been deleted.");
      await fetchReviews();
    } catch (err) {
      setReviewError(err.message);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const renderStars = (value, interactive = false) => (
    <div className={interactive ? "review-star-picker" : "review-stars"}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          className={`review-star ${
            star <= value ? "active" : ""
          }`}
          onClick={
            interactive ? () => setRating(star) : undefined
          }
          disabled={!interactive}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
        >
          <Star
            size={interactive ? 29 : 17}
            fill={star <= value ? "currentColor" : "none"}
          />
        </button>
      ))}
    </div>
  );

  if (loading) {
    return <div className="details-message">Loading property...</div>;
  }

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

        <div className="logo">
          <Home size={22} /> RentSaathi
        </div>
      </nav>

      <main className="details-container">
        <div className="details-image">
          {property.image_url ? (
            <img
              src={
                property.image_url.startsWith("http")
                  ? property.image_url
                  : `${API_URL}${property.image_url}`
              }
              alt={property.title}
            />
          ) : (
            <Home size={65} />
          )}

          <span className={`available-tag ${property.status || "available"}`}>
            {property.status || "Available"}
          </span>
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

                {(!property.amenities ||
                  property.amenities.length === 0) && (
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

            {/* TRUST AND REVIEWS SECTION */}
            <section className="reviews-section" id="property-reviews">
              <div className="reviews-heading">
                <div>
                  <span className="reviews-eyebrow">
                    TENANT EXPERIENCES
                  </span>
                  <h2>Trust & Reviews</h2>
                  <p>Honest feedback helps everyone find a better home.</p>
                </div>

                <div className="reviews-rating-summary">
                  <strong>{averageRating.toFixed(1)}</strong>

                  <div>
                    {renderStars(Math.round(averageRating))}
                    <span>
                      {totalReviews}{" "}
                      {totalReviews === 1 ? "Review" : "Reviews"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Review form */}
              <div className="write-review-card">
                <div className="write-review-heading">
                  <div className="review-icon">
                    <MessageSquare size={20} />
                  </div>

                  <div>
                    <h3>Share your experience</h3>
                    <p>Your feedback helps other tenants.</p>
                  </div>
                </div>

                {myReview ? (
                  <div className="review-already-submitted">
                    <CheckCircle size={20} />
                    You have already reviewed this property.
                  </div>
                ) : isTenant ? (
                  <form onSubmit={handleReviewSubmit}>
                    <label className="review-form-label">
                      Your rating
                    </label>

                    {renderStars(rating, true)}

                    <label
                      className="review-form-label"
                      htmlFor="review-comment"
                    >
                      Your review
                    </label>

                    <textarea
                      id="review-comment"
                      value={comment}
                      onChange={(event) => setComment(event.target.value)}
                      placeholder="Tell other tenants about your experience with this property..."
                      rows={4}
                      maxLength={1000}
                      required
                    />

                    <div className="review-form-footer">
                      <span>{comment.length}/1000 characters</span>

                      <button
                        type="submit"
                        className="submit-review-button"
                        disabled={submitting}
                      >
                        {submitting ? (
                          <LoaderCircle size={17} className="review-spinner" />
                        ) : (
                          <Send size={17} />
                        )}

                        {submitting ? "Submitting..." : "Submit Review"}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="review-login-prompt">
                    <p>Login with a tenant account to share your review.</p>

                    <button onClick={() => navigate("/login")}>
                      Login to Review
                    </button>
                  </div>
                )}

                {reviewMessage && (
                  <p className="review-success-message">
                    <CheckCircle size={17} /> {reviewMessage}
                  </p>
                )}

                {reviewError && (
                  <p className="review-error-message">
                    {reviewError}
                  </p>
                )}
              </div>

              {/* Reviews list */}
              <div className="reviews-list-heading">
                <h3>What tenants say</h3>
                <span>{totalReviews} total</span>
              </div>

              {reviewsLoading ? (
                <div className="reviews-empty">
                  <LoaderCircle className="review-spinner" size={25} />
                  <p>Loading reviews...</p>
                </div>
              ) : reviews.length === 0 ? (
                <div className="reviews-empty">
                  <MessageSquare size={32} />
                  <h3>No reviews yet</h3>
                  <p>Be the first tenant to share an experience.</p>
                </div>
              ) : (
                <div className="reviews-list">
                  {reviews.map((review) => {
                    const isMyReview =
                      review.tenant_id === currentUser?.user_id;

                    return (
                      <article
                        className="tenant-review-card"
                        key={review.review_id}
                      >
                        <div className="tenant-review-top">
                          <div className="tenant-review-user">
                            <div className="tenant-avatar">
                              <UserRound size={21} />
                            </div>

                            <div>
                              <h4>
                                {review.tenant_name || "Tenant"}
                                {isMyReview && (
                                  <span className="my-review-label">
                                    Your review
                                  </span>
                                )}
                              </h4>

                              <span className="review-date">
                                {formatDate(review.created_at)}
                              </span>
                            </div>
                          </div>

                          {isMyReview && (
                            <button
                              className="delete-review-button"
                              onClick={() =>
                                handleDeleteReview(review.review_id)
                              }
                              title="Delete your review"
                            >
                              <Trash2 size={17} />
                            </button>
                          )}
                        </div>

                        {renderStars(review.rating)}

                        <p className="tenant-review-comment">
                          {review.comment}
                        </p>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </section>

          <aside className="cost-card">
            <span>Estimated monthly cost</span>
            <h2>₹{totalCost.toLocaleString("en-IN")}</h2>
            <p>Complete cost breakdown</p>

            <div className="cost-row">
              <span>Monthly Rent</span>
              <strong>
                ₹{Number(property.rent).toLocaleString("en-IN")}
              </strong>
            </div>

            <div className="cost-row">
              <span>Electricity</span>
              <strong>
                ₹{Number(property.electricity || 0).toLocaleString("en-IN")}
              </strong>
            </div>

            <div className="cost-row">
              <span>Water</span>
              <strong>
                ₹{Number(property.water || 0).toLocaleString("en-IN")}
              </strong>
            </div>

            <div className="cost-row">
              <span>Maintenance</span>
              <strong>
                ₹{Number(property.maintenance || 0).toLocaleString("en-IN")}
              </strong>
            </div>

            <div className="cost-total">
              <span>Total / month</span>
              <strong>₹{totalCost.toLocaleString("en-IN")}</strong>
            </div>

            <button
              className="contact-landlord"
              onClick={() =>
                alert("Landlord contact feature will be added next!")
              }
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
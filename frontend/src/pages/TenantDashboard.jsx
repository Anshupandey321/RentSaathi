
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Home, MapPin, Wallet, LogOut, Search,
  User, ArrowRight, BedDouble, ShieldCheck,
  Heart, Sparkles, SlidersHorizontal, RotateCcw,
  IndianRupee, Check, Wrench, Plus, Upload,
  X, Clock, CheckCircle, AlertCircle, ImagePlus,
  FileText, MessageSquare, RefreshCw
} from "lucide-react";
import "./TenantDashboard.css";

const API_URL = "http://127.0.0.1:8000";

const getRoomStatus = (room) => {
  if (room.status) return String(room.status).toLowerCase();
  return room.available === false ? "unavailable" : "available";
};

const getMonthlyCost = (room) =>
  Number(room.rent || 0) +
  Number(room.electricity || 0) +
  Number(room.water || 0) +
  Number(room.maintenance || 0);

const formatPrice = (price) =>
  Number(price || 0).toLocaleString("en-IN");

const getStatusClass = (status) => {
  if (status === "Resolved") return "resolved";
  if (status === "In Progress") return "progress";
  if (status === "Accepted") return "accepted";
  return "submitted";
};

function TenantDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  // Existing filters
  const [minBudget, setMinBudget] = useState("");
  const [maxBudget, setMaxBudget] = useState("");
  const [selectedRoomType, setSelectedRoomType] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [sortBy, setSortBy] = useState("recommended");

  // Maintenance states
  const [complaints, setComplaints] = useState([]);
  const [complaintLoading, setComplaintLoading] = useState(false);
  const [complaintError, setComplaintError] = useState("");
  const [complaintSuccess, setComplaintSuccess] = useState("");
  const [submittingComplaint, setSubmittingComplaint] = useState(false);

  const [selectedProperty, setSelectedProperty] = useState("");
  const [roomNumber, setRoomNumber] = useState("");
  const [category, setCategory] = useState("Plumbing");
  const [description, setDescription] = useState("");
  const [complaintImage, setComplaintImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const token = localStorage.getItem("access_token");

  const authHeaders = {
    Authorization: `Bearer ${token}`
  };

  // Initial user and property loading
  useEffect(() => {
    const savedUser = localStorage.getItem("user");

    if (!savedUser || !token) {
      navigate("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(savedUser);

      if (parsedUser.role !== "tenant") {
        navigate("/login");
        return;
      }

      setUser(parsedUser);
    } catch {
      localStorage.removeItem("user");
      navigate("/login");
      return;
    }

    fetch(`${API_URL}/properties/`)
      .then((res) => {
        if (!res.ok) throw new Error("Unable to load rooms");
        return res.json();
      })
      .then((data) => {
        const roomList = Array.isArray(data)
          ? data
          : Array.isArray(data.properties)
          ? data.properties
          : [];

        setProperties(roomList);
      })
      .catch((err) => setError(err.message || "Something went wrong"))
      .finally(() => setLoading(false));
  }, [navigate]);

  // Load tenant complaints
  const fetchComplaints = async () => {
    if (!token) return;

    setComplaintLoading(true);
    setComplaintError("");

    try {
      const response = await fetch(
        `${API_URL}/maintenance/my-requests`,
        { headers: authHeaders }
      );

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "Session expired. Please login again."
            : "Unable to load your complaints."
        );
      }

      const data = await response.json();
      setComplaints(Array.isArray(data) ? data : []);
    } catch (err) {
      setComplaintError(err.message);
    } finally {
      setComplaintLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchComplaints();
  }, [user]);

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const availableProperties = useMemo(
    () => properties.filter(
      (room) => getRoomStatus(room) === "available"
    ),
    [properties]
  );

  const locations = useMemo(
    () => [
      ...new Set(
        availableProperties
          .map((room) => room.location?.trim())
          .filter(Boolean)
      )
    ].sort((a, b) => a.localeCompare(b)),
    [availableProperties]
  );

  const roomTypes = useMemo(
    () => [
      ...new Set(
        availableProperties
          .map((room) => room.room_type?.trim())
          .filter(Boolean)
      )
    ].sort((a, b) => a.localeCompare(b)),
    [availableProperties]
  );

  const allAmenities = useMemo(
    () => [
      ...new Set(
        availableProperties.flatMap((room) =>
          Array.isArray(room.amenities) ? room.amenities : []
        ).filter(Boolean)
      )
    ].sort((a, b) => a.localeCompare(b)),
    [availableProperties]
  );

  const toggleAmenity = (amenity) => {
    setSelectedAmenities((previous) =>
      previous.includes(amenity)
        ? previous.filter((item) => item !== amenity)
        : [...previous, amenity]
    );
  };

  const clearFilters = () => {
    setSearch("");
    setMinBudget("");
    setMaxBudget("");
    setSelectedRoomType("all");
    setSelectedLocation("all");
    setSelectedAmenities([]);
    setSortBy("recommended");
  };

  const activeFilterCount = [
    search.trim() !== "",
    minBudget !== "",
    maxBudget !== "",
    selectedRoomType !== "all",
    selectedLocation !== "all",
    selectedAmenities.length > 0
  ].filter(Boolean).length;

  const filteredProperties = useMemo(() => {
    let result = [...availableProperties];
    const query = search.trim().toLowerCase();

    if (query) {
      result = result.filter((room) =>
        [room.title, room.location, room.description, room.room_type]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(query)
          )
      );
    }

    if (minBudget !== "") {
      const min = Number(minBudget);
      if (Number.isFinite(min)) {
        result = result.filter(
          (room) => getMonthlyCost(room) >= min
        );
      }
    }

    if (maxBudget !== "") {
      const max = Number(maxBudget);
      if (Number.isFinite(max)) {
        result = result.filter(
          (room) => getMonthlyCost(room) <= max
        );
      }
    }

    if (selectedRoomType !== "all") {
      result = result.filter(
        (room) =>
          (room.room_type || "").toLowerCase() ===
          selectedRoomType.toLowerCase()
      );
    }

    if (selectedLocation !== "all") {
      result = result.filter(
        (room) =>
          (room.location || "").toLowerCase() ===
          selectedLocation.toLowerCase()
      );
    }

    if (selectedAmenities.length > 0) {
      result = result.filter((room) => {
        const roomAmenities = Array.isArray(room.amenities)
          ? room.amenities.map((item) => String(item).toLowerCase())
          : [];

        return selectedAmenities.every((amenity) =>
          roomAmenities.includes(amenity.toLowerCase())
        );
      });
    }

    if (sortBy === "price-low") {
      result.sort(
        (a, b) => getMonthlyCost(a) - getMonthlyCost(b)
      );
    } else if (sortBy === "price-high") {
      result.sort(
        (a, b) => getMonthlyCost(b) - getMonthlyCost(a)
      );
    } else if (sortBy === "newest") {
      result.sort((a, b) =>
        new Date(b.created_at || b.createdAt || 0) -
        new Date(a.created_at || a.createdAt || 0)
      );
    }

    return result;
  }, [
    availableProperties, search, minBudget, maxBudget,
    selectedRoomType, selectedLocation, selectedAmenities, sortBy
  ]);

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return null;
    if (imageUrl.startsWith("http")) return imageUrl;
    return `${API_URL}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
  };

  // Select complaint image
  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      setComplaintError("Only JPG, PNG and WEBP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setComplaintError("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    setComplaintError("");
    setComplaintImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeComplaintImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setComplaintImage(null);
    setImagePreview("");
  };

  // Submit complaint and optional image
  const handleComplaintSubmit = async (event) => {
    event.preventDefault();
    setComplaintError("");
    setComplaintSuccess("");

    if (!selectedProperty || !roomNumber.trim() || !description.trim()) {
      setComplaintError("Please complete all required fields.");
      return;
    }

    if (description.trim().length < 10) {
      setComplaintError("Description must contain at least 10 characters.");
      return;
    }

    setSubmittingComplaint(true);

    try {
      let uploadedImageUrl = null;

      if (complaintImage) {
        const formData = new FormData();
        formData.append("file", complaintImage);

        const uploadResponse = await fetch(
          `${API_URL}/uploads/image`,
          {
            method: "POST",
            headers: authHeaders,
            body: formData
          }
        );

        const uploadData = await uploadResponse.json();

        if (!uploadResponse.ok) {
          throw new Error(
            uploadData.detail || "Photo upload failed."
          );
        }

        uploadedImageUrl = uploadData.image_url;
      }

      const response = await fetch(`${API_URL}/maintenance/`, {
        method: "POST",
        headers: {
          ...authHeaders,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          property_id: selectedProperty,
          room_number: roomNumber.trim(),
          category,
          description: description.trim(),
          image_url: uploadedImageUrl
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to submit complaint."
        );
      }

      setComplaintSuccess("Your complaint has been submitted successfully.");
      setSelectedProperty("");
      setRoomNumber("");
      setCategory("Plumbing");
      setDescription("");
      removeComplaintImage();

      await fetchComplaints();

    } catch (err) {
      setComplaintError(err.message || "Something went wrong.");
    } finally {
      setSubmittingComplaint(false);
    }
  };

  const resolvedCount = complaints.filter(
    (item) => item.status === "Resolved"
  ).length;

  const pendingCount = complaints.length - resolvedCount;

  if (!user) {
    return (
      <div className="td-loading">
        Preparing your dashboard...
      </div>
    );
  }

  return (
    <div className="tenant-dashboard">
      <nav className="td-navbar">
        <Link to="/" className="td-brand">
          <span className="td-brand-icon"><Home size={21} /></span>
          RentSaathi
        </Link>

        <div className="td-nav-right">
          <div className="td-user">
            <span className="td-user-avatar"><User size={19} /></span>
            <div>
              <small>Welcome back</small>
              <strong>{user.name}</strong>
            </div>
          </div>
            <button
  className="td-maintenance-nav"
  onClick={() =>
    document.getElementById("td-maintenance")?.scrollIntoView({
      behavior: "smooth"
    })
  }
>
  <Wrench size={17} />
  Maintenance Support
</button>
          <button className="td-logout" onClick={logout}>
            <LogOut size={17} /> Logout
          </button>
        </div>
      </nav>

      <main className="td-container">
        {/* HERO */}
        <section className="td-hero">
          <div className="td-hero-content">
            <span className="td-eyebrow">
              <Sparkles size={14} /> YOUR RENTAL JOURNEY STARTS HERE
            </span>

            <h1>Find a place<br /><span>to call home.</span></h1>

            <p>
              Hey {user.name.split(" ")[0]}, discover comfortable,
              affordable spaces that match your lifestyle.
            </p>

            <button
              className="td-hero-button"
              onClick={() =>
                document.getElementById("td-rooms")?.scrollIntoView({
                  behavior: "smooth"
                })
              }
            >
              Explore available rooms <ArrowRight size={18} />
            </button>
          </div>

          <div className="td-hero-decoration">
            <div className="td-hero-circle"><Home size={76} strokeWidth={1.2} /></div>
            <span className="td-floating-tag">
              <ShieldCheck size={16} /> Find your next home
            </span>
          </div>
        </section>

        {/* OVERVIEW */}
        <section className="td-overview">
          <div className="td-overview-heading">
            <div>
              <span className="td-section-label">YOUR SPACE</span>
              <h2>Dashboard overview</h2>
            </div>
          </div>

          <div className="td-stats-grid">
            <div className="td-stat-card">
              <span className="td-stat-icon green"><BedDouble size={22} /></span>
              <div><span>Available rooms</span><strong>{availableProperties.length}</strong></div>
            </div>

            <div className="td-stat-card">
              <span className="td-stat-icon sage"><MapPin size={22} /></span>
              <div><span>Locations listed</span><strong>{locations.length}</strong></div>
            </div>

            <div className="td-stat-card">
              <span className="td-stat-icon cream"><Heart size={22} /></span>
              <div><span>Your account</span><strong>Tenant</strong></div>
            </div>
          </div>
        </section>

        {/* ROOMS AND FILTERS */}
        <section className="td-rooms-section" id="td-rooms">
          <div className="td-rooms-heading">
            <div>
              <span className="td-section-label">HANDPICKED FOR YOU</span>
              <h2>Explore available rooms</h2>
              <p>Find a space that fits your comfort and budget.</p>
            </div>

            <div className="td-search">
              <Search size={19} />
              <input
                type="text"
                placeholder="Search room, area or keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="td-filter-panel">
            <div className="td-filter-top">
              <div className="td-filter-title">
                <SlidersHorizontal size={19} />
                <div>
                  <h3>Find your perfect room</h3>
                  <p>Customize your search using the filters below.</p>
                </div>
              </div>

              <button
                type="button"
                className="td-clear-filters"
                onClick={clearFilters}
                disabled={activeFilterCount === 0 && sortBy === "recommended"}
              >
                <RotateCcw size={15} /> Clear all
              </button>
            </div>

            <div className="td-filter-grid">
              <div className="td-filter-field">
                <label htmlFor="td-min-budget">Minimum monthly budget</label>
                <div className="td-budget-input">
                  <IndianRupee size={16} />
                  <input
                    id="td-min-budget"
                    type="number"
                    min="0"
                    placeholder="Min amount"
                    value={minBudget}
                    onChange={(e) => setMinBudget(e.target.value)}
                  />
                </div>
              </div>

              <div className="td-filter-field">
                <label htmlFor="td-max-budget">Maximum monthly budget</label>
                <div className="td-budget-input">
                  <IndianRupee size={16} />
                  <input
                    id="td-max-budget"
                    type="number"
                    min="0"
                    placeholder="Max amount"
                    value={maxBudget}
                    onChange={(e) => setMaxBudget(e.target.value)}
                  />
                </div>
              </div>

              <div className="td-filter-field">
                <label htmlFor="td-room-type">Room type</label>
                <select
                  id="td-room-type"
                  value={selectedRoomType}
                  onChange={(e) => setSelectedRoomType(e.target.value)}
                >
                  <option value="all">All room types</option>
                  {roomTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
              </div>

              <div className="td-filter-field">
                <label htmlFor="td-location">Location</label>
                <select
                  id="td-location"
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                >
                  <option value="all">All locations</option>
                  {locations.map((location) => <option key={location} value={location}>{location}</option>)}
                </select>
              </div>

              <div className="td-filter-field">
                <label htmlFor="td-sort">Sort rooms by</label>
                <select
                  id="td-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="recommended">Recommended</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="newest">Newest First</option>
                </select>
              </div>
            </div>

            {allAmenities.length > 0 && (
              <div className="td-amenities-filter">
                <label className="td-amenities-heading">Filter by amenities</label>
                <div className="td-amenities-list">
                  {allAmenities.map((amenity) => {
                    const checked = selectedAmenities.includes(amenity);

                    return (
                      <label
                        className={`td-amenity-option ${checked ? "selected" : ""}`}
                        key={amenity}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAmenity(amenity)}
                        />
                        <span className="td-custom-check">
                          {checked && <Check size={12} />}
                        </span>
                        {amenity}
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="td-filter-results">
              <span><strong>{filteredProperties.length}</strong> of {availableProperties.length} available rooms found</span>
              {activeFilterCount > 0 && (
                <span className="td-active-filter-count">{activeFilterCount} active filters</span>
              )}
            </div>
          </div>

          {loading ? (
            <div className="td-empty">
              <div className="td-loader"></div>
              <p>Finding your perfect room...</p>
            </div>
          ) : error ? (
            <div className="td-empty">
              <Home size={38} />
              <h3>Unable to load rooms</h3>
              <p>{error}</p>
              <button className="td-retry-button" onClick={() => window.location.reload()}>Try again</button>
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="td-empty">
              <BedDouble size={42} />
              <h3>No rooms found</h3>
              <p>No available rooms match your selected filters. Try changing your budget, location or amenities.</p>
              <button className="td-retry-button" onClick={clearFilters}>Clear all filters</button>
            </div>
          ) : (
            <div className="td-room-grid">
              {filteredProperties.map((room) => {
                const total = getMonthlyCost(room);
                const imageUrl = getImageUrl(room.image_url);

                return (
                  <article
                    className="td-room-card"
                    key={room.property_id}
                    onClick={() => navigate(`/property/${room.property_id}`)}
                  >
                    <div className="td-room-image">
                      <div className="td-image-fallback"><Home size={43} /></div>
                      {imageUrl && (
                        <img
                          src={imageUrl}
                          alt={room.title}
                          onError={(e) => { e.currentTarget.style.display = "none"; }}
                        />
                      )}
                      <span className="td-room-badge"><ShieldCheck size={13} /> Available</span>
                    </div>

                    <div className="td-room-info">
                      <div className="td-room-title-row">
                        <h3>{room.title}</h3><ArrowRight size={18} />
                      </div>
                      <p className="td-room-location">
                        <MapPin size={15} /> {room.location || "Location not specified"}
                      </p>
                      <div className="td-room-price">
                        <strong>₹{formatPrice(total)}</strong>
                        <span>/ month estimated total</span>
                      </div>
                      <div className="td-room-footer">
                        <span><Wallet size={15} /> Rent ₹{formatPrice(room.rent)}</span>
                        <span className="td-view-details">View details</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* MAINTENANCE AND COMPLAINTS */}
        <section className="td-maintenance-section" id="td-maintenance">
          <div className="td-maintenance-heading">
            <div>
              <span className="td-section-label">TENANT SUPPORT</span>
              <h2>Maintenance & Complaints</h2>
              <p>Report a room issue and keep track of its resolution.</p>
            </div>
            <span className="td-maintenance-heading-icon"><Wrench size={25} /></span>
          </div>

          <div className="td-maintenance-stats">
            <div className="td-maintenance-stat">
              <span className="td-maintenance-stat-icon"><FileText size={20} /></span>
              <div><small>Total complaints</small><strong>{complaints.length}</strong></div>
            </div>
            <div className="td-maintenance-stat">
              <span className="td-maintenance-stat-icon pending"><Clock size={20} /></span>
              <div><small>Pending / active</small><strong>{pendingCount}</strong></div>
            </div>
            <div className="td-maintenance-stat">
              <span className="td-maintenance-stat-icon done"><CheckCircle size={20} /></span>
              <div><small>Resolved</small><strong>{resolvedCount}</strong></div>
            </div>
          </div>

          <div className="td-maintenance-layout">
            {/* Complaint form */}
            <div className="td-complaint-form-card">
              <div className="td-maintenance-card-heading">
                <span className="td-form-heading-icon"><Plus size={19} /></span>
                <div>
                  <h3>Raise a complaint</h3>
                  <p>Tell your landlord what needs attention.</p>
                </div>
              </div>

              <form onSubmit={handleComplaintSubmit} className="td-complaint-form">
                <div className="td-form-field">
                  <label htmlFor="td-property">Select property *</label>
                  <select
                    id="td-property"
                    value={selectedProperty}
                    onChange={(e) => setSelectedProperty(e.target.value)}
                    required
                  >
                    <option value="">Choose the property</option>
                    {properties.map((property) => (
                      <option key={property.property_id} value={property.property_id}>
                        {property.title} — {property.location}
                      </option>
                    ))}
                  </select>
                  <small>Select the property related to your complaint.</small>
                </div>

                <div className="td-form-field">
                  <label htmlFor="td-room-number">Room number *</label>
                  <input
                    id="td-room-number"
                    type="text"
                    placeholder="e.g. Room 203"
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    maxLength={30}
                    required
                  />
                </div>

                <div className="td-form-field">
                  <label htmlFor="td-category">Complaint category *</label>
                  <select
                    id="td-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option>Plumbing</option>
<option>Electrical</option>
<option>Cleaning</option>
<option>Furniture</option>
<option>Internet / Wi-Fi</option>
<option>Security</option>
<option>Water Supply</option>
<option>Other</option>
                  </select>
                </div>

                <div className="td-form-field">
                  <label htmlFor="td-description">Describe the issue *</label>
                  <textarea
                    id="td-description"
                    rows="5"
                    minLength={10}
                    maxLength={2000}
                    placeholder="Explain the problem clearly so your landlord can understand..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  />
                  <small>{description.length}/2000 characters (minimum 10)</small>
                </div>

                <div className="td-form-field">
                  <label>Attach a photo (optional)</label>
                  <label className="td-upload-area">
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      onChange={handleImageChange}
                    />
                    <ImagePlus size={25} />
                    <strong>Upload complaint photo</strong>
                    <span>JPG, PNG or WEBP · Maximum 5 MB</span>
                    <span className="td-upload-action"><Upload size={14} /> Choose image</span>
                  </label>

                  {imagePreview && (
                    <div className="td-image-preview">
                      <img src={imagePreview} alt="Complaint preview" />
                      <div>
                        <strong>{complaintImage?.name}</strong>
                        <small>{(complaintImage?.size / 1024 / 1024).toFixed(2)} MB</small>
                      </div>
                      <button type="button" onClick={removeComplaintImage} aria-label="Remove image">
                        <X size={17} />
                      </button>
                    </div>
                  )}
                </div>

                {complaintError && (
                  <div className="td-maintenance-alert error">
                    <AlertCircle size={17} /> {complaintError}
                  </div>
                )}

                {complaintSuccess && (
                  <div className="td-maintenance-alert success">
                    <CheckCircle size={17} /> {complaintSuccess}
                  </div>
                )}

                <button
                  type="submit"
                  className="td-submit-complaint"
                  disabled={submittingComplaint}
                >
                  {submittingComplaint ? (
                    <>Submitting complaint...</>
                  ) : (
                    <>Submit complaint <ArrowRight size={17} /></>
                  )}
                </button>
              </form>
            </div>

            {/* Complaint tracking */}
            <div className="td-my-complaints-card">
              <div className="td-maintenance-card-heading td-complaints-list-heading">
                <span className="td-form-heading-icon"><FileText size={19} /></span>
                <div>
                  <h3>My complaints</h3>
                  <p>Track your submitted maintenance requests.</p>
                </div>
                <button
                  type="button"
                  className="td-refresh-complaints"
                  onClick={fetchComplaints}
                  disabled={complaintLoading}
                  title="Refresh complaints"
                >
                  <RefreshCw size={17} className={complaintLoading ? "td-refreshing" : ""} />
                </button>
              </div>

              {complaintLoading ? (
                <div className="td-complaints-empty">
                  <div className="td-loader"></div>
                  <p>Loading your complaints...</p>
                </div>
              ) : complaintError ? (
                <div className="td-complaints-empty">
                  <AlertCircle size={28} />
                  <p>{complaintError}</p>
                  <button type="button" onClick={fetchComplaints}>Try again</button>
                </div>
              ) : complaints.length === 0 ? (
                <div className="td-complaints-empty">
                  <FileText size={34} />
                  <h4>No complaints yet</h4>
                  <p>Your submitted maintenance requests will appear here.</p>
                </div>
              ) : (
                <div className="td-complaints-list">
                  {complaints.map((complaint) => (
                    <article className="td-complaint-item" key={complaint.request_id}>
                      <div className="td-complaint-item-top">
                        <span className="td-complaint-category">{complaint.category}</span>
                        <span className={`td-complaint-status ${getStatusClass(complaint.status)}`}>
                          {complaint.status}
                        </span>
                      </div>

                      <h4>{complaint.property_title || "Property complaint"}</h4>

                      <div className="td-complaint-meta">
                        <span><MapPin size={14} /> Room: {complaint.room_number}</span>
                        <span><Clock size={14} /> {complaint.created_at ? new Date(complaint.created_at).toLocaleDateString("en-IN") : "Date unavailable"}</span>
                      </div>

                      <p className="td-complaint-description">{complaint.description}</p>

                     {complaint.image_url && (
  <a
    className="td-complaint-photo-link"
    href={getImageUrl(complaint.image_url)}
    target="_blank"
    rel="noreferrer"
  >
    <img
      src={getImageUrl(complaint.image_url)}
      alt="Complaint"
      style={{
        width: "100%",
        maxWidth: "180px",
        height: "120px",
        objectFit: "cover",
        borderRadius: "10px"
      }}
    />
    <span>View attached photo</span>
  </a>
)}

                      <div className="td-complaint-remarks">
                        <span><MessageSquare size={15} /> Landlord's remarks</span>
                        <p>
                          {complaint.landlord_remarks ||
                            "No remarks added yet. Your landlord will update you here."}
                        </p>
                      </div>

                      <small className="td-complaint-id">
                        Request ID: {complaint.request_id}
                      </small>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* BOTTOM BANNER */}
        <section className="td-bottom-banner">
          <div>
            <span>YOUR NEXT CHAPTER</span>
            <h2>Every great story starts with a home.</h2>
            <p>Explore spaces and find the one that feels right.</p>
          </div>
          <button onClick={() => navigate("/")}>
            Find your room <ArrowRight size={17} />
          </button>
        </section>

        <footer className="td-footer">
          <span>© 2026 RentSaathi</span>
          <span>Making room for better living.</span>
        </footer>
      </main>
    </div>
  );
}

export default TenantDashboard;

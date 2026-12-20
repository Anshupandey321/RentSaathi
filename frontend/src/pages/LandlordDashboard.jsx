
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import LandlordMaintenance from "./LandlordMaintenance";

import {
  Home, Plus, Search, Pencil, Trash2, MapPin,
  IndianRupee, ImagePlus, X, Save, LogOut, Eye,
  CheckCircle, Building2, AlertCircle, LoaderCircle,
  LayoutDashboard, Users, Menu, RefreshCw, Star, Wrench
} from "lucide-react";

import "./LandlordDashboard.css";

const API_URL = "http://127.0.0.1:8000";

const AMENITIES = [
  "WiFi", "Attached Bathroom", "Bed", "Study Table",
  "AC", "Kitchen", "Parking", "Washing Machine",
  "Power Backup", "Water Supply"
];

const emptyForm = {
  title: "",
  description: "",
  location: "",
  rent: "",
  room_type: "Private Room",
  amenities: [],
  image_url: "",
  status: "available"
};

const formatApiError = (detail, fallback = "Something went wrong.") => {
  if (!detail) return fallback;

  if (typeof detail === "string") return detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => {
      if (typeof item === "string") return item;

      if (item?.msg) {
        const field = Array.isArray(item.loc)
          ? item.loc.slice(1).join(" → ")
          : "";

        return field ? `${field}: ${item.msg}` : item.msg;
      }

      return JSON.stringify(item);
    }).join(" | ");
  }

  if (typeof detail === "object") {
    return detail.message || detail.msg || JSON.stringify(detail);
  }

  return String(detail);
};

function LandlordDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [activeSection, setActiveSection] = useState("overview");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [selectedImage, setSelectedImage] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const token = localStorage.getItem("access_token");

  const authHeaders = {
    Authorization: `Bearer ${token}`
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (!storedUser || !token) {
      navigate("/login");
      return;
    }

    try {
      const parsed = JSON.parse(storedUser);

      if (parsed.role !== "landlord") {
        navigate("/tenant");
        return;
      }

      setUser(parsed);
      fetchProperties();
    } catch {
      navigate("/login");
    }
  }, []);

  const fetchProperties = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/properties/`, {
        headers: authHeaders
      });

      if (!response.ok) {
        throw new Error("Unable to fetch properties.");
      }

      const data = await response.json();

      setProperties(
        Array.isArray(data) ? data : data.properties || []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getId = (room) => room.property_id ?? room.id;

  const myProperties = useMemo(() => {
    if (!user) return [];

    return properties.filter((room) => {
      const owner =
        room.landlord_id ?? room.owner_id ?? room.user_id;

      return owner && String(owner) === String(user.user_id);
    });
  }, [properties, user]);

  const availableCount = myProperties.filter(
    (room) => (room.status || "available").toLowerCase() === "available"
  ).length;

  const occupiedCount = myProperties.filter(
    (room) => (room.status || "").toLowerCase() === "occupied"
  ).length;

  const unavailableCount = myProperties.filter(
    (room) => (room.status || "").toLowerCase() === "unavailable"
  ).length;

  const filteredProperties = useMemo(() => {
    return myProperties.filter((room) => {
      const matchesSearch =
        `${room.title || ""} ${room.location || ""}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const status = (room.status || "available").toLowerCase();

      const matchesStatus =
        filter === "all" || status === filter;

      return matchesSearch && matchesStatus;
    });
  }, [myProperties, search, filter]);

  const updateField = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const toggleAmenity = (amenity) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((item) => item !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setSelectedImage(null);
    setError("");
    setShowForm(true);
    setSidebarOpen(false);
  };

  const openEditForm = (room) => {
    setEditingId(getId(room));

    setForm({
      title: room.title || "",
      description: room.description || "",
      location: room.location || "",
      rent: room.rent ?? room.monthly_rent ?? "",
      room_type: room.room_type || "Private Room",
      amenities: Array.isArray(room.amenities) ? room.amenities : [],
      image_url: room.image_url || "",
      status: room.status || "available"
    });

    setSelectedImage(null);
    setError("");
    setShowForm(true);
  };

  const uploadImage = async () => {
    if (!selectedImage) return form.image_url;

    const imageData = new FormData();
    imageData.append("file", selectedImage);

    const response = await fetch(`${API_URL}/uploads/image`, {
      method: "POST",
      headers: authHeaders,
      body: imageData
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        formatApiError(data.detail, "Image upload failed.")
      );
    }

    return data.image_url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const imageUrl = await uploadImage();

      const payload = {
        ...form,
        rent: Number(form.rent),
        image_url: imageUrl,
        amenities: form.amenities
      };

      const isEdit = editingId !== null;

      const response = await fetch(
        isEdit
          ? `${API_URL}/properties/${editingId}`
          : `${API_URL}/properties/`,
        {
          method: isEdit ? "PUT" : "POST",
          headers: {
            ...authHeaders,
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          formatApiError(data.detail, "Unable to save property.")
        );
      }

      setSuccess(
        isEdit
          ? "Room updated successfully!"
          : "New room added successfully!"
      );

      setShowForm(false);
      setForm(emptyForm);
      setSelectedImage(null);

      await fetchProperties();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const updateAvailability = async (room, newStatus) => {
    const id = getId(room);

    try {
      const response = await fetch(`${API_URL}/properties/${id}`, {
        method: "PUT",
        headers: {
          ...authHeaders,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...room,
          status: newStatus
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          formatApiError(data.detail, "Availability update failed.")
        );
      }

      setSuccess("Room availability updated!");
      await fetchProperties();
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteRoom = async (room) => {
    if (!window.confirm(`Delete "${room.title}" permanently?`)) return;

    try {
      const response = await fetch(
        `${API_URL}/properties/${getId(room)}`,
        {
          method: "DELETE",
          headers: authHeaders
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to delete room.");
      }

      setSuccess("Room deleted successfully!");
      await fetchProperties();
    } catch (err) {
      setError(err.message);
    }
  };

  const imageSource = (url) => {
    if (!url) return "";
    return url.startsWith("http") ? url : `${API_URL}${url}`;
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const goToSection = (section) => {
    setActiveSection(section);
    setSidebarOpen(false);
    setError("");
    setSuccess("");
  };

  const showMessage = () => (
    <>
      {error && (
        <div className="ld-message ld-error">
          <AlertCircle size={18} />
          {error}
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="ld-message ld-success">
          <CheckCircle size={18} />
          {success}
          <button onClick={() => setSuccess("")}>
            <X size={17} />
          </button>
        </div>
      )}
    </>
  );

  const renderPropertyCards = () => (
    <>
      <div className="ld-toolbar">
        <div className="ld-search">
          <Search size={18} />
          <input
            placeholder="Search rooms or locations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="ld-filter-group">
          {["all", "available", "occupied", "unavailable"].map((status) => (
            <button
              key={status}
              className={filter === status ? "active" : ""}
              onClick={() => setFilter(status)}
            >
              {status === "all" ? "All Rooms" : status}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="ld-empty">
          <LoaderCircle className="ld-spin" size={32} />
          Loading rooms...
        </div>
      ) : filteredProperties.length === 0 ? (
        <div className="ld-empty">
          <Building2 size={48} />
          <h3>No rooms found</h3>
          <p>Add a new room or change your search filter.</p>

          <button className="ld-main-btn" onClick={openAddForm}>
            <Plus size={17} /> Add New Room
          </button>
        </div>
      ) : (
        <div className="ld-room-grid">
          {filteredProperties.map((room) => (
            <article className="ld-room-card" key={getId(room)}>
              <div className="ld-room-image">
                {room.image_url ? (
                  <img
                    src={imageSource(room.image_url)}
                    alt={room.title}
                  />
                ) : (
                  <div className="ld-placeholder">
                    <Home size={45} />
                    No room photo
                  </div>
                )}

                <span className={`ld-status status-${room.status || "available"}`}>
                  {(room.status || "available").replace("-", " ")}
                </span>
              </div>

              <div className="ld-room-body">
                <span className="ld-room-type">
                  {room.room_type || "Room"}
                </span>

                <h3>{room.title}</h3>

                <p className="ld-room-location">
                  <MapPin size={15} />
                  {room.location}
                </p>

                <div className="ld-room-price">
                  <IndianRupee size={18} />
                  {Number(
                    room.rent ?? room.monthly_rent ?? 0
                  ).toLocaleString("en-IN")}
                  <span>/ month</span>
                </div>

                <div className="ld-amenities">
                  {(room.amenities || []).slice(0, 3).map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>

                <label className="ld-status-control">
                  <span>Room Availability</span>

                  <select
                    value={room.status || "available"}
                    onChange={(e) =>
                      updateAvailability(room, e.target.value)
                    }
                  >
                    <option value="available">Available</option>
                    <option value="occupied">Occupied</option>
                    <option value="unavailable">
                      Temporarily Unavailable
                    </option>
                  </select>
                </label>

                <div className="ld-room-actions">
                  <button
                    onClick={() => navigate(`/property/${getId(room)}`)}
                    className="ld-view-btn"
                  >
                    <Eye size={16} /> View
                  </button>

                  <button
                    onClick={() => openEditForm(room)}
                    className="ld-edit-btn"
                  >
                    <Pencil size={16} /> Edit
                  </button>

                  <button
                    onClick={() => deleteRoom(room)}
                    className="ld-delete-btn"
                    aria-label="Delete room"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );

  return (
    <div className="ld-app">

      {/* SIDEBAR */}
      <aside className={`ld-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>

        <div className="ld-sidebar-brand">
          <span><Home size={22} /></span>
          RentSaathi

          <button
            className="ld-mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="ld-profile">
          <div className="ld-avatar">
            {(user?.name || "L").charAt(0).toUpperCase()}
          </div>

          <div>
            <strong>{user?.name || "Landlord"}</strong>
            <span>Property Owner</span>
          </div>
        </div>

        <span className="ld-side-label">MAIN MENU</span>

        <button
          className={`ld-side-link ${
            activeSection === "overview" ? "selected" : ""
          }`}
          onClick={() => goToSection("overview")}
        >
          <LayoutDashboard size={18} />
          Overview
        </button>

        <button
          className={`ld-side-link ${
            activeSection === "properties" ? "selected" : ""
          }`}
          onClick={() => goToSection("properties")}
        >
          <Building2 size={18} />
          My Properties
          <span className="ld-side-count">{myProperties.length}</span>
        </button>

        <button
          className={`ld-side-link ${
            activeSection === "availability" ? "selected" : ""
          }`}
          onClick={() => {
            setFilter("all");
            goToSection("availability");
          }}
        >
          <CheckCircle size={18} />
          Room Availability
        </button>

        {/* NEW: MAINTENANCE AND COMPLAINTS */}
        <button
          className={`ld-side-link ${
            activeSection === "maintenance" ? "selected" : ""
          }`}
          onClick={() => goToSection("maintenance")}
        >
          <Wrench size={18} />
          Maintenance & Complaints
        </button>

        <button
          className="ld-side-link"
          onClick={() => {
            setSidebarOpen(false);
            navigate("/landlord/reviews");
          }}
        >
          <Star size={18} />
          Reviews & Reputation
        </button>

        <button
          className="ld-side-link"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add New Room
        </button>

        <div className="ld-sidebar-bottom">
          <div className="ld-help-card">
            <Home size={23} />
            <strong>Rent smarter.</strong>
            <span>Manage your rental properties with ease.</span>
          </div>

          <button
            className="ld-side-link"
            onClick={() => navigate("/")}
          >
            <Eye size={18} />
            Explore Website
          </button>

          <button
            className="ld-side-link ld-logout-link"
            onClick={logout}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="ld-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* MAIN CONTENT */}
      <div className="ld-main">

        <header className="ld-topbar">

          <button
            className="ld-menu-btn"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={22} />
          </button>

          <div>
            <span className="ld-topbar-label">
              LANDLORD WORKSPACE
            </span>

            <h2>
              {activeSection === "overview"
                ? "Dashboard"
                : activeSection === "properties"
                ? "My Properties"
                : activeSection === "availability"
                ? "Room Availability"
                : activeSection === "maintenance"
                ? "Maintenance & Complaints"
                : "Dashboard"}
            </h2>
          </div>

          <div className="ld-top-actions">

            <button
              className="ld-refresh-btn"
              onClick={fetchProperties}
              title="Refresh properties"
            >
              <RefreshCw size={17} />
            </button>

            <div className="ld-top-user">
              <div className="ld-avatar small">
                {(user?.name || "L").charAt(0).toUpperCase()}
              </div>

              <span>{user?.name || "Landlord"}</span>
            </div>
          </div>
        </header>

        <main className="ld-content">

          {showMessage()}

          {/* OVERVIEW */}
          {activeSection === "overview" && (
            <>
              <section className="ld-hero">
                <div>
                  <span>WELCOME TO YOUR DASHBOARD</span>

                  <h1>
                    Hello, {user?.name?.split(" ")[0] || "Landlord"}!
                  </h1>

                  <p>
                    Everything you need to manage your rental properties,
                    all in one place.
                  </p>

                  <button
                    className="ld-main-btn"
                    onClick={openAddForm}
                  >
                    <Plus size={18} />
                    Add New Room
                  </button>
                </div>

                <div className="ld-hero-art">
                  <Building2 size={105} strokeWidth={1.1} />
                  <span>Your property journey starts here.</span>
                </div>
              </section>

              <section className="ld-stat-grid">

                <article className="ld-stat-card">
                  <span className="ld-stat-icon">
                    <Building2 />
                  </span>
                  <div>
                    <p>Total Properties</p>
                    <h3>{myProperties.length}</h3>
                  </div>
                </article>

                <article className="ld-stat-card">
                  <span className="ld-stat-icon green">
                    <CheckCircle />
                  </span>
                  <div>
                    <p>Available Rooms</p>
                    <h3>{availableCount}</h3>
                  </div>
                </article>

                <article className="ld-stat-card">
                  <span className="ld-stat-icon orange">
                    <Users />
                  </span>
                  <div>
                    <p>Occupied Rooms</p>
                    <h3>{occupiedCount}</h3>
                  </div>
                </article>

                <article className="ld-stat-card">
                  <span className="ld-stat-icon red">
                    <AlertCircle />
                  </span>
                  <div>
                    <p>Unavailable Rooms</p>
                    <h3>{unavailableCount}</h3>
                  </div>
                </article>

              </section>

              <section className="ld-section">

                <div className="ld-section-heading">
                  <div>
                    <span className="ld-section-kicker">
                      PROPERTY MANAGEMENT
                    </span>

                    <h2>Recent Properties</h2>
                    <p>Quickly manage your rental listings.</p>
                  </div>

                  <button
                    className="ld-text-btn"
                    onClick={() => goToSection("properties")}
                  >
                    View All <Eye size={16} />
                  </button>
                </div>

                {renderPropertyCards()}

              </section>
            </>
          )}

          {/* MY PROPERTIES */}
          {activeSection === "properties" && (
            <section className="ld-section">

              <div className="ld-section-heading">
                <div>
                  <span className="ld-section-kicker">
                    YOUR LISTINGS
                  </span>

                  <h2>All My Properties</h2>
                  <p>Manage, edit and remove your rental rooms.</p>
                </div>

                <button
                  className="ld-main-btn"
                  onClick={openAddForm}
                >
                  <Plus size={18} />
                  Add Room
                </button>
              </div>

              {renderPropertyCards()}

            </section>
          )}

          {/* ROOM AVAILABILITY */}
          {activeSection === "availability" && (
            <section className="ld-section">

              <div className="ld-section-heading">
                <div>
                  <span className="ld-section-kicker">
                    ROOM STATUS
                  </span>

                  <h2>Room Availability</h2>
                  <p>
                    Update the availability of each room anytime.
                  </p>
                </div>
              </div>

              <div className="ld-availability-summary">
                <div>
                  <CheckCircle />
                  <strong>{availableCount}</strong>
                  <span>Available</span>
                </div>

                <div>
                  <Users />
                  <strong>{occupiedCount}</strong>
                  <span>Occupied</span>
                </div>

                <div>
                  <AlertCircle />
                  <strong>{unavailableCount}</strong>
                  <span>Temporarily Unavailable</span>
                </div>
              </div>

              {renderPropertyCards()}

            </section>
          )}

          {/* NEW: LANDLORD MAINTENANCE SECTION */}
          {activeSection === "maintenance" && (
            <section className="ld-section">

              <div className="ld-section-heading">
                <div>
                  <span className="ld-section-kicker">
                    TENANT SUPPORT
                  </span>

                  <h2>Maintenance & Complaints</h2>

                  <p>
                    View tenant complaints, manage maintenance requests
                    and update their progress.
                  </p>
                </div>
              </div>

              <LandlordMaintenance />

            </section>
          )}

        </main>
      </div>

      {/* ADD / EDIT PROPERTY MODAL */}
      {showForm && (
        <div
          className="ld-modal-backdrop"
          onClick={() => setShowForm(false)}
        >
          <div
            className="ld-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="ld-modal-header">
              <div>
                <span className="ld-section-kicker">
                  {editingId ? "UPDATE PROPERTY" : "CREATE LISTING"}
                </span>

                <h2>
                  {editingId ? "Edit Room Details" : "Add New Room"}
                </h2>

                <p>
                  Provide the details of your rental property.
                </p>
              </div>

              <button
                className="ld-close-btn"
                onClick={() => setShowForm(false)}
              >
                <X size={21} />
              </button>
            </div>

            <form className="ld-form" onSubmit={handleSubmit}>

              <label>
                Room / Property Name *
                <input
                  name="title"
                  value={form.title}
                  onChange={updateField}
                  placeholder="e.g. Spacious Room Near College"
                  required
                />
              </label>

              <div className="ld-form-row">

                <label>
                  Location *
                  <input
                    name="location"
                    value={form.location}
                    onChange={updateField}
                    placeholder="e.g. Hooghly"
                    required
                  />
                </label>

                <label>
                  Monthly Rent (₹) *
                  <input
                    type="number"
                    min="1"
                    name="rent"
                    value={form.rent}
                    onChange={updateField}
                    placeholder="5000"
                    required
                  />
                </label>

              </div>

              <div className="ld-form-row">

                <label>
                  Room Type
                  <select
                    name="room_type"
                    value={form.room_type}
                    onChange={updateField}
                  >
                    <option>Private Room</option>
                    <option>Shared Room</option>
                    <option>Single Room</option>
                    <option>1 BHK</option>
                    <option>2 BHK</option>
                    <option>PG</option>
                    <option>Hostel</option>
                  </select>
                </label>

                <label>
                  Availability
                  <select
                    name="status"
                    value={form.status}
                    onChange={updateField}
                  >
                    <option value="available">Available</option>
                    <option value="occupied">Occupied</option>
                    <option value="unavailable">
                      Temporarily Unavailable
                    </option>
                  </select>
                </label>

              </div>

              <label>
                Description
                <textarea
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  placeholder="Describe your room, facilities and nearby places..."
                  rows="4"
                />
              </label>

              <div className="ld-amenity-picker">
                <span>Room Amenities</span>

                <div>
                  {AMENITIES.map((item) => (
                    <button
                      type="button"
                      key={item}
                      className={
                        form.amenities.includes(item) ? "chosen" : ""
                      }
                      onClick={() => toggleAmenity(item)}
                    >
                      {form.amenities.includes(item) && (
                        <CheckCircle size={14} />
                      )}
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <label>
                Room Photos

                <div className="ld-upload-box">
                  <ImagePlus size={28} />

                  <strong>
                    {selectedImage?.name ||
                      "Click to upload room image"}
                  </strong>

                  <small>JPG, PNG or WEBP</small>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) =>
                      setSelectedImage(e.target.files?.[0] || null)
                    }
                  />
                </div>
              </label>

              {form.image_url && !selectedImage && (
                <p className="ld-image-note">
                  Existing room image will be retained.
                </p>
              )}

              <div className="ld-form-actions">

                <button
                  type="button"
                  className="ld-cancel-btn"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="ld-main-btn"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <LoaderCircle className="ld-spin" size={17} />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      {editingId ? "Update Room" : "Add Room"}
                    </>
                  )}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default LandlordDashboard;

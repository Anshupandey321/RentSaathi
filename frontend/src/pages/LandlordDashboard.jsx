
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Home, ArrowLeft, PlusCircle, Upload, X } from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function LandlordDashboard() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    rent: "",
    electricity: 0,
    water: 0,
    maintenance: 0,
    room_type: "Single",
    amenities: [],
    landlord_id: "LANDLORD001",
    image_url: ""
  });

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState("");

  const availableAmenities = [
    "WiFi",
    "Attached Bathroom",
    "Bed",
    "Study Table",
    "AC",
    "Parking",
    "Kitchen",
    "Laundry",
    "Washing Machine",
    "Refrigerator",
    "CCTV",
    "24/7 Water Supply",
    "Power Backup",
    "Balcony"
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAmenity = (amenity) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((item) => item !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  // Upload room image
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setMessage("Please select a JPG, PNG or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setUploading(true);
    setMessage("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`${API_URL}/uploads/image`, {
        method: "POST",
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Image upload failed");
      }

      const imageUrl = `${API_URL}${data.image_url}`;

      setForm((prev) => ({
        ...prev,
        image_url: imageUrl
      }));

      setPreview(imageUrl);
      setMessage("Image uploaded successfully!");
    } catch (error) {
      setMessage(error.message || "Could not upload image.");
    } finally {
      setUploading(false);
    }
  };

  const removeImage = () => {
  setForm((prev) => ({
    ...prev,
    image_url: ""
  }));

  setPreview("");

  const imageInput = document.getElementById("room-image");

  if (imageInput) {
    imageInput.value = "";
  }

  setMessage("");
};
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (uploading) {
  setMessage("Please wait until image upload completes.");
  return;
 }
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/properties/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          rent: Number(form.rent),
          electricity: Number(form.electricity),
          water: Number(form.water),
          maintenance: Number(form.maintenance)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not add property");
      }

      setMessage("Room listed successfully!");
      setTimeout(() => navigate("/"), 1200);

    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-room-page">
      <header className="add-room-header">
        <button onClick={() => navigate("/")} className="back-button">
          <ArrowLeft size={18} /> Back to Home
        </button>

        <div className="logo">
          <Home size={23} /> RentSaathi
        </div>
      </header>

      <main className="add-room-container">
        <div className="add-room-heading">
          <span className="eyebrow">LANDLORD DASHBOARD</span>
          <h1>List your property</h1>
          <p>Share your room details and connect with potential tenants.</p>
        </div>

        <form className="property-form" onSubmit={handleSubmit}>
          <h2>Basic Information</h2>

          <label>Property Title *</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Spacious room near college"
            required
          />

          <label>Description *</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe your room..."
            rows="4"
            required
          />

          <label>Location *</label>
          <input
            name="location"
            value={form.location}
            onChange={handleChange}
            placeholder="City, area, landmark"
            required
          />

          <label>Room Type *</label>
          <select
            name="room_type"
            value={form.room_type}
            onChange={handleChange}
          >
            <option>Single</option>
            <option>Shared</option>
            <option>1 BHK</option>
            <option>2 BHK</option>
            <option>PG</option>
          </select>

          <h2>Monthly Charges (₹)</h2>

          <div className="charge-grid">
            <div>
              <label>Monthly Rent *</label>
              <input
                type="number"
                min="1"
                name="rent"
                value={form.rent}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Electricity</label>
              <input
                type="number"
                min="0"
                name="electricity"
                value={form.electricity}
                onChange={handleChange}
              />
            </div>

            <div>
              <label>Water</label>
              <input
                type="number"
                min="0"
                name="water"
                value={form.water}
                onChange={handleChange}
              />
            </div>

            <div>
              <label>Maintenance</label>
              <input
                type="number"
                min="0"
                name="maintenance"
                value={form.maintenance}
                onChange={handleChange}
              />
            </div>
          </div>

          <h2>Room Amenities</h2>

          <div className="amenity-options">
            {availableAmenities.map((amenity) => (
              <label className="amenity-option" key={amenity}>
                <input
                  type="checkbox"
                  checked={form.amenities.includes(amenity)}
                  onChange={() => handleAmenity(amenity)}
                />
                {amenity}
              </label>
            ))}
          </div>

          <h2>Property Image</h2>

          <label htmlFor="room-image">Upload Room Photo (optional)</label>

          <div className="image-upload-box">
            <label htmlFor="room-image" className="image-upload-label">
              <Upload size={24} />
              <span>
                {uploading ? "Uploading image..." : "Choose room photo"}
              </span>
              <small>JPG, PNG or WEBP · Maximum 5 MB</small>
            </label>

            <input
              id="room-image"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleImageUpload}
              disabled={uploading}
              hidden
            />
          </div>

          {preview && (
            <div className="image-preview">
              <img src={preview} alt="Room preview" />

              <button
                type="button"
                onClick={removeImage}
                className="remove-image-button"
                aria-label="Remove image"
              >
                <X size={18} />
                Remove Photo
              </button>
            </div>
          )}

          <div className="total-preview">
            <span>Estimated Monthly Cost</span>

            <strong>
              ₹{(
                Number(form.rent || 0) +
                Number(form.electricity || 0) +
                Number(form.water || 0) +
                Number(form.maintenance || 0)
              ).toLocaleString("en-IN")}
            </strong>
          </div>

          {message && <p className="form-message">{message}</p>}

          <button
            type="submit"
            className="submit-property"
            disabled={loading || uploading}
          >
            <PlusCircle size={19} />
            {loading ? "Submitting..." : "Publish Property"}
          </button>
        </form>
      </main>
    </div>
  );
}

export default LandlordDashboard;

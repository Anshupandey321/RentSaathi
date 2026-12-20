
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search, MapPin, Home as HomeIcon, ShieldCheck, Wallet,
  PlusCircle, ArrowRight, BedDouble, SlidersHorizontal,
  Menu, X, CheckCircle2, Heart, Users, KeyRound
} from "lucide-react";
import "./Home.css";

const API_URL = "http://127.0.0.1:8000";

const ROOM_TYPES = ["Single", "Double", "Shared", "Studio"];

const AMENITIES = [
  "WiFi", "Attached Bathroom", "Bed", "Study Table",
  "Kitchen", "Parking", "AC", "Furnished"
];

function Home() {
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [search, setSearch] = useState("");
  const [maxRent, setMaxRent] = useState("");
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [selectedRoomType, setSelectedRoomType] = useState("");
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const response = await fetch(`${API_URL}/properties/`);
        if (!response.ok) throw new Error("Unable to fetch properties");
        const data = await response.json();
        setProperties(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Property fetching error:", error);
        setProperties([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProperties();
  }, []);

  const availableAmenities = useMemo(
    () => [...new Set(properties.flatMap(room => room.amenities || []))].sort(),
    [properties]
  );

  const filteredProperties = useMemo(() => {
    return properties.filter(room => {
      const matchesLocation =
        !search || (room.location || "").toLowerCase().includes(search.toLowerCase());

      const roomRent = Number(
  String(
    room.rent ??
    room.monthly_rent ??
    room.monthlyRent ??
    room.price ??
    0
  ).replace(/[^\d.]/g, "")
);

const matchesRent =
  maxRent.trim() === "" || roomRent <= Number(maxRent);

      const matchesAmenities = selectedAmenities.every(
        amenity => (room.amenities || []).includes(amenity)
      );

      const matchesRoomType =
        !selectedRoomType ||
        (room.room_type || "").toLowerCase() === selectedRoomType.toLowerCase();

      return matchesLocation && matchesRent && matchesAmenities && matchesRoomType;
    });
  }, [properties, search, maxRent, selectedAmenities, selectedRoomType]);

  const toggleAmenity = amenity => {
    setSelectedAmenities(previous =>
      previous.includes(amenity)
        ? previous.filter(item => item !== amenity)
        : [...previous, amenity]
    );
  };

  const clearAllFilters = () => {
    setSearch("");
    setMaxRent("");
    setSelectedAmenities([]);
    setSelectedRoomType("");
  };

  const hasActiveFilters =
    search || maxRent || selectedAmenities.length > 0 || selectedRoomType;

  const openProperty = id => navigate(`/property/${id}`);

  return (
    <main className="rs-home">

      {/* HERO AND NAVIGATION */}
      <section className="rs-hero">
        <div className="rs-hero-overlay" />

        <header className="rs-navbar">
          <button className="rs-brand" onClick={() => navigate("/")}>
            <span className="rs-brand-icon"><HomeIcon size={23} /></span>
            <span>Rent<span>Saathi</span></span>
          </button>

          <nav className={`rs-nav-links ${mobileMenuOpen ? "rs-nav-open" : ""}`}>
            <a href="#rooms" onClick={() => setMobileMenuOpen(false)}>Find Rooms</a>
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>How It Works</a>
            <button onClick={() => navigate("/landlord")}>For Landlords</button>
            <button className="rs-mobile-login" onClick={() => navigate("/login")}>Login</button>
          </nav>

          <div className="rs-nav-actions">
            <button className="rs-login-btn" onClick={() => navigate("/login")}>Login</button>
            <button className="rs-start-btn" onClick={() => navigate("/register")}>Get Started <ArrowRight size={16} /></button>
          </div>

          <button
            className="rs-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </header>

        <div className="rs-hero-content">
          <div className="rs-hero-tag">
            <ShieldCheck size={16} /> YOUR TRUSTED ROOM RENTAL PARTNER
          </div>

          <h1>
            Find a place<br />
            <span>you can call home.</span>
          </h1>

          <p>
            Discover comfortable, affordable rooms near your college
            or workplace. Your next home is closer than you think.
          </p>

          <div className="rs-search-box">
            <div className="rs-search-field">
              <MapPin size={22} />
              <div>
                <label>LOCATION</label>
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Where do you want to live?"
                />
              </div>
            </div>

            <div className="rs-search-divider" />

            <div className="rs-search-field">
              <Wallet size={22} />
              <div>
                <label>YOUR BUDGET</label>
                <input
                  type="number"
                  min="0"
                  value={maxRent}
                  onChange={e => setMaxRent(e.target.value)}
                  placeholder="Maximum monthly rent"
                />
              </div>
            </div>

            <button
              className="rs-search-button"
              onClick={() => document.getElementById("rooms")?.scrollIntoView({ behavior: "smooth" })}
            >
              <Search size={19} /> Search Rooms
            </button>
          </div>

          <div className="rs-hero-trust">
            <span><CheckCircle2 size={17} /> Transparent pricing</span>
            <span><CheckCircle2 size={17} /> Easy room discovery</span>
            <span><CheckCircle2 size={17} /> Student friendly</span>
          </div>
        </div>

        <div className="rs-hero-bottom">
          <span>FIND YOUR SPACE. START YOUR NEXT CHAPTER.</span>
          <span className="rs-scroll-indicator">SCROLL TO EXPLORE ↓</span>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="rs-trust-strip" id="how-it-works">
        <div><ShieldCheck /><span><strong>Rent with confidence</strong><small>Explore clear property details</small></span></div>
        <div><Wallet /><span><strong>Know your costs</strong><small>Understand monthly expenses</small></span></div>
        <div><BedDouble /><span><strong>Find your comfort</strong><small>Rooms for different needs</small></span></div>
        <div><Users /><span><strong>Made for students</strong><small>Find a place near your campus</small></span></div>
      </section>

      {/* PROPERTY EXPLORER */}
      <section className="rs-explorer" id="rooms">
        <div className="rs-section-heading">
          <div>
            <span className="rs-kicker">YOUR NEXT HOME STARTS HERE</span>
            <h2>Explore available rooms</h2>
            <p>Find a space that matches your lifestyle and budget.</p>
          </div>
          <div className="rs-list-count">
            <HomeIcon size={18} /> {filteredProperties.length} properties
          </div>
        </div>

        <div className="rs-market-layout">
          {/* FILTER SIDEBAR */}
          <aside className="rs-filter-panel">
            <div className="rs-filter-title">
              <h3><SlidersHorizontal size={19} /> Filters</h3>
              {hasActiveFilters && <button onClick={clearAllFilters}>Reset</button>}
            </div>

            <div className="rs-filter-group">
              <h4>Room Type</h4>
              <div className="rs-type-list">
                {ROOM_TYPES.map(type => (
                  <button
                    key={type}
                    className={selectedRoomType === type ? "selected" : ""}
                    onClick={() => setSelectedRoomType(selectedRoomType === type ? "" : type)}
                  >
                    <span>{type}</span>
                    {selectedRoomType === type && <CheckCircle2 size={17} />}
                  </button>
                ))}
              </div>
            </div>

            <div className="rs-filter-group">
              <h4>Maximum Budget</h4>
              <div className="rs-budget-input">
                <span>₹</span>
                <input
                  type="number"
                  min="0"
                  value={maxRent}
                  onChange={e => setMaxRent(e.target.value)}
                  placeholder="Enter amount"
                />
              </div>
            </div>

            <div className="rs-filter-group">
              <h4>Amenities</h4>
              <div className="rs-check-list">
                {(availableAmenities.length ? availableAmenities : AMENITIES).map(amenity => (
                  <label key={amenity}>
                    <input
                      type="checkbox"
                      checked={selectedAmenities.includes(amenity)}
                      onChange={() => toggleAmenity(amenity)}
                    />
                    <span>{amenity}</span>
                  </label>
                ))}
              </div>
            </div>

            <button className="rs-clear-button" onClick={clearAllFilters}>Clear all filters</button>
          </aside>

          {/* ROOM RESULTS */}
          <div className="rs-results">
            <div className="rs-results-heading">
              <div>
                <h3>Rooms for you</h3>
                <p>Handpicked spaces for a better renting experience.</p>
              </div>
              <span>{filteredProperties.length} results</span>
            </div>

            {loading ? (
              <div className="rs-empty-state">Loading available rooms...</div>
            ) : filteredProperties.length === 0 ? (
              <div className="rs-empty-state">
                <HomeIcon size={42} />
                <h3>No rooms found</h3>
                <p>Try changing your location, budget or filters.</p>
                <button onClick={clearAllFilters}>Clear Filters</button>
              </div>
            ) : (
              <div className="rs-room-grid">
                {filteredProperties.map(room => (
                  <article
                    className="rs-room-card"
                    key={room.property_id}
                    onClick={() => openProperty(room.property_id)}
                  >
                    <div className="rs-room-photo">
                      {room.image_url ? (
                        <img
                          src={room.image_url.startsWith("http") ? room.image_url : `${API_URL}${room.image_url}`}
                          alt={room.title || "Rental room"}
                        />
                      ) : (
                        <div className="rs-photo-placeholder"><HomeIcon size={42} /></div>
                      )}
                      <span className="rs-room-type">{room.room_type || "Room"}</span>
                      <span className="rs-available"><i /> Available</span>
                    </div>

                    <div className="rs-room-info">
                      <h3>{room.title}</h3>
                      <p className="rs-room-location"><MapPin size={15} /> {room.location}</p>

                      <div className="rs-price-row">
                        <strong>₹{Number(room.rent || 0).toLocaleString("en-IN")}</strong>
                        <span>/ month</span>
                      </div>

                      <div className="rs-extra-costs">
                        <span>Electricity ₹{room.electricity || 0}</span>
                        <span>Water ₹{room.water || 0}</span>
                        <span>Maintenance ₹{room.maintenance || 0}</span>
                      </div>

                      <div className="rs-room-amenities">
                        {(room.amenities || []).slice(0, 3).map(item => <span key={item}>{item}</span>)}
                      </div>

                      <button
                        className="rs-view-button"
                        onClick={e => {
                          e.stopPropagation();
                          openProperty(room.property_id);
                        }}
                      >
                        View Details <ArrowRight size={16} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* LANDLORD CTA */}
      <section className="rs-landlord">
        <div className="rs-landlord-icon"><KeyRound size={30} /></div>
        <div>
          <span>FOR PROPERTY OWNERS</span>
          <h2>Have a room to rent?</h2>
          <p>Connect with students and young professionals searching for their next home.</p>
        </div>
        <button onClick={() => navigate("/landlord")}>
          <PlusCircle size={18} /> List Your Property <ArrowRight size={17} />
        </button>
      </section>

      {/* FOOTER */}
      <footer className="rs-footer">
        <div className="rs-footer-brand">
          <span className="rs-brand-icon"><HomeIcon size={22} /></span>
          <strong>Rent<span>Saathi</span></strong>
          <p>Find a room you trust. Rent with confidence.</p>
        </div>
        <div className="rs-footer-bottom">
          <span>© 2026 RentSaathi. Built for better renting.</span>
          <span>Made with care for students and young professionals.</span>
        </div>
      </footer>
    </main>
  );
}

export default Home;

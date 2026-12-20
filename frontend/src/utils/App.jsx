import LandlordReviews from "../pages/LandlordReviews";
import HomePageNew from "../pages/Home";
import React, { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate
} from "react-router-dom";

import {
  Search,
  MapPin,
  Home,
  ShieldCheck,
  Wallet,
  PlusCircle,
  ArrowRight,
  BedDouble,
  Menu,
  X
} from "lucide-react";

import "./index.css";

import LandlordDashboard from "../pages/LandlordDashboard";
import TenantDashboard from "../pages/TenantDashboard";
import PropertyDetails from "../pages/PropertyDetails";
import Login from "../pages/Login";
import Register from "../pages/Register";

const API_URL = "http://127.0.0.1:8000";

function HomePage() {
  const navigate = useNavigate();

  // Mobile navigation state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // States
  const [properties, setProperties] = useState([]);
  const [search, setSearch] = useState("");
  const [maxRent, setMaxRent] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedAmenities, setSelectedAmenities] = useState([]);

  // Dynamically get available amenities from property listings
  const availableAmenities = [
    ...new Set(
      properties.flatMap((room) => room.amenities || [])
    )
  ].sort();

  // Fetch properties from backend
  useEffect(() => {
    fetch(`${API_URL}/properties/`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to load properties");
        }
        return res.json();
      })
      .then((data) => {
        setProperties(data);
      })
      .catch((err) => {
        console.error("Property loading error:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Filter properties
  const filteredProperties = properties.filter((room) => {
    const matchesLocation = (room.location || "")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesRent =
      !maxRent || Number(room.rent) <= Number(maxRent);

    const matchesAmenities = selectedAmenities.every((amenity) =>
      (room.amenities || []).includes(amenity)
    );

    return (
      matchesLocation &&
      matchesRent &&
      matchesAmenities
    );
  });

  console.log("React Properties:", properties);
  console.log("Filtered Properties:", filteredProperties);
  console.log("Loading:", loading);

  // Clear all filters
  const clearAllFilters = () => {
    setSearch("");
    setMaxRent("");
    setSelectedAmenities([]);
  };

  return (
    <div className="app">

      {/* PREMIUM NAVBAR */}
      <header className="sticky top-0 z-50 w-full border-b border-emerald-100/70 bg-white/95 shadow-sm backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8">

          {/* LOGO */}
          <button
            type="button"
            onClick={() => navigate("/")}
            className="group flex items-center gap-2.5"
            aria-label="Go to RentSaathi homepage"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-lg shadow-emerald-700/20 transition duration-300 group-hover:-rotate-6 group-hover:bg-emerald-800">
              <Home size={23} strokeWidth={2.5} />
            </span>

            <span className="text-2xl font-extrabold tracking-tight text-emerald-950">
              Rent<span className="text-emerald-600">Saathi</span>
            </span>
          </button>

          {/* DESKTOP NAVIGATION */}
          <div className="hidden items-center gap-9 md:flex">
            <a
              href="#rooms"
              className="text-sm font-semibold text-slate-600 transition-colors duration-200 hover:text-emerald-700"
            >
              Find Rooms
            </a>

            <a
              href="#how-it-works"
              className="text-sm font-semibold text-slate-600 transition-colors duration-200 hover:text-emerald-700"
            >
              How It Works
            </a>
          </div>

          {/* DESKTOP ACTIONS */}
          <div className="hidden items-center gap-3 md:flex">
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="rounded-xl px-5 py-2.5 text-sm font-bold text-slate-700 transition-colors duration-200 hover:bg-emerald-50 hover:text-emerald-700"
            >
              Login
            </button>

            <button
              type="button"
              onClick={() => navigate("/register")}
              className="rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-700/20 transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow-xl"
            >
              Get Started
            </button>

            <button
              type="button"
              onClick={() => navigate("/landlord")}
              className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-bold text-emerald-800 transition duration-200 hover:border-emerald-400 hover:bg-emerald-100"
            >
              <PlusCircle size={17} />
              List Your Room
            </button>
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-100 text-emerald-800 transition hover:bg-emerald-50 md:hidden"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </nav>

        {/* MOBILE DROPDOWN */}
        {mobileMenuOpen && (
          <div className="border-t border-emerald-100 bg-white px-5 py-5 shadow-lg md:hidden">
            <div className="mx-auto flex max-w-7xl flex-col gap-4">
              <a
                href="#rooms"
                onClick={() => setMobileMenuOpen(false)}
                className="font-semibold text-slate-700 transition hover:text-emerald-700"
              >
                Find Rooms
              </a>

              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="font-semibold text-slate-700 transition hover:text-emerald-700"
              >
                How It Works
              </a>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("/login");
                }}
                className="text-left font-semibold text-slate-700 transition hover:text-emerald-700"
              >
                Login
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("/register");
                }}
                className="rounded-xl bg-emerald-700 px-5 py-3 text-center font-bold text-white transition hover:bg-emerald-800"
              >
                Get Started
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("/landlord");
                }}
                className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 font-bold text-emerald-800 transition hover:bg-emerald-100"
              >
                <PlusCircle size={17} />
                List Your Room
              </button>
            </div>
          </div>
        )}
      </header>
            <main>

        {/* HERO SECTION */}
        <section className="hero">

          <div className="hero-content">

            <span className="eyebrow">
              YOUR ROOM. YOUR COMFORT.
            </span>

            <h1>
              Find a room you trust.
              <span> Rent with confidence.</span>
            </h1>

            <p>
              Discover rooms that fit your budget, lifestyle and needs.
              Transparent pricing makes renting simpler.
            </p>

            {/* SEARCH PANEL */}
            <div className="search-panel">

              {/* LOCATION FILTER */}
              <div className="search-field">
                <MapPin size={20} />

                <div>
                  <label>LOCATION</label>

                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Enter city or area"
                  />
                </div>
              </div>

              {/* BUDGET FILTER */}
              <div className="search-field">
                <Wallet size={20} />

                <div>
                  <label>MAXIMUM RENT</label>

                  <input
                    type="number"
                    min="0"
                    value={maxRent}
                    onChange={(e) => setMaxRent(e.target.value)}
                    placeholder="Your budget (₹)"
                  />
                </div>
              </div>

              {/* SEARCH BUTTON */}
              <button
                className="search-button"
                onClick={() =>
                  document
                    .getElementById("rooms")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                <Search size={18} />
                Search
              </button>

            </div>

            {/* AMENITIES FILTER */}
            <div className="amenity-filter">

              <span className="amenity-filter-title">
                Filter by facilities:
              </span>

              {availableAmenities.length === 0 ? (
                <span>No facilities available yet.</span>
              ) : (
                availableAmenities.map((amenity) => (
                  <label
                    className="amenity-option"
                    key={amenity}
                  >
                    <input
                      type="checkbox"
                      checked={selectedAmenities.includes(amenity)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedAmenities((previous) => [
                            ...previous,
                            amenity
                          ]);
                        } else {
                          setSelectedAmenities((previous) =>
                            previous.filter((item) => item !== amenity)
                          );
                        }
                      }}
                    />

                    {amenity}

                  </label>
                ))
              )}

              <button
                type="button"
                className="clear-filters"
                onClick={clearAllFilters}
              >
                Clear filters
              </button>

            </div>

            {/* TRUST INFORMATION */}
            <div className="hero-trust">

              <span>
                <ShieldCheck size={17} />
                Transparent pricing
              </span>

              <span>
                <Wallet size={17} />
                Clear rent details
              </span>

            </div>

          </div>

          {/* HERO VISUAL */}
          <div className="hero-visual">

            <div className="visual-card">

              <div className="visual-icon">
                <Home size={42} />
              </div>

              <h3>A better way to rent.</h3>

              <p>Less confusion. More confidence.</p>

              <div className="visual-line"></div>

              <div className="visual-stats">
                <span>Fair pricing</span>
                <span>Clear details</span>
              </div>

            </div>

          </div>

        </section>


        {/* FEATURES SECTION */}
        <section className="features" id="how-it-works">

          <div className="feature">
            <ShieldCheck size={25} />

            <div>
              <h3>Trust-focused</h3>
              <p>Make informed rental decisions.</p>
            </div>
          </div>

          <div className="feature">
            <Wallet size={25} />

            <div>
              <h3>Transparent costs</h3>
              <p>Understand the total monthly rent.</p>
            </div>
          </div>

          <div className="feature">
            <BedDouble size={25} />

            <div>
              <h3>Rooms that fit</h3>
              <p>Explore options for your needs.</p>
            </div>
          </div>

        </section>


        {/* ROOMS SECTION */}
        <section className="rooms-section" id="rooms">

          <div className="section-heading">

            <div>
              <span className="eyebrow">
                EXPLORE YOUR OPTIONS
              </span>

              <h2>Rooms you may like</h2>

              <p>
                Find a comfortable place to call home.
              </p>
            </div>

            <span className="room-count">
              {filteredProperties.length} listings
            </span>

          </div>


          {/* LOADING */}
          {loading ? (

            <p className="empty-state">
              Loading rooms...
            </p>

          ) : filteredProperties.length === 0 ? (

            /* NO RESULTS */
            <div className="empty-state">

              <Home size={38} />

              <h3>No rooms found</h3>

              <p>
                Try changing your location, budget or selected facilities.
              </p>

              <button
                className="primary-button"
                onClick={clearAllFilters}
              >
                Clear All Filters
              </button>

              <button
                className="primary-button"
                onClick={() => navigate("/landlord")}
              >
                List a Room
              </button>

            </div>

          ) : (

            /* PROPERTY CARDS */
            <div className="room-grid">

              {filteredProperties.map((room) => (

                <article
                  className="room-card"
                  key={room.property_id}
                  onClick={() =>
                    navigate(`/property/${room.property_id}`)
                  }
                  style={{ cursor: "pointer" }}
                >

                  <div className="room-image">

                    {room.image_url ? (
                      <img
                        src={room.image_url}
                        alt={room.title}
                      />
                    ) : (
                      <Home size={42} />
                    )}

                    <span className="available-tag">
                      Available
                    </span>

                  </div>


                  <div className="room-info">

                    <span className="room-type">
                      {room.room_type} Room
                    </span>

                    <h3>{room.title}</h3>

                    <p className="room-location">
                      <MapPin size={15} />
                      {room.location}
                    </p>


                    <div className="room-price">

                      <strong>
                        ₹{Number(room.rent || 0).toLocaleString("en-IN")}
                      </strong>

                      <span>/ month</span>

                    </div>


                    <p className="cost-detail">
                      + ₹{(
                        Number(room.electricity || 0) +
                        Number(room.water || 0) +
                        Number(room.maintenance || 0)
                      ).toLocaleString("en-IN")} estimated extra charges
                    </p>


                    <div className="amenities">

                      {(room.amenities || [])
                        .slice(0, 3)
                        .map((item) => (
                          <span key={item}>
                            {item}
                          </span>
                        ))}

                    </div>

                  </div>

                </article>

              ))}

            </div>

          )}

        </section>


        {/* LANDLORD SECTION */}
        <section className="landlord-section" id="list-room">

          <div>
            <span className="eyebrow">
              FOR PROPERTY OWNERS
            </span>

            <h2>Have a room to rent?</h2>

            <p>
              Connect with people looking for a place to call home.
            </p>
          </div>

          <button onClick={() => navigate("/landlord")}>
            List Your Property
            <ArrowRight size={18} />
          </button>

        </section>

      </main>
            {/* FOOTER */}
      <footer>

        <a href="/" className="logo">
          <Home size={20} />
          RentSaathi
        </a>

        <p>
          Find a room you trust. Rent with confidence.
        </p>

        <span>
          © 2026 RentSaathi. Built for better renting.
        </span>

      </footer>

    </div>
  );
}


// MAIN APP ROUTING
function App() {

  return (

    <BrowserRouter>

      <Routes>

            <Route path="/" element={<HomePageNew />} />

        <Route
          path="/landlord"
          element={<LandlordDashboard />}
        />
        <Route
  path="/landlord/reviews"
  element={<LandlordReviews />}
/>

        <Route
          path="/tenant"
          element={<TenantDashboard />}
        />

        <Route
          path="/property/:propertyId"
          element={<PropertyDetails />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

      </Routes>

    </BrowserRouter>

  );
}

export default App;
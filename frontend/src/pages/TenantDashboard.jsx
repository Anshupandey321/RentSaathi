
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Home, MapPin, Wallet, LogOut, Search, User
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function TenantDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");

    if (!savedUser) {
      navigate("/login");
      return;
    }

    const parsedUser = JSON.parse(savedUser);

    if (parsedUser.role !== "tenant") {
      navigate("/login");
      return;
    }

    setUser(parsedUser);

    fetch(`${API_URL}/properties/`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load properties");
        return res.json();
      })
      .then(setProperties)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (!user) return <p>Loading dashboard...</p>;

  return (
    <div className="dashboard-page">
      <nav className="navbar">
        <a href="/" className="logo">
          <Home size={22} /> RentSaathi
        </a>

        <div className="nav-links">
          <span><User size={17} /> {user.name}</span>
          <button onClick={logout}>
            <LogOut size={17} /> Logout
          </button>
        </div>
      </nav>

      <main className="dashboard-container">
        <div className="dashboard-heading">
          <div>
            <span className="eyebrow">TENANT DASHBOARD</span>
            <h1>Welcome, {user.name}!</h1>
            <p>Find a room that feels like home.</p>
          </div>

          <button
            className="primary-button"
            onClick={() => navigate("/")}
          >
            <Search size={18} /> Explore Rooms
          </button>
        </div>

        <section className="dashboard-section">
          <h2>Available Rooms</h2>

          {loading ? (
            <p>Loading rooms...</p>
          ) : properties.length === 0 ? (
            <p>No properties available yet.</p>
          ) : (
            <div className="room-grid">
              {properties.map((room) => {
                const total =
                  Number(room.rent || 0) +
                  Number(room.electricity || 0) +
                  Number(room.water || 0) +
                  Number(room.maintenance || 0);

                return (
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
                        <img src={room.image_url} alt={room.title} />
                      ) : (
                        <Home size={42} />
                      )}
                    </div>

                    <div className="room-info">
                      <h3>{room.title}</h3>

                      <p className="room-location">
                        <MapPin size={15} /> {room.location}
                      </p>

                      <div className="room-price">
                        <strong>
                          ₹{total.toLocaleString("en-IN")}
                        </strong>
                        <span>/ month estimated</span>
                      </div>

                      <p>
                        <Wallet size={15} /> Rent: ₹
                        {Number(room.rent).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default TenantDashboard;

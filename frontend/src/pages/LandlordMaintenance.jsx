
import React, { useEffect, useMemo, useState } from "react";
import {
  Wrench, Clock, CheckCircle, AlertCircle,
  RefreshCw, Search, MapPin, User,
  MessageSquare, Image as ImageIcon,
  ClipboardList, X, Send
} from "lucide-react";
import "./LandlordMaintenance.css";

const API_URL = "http://127.0.0.1:8000";

const STATUSES = ["Submitted", "Accepted", "In Progress", "Resolved"];

function LandlordMaintenance() {
  const token = localStorage.getItem("access_token");

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [updatingId, setUpdatingId] = useState(null);
  const [remarks, setRemarks] = useState({});
  const [success, setSuccess] = useState("");

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json"
  };

  const fetchComplaints = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/maintenance/landlord-requests`,
        { headers }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to load complaints.");
      }

      setComplaints(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const updateStatus = async (complaint, status) => {
    setUpdatingId(complaint.request_id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_URL}/maintenance/${complaint.request_id}/status`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify({
            status,
            landlord_remarks:
              remarks[complaint.request_id] ??
              complaint.landlord_remarks ??
              ""
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Status update failed.");
      }

      setSuccess(`Complaint updated to ${status}.`);
      await fetchComplaints();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = useMemo(() => ({
    total: complaints.length,
    submitted: complaints.filter(c => c.status === "Submitted").length,
    accepted: complaints.filter(c => c.status === "Accepted").length,
    progress: complaints.filter(c => c.status === "In Progress").length,
    resolved: complaints.filter(c => c.status === "Resolved").length
  }), [complaints]);

  const filteredComplaints = useMemo(() => {
    const query = search.toLowerCase().trim();

    return complaints.filter(c => {
      const matchesStatus =
        filter === "All" || c.status === filter;

      const matchesSearch = [
        c.tenant_name,
        c.property_title,
        c.room_number,
        c.category,
        c.description
      ].some(value =>
        String(value || "").toLowerCase().includes(query)
      );

      return matchesStatus && matchesSearch;
    });
  }, [complaints, filter, search]);

  const imageUrl = (url) => {
    if (!url) return "";
    return url.startsWith("http") ? url : `${API_URL}${url}`;
  };

  return (
    <div className="lm-page">
      <div className="lm-header">
        <div>
          <span className="lm-eyebrow">
            <Wrench size={15} /> PROPERTY CARE
          </span>
          <h1>Maintenance Management</h1>
          <p>Manage tenant complaints and keep your properties in good condition.</p>
        </div>

        <button
          className="lm-refresh"
          onClick={fetchComplaints}
          disabled={loading}
        >
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      <div className="lm-stats">
        <div className="lm-stat">
          <ClipboardList />
          <span>Total complaints</span>
          <strong>{counts.total}</strong>
        </div>
        <div className="lm-stat">
          <AlertCircle />
          <span>New complaints</span>
          <strong>{counts.submitted}</strong>
        </div>
        <div className="lm-stat">
          <Clock />
          <span>Accepted</span>
          <strong>{counts.accepted}</strong>
        </div>
        <div className="lm-stat">
          <Wrench />
          <span>In progress</span>
          <strong>{counts.progress}</strong>
        </div>
        <div className="lm-stat">
          <CheckCircle />
          <span>Resolved</span>
          <strong>{counts.resolved}</strong>
        </div>
      </div>

      {error && (
        <div className="lm-alert error">
          <AlertCircle size={18} /> {error}
        </div>
      )}

      {success && (
        <div className="lm-alert success">
          <CheckCircle size={18} /> {success}
        </div>
      )}

      <div className="lm-toolbar">
        <div className="lm-search">
          <Search size={18} />
          <input
            placeholder="Search tenant, property or complaint..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="All">All complaints</option>
          {STATUSES.map(status => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="lm-empty">Loading maintenance requests...</div>
      ) : filteredComplaints.length === 0 ? (
        <div className="lm-empty">
          <ClipboardList size={40} />
          <h3>No complaints found</h3>
          <p>New tenant maintenance requests will appear here.</p>
        </div>
      ) : (
        <div className="lm-list">
          {filteredComplaints.map(complaint => (
            <article className="lm-card" key={complaint.request_id}>
              <div className="lm-card-top">
                <div>
                  <span className="lm-category">{complaint.category}</span>
                  <h3>{complaint.property_title || "Property complaint"}</h3>
                </div>
                <span className={`lm-status ${complaint.status.toLowerCase().replace(" ", "-")}`}>
                  {complaint.status}
                </span>
              </div>

              <div className="lm-meta">
                <span><User size={15} /> {complaint.tenant_name || "Tenant"}</span>
                <span><MapPin size={15} /> Room {complaint.room_number}</span>
                <span>
                  <Clock size={15} />
                  {complaint.created_at
                    ? new Date(complaint.created_at).toLocaleDateString("en-IN")
                    : "Date unavailable"}
                </span>
              </div>

              <p className="lm-description">{complaint.description}</p>

              {complaint.image_url && (
                <a
                  className="lm-photo"
                  href={imageUrl(complaint.image_url)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <img src={imageUrl(complaint.image_url)} alt="Complaint evidence" />
                  <span><ImageIcon size={15} /> View complaint photo</span>
                </a>
              )}

              <div className="lm-remarks">
                <label><MessageSquare size={16} /> Resolution remarks</label>
                <textarea
                  rows="3"
                  placeholder="Write an update or resolution note for the tenant..."
                  value={
                    remarks[complaint.request_id] ??
                    complaint.landlord_remarks ??
                    ""
                  }
                  onChange={e => setRemarks(prev => ({
                    ...prev,
                    [complaint.request_id]: e.target.value
                  }))}
                />
              </div>

              <div className="lm-actions">
                <span className="lm-next-label">Update complaint status</span>

                {STATUSES.slice(1).map(status => (
                  <button
                    key={status}
                    disabled={
                      updatingId === complaint.request_id ||
                      complaint.status === status ||
                      (STATUSES.indexOf(status) <
                        STATUSES.indexOf(complaint.status))
                    }
                    className={
                      complaint.status === status
                        ? "lm-current"
                        : "lm-action-button"
                    }
                    onClick={() => updateStatus(complaint, status)}
                  >
                    {status === "Accepted" && <CheckCircle size={15} />}
                    {status === "In Progress" && <Wrench size={15} />}
                    {status === "Resolved" && <CheckCircle size={15} />}
                    {updatingId === complaint.request_id
                      ? "Updating..."
                      : status}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default LandlordMaintenance;

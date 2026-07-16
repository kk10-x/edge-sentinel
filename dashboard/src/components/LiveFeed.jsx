import React from "react";

export default function LiveFeed({ events, filter, onFilterChange }) {
  return (
    <div className="panel">
      <div className="feed-header">
        <h2>Live request stream</h2>
        {filter !== "all" && (
          <button type="button" className="filter-chip" onClick={() => onFilterChange("all")}>
            showing: {filter} — click to clear ✕
          </button>
        )}
      </div>
      <div className="feed">
        {events.length === 0 && <p className="empty-state">No {filter !== "all" ? filter : ""} traffic yet.</p>}
        {events.map((e, i) => (
          <div key={`${e.timestamp}-${i}`} className={`feed-row ${e.allowed ? "feed-allowed" : "feed-blocked"}`}>
            <span className="feed-time">{new Date(e.timestamp).toLocaleTimeString()}</span>
            <span className="feed-ip mono">{e.ip}</span>
            <span className="feed-ua">{e.userAgent}</span>
            <span className="feed-status">{e.allowed ? "ALLOWED" : "BLOCKED"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

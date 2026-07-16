import React from "react";

export default function StatCards({ stats, activeFilter, onFilterChange }) {
  const blockRate = stats.total ? Math.round((stats.blocked / stats.total) * 100) : 0;

  const cards = [
    { label: "Total requests", value: stats.total, tone: "neutral", filter: "all" },
    { label: "Allowed", value: stats.allowed, tone: "good", filter: "allowed" },
    { label: "Blocked", value: stats.blocked, tone: "bad", filter: "blocked" },
    { label: "Block rate", value: `${blockRate}%`, tone: blockRate > 20 ? "bad" : "neutral", filter: null },
  ];

  return (
    <div className="stat-cards">
      {cards.map((c) => {
        const clickable = c.filter !== null;
        const isActive = clickable && activeFilter === c.filter;
        return (
          <button
            key={c.label}
            type="button"
            className={`stat-card tone-${c.tone} ${clickable ? "stat-card-clickable" : ""} ${isActive ? "stat-card-active" : ""}`}
            disabled={!clickable}
            onClick={() => clickable && onFilterChange(isActive ? "all" : c.filter)}
            title={clickable ? "Click to filter the request stream" : undefined}
          >
            <div className="stat-value">{c.value}</div>
            <div className="stat-label">{c.label}</div>
          </button>
        );
      })}
    </div>
  );
}

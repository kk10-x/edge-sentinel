import React from "react";

export default function StatCards({ stats }) {
  const blockRate = stats.total ? Math.round((stats.blocked / stats.total) * 100) : 0;

  const cards = [
    { label: "Total requests", value: stats.total, tone: "neutral" },
    { label: "Allowed", value: stats.allowed, tone: "good" },
    { label: "Blocked", value: stats.blocked, tone: "bad" },
    { label: "Block rate", value: `${blockRate}%`, tone: blockRate > 20 ? "bad" : "neutral" },
  ];

  return (
    <div className="stat-cards">
      {cards.map((c) => (
        <div key={c.label} className={`stat-card tone-${c.tone}`}>
          <div className="stat-value">{c.value}</div>
          <div className="stat-label">{c.label}</div>
        </div>
      ))}
    </div>
  );
}

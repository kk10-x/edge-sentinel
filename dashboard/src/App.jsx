import React, { useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import StatCards from "./components/StatCards.jsx";
import TrafficChart from "./components/TrafficChart.jsx";
import TopOffenders from "./components/TopOffenders.jsx";
import LiveFeed from "./components/LiveFeed.jsx";

const SOCKET_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:4000";
const BUCKET_MS = 2000;
const MAX_BUCKETS = 30;

export default function App() {
  const [events, setEvents] = useState([]);
  const [connected, setConnected] = useState(false);
  const [feedFilter, setFeedFilter] = useState("all"); // "all" | "allowed" | "blocked"

  useEffect(() => {
    const socket = io(SOCKET_URL);

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("bootstrap", (initial) => setEvents(initial));
    socket.on("request-event", (event) => {
      setEvents((prev) => [...prev.slice(-499), event]);
    });

    return () => socket.disconnect();
  }, []);

  const stats = useMemo(() => {
    const allowed = events.filter((e) => e.allowed).length;
    const blocked = events.length - allowed;
    return { total: events.length, allowed, blocked };
  }, [events]);

  const chartData = useMemo(() => {
    const now = Date.now();
    const buckets = new Map();

    for (let i = MAX_BUCKETS - 1; i >= 0; i--) {
      const t = now - i * BUCKET_MS;
      const key = Math.floor(t / BUCKET_MS);
      buckets.set(key, { time: new Date(key * BUCKET_MS).toLocaleTimeString(), allowed: 0, blocked: 0 });
    }

    for (const e of events) {
      const key = Math.floor(e.timestamp / BUCKET_MS);
      if (buckets.has(key)) {
        const b = buckets.get(key);
        e.allowed ? b.allowed++ : b.blocked++;
      }
    }

    return Array.from(buckets.values());
  }, [events]);

  const topOffenders = useMemo(() => {
    const counts = new Map();
    for (const e of events) {
      if (!e.allowed) counts.set(e.fingerprint, (counts.get(e.fingerprint) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([fingerprint, count]) => ({ fingerprint, count }));
  }, [events]);

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>edge-sentinel</h1>
          <p className="subtitle">Stateful rate-limiting at the edge — EdgeWorkers + EdgeKV</p>
        </div>
        <span className={`status-badge ${connected ? "status-live" : "status-offline"}`}>
          {connected ? "● live" : "○ disconnected"}
        </span>
      </header>

      <StatCards stats={stats} activeFilter={feedFilter} onFilterChange={setFeedFilter} />

      <div className="grid">
        <TrafficChart data={chartData} />
        <TopOffenders offenders={topOffenders} />
      </div>

      <LiveFeed
        events={events
          .filter((e) => feedFilter === "all" || (feedFilter === "allowed" ? e.allowed : !e.allowed))
          .slice(-40)
          .reverse()}
        filter={feedFilter}
        onFilterChange={setFeedFilter}
      />
    </div>
  );
}

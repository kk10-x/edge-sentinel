import React from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function TrafficChart({ data }) {
  return (
    <div className="panel">
      <h2>Traffic over time</h2>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="allowedFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3ecf8e" stopOpacity={0.6} />
              <stop offset="95%" stopColor="#3ecf8e" stopOpacity={0.05} />
            </linearGradient>
            <linearGradient id="blockedFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f2545b" stopOpacity={0.6} />
              <stop offset="95%" stopColor="#f2545b" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a2f3a" />
          <XAxis dataKey="time" stroke="#8890a0" fontSize={11} tickLine={false} />
          <YAxis stroke="#8890a0" fontSize={11} tickLine={false} allowDecimals={false} />
          <Tooltip contentStyle={{ background: "#1a1e26", border: "1px solid #2a2f3a", borderRadius: 8 }} />
          <Legend />
          <Area type="monotone" dataKey="allowed" stroke="#3ecf8e" fill="url(#allowedFill)" name="Allowed" />
          <Area type="monotone" dataKey="blocked" stroke="#f2545b" fill="url(#blockedFill)" name="Blocked" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

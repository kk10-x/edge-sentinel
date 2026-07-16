import React from "react";

export default function TopOffenders({ offenders }) {
  return (
    <div className="panel">
      <h2>Top offenders</h2>
      {offenders.length === 0 ? (
        <p className="empty-state">No blocked traffic yet.</p>
      ) : (
        <table className="offenders-table">
          <thead>
            <tr>
              <th>Fingerprint</th>
              <th>Blocked hits</th>
            </tr>
          </thead>
          <tbody>
            {offenders.map((o) => (
              <tr key={o.fingerprint}>
                <td className="mono">{o.fingerprint}</td>
                <td>
                  <span className="offender-count">{o.count}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

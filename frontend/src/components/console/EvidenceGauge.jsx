import React from 'react';

export default function EvidenceGauge({ cardId, title, status, statusClass, findings }) {
  return (
    <div className={`diag-card ${statusClass}`} id={cardId}>
      <div className="diag-header">
        <span className="diag-name">{title}</span>
        <span className={`diag-status status-${statusClass}`}>
          <span className="diag-status-dot"></span>
          {status}
        </span>
      </div>

      <div className="diag-metrics-list">
        {findings.map((finding) => (
          <div key={finding} className="diag-metric-line">
            <span className="metric-arrow">›</span>
            <span>{finding}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

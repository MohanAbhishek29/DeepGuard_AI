import React from 'react';

export default function EvidenceGauge({
  cardId,
  title,
  status,
  statusClass,
  legendTitle,
  score,
  isScoreActive,
  strokeColor,
  metricsList
}) {
  // SVG circle circumference = 2 * PI * 36 ≈ 226
  const circumference = 226;
  const strokeDashoffset = isScoreActive
    ? circumference - (circumference * score / 100)
    : circumference;

  const defaultStroke = statusClass === 'flag' ? 'var(--red-flag)' : (statusClass === 'pass' ? 'var(--green-pass)' : 'var(--cyan-primary)');

  return (
    <div className={`diag-card ${statusClass}`} id={cardId}>
      <div className="diag-header">
        <span className="diag-name">{title}</span>
        <span className={`diag-status status-${statusClass}`}>
          <span className="diag-status-dot"></span>
          {status}
        </span>
      </div>

      <div className="gauge-wrapper">
        <div className="gauge-svg-wrap">
          <svg className="gauge-svg" viewBox="0 0 80 80">
            <circle className="gauge-circle-bg" cx="40" cy="40" r="36" />
            <circle
              className="gauge-circle-val"
              cx="40"
              cy="40"
              r="36"
              stroke={strokeColor || defaultStroke}
              style={{ strokeDashoffset }}
            />
          </svg>
          <div className="gauge-center-reticle"></div>
        </div>

        <div className="gauge-legend">
          <div className="gauge-legend-title">{legendTitle}</div>
          <div className="gauge-legend-score" style={{ color: strokeColor || defaultStroke }}>
            {isScoreActive ? `${score}%` : '--%'}
          </div>
          <div className="gauge-legend-sub">Multi-Scale Confidence</div>
        </div>
      </div>

      <div className="diag-metrics-list">
        {metricsList.map((m, idx) => (
          <div key={idx} className="diag-metric-line">
            <span className="metric-arrow">›</span>
            <span>{m}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

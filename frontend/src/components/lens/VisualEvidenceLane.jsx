import React, { useState } from 'react';

export default function VisualEvidenceLane({
  evidence,
  currentTime,
  previewUrl,
  selectedAnomalyId,
  onSelectAnomaly,
  onSeek
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const currentFrame = Math.floor(currentTime * 30);
  const diag = evidence?.rawMetrics?.diag || {};
  const isFake = evidence?.isFake;
  const anomalies = evidence?.visualAnomalies || [];

  return (
    <div className="evidence-lane-card visual-lane-card">
      <div className="evidence-lane-header">
        <div className="lane-header-title">
          <span className="lane-icon-badge">📸</span>
          <div>
            <h3>Visual Evidence Stream</h3>
            <span className="lane-subtitle">
              Optical Sensor Provenance, 2D-FFT Grid &amp; ELA Variance
            </span>
          </div>
        </div>
        <div className="lane-header-metrics">
          <span className="metric-tag">
            FRAME: <strong>#{currentFrame}</strong>
          </span>
          <span className={`status-pill ${isFake ? 'pill-flag' : 'pill-pass'}`}>
            {isFake ? 'SYNTHETIC ARTIFACTS' : 'OPTICAL VERIFIED'}
          </span>
        </div>
      </div>

      <div className="lane-compact-summary">
        {/* KEYFRAME PREVIEW */}
        <div className="lane-preview-mini">
          {previewUrl ? (
            <img src={previewUrl} alt="Visual stream frame" className="lane-mini-img" />
          ) : (
            <div className="lane-mini-placeholder">
              <span>🔬</span>
              <span>Frame #{currentFrame}</span>
            </div>
          )}
          <span className="mini-badge">00:0{currentTime.toFixed(2)}s</span>
        </div>

        {/* ESSENTIAL TELEMETRY CHIPS */}
        <div className="lane-summary-details">
          <div className="summary-stat-group">
            <div className="summary-stat">
              <span className="s-label">HARDWARE SENSOR:</span>
              <strong className="s-val">{diag.device_hardware || 'Sony α7 IV / CMOS'}</strong>
            </div>
            <div className="summary-stat">
              <span className="s-label">ELA RESIDUAL:</span>
              <strong className={`s-val ${isFake ? 'color-flag' : 'color-pass'}`}>
                {diag.ela_variance || 'Std: 4.82'}
              </strong>
            </div>
            <div className="summary-stat">
              <span className="s-label">2D-FFT RATIO:</span>
              <strong className={`s-val ${isFake ? 'color-flag' : 'color-pass'}`}>
                {diag.fft_ratio || '1.02× Normal'}
              </strong>
            </div>
          </div>

          <div className="lane-expand-action-row">
            <button
              type="button"
              className="btn-toggle-expand"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              <span>{isExpanded ? 'Collapse Details ▴' : `View Technical Anomalies (${anomalies.length}) ▾`}</span>
            </button>
          </div>
        </div>
      </div>

      {/* EXPANDABLE DEEP TECHNICAL ANOMALIES */}
      {isExpanded && (
        <div className="lane-expanded-panel">
          <h4 className="expanded-heading">Frame-Indexed Visual Anomalies</h4>
          <div className="anomalies-list-compact">
            {anomalies.map(anom => {
              const isSelected = selectedAnomalyId === anom.id;
              return (
                <div
                  key={anom.id}
                  className={`anomaly-item-compact ${anom.severity} ${isSelected ? 'selected' : ''}`}
                  onClick={() => {
                    onSeek(anom.time);
                    onSelectAnomaly(anom);
                  }}
                >
                  <div className="anom-left">
                    <span className="anom-time">00:0{anom.time.toFixed(2)}s</span>
                    <span className="anom-frame">#{anom.frame}</span>
                  </div>
                  <div className="anom-mid">
                    <strong className="anom-title">{anom.title}</strong>
                    <span className="anom-metric">{anom.metric}</span>
                  </div>
                  <div className="anom-right">
                    <span className={`severity-tag ${anom.severity}`}>
                      {anom.severity.toUpperCase()}
                    </span>
                    <span className="anom-seek-hint">Inspect ↗</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

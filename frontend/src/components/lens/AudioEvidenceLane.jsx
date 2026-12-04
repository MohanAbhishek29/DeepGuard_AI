import React, { useState } from 'react';

export default function AudioEvidenceLane({
  evidence,
  currentTime,
  selectedAnomalyId,
  onSelectAnomaly,
  onSeek
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const audioFeat = evidence?.rawMetrics?.audioFeat || {};
  const isFake = evidence?.isFake;
  const anomalies = evidence?.audioAnomalies || [];

  return (
    <div className="evidence-lane-card audio-lane-card">
      <div className="evidence-lane-header">
        <div className="lane-header-title">
          <span className="lane-icon-badge">🎙️</span>
          <div>
            <h3>Audio Evidence Stream</h3>
            <span className="lane-subtitle">
              Waveform Acoustic Spectrum, Ultrasonic Vocoder &amp; Micro-Jitter
            </span>
          </div>
        </div>
        <div className="lane-header-metrics">
          <span className="metric-tag">
            MEL BANDS: <strong>128</strong>
          </span>
          <span className={`status-pill ${isFake ? 'pill-flag' : 'pill-pass'}`}>
            {isFake ? 'VOCODER DETECTED' : 'BIOMECHANICAL NATURAL'}
          </span>
        </div>
      </div>

      <div className="lane-compact-summary">
        {/* WAVEFORM BARS DISPLAY */}
        <div className="lane-preview-mini waveform-mini">
          <div className="mini-bars-strip">
            {Array.from({ length: 24 }).map((_, i) => {
              const h = 20 + Math.abs(Math.sin(i * 0.5 + currentTime * 2)) * 70;
              const isAnomaly = isFake && (i >= 8 && i <= 14);
              return (
                <div
                  key={i}
                  className={`mini-wave-bar ${isAnomaly ? 'anomaly' : ''}`}
                  style={{ height: `${h}%` }}
                ></div>
              );
            })}
          </div>
          <span className="mini-badge">44.1 kHz PCM</span>
        </div>

        {/* ESSENTIAL TELEMETRY CHIPS */}
        <div className="lane-summary-details">
          <div className="summary-stat-group">
            <div className="summary-stat">
              <span className="s-label">VOCODER RATIO (&gt;16kHz):</span>
              <strong className={`s-val ${isFake ? 'color-flag' : 'color-pass'}`}>
                {audioFeat.high_freq_vocoder_ratio || (isFake ? '0.0124 (Anomaly)' : '0.0019 (Normal)')}
              </strong>
            </div>
            <div className="summary-stat">
              <span className="s-label">PITCH JITTER:</span>
              <strong className={`s-val ${isFake ? 'color-flag' : 'color-pass'}`}>
                {audioFeat.pitch_jitter_score ? `${audioFeat.pitch_jitter_score}` : (isFake ? '0.0012 (Flatline)' : '0.0128 (Natural)')}
              </strong>
            </div>
            <div className="summary-stat">
              <span className="s-label">SYNTHESIS TAGS:</span>
              <strong className={`s-val ${isFake ? 'color-flag' : 'color-pass'}`}>
                {isFake ? 'Vocoder Artifacts' : 'Clean Studio Audio'}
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
          <h4 className="expanded-heading">Frequency-Indexed Acoustic Anomalies</h4>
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
                    <span className="anom-frame">FREQ</span>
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

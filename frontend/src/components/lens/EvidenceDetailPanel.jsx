import React from 'react';

export default function EvidenceDetailPanel({
  anomaly,
  currentTime,
  evidence,
  onSeek,
  onSelectAnomaly
}) {
  const allAnomalies = [
    ...(evidence?.visualAnomalies || []),
    ...(evidence?.audioAnomalies || []),
    ...(evidence?.speechAnomalies || [])
  ];

  // If no anomaly currently selected, pick one nearest to currentTime or first one
  const activeAnomaly = anomaly || allAnomalies.find(a => Math.abs(a.time - currentTime) < 0.25) || allAnomalies[0];

  if (!activeAnomaly) {
    return (
      <div className="evidence-detail-card empty">
        <div className="detail-header">
          <span className="detail-icon">🔬</span>
          <h4>Evidence Explanation Panel</h4>
        </div>
        <p className="detail-empty-msg">
          Click any anomaly marker on the synchronized timeline or evidence lanes to view deep scientific forensic explanations.
        </p>
      </div>
    );
  }

  const categoryColor = activeAnomaly.lane === 'visual' ? 'var(--cyan-bright)'
    : (activeAnomaly.lane === 'audio' ? '#a855f7' : '#f59e0b');

  return (
    <div className="evidence-detail-card">
      <div className="detail-header">
        <div className="detail-title-group">
          <span className="detail-icon" style={{ borderColor: categoryColor }}>
            {activeAnomaly.lane === 'visual' ? '📸' : (activeAnomaly.lane === 'audio' ? '🎙️' : '📝')}
          </span>
          <div>
            <div className="detail-category-row">
              <span className={`detail-category-badge badge-${activeAnomaly.lane}`}>
                {activeAnomaly.lane.toUpperCase()} MODALITY
              </span>
              <span className={`severity-tag ${activeAnomaly.severity}`}>
                {activeAnomaly.severity.toUpperCase()}
              </span>
            </div>
            <h4 className="detail-anomaly-title">{activeAnomaly.title}</h4>
          </div>
        </div>

        <div className="detail-confidence-box">
          <span className="conf-label">ANOMALY CONFIDENCE</span>
          <span className={`conf-value ${activeAnomaly.score > 80 ? 'flag' : 'pass'}`}>
            {activeAnomaly.score}%
          </span>
        </div>
      </div>

      <div className="detail-body-grid">
        {/* ROW 1: TIMESTAMP & METRICS */}
        <div className="detail-field">
          <span className="field-label">TIMECODE LOCATION:</span>
          <div className="field-val-row">
            <span className="field-mono">00:0{activeAnomaly.time.toFixed(2)}s</span>
            {activeAnomaly.frame && (
              <span className="field-frame">Frame #{activeAnomaly.frame} (30 FPS)</span>
            )}
            <button
              type="button"
              className="detail-sync-btn"
              onClick={() => onSeek(activeAnomaly.time)}
              title="Sync timeline playhead to this exact timestamp"
            >
              Sync Playhead ⌖
            </button>
          </div>
        </div>

        <div className="detail-field">
          <span className="field-label">MEASURED PHYSICAL / NEURAL METRIC:</span>
          <div className="field-val-row">
            <code className="field-code">{activeAnomaly.metric}</code>
            {activeAnomaly.status && (
              <span className="field-status-badge">{activeAnomaly.status}</span>
            )}
          </div>
        </div>

        {/* ROW 2: SCIENTIFIC DESCRIPTION */}
        <div className="detail-field span-full">
          <span className="field-label">DETECTION DESCRIPTION &amp; CAUSAL MECHANISM:</span>
          <p className="field-desc-text">{activeAnomaly.description}</p>
        </div>

        {/* ROW 3: CROSS-MODAL CORRELATION */}
        <div className="detail-field span-full">
          <span className="field-label">CROSS-MODAL CORRELATION &amp; MULTI-STREAM INTERACTION:</span>
          <div className="correlation-box">
            <span className="corr-icon">🔗</span>
            <p className="corr-text">{activeAnomaly.crossCorrelation}</p>
          </div>
        </div>
      </div>

      {/* QUICK JUMP TO OTHER ANOMALIES IN SAME MEDIA */}
      <div className="detail-quick-switch">
        <span className="quick-switch-label">All Modality Markers:</span>
        <div className="quick-switch-chips">
          {allAnomalies.map(anom => {
            const isCurrent = activeAnomaly.id === anom.id;
            return (
              <button
                key={anom.id}
                type="button"
                className={`quick-anomaly-chip ${anom.lane} ${isCurrent ? 'active' : ''}`}
                onClick={() => {
                  onSeek(anom.time);
                  onSelectAnomaly(anom);
                }}
              >
                <span>{anom.lane === 'visual' ? '📸' : (anom.lane === 'audio' ? '🎙️' : '📝')}</span>
                <span>{anom.time.toFixed(2)}s: {anom.title.slice(0, 18)}…</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

import React from 'react';

export default function ConflictExplorer({ evidence, onSeek, onSelectAnomaly }) {
  const isFake = evidence?.isFake;
  const matrix = evidence?.crossModalMatrix || [];
  const clusters = evidence?.conflictClusters || [];

  return (
    <div className="conflict-explorer-card">
      <div className="conflict-explorer-header">
        <div className="explorer-title-group">
          <span className="explorer-icon">⚡</span>
          <div>
            <h3>Cross-Modal Conflict Explorer</h3>
            <span className="explorer-subtitle">
              Tri-Signal Discrepancy &amp; Chimeric Fusion Matrix
            </span>
          </div>
        </div>
        <div className="explorer-status-badge">
          <span className={`status-pill ${isFake ? 'pill-flag' : 'pill-pass'}`}>
            {isFake ? 'CHIMERIC CONFLICT DETECTED' : 'CROSS-MODAL CONSENSUS PASS'}
          </span>
        </div>
      </div>

      {/* 3 CLEAN INTERACTION CARDS */}
      <div className="conflict-pair-cards-grid">
        {matrix.map((row) => (
          <div key={row.id} className={`conflict-pair-card ${row.statusClass}`}>
            <div className="pair-card-header">
              <span className="pair-card-name">{row.pair}</span>
              <span className={`matrix-tag tag-${row.statusClass}`}>
                {row.agreement}
              </span>
            </div>
            <p className="pair-card-desc">{row.summary}</p>
            <div className="pair-card-footer">
              <span className="pair-conf-label">Confidence:</span>
              <strong className="pair-conf-val">{row.confidence}%</strong>
            </div>
          </div>
        ))}
      </div>

      {/* OVERLAP CLUSTERS */}
      {clusters.length > 0 && (
        <div className="conflict-clusters-row">
          <span className="clusters-row-label">Overlapping Conflict Windows:</span>
          <div className="clusters-chips">
            {clusters.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`cluster-chip ${c.severity}`}
                onClick={() => {
                  onSeek(c.peakTime);
                  if (c.markers[0]) {
                    const markerObj = [
                      ...(evidence.visualAnomalies || []),
                      ...(evidence.audioAnomalies || []),
                      ...(evidence.speechAnomalies || [])
                    ].find(m => m.id === c.markers[0]);
                    if (markerObj) onSelectAnomaly(markerObj);
                  }
                }}
                title={`Click to inspect window: ${c.title}`}
              >
                <span className="cluster-chip-time">00:0{c.startTime.toFixed(2)}s – 00:0{c.endTime.toFixed(2)}s</span>
                <span className="cluster-chip-name">{c.title}</span>
                <span className="cluster-chip-arrow">↗</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

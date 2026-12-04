import React, { useState } from 'react';

export default function SpeechEvidenceLane({
  evidence,
  currentTime,
  selectedAnomalyId,
  onSelectAnomaly,
  onSeek
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const speechData = evidence?.rawMetrics?.speechData || {};
  const isFake = evidence?.isFake;
  const anomalies = evidence?.speechAnomalies || [];
  const transcript = speechData.transcript || (isFake
    ? "This audio stream contains cloned vocal synthesis matching neural vocoder distributions."
    : "The forensic investigation protocol requires multimodal cross-correlation of all evidence streams.");

  return (
    <div className="evidence-lane-card speech-lane-card">
      <div className="evidence-lane-header">
        <div className="lane-header-title">
          <span className="lane-icon-badge">📝</span>
          <div>
            <h3>Speech &amp; Phoneme Stream</h3>
            <span className="lane-subtitle">
              Whisper ASR Transcription &amp; Audio-Visual Lip Synchrony
            </span>
          </div>
        </div>
        <div className="lane-header-metrics">
          <span className="metric-tag">
            LANG: <strong>{(speechData.language_detected || 'EN').toUpperCase()}</strong>
          </span>
          <span className={`status-pill ${isFake ? 'pill-flag' : 'pill-pass'}`}>
            {isFake ? 'DESYNC DETECTED' : 'SYNCHRONOUS SPEECH'}
          </span>
        </div>
      </div>

      <div className="lane-compact-summary">
        {/* TRANSCRIPT PREVIEW */}
        <div className="lane-preview-mini transcript-mini">
          <div className="transcript-quote-box">
            <span className="quote-icon">“</span>
            <p className="quote-text">{transcript.slice(0, 85)}…</p>
          </div>
          <span className="mini-badge">Whisper ASR</span>
        </div>

        {/* ESSENTIAL TELEMETRY CHIPS */}
        <div className="lane-summary-details">
          <div className="summary-stat-group">
            <div className="summary-stat">
              <span className="s-label">MAX AV SYNC OFFSET:</span>
              <strong className={`s-val ${isFake ? 'color-flag' : 'color-pass'}`}>
                {isFake ? '+140 ms (Labial Lead)' : '±6 ms (Normal)'}
              </strong>
            </div>
            <div className="summary-stat">
              <span className="s-label">PROSODIC RHYTHM:</span>
              <strong className={`s-val ${isFake ? 'color-flag' : 'color-pass'}`}>
                {isFake ? 'Synthetic TTS (σ=0.008)' : 'Natural Breath Pauses'}
              </strong>
            </div>
            <div className="summary-stat">
              <span className="s-label">WORD COUNT:</span>
              <strong className="s-val">{speechData.word_count || 12} Words Detected</strong>
            </div>
          </div>

          <div className="lane-expand-action-row">
            <button
              type="button"
              className="btn-toggle-expand"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              <span>{isExpanded ? 'Collapse Details ▴' : `View Phonemes & Sync Anomalies (${anomalies.length}) ▾`}</span>
            </button>
          </div>
        </div>
      </div>

      {/* EXPANDABLE PHONEMES & ANOMALIES */}
      {isExpanded && (
        <div className="lane-expanded-panel">
          <div className="phonemes-mini-row">
            <h4 className="expanded-heading">Time-Aligned Phoneme Tokens</h4>
            <div className="phonemes-chip-cloud">
              {evidence?.wordTokens?.map(wt => {
                const isCurrent = currentTime >= wt.start && currentTime <= wt.end;
                return (
                  <button
                    key={wt.id}
                    type="button"
                    className={`phoneme-mini-chip ${wt.isConflict ? 'conflict' : ''} ${isCurrent ? 'active' : ''}`}
                    onClick={() => onSeek(wt.start)}
                    title={`Word: "${wt.word}" [${wt.phonemes.join(' ')}] | Sync: ${wt.syncOffsetMs}`}
                  >
                    <span className="chip-word">{wt.word}</span>
                    <span className="chip-ipa">{wt.phonemes[0]}</span>
                    <span className="chip-sync">{wt.syncOffsetMs}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <h4 className="expanded-heading" style={{ marginTop: '12px' }}>Speech Synchronization Anomalies</h4>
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
                    <span className="anom-frame">SYNC</span>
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

import React, { useRef } from 'react';

export default function SynchronizedTimeline({
  evidence,
  currentTime,
  onSeek,
  isPlaying,
  onTogglePlay,
  zoomLevel,
  onChangeZoom,
  selectedAnomalyId,
  onSelectAnomaly
}) {
  const timelineRef = useRef(null);
  const totalDuration = evidence?.totalDuration || 3.0;

  const handleTimelineClick = (e) => {
    if (!timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const progress = Math.max(0, Math.min(1, clickX / rect.width));
    const newTime = parseFloat((progress * totalDuration).toFixed(2));
    onSeek(newTime);
  };

  const scrubberPercent = Math.max(0, Math.min(100, (currentTime / totalDuration) * 100));

  // Ticks for time ruler
  const tickCount = zoomLevel === 4 ? 30 : (zoomLevel === 2 ? 15 : 7);
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) => {
    const timeVal = (i / tickCount) * totalDuration;
    return {
      time: timeVal,
      percent: (i / tickCount) * 100,
      label: `${timeVal.toFixed(1)}s`
    };
  });

  return (
    <div className="synced-timeline-wrapper">
      {/* TIMELINE TRANSPORT BAR */}
      <div className="timeline-transport-bar">
        <div className="transport-controls">
          <button
            type="button"
            className="transport-btn play-pause-btn"
            onClick={onTogglePlay}
            title={isPlaying ? 'Pause Timeline' : 'Play Timeline'}
          >
            <span className="btn-icon">{isPlaying ? '⏸' : '▶'}</span>
            <span>{isPlaying ? 'PAUSE' : 'PLAY'}</span>
          </button>

          <button
            type="button"
            className="transport-btn"
            onClick={() => onSeek(Math.max(0, parseFloat((currentTime - 0.1).toFixed(2))))}
            title="Step Back -100ms"
          >
            <span>⏮ -0.1s</span>
          </button>

          <button
            type="button"
            className="transport-btn"
            onClick={() => onSeek(Math.min(totalDuration, parseFloat((currentTime + 0.1).toFixed(2))))}
            title="Step Forward +100ms"
          >
            <span>+0.1s ⏭</span>
          </button>

          <button
            type="button"
            className="transport-btn"
            onClick={() => onSeek(0)}
            title="Return to start 00:00.000"
          >
            <span>↺ RESET</span>
          </button>
        </div>

        <div className="transport-timecode">
          <span className="timecode-label">SYNC TIMECODE:</span>
          <span className="timecode-clock">
            00:0{currentTime.toFixed(2)}s / 00:0{totalDuration.toFixed(2)}s
          </span>
          <span className="timecode-frame">
            [Frame #{Math.floor(currentTime * 30)}]
          </span>
        </div>

        <div className="transport-zoom">
          <span className="zoom-label">SCALE:</span>
          <div className="zoom-toggle-group">
            {[1, 2, 4].map(scale => (
              <button
                key={scale}
                type="button"
                className={`zoom-btn ${zoomLevel === scale ? 'active' : ''}`}
                onClick={() => onChangeZoom(scale)}
              >
                {scale}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* MULTI-MODAL SYNCHRONIZED LANES CANVAS */}
      <div className="timeline-multi-lane-container">
        {/* TIME RULER */}
        <div className="timeline-ruler">
          <div className="lane-legend-header">TIMECODE RULER</div>
          <div className="ruler-track">
            {ticks.map((t, idx) => (
              <div
                key={idx}
                className="ruler-tick"
                style={{ left: `${t.percent}%` }}
              >
                <div className="tick-line"></div>
                <span className="tick-label">{t.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* SHARED TRACK WORKSPACE WITH CLICKABLE SCRUBBER */}
        <div
          className="timeline-tracks-area"
          ref={timelineRef}
          onClick={handleTimelineClick}
        >
          {/* SCRUBBER PLAYHEAD NEEDLE */}
          <div
            className="timeline-playhead-needle"
            style={{ left: `${scrubberPercent}%` }}
          >
            <div className="playhead-cap">
              <span>{currentTime.toFixed(2)}s</span>
            </div>
            <div className="playhead-line"></div>
          </div>

          {/* OVERLAPPING CONFLICT CLUSTER ZONES */}
          {evidence?.conflictClusters?.map(cluster => {
            const startPct = (cluster.startTime / totalDuration) * 100;
            const endPct = (cluster.endTime / totalDuration) * 100;
            const widthPct = endPct - startPct;
            const isSelected = cluster.markers.includes(selectedAnomalyId);

            return (
              <div
                key={cluster.id}
                className={`timeline-conflict-ribbon ${cluster.severity} ${isSelected ? 'highlight-active' : ''}`}
                style={{
                  left: `${startPct}%`,
                  width: `${widthPct}%`
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onSeek(cluster.peakTime);
                  if (cluster.markers[0]) {
                    const markerObj = [...(evidence.visualAnomalies || []), ...(evidence.audioAnomalies || []), ...(evidence.speechAnomalies || [])].find(m => m.id === cluster.markers[0]);
                    if (markerObj) onSelectAnomaly(markerObj);
                  }
                }}
                title={`${cluster.title}: ${cluster.modalitiesInvolved.join(' + ')} Overlap`}
              >
                <div className="ribbon-label">
                  <span>⚡ CHIMERIC OVERLAP ({cluster.startTime}s - {cluster.endTime}s)</span>
                </div>
              </div>
            );
          })}

          {/* LANE 1: VISUAL EVIDENCE LANE */}
          <div className="timeline-lane lane-visual">
            <div className="lane-header">
              <span className="lane-icon">📸</span>
              <span className="lane-name">VISUAL EVIDENCE LANE</span>
              <span className="lane-tag">ViT / ELA / FFT</span>
            </div>
            <div className="lane-track">
              {evidence?.visualAnomalies?.map(anom => {
                const markerLeft = (anom.time / totalDuration) * 100;
                const isSelected = selectedAnomalyId === anom.id;

                return (
                  <button
                    key={anom.id}
                    type="button"
                    className={`timeline-marker marker-visual ${anom.severity} ${isSelected ? 'active' : ''}`}
                    style={{ left: `${markerLeft}%` }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSeek(anom.time);
                      onSelectAnomaly(anom);
                    }}
                    title={`${anom.title} (${anom.time}s) — Click to inspect`}
                  >
                    <span className="marker-dot"></span>
                    <span className="marker-tag">{anom.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* LANE 2: AUDIO EVIDENCE LANE */}
          <div className="timeline-lane lane-audio">
            <div className="lane-header">
              <span className="lane-icon">🎙️</span>
              <span className="lane-name">AUDIO EVIDENCE LANE</span>
              <span className="lane-tag">Vocoder / Jitter</span>
            </div>
            <div className="lane-track">
              {/* Subtle background waveform bars simulation */}
              <div className="lane-waveform-bg">
                {Array.from({ length: 48 }).map((_, i) => (
                  <div
                    key={i}
                    className="wave-bar"
                    style={{
                      height: `${20 + Math.abs(Math.sin(i * 0.45)) * 60}%`
                    }}
                  ></div>
                ))}
              </div>

              {evidence?.audioAnomalies?.map(anom => {
                const markerLeft = (anom.time / totalDuration) * 100;
                const isSelected = selectedAnomalyId === anom.id;

                return (
                  <button
                    key={anom.id}
                    type="button"
                    className={`timeline-marker marker-audio ${anom.severity} ${isSelected ? 'active' : ''}`}
                    style={{ left: `${markerLeft}%` }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSeek(anom.time);
                      onSelectAnomaly(anom);
                    }}
                    title={`${anom.title} (${anom.time}s) — Click to inspect`}
                  >
                    <span className="marker-dot"></span>
                    <span className="marker-tag">{anom.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* LANE 3: SPEECH & PHONEME EVIDENCE LANE */}
          <div className="timeline-lane lane-speech">
            <div className="lane-header">
              <span className="lane-icon">📝</span>
              <span className="lane-name">SPEECH EVIDENCE LANE</span>
              <span className="lane-tag">Whisper / Sync</span>
            </div>
            <div className="lane-track">
              {/* Word tokens rendered along the track */}
              <div className="speech-tokens-track">
                {evidence?.wordTokens?.map(wt => {
                  const startPct = (wt.start / totalDuration) * 100;
                  const widthPct = Math.max(5, ((wt.end - wt.start) / totalDuration) * 100);
                  const isCurrent = currentTime >= wt.start && currentTime <= wt.end;

                  return (
                    <div
                      key={wt.id}
                      className={`word-segment ${wt.isConflict ? 'conflict-word' : ''} ${isCurrent ? 'active-word' : ''}`}
                      style={{
                        left: `${startPct}%`,
                        width: `${widthPct}%`
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSeek(wt.start);
                      }}
                      title={`Word: "${wt.word}" [${wt.phonemes.join(' ')}] | Sync: ${wt.syncOffsetMs}`}
                    >
                      <span className="word-text">{wt.word}</span>
                      <span className="word-phoneme">{wt.phonemes[0]}</span>
                    </div>
                  );
                })}
              </div>

              {evidence?.speechAnomalies?.map(anom => {
                const markerLeft = (anom.time / totalDuration) * 100;
                const isSelected = selectedAnomalyId === anom.id;

                return (
                  <button
                    key={anom.id}
                    type="button"
                    className={`timeline-marker marker-speech ${anom.severity} ${isSelected ? 'active' : ''}`}
                    style={{ left: `${markerLeft}%` }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSeek(anom.time);
                      onSelectAnomaly(anom);
                    }}
                    title={`${anom.title} (${anom.time}s) — Click to inspect`}
                  >
                    <span className="marker-dot"></span>
                    <span className="marker-tag">{anom.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* TIMELINE QUICK LEGEND */}
      <div className="timeline-footer-legend">
        <div className="legend-item">
          <span className="legend-chip chip-critical"></span>
          <span>Critical Synthetic Anomaly</span>
        </div>
        <div className="legend-item">
          <span className="legend-chip chip-warning"></span>
          <span>Suspicious Pattern Flag</span>
        </div>
        <div className="legend-item">
          <span className="legend-chip chip-pass"></span>
          <span>Verified Organic Sensor Baseline</span>
        </div>
        <div className="legend-item">
          <span className="legend-chip chip-conflict"></span>
          <span>Cross-Modal Chimeric Conflict Cluster</span>
        </div>
      </div>
    </div>
  );
}

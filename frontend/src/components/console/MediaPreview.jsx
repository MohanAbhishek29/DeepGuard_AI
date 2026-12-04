import React from 'react';
import { useForensic } from '../../context/ForensicContext';

export default function MediaPreview() {
  const { selectedFile, previewUrl, mediaType } = useForensic();

  if (!selectedFile || !previewUrl) return null;

  const sizeMb = (selectedFile.size / (1024 * 1024)).toFixed(2);

  return (
    <div className="media-preview-container" id="mediaHud">
      <div className="hud-corner-tl"></div>
      <div className="hud-corner-tr"></div>
      <div className="hud-corner-bl"></div>
      <div className="hud-corner-br"></div>

      <div className="hud-top-bar">
        <span className="hud-telemetry-badge">
          <span>●</span> {mediaType.toUpperCase()} INGEST STREAM
        </span>
        <span className="hud-filesize">{sizeMb} MB</span>
      </div>

      {mediaType === 'image' && (
        <div className="hud-image-wrapper">
          <img
            src={previewUrl}
            className="media-hud-image"
            id="hudImage"
            alt="Forensic media preview"
          />
          <div className="hud-reticle-overlay"></div>
        </div>
      )}

      {mediaType === 'video' && (
        <div className="hud-video-wrapper">
          <video
            src={previewUrl}
            className="media-hud-video"
            id="hudVideo"
            controls
            playsInline
          />
        </div>
      )}

      {mediaType === 'audio' && (
        <div id="audioVisualizerBlock" className="audio-player-wrapper">
          <div className="audio-icon-wrap">
            <span className="audio-icon">🎙️</span>
            <span className="audio-wave-anim"></span>
          </div>
          <div className="audio-track-title" id="audioTrackTitle">
            {selectedFile.name}
          </div>
          <div className="audio-track-meta" id="audioTrackMeta">
            Studio Master · 44.1 kHz PCM · Ready for Spectral Decomposition
          </div>
          <audio
            src={previewUrl}
            className="media-hud-audio"
            id="hudAudio"
            controls
            style={{ width: '100%' }}
          />
          <div className="audio-track-badge">
            <span>⚡</span> <span>1D-FFT High-Frequency &amp; Pitch Jitter Probing Engaged</span>
          </div>
        </div>
      )}
    </div>
  );
}

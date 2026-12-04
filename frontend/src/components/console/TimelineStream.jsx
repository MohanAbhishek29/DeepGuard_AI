import React from 'react';
import { useForensic } from '../../context/ForensicContext';

export default function TimelineStream() {
  const { analysisResult, mediaType } = useForensic();

  if (!analysisResult) {
    return (
      <div className="timeline-card" id="timelineCard">
        <div className="timeline-header" id="timelineHeader">
          <span>⏱️ Forensic Execution Milestones</span>
          <span className="timeline-status-badge">STANDBY</span>
        </div>
        <div className="timeline-stream" id="timelineStream">
          <div className="timeline-node">
            <div className="node-laser-dot"></div>
            <span className="node-time">00.0s</span>
            <span className="node-chip chip-vis">INIT</span>
            <span className="node-text">Workspace initialized and ready for media evaluation.</span>
          </div>
        </div>
      </div>
    );
  }

  const isImage = mediaType === 'image';
  const isAudio = mediaType === 'audio';

  return (
    <div className="timeline-card" id="timelineCard">
      <div className="timeline-header" id="timelineHeader">
        <span>
          {isImage
            ? '📋 Image Forensic Verification Milestones'
            : (isAudio ? '⏱️ Audio & Voice Forensic Anomaly Timeline' : '⏱️ Multimodal Audio-Visual Timecode Milestones')}
        </span>
        <span className="timeline-status-badge live-active">SYNCHRONIZED</span>
      </div>

      <div className="timeline-stream" id="timelineStream">
        <div className="timeline-node">
          <div className="node-laser-dot"></div>
          <span className="node-time">00.0s</span>
          <span className="node-chip chip-vis">INGEST</span>
          <span className="node-text">Container decoded and memory allocated in client buffer.</span>
        </div>

        {isImage && (
          <>
            <div className="timeline-node">
              <div className="node-laser-dot"></div>
              <span className="node-time">00.4s</span>
              <span className="node-chip chip-vis">EXIF</span>
              <span className="node-text">Camera hardware provenance audit and JPEG quantization check complete.</span>
            </div>
            <div className="timeline-node">
              <div className="node-laser-dot"></div>
              <span className="node-time">00.9s</span>
              <span className="node-chip chip-vis">ELA</span>
              <span className="node-text">Error Level Analysis recompression residual computed across 3 quality scales.</span>
            </div>
            <div className="timeline-node">
              <div className="node-laser-dot"></div>
              <span className="node-time">01.4s</span>
              <span className="node-chip chip-vis">2D-FFT</span>
              <span className="node-text">Spatial frequency radial decay mapped; transposed convolution checked.</span>
            </div>
          </>
        )}

        {isAudio && (
          <>
            <div className="timeline-node">
              <div className="node-laser-dot"></div>
              <span className="node-time">00.5s</span>
              <span className="node-chip chip-aud">1D-FFT</span>
              <span className="node-text">Ultrasonic vocoder energy ratio calculated above 16,000 Hz.</span>
            </div>
            <div className="timeline-node">
              <div className="node-laser-dot"></div>
              <span className="node-time">01.0s</span>
              <span className="node-chip chip-aud">JITTER</span>
              <span className="node-text">Biomechanical vocal cord micro-tremor variance probed against human baseline.</span>
            </div>
            <div className="timeline-node">
              <div className="node-laser-dot"></div>
              <span className="node-time">01.5s</span>
              <span className="node-chip chip-spe">SPEECH</span>
              <span className="node-text">Whisper ASR phoneme transcription aligned with acoustic energy envelope.</span>
            </div>
          </>
        )}

        {!isImage && !isAudio && (
          <>
            <div className="timeline-node">
              <div className="node-laser-dot"></div>
              <span className="node-time">00.6s</span>
              <span className="node-chip chip-vis">FRAMES</span>
              <span className="node-text">Video frames extracted; facial boundary cutline sharpness analyzed.</span>
            </div>
            <div className="timeline-node">
              <div className="node-laser-dot"></div>
              <span className="node-time">01.1s</span>
              <span className="node-chip chip-aud">VOICE</span>
              <span className="node-text">Audio track isolated and scanned for neural vocoder synthesis signatures.</span>
            </div>
            <div className="timeline-node">
              <div className="node-laser-dot"></div>
              <span className="node-time">01.6s</span>
              <span className="node-chip chip-spe">FUSION</span>
              <span className="node-text">Cross-modal agreement matrix resolved; Bayesian final verdict calculated.</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

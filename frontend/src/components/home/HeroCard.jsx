import React, { useState } from 'react';

export default function HeroCard() {
  const [mode, setMode] = useState('real'); // 'real' | 'ai'

  const isReal = mode === 'real';

  return (
    <div className="hero-card">
      <div className="hero-card-header">
        <span className="hero-card-title">
          <span>🔬</span>
          <span>Live Forensic Inspector</span>
        </span>
        <div className="card-tabs-row">
          <button
            className={`card-tab-btn ${isReal ? 'active' : ''}`}
            onClick={() => setMode('real')}
          >
            Genuine Camera
          </button>
          <button
            className={`card-tab-btn ${!isReal ? 'active' : ''}`}
            onClick={() => setMode('ai')}
          >
            AI Synthetic
          </button>
        </div>
      </div>

      <div className="hero-card-body">
        <div className={`hero-telemetry-badge ${isReal ? 'verified' : 'flagged'}`}>
          <div className={`telemetry-status-text ${isReal ? 'pass' : 'fail'}`}>
            <span>{isReal ? '✅' : '🚨'}</span>
            <span>{isReal ? 'GENUINE CAMERA CAPTURE' : 'SYNTHETIC AI ARTIFACT DETECTED'}</span>
          </div>
          <span className="telemetry-score-chip">
            {isReal ? '98.4% CONF' : '97.2% RISK'}
          </span>
        </div>

        <div className="hero-metric-rows">
          <div className="h-metric-item">
            <span className="h-metric-label">Error Level Analysis (ELA):</span>
            <span className="h-metric-value">
              {isReal ? 'Std: 4.82 (Natural Sensor Noise)' : 'Std: 1.42 (Unnatural Uniform Residual)'}
            </span>
          </div>
          <div className="h-metric-item">
            <span className="h-metric-label">2D-FFT Spatial Spectrum:</span>
            <span className="h-metric-value">
              {isReal ? 'Clean Radial Decay (No Grid)' : 'Transposed Conv 2D Grid Spike (2.48×)'}
            </span>
          </div>
          <div className="h-metric-item">
            <span className="h-metric-label">Sensor Photon Noise:</span>
            <span className="h-metric-value">
              {isReal ? 'Laplacian: 145 (Photon Grain)' : 'Laplacian: 22 (Diffusion Smoothing)'}
            </span>
          </div>
          <div className="h-metric-item">
            <span className="h-metric-label">Camera Sensor EXIF:</span>
            <span className="h-metric-value">
              {isReal ? 'Sony α7 IV · ISO 200 · f/2.8' : 'Missing Hardware EXIF (AI Signature)'}
            </span>
          </div>
        </div>
      </div>

      <div className="hero-card-footer">
        <span>Decision Mode: Multi-Signal Bayesian Fusion</span>
        <code>Latency: 1.62s</code>
      </div>
    </div>
  );
}

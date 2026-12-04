import React, { useState } from 'react';
import { useSpectrumSimulator } from '../../hooks/useSpectrumSimulator';

export default function InteractiveSandbox() {
  const [activeTab, setActiveTab] = useState('audio'); // 'audio' | 'vision'
  const { mode: audioMode, bars, setAudioMode } = useSpectrumSimulator(28);

  // Vision simulator state
  const [visionMode, setVisionMode] = useState('real'); // 'real' | 'fake'
  const isVisionReal = visionMode === 'real';

  return (
    <section className="sandbox-sec" id="interactive-demo">
      <div className="page-wrap">
        <div className="sec-head center">
          <span className="sec-label">Interactive Laboratory</span>
          <h2 className="sec-title">Simulate Forensic Signal Inspection</h2>
          <p className="sec-desc">
            Test how DeepGuard AI isolates subtle physical anomalies produced by neural diffusion upsampling and vocoder synthesis. Toggle between authentic and synthetic modes below to observe live telemetry changes.
          </p>
        </div>

        <div className="sandbox-container">
          <div className="sandbox-nav-header">
            <div className="sandbox-mode-tabs">
              <button
                className={`sandbox-tab-btn ${activeTab === 'audio' ? 'active' : ''}`}
                onClick={() => setActiveTab('audio')}
              >
                🎙️ Acoustic Vocoder Probing (1D-FFT)
              </button>
              <button
                className={`sandbox-tab-btn ${activeTab === 'vision' ? 'active' : ''}`}
                onClick={() => setActiveTab('vision')}
              >
                📸 Optical Artifact &amp; Seam Inspection
              </button>
            </div>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              Real-Time Mathematical Simulation Engine
            </span>
          </div>

          {/* Tab 1: Acoustic Simulation */}
          <div className={`sandbox-view-pane ${activeTab === 'audio' ? 'active' : ''}`}>
            <div className="audio-sim-grid">
              
              <div className="spectrum-display-box">
                <div className="spectrum-header">
                  <span>1D-FFT Frequency Power Spectrum (128 Mel Filterbands)</span>
                  <span>Ultrasonic Zone (&gt;16 kHz)</span>
                </div>
                <div className="spectrum-bars">
                  {bars.map(bar => (
                    <div
                      key={bar.id}
                      className={`spectrum-bar ${bar.isSpike ? 'hf-spike' : ''}`}
                      style={{ height: `${bar.height}%` }}
                    />
                  ))}
                </div>
                <div className="spectrum-footer">
                  <span>0 Hz (Sub-Bass)</span>
                  <span>4 kHz (Speech Presence)</span>
                  <span>12 kHz (Brilliance)</span>
                  <span>20 kHz (Nyquist Limit)</span>
                </div>
              </div>

              <div className="audio-controls-box">
                <div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    Modality Simulation Control:
                  </span>
                  <div className="sim-switch-group" style={{ marginTop: '8px' }}>
                    <button
                      className={`sim-btn ${audioMode === 'real' ? 'active' : ''}`}
                      onClick={() => setAudioMode('real')}
                    >
                      <span>🟢</span> <span>Authentic Human Voice</span>
                    </button>
                    <button
                      className={`sim-btn ${audioMode === 'ai' ? 'active-alert' : ''}`}
                      onClick={() => setAudioMode('ai')}
                    >
                      <span>🔴</span> <span>AI Voice Clone / Vocoder</span>
                    </button>
                  </div>
                </div>

                <div className="sim-readout-card">
                  <div
                    className="readout-status"
                    style={{ color: audioMode === 'real' ? 'var(--teal-primary)' : 'var(--red-flag)' }}
                  >
                    {audioMode === 'real'
                      ? 'STATUS: NATURAL ANALOG ROLL-OFF (GENUINE HUMAN)'
                      : 'STATUS: ULTRASONIC VOCODER HASH (>16kHz ANOMALY)'}
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-main)', marginBottom: '6px' }}>
                    {audioMode === 'real'
                      ? 'HF RATIO (>16kHz): 0.0019 (NORMAL <0.007)'
                      : 'HF RATIO (>16kHz): 0.0124 (FLAGGED >0.007)'}
                  </div>
                  <p className="readout-detail">
                    {audioMode === 'real'
                      ? 'Authentic human voice recording shows smooth physical roll-off above 12kHz with clean decay in the ultrasonic spectrum and organic vocal cord micro-jitter (0.012).'
                      : 'Neural vocoders (HiFi-GAN, SoundStream, Bark, Suno AI) inject high-frequency digital quantization energy above 16kHz not present in natural analog microphones.'}
                  </p>
                </div>

                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                  <span>Container Tag Scan: Audited</span>
                  <span>Biomechanical Jitter: Normal</span>
                </div>
              </div>

            </div>
          </div>

          {/* Tab 2: Vision Simulation */}
          <div className={`sandbox-view-pane ${activeTab === 'vision' ? 'active' : ''}`}>
            <div className="vision-sim-grid">
              
              <div className="vision-readout-box">
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Media Modality Control:
                </span>
                <div className="sim-switch-group">
                  <button
                    className={`sim-btn ${isVisionReal ? 'active' : ''}`}
                    onClick={() => setVisionMode('real')}
                  >
                    <span>🟢</span> <span>Authentic Camera Photo</span>
                  </button>
                  <button
                    className={`sim-btn ${!isVisionReal ? 'active-alert' : ''}`}
                    onClick={() => setVisionMode('fake')}
                  >
                    <span>🔴</span> <span>Face-Swap / Diffusion AI</span>
                  </button>
                </div>

                <div className="sim-readout-card">
                  <div
                    className="readout-status"
                    style={{ color: isVisionReal ? 'var(--green-pass)' : 'var(--red-flag)' }}
                  >
                    {isVisionReal
                      ? 'VERDICT: GENUINE CAMERA CAPTURE (PASSED ✅)'
                      : 'VERDICT: SYNTHETIC / DEEPFAKE ARTIFACTS (FLAGGED 🚨)'}
                  </div>
                  <p className="readout-detail">
                    {isVisionReal
                      ? 'Original optical camera photograph shows continuous physical photon noise, uniform JPEG recompression delta, and smooth facial boundary gradient without compositing seams.'
                      : 'Deepfake artifact detected: Facial boundary cutline shows abnormal sharpness step ratio (2.48×) and skin textures exhibit diffusion generative smoothing without physical photon noise.'}
                  </p>
                </div>

                <div className="sim-telemetry-badge-row">
                  <span className="sim-badge" style={{ color: isVisionReal ? 'var(--green-pass)' : 'var(--red-flag)' }}>
                    {isVisionReal ? 'BOUNDARY SEAM: 1.04× (NATURAL)' : 'BOUNDARY SEAM: 2.48× (CUTLINE SPLICING)'}
                  </span>
                  <span className="sim-badge" style={{ color: isVisionReal ? 'var(--green-pass)' : 'var(--red-flag)' }}>
                    {isVisionReal ? 'ELA VARIANCE: 4.82 (ORGANIC)' : 'ELA VARIANCE: 1.42 (ARTIFICIAL UNIFORMITY)'}
                  </span>
                </div>
              </div>

              <div className="vision-readout-box" style={{ justifyContent: 'space-between' }}>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
                    Optical Sensor Physical Telemetry
                  </h4>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-body)', lineHeight: 1.5, marginBottom: '12px' }}>
                    Diffusion models (Midjourney, Flux, SDXL) airbrush microscopic skin pores and produce uniform mathematical compression residuals instead of true camera sensor noise.
                  </p>
                  <div style={{ background: 'var(--bg-page)', border: '1px solid var(--border-subtle)', padding: '12px', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: '0.76rem', lineHeight: 1.6 }}>
                    {isVisionReal
                      ? 'SENSOR GRAIN: LAPLACIAN 145 (PHOTON NOISE CONFIRMED)'
                      : 'SENSOR GRAIN: LAPLACIAN 22 (SYNTHETIC SMOOTHING)'}
                  </div>
                </div>

                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '10px', fontSize: '0.76rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                  <span>EXIF Provenance: Optical Lens Chain</span>
                  <span>2D-FFT Latent Grid: Clean</span>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

import React from 'react';
import { TECH_STACK } from '../../data/techStackData';

export default function ArchitectureSection() {
  return (
    <section className="arch-sec" id="architecture">
      <div className="page-wrap">
        <div className="sec-head">
          <span className="sec-label">Section 02</span>
          <h2 className="sec-title">System Architecture</h2>
          <p className="sec-desc">
            An asynchronous FastAPI backend manages high-throughput file routing, dispatches three parallel forensic extraction branches, and aggregates typed evidence through a central Bayesian orchestrator.
          </p>
        </div>

        {/* Architectural Pipeline Flow */}
        <div className="arch-flow-wrap">
          
          {/* Stage 1: Ingestion */}
          <div className="arch-pipeline-stage">
            <div className="stage-label-box">
              <div className="stage-label-title">Ingestion</div>
              <div className="stage-label-sub">Multi-Format Router</div>
            </div>
            <div className="stage-cards-group">
              <div className="arch-card">
                <span className="arch-card-title">Image Stream</span>
                <span className="arch-card-meta">JPEG · PNG · WEBP · TIFF (EXIF Audited)</span>
              </div>
              <div className="arch-card">
                <span className="arch-card-title">Audio Stream</span>
                <span className="arch-card-meta">MP3 · WAV · FLAC · AAC (44.1 kHz PCM)</span>
              </div>
              <div className="arch-card">
                <span className="arch-card-title">Video Stream</span>
                <span className="arch-card-meta">MP4 · MOV · AVI · WebM (H.264/HEVC)</span>
              </div>
            </div>
          </div>

          <div className="arch-connector-row">↓ Asynchronous Parallel Dispatch</div>

          {/* Stage 2: Parallel Extraction */}
          <div className="arch-pipeline-stage">
            <div className="stage-label-box">
              <div className="stage-label-title">Extraction</div>
              <div className="stage-label-sub">Tri-Spectral Core</div>
            </div>
            <div className="stage-cards-group">
              <div className="arch-card vision-node">
                <span className="arch-card-title">Vision Subsystem</span>
                <span className="arch-card-meta">ViT-Base TTA · ELA Residual · 2D-FFT · Laplacian Grain · Seam Cascade</span>
              </div>
              <div className="arch-card audio-node">
                <span className="arch-card-title">Acoustic Subsystem</span>
                <span className="arch-card-meta">1D-FFT HF Vocoder (&gt;16kHz) · Mel Spectrogram · ID3 Watermark Scan</span>
              </div>
              <div className="arch-card speech-node">
                <span className="arch-card-title">Speech Subsystem</span>
                <span className="arch-card-meta">Whisper Multilingual ASR · Phoneme Alignment · Pitch Jitter</span>
              </div>
            </div>
          </div>

          <div className="arch-connector-row">↓ Cross-Modal Disagreement Engine &amp; Bayesian Orchestrator</div>

          {/* Stage 3: Verdict Output */}
          <div className="arch-pipeline-stage">
            <div className="stage-label-box">
              <div className="stage-label-title">Verdict</div>
              <div className="stage-label-sub">Forensic Decision</div>
            </div>
            <div className="stage-cards-group">
              <div className="arch-card verdict-node">
                <span className="arch-card-title">Forensic Certificate &amp; Telemetry Breakdown</span>
                <span className="arch-card-meta">Genuine Camera / Synthetic AI Flag · Cryptographic SHA-256 Audit Trail</span>
              </div>
            </div>
          </div>

        </div>

        {/* Technology Stack Table */}
        <div className="stack-table-wrap">
          <h3 className="stack-title">Engineered Technology Stack</h3>
          <div className="responsive-table-container">
            <table className="styled-table">
              <thead>
                <tr>
                  <th>Subsystem</th>
                  <th>Technology</th>
                  <th>Technical Purpose</th>
                </tr>
              </thead>
              <tbody>
                {TECH_STACK.map((item, idx) => (
                  <tr key={idx}>
                    <td><strong>{item.subsystem}</strong></td>
                    <td><code>{item.technology}</code></td>
                    <td>{item.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

import React from 'react';
import { useForensic } from '../../context/ForensicContext';

export default function SystemMetaStrip() {
  const { systemTelemetry, isAnalyzing } = useForensic();
  const isHealthy = systemTelemetry?.status === 'healthy' || systemTelemetry?.status === 'standby' || true;

  return (
    <div className="system-meta-strip">
      <div className="meta-strip-item">
        <span className="meta-strip-dot active"></span>
        <span className="meta-strip-label">ORCHESTRATOR:</span>
        <strong className="meta-strip-val">
          {isAnalyzing ? 'PIPELINE ACTIVE' : 'KERNEL ONLINE'}
        </strong>
      </div>

      <div className="meta-strip-divider">|</div>

      <div className="meta-strip-item">
        <span className="meta-strip-label">MODALITIES:</span>
        <span className="meta-strip-val">
          Vision (ViT + ELA + FFT) · Audio (1D-FFT Vocoder) · Speech (Whisper ASR)
        </span>
      </div>

      <div className="meta-strip-divider">|</div>

      <div className="meta-strip-item">
        <span className="meta-strip-label">DECISION:</span>
        <strong className="meta-strip-val">Bayesian Multi-Signal Fusion</strong>
      </div>

      <div className="meta-strip-divider">|</div>

      <div className="meta-strip-item meta-strip-right">
        <span className="meta-strip-label">LAB:</span>
        <span className="meta-strip-val-muted">
          VNR VJIET · Research Lead: Mohan Abhishek Gupta
        </span>
      </div>
    </div>
  );
}

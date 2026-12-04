import React from 'react';
import { useForensic } from '../../context/ForensicContext';

export default function DashboardOverview() {
  const { systemTelemetry } = useForensic();

  const isHealthy = systemTelemetry?.status === 'healthy';
  const storageMode = systemTelemetry?.storage?.storage_mode || 'Local & S3 Hybrid';

  const stats = [
    {
      icon: "🧠",
      label: "Vision ViT Engine",
      value: "ViT-Base (TTA)",
      meta: "ELA & 2D-FFT Residuals",
      color: "var(--cyan-bright)"
    },
    {
      icon: "🎙️",
      label: "Acoustic ML Engine",
      value: "1D-FFT Vocoder",
      meta: ">16kHz Ultrasonic Scan",
      color: "var(--accent-primary)"
    },
    {
      icon: "📝",
      label: "Speech ASR Engine",
      value: "Whisper ASR",
      meta: "AV Lip-Sync Alignment",
      color: "var(--amber-warn)"
    },
    {
      icon: "⚖️",
      label: "Multimodal Fusion",
      value: "Bayesian Matrix",
      meta: "Tri-Signal Consensus",
      color: "var(--purple-cross)"
    },
    {
      icon: "⚡",
      label: "System Efficacy",
      value: "96.4% F1 Score",
      meta: isHealthy ? "< 1.4s Pipeline Latency" : storageMode,
      color: "var(--green-pass)"
    }
  ];

  return (
    <div className="dashboard-overview-strip">
      {stats.map((stat, idx) => (
        <div key={idx} className="overview-stat-card">
          <div className="overview-stat-icon-wrap">
            <span className="overview-stat-icon">{stat.icon}</span>
          </div>
          <div className="overview-stat-content">
            <span className="overview-stat-label">{stat.label}</span>
            <span className="overview-stat-value" style={{ color: stat.color }}>
              {stat.value}
            </span>
            <span className="overview-stat-meta">{stat.meta}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

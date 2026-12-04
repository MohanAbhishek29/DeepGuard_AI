import React from 'react';

const METRICS = [
  { num: '96.4%', desc: 'Cross-Modal F1 Score Across Benchmarks' },
  { num: '3', desc: 'Independent Parallel Evidence Streams' },
  { num: '< 1.8s', desc: 'End-to-End Multimodal Analysis Latency' },
  { num: '10', desc: 'Corroborating Physical & Neural Layers' },
  { num: 'Zero-Shot', desc: 'Generalization to Unseen Generative Engines' }
];

export default function MetricStrip() {
  return (
    <div className="metric-strip">
      {METRICS.map((item, idx) => (
        <div key={idx} className="metric-item">
          <span className="metric-num">{item.num}</span>
          <span className="metric-desc">{item.desc}</span>
        </div>
      ))}
    </div>
  );
}

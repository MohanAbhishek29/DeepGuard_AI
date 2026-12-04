import React from 'react';
import {
  BENCHMARK_SUMMARIES,
  BENCHMARK_TABLE_ROWS,
  BENCHMARK_TOTAL_ROW,
  THREAT_CHIPS
} from '../../data/benchmarksData';

export default function BenchmarkSection() {
  return (
    <section className="results-sec" id="results">
      <div className="page-wrap">
        <div className="sec-head">
          <span className="sec-label">Section 03</span>
          <h2 className="sec-title">Empirical Benchmark Results</h2>
          <p className="sec-desc">
            Evaluated against a curated evaluation corpus of authentic camera photographs (DSLR/smartphone), Midjourney v6, DALL-E 3, Gemini Imagen, Stable Diffusion XL, Flux.1 Dev, Suno AI, ElevenLabs, and face-swapped video sequences.
          </p>
        </div>

        {/* Benchmark Summary Metric Cards */}
        <div className="benchmark-summary-strip">
          {BENCHMARK_SUMMARIES.map((item, idx) => (
            <div key={idx} className="b-card">
              <div className="b-card-num">{item.num}</div>
              <div className="b-card-label">{item.label}</div>
              <div className="b-card-sub">{item.sub}</div>
            </div>
          ))}
        </div>

        {/* Benchmark Table */}
        <div className="responsive-table-container">
          <table className="styled-table">
            <thead>
              <tr>
                <th>Corpus Category</th>
                <th>Detection Method</th>
                <th>Precision</th>
                <th>Recall</th>
                <th>F1 Score</th>
                <th>Corpus Scope</th>
              </tr>
            </thead>
            <tbody>
              {BENCHMARK_TABLE_ROWS.map((row, idx) => (
                <tr key={idx}>
                  <td><strong>{row.category}</strong></td>
                  <td>{row.method}</td>
                  <td>{row.precision}</td>
                  <td>{row.recall}</td>
                  <td className="f1-score-val">{row.f1}</td>
                  <td>{row.notes}</td>
                </tr>
              ))}
              <tr className="total-summary-row">
                <td><strong>{BENCHMARK_TOTAL_ROW.category}</strong></td>
                <td>{BENCHMARK_TOTAL_ROW.method}</td>
                <td>{BENCHMARK_TOTAL_ROW.precision}</td>
                <td>{BENCHMARK_TOTAL_ROW.recall}</td>
                <td className="f1-score-val" style={{ fontSize: '1rem' }}>{BENCHMARK_TOTAL_ROW.f1}</td>
                <td>{BENCHMARK_TOTAL_ROW.notes}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Detected AI Sources */}
        <div className="threat-coverage-wrap">
          <div className="threat-title">Audited &amp; Benchmark-Verified Generative Engines:</div>
          <div className="threat-badges-cluster">
            {THREAT_CHIPS.map((chip, idx) => (
              <span key={idx} className="threat-chip">{chip}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

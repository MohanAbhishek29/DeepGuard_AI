import React from 'react';
import { SIGNALS_DATA } from '../../data/signalsData';

export default function DetectionSignals() {
  return (
    <section className="signals-sec" id="signals">
      <div className="page-wrap">
        <div className="sec-head">
          <span className="sec-label">Section 01</span>
          <h2 className="sec-title">Three Parallel Forensic Streams</h2>
          <p className="sec-desc">
            Every evaluation runs <strong>three independent pipelines simultaneously</strong>. The final forensic verdict is computed through Bayesian probabilistic correlation — eliminating single-point vulnerabilities.
          </p>
        </div>

        <div className="signals-container">
          {SIGNALS_DATA.map((signal) => (
            <div key={signal.id} className={`signal-card ${signal.type}-stream`}>
              <div className="signal-card-header">
                <div className="signal-title-wrap">
                  <span className="signal-index">{signal.id}</span>
                  <h3 className="signal-title">{signal.title}</h3>
                </div>
                <span className={`signal-badge ${signal.badgeClass}`}>{signal.badge}</span>
              </div>
              
              <p className="signal-desc">{signal.description}</p>
              
              <div className="signal-features-grid">
                {signal.features.map((feat, idx) => (
                  <div key={idx} className="feat-item">
                    <span className="feat-item-title">
                      <span>{feat.icon}</span>
                      <span>{feat.title}</span>
                    </span>
                    <span className="feat-item-desc">{feat.description}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

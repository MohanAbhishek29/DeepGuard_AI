import React from 'react';
import { Link } from 'react-router-dom';

export default function HeroSection() {
  return (
    <section className="hero" id="overview">
      <div className="page-wrap">
        <div>
          
          {/* Left: Editorial Content */}
          <div className="hero-content">
            <div className="hero-eyebrow">
              <span className="status-indicator-dot"></span>
              <span className="eyebrow-tag">Capstone Research Project · 2026</span>
              <span className="eyebrow-dot">·</span>
              <span className="eyebrow-tag">CSE · VNRVJIET</span>
            </div>

            <h1 className="hero-title">
              Multimodal Deepfake &amp;<br />
              <span className="title-accent">Synthetic Media Forensics</span>
            </h1>

            <p className="hero-abstract">
              DeepGuard AI is a research prototype that screens images, audio and video for signs of
              synthetic generation. It combines a <strong>Vision Transformer classifier</strong>,
              <strong> pixel and metadata checks</strong> and <strong>acoustic heuristics</strong>, and says
              so when the evidence is inconclusive. It has not yet been validated on a labelled benchmark.
            </p>

            <div className="hero-actions">
              <Link to="/console" className="btn-primary">
                <span>Launch Forensic Console</span>
                <span>→</span>
              </Link>
              <Link to="/evidence-lens" className="btn-secondary-lens" title="Explore Tri-Signal Synchronized Multimodal Evidence Lens">
                <span>🔬 Tri-Signal Evidence Lens</span>
              </Link>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}

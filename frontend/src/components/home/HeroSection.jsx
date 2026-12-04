import React from 'react';
import { Link } from 'react-router-dom';
import HeroCard from './HeroCard';
import MetricStrip from './MetricStrip';

export default function HeroSection() {
  const scrollToSandbox = (e) => {
    e.preventDefault();
    const el = document.getElementById('interactive-demo');
    if (el) {
      const headerH = 70;
      const pos = el.getBoundingClientRect().top + window.pageYOffset - headerH - 16;
      window.scrollTo({ top: pos, behavior: 'smooth' });
    }
  };

  return (
    <section className="hero" id="overview">
      <div className="page-wrap">
        <div className="hero-grid">
          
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
              DeepGuard AI cross-correlates three independent forensic evidence streams — 
              fine-tuned <strong>Vision Transformer neural analysis (ViT-Base TTA)</strong>, 
              <strong>acoustic vocoder frequency dispersion (1D-FFT)</strong>, and 
              <strong>physical optical sensor provenance</strong> — to reliably distinguish genuine camera recordings from 
              generative AI manipulation. Zero reliance on filenames or brittle rule lookups.
            </p>

            <div className="hero-actions">
              <Link to="/console" className="btn-primary">
                <span>Launch Forensic Console</span>
                <span>→</span>
              </Link>
              <Link to="/evidence-lens" className="btn-secondary-lens" title="Explore Tri-Signal Synchronized Multimodal Evidence Lens">
                <span>🔬 Tri-Signal Evidence Lens</span>
              </Link>
              <a href="#interactive-demo" className="btn-ghost" onClick={scrollToSandbox}>
                <span>Explore Live Telemetry</span>
                <span>↓</span>
              </a>
            </div>

            <div className="hero-engine-status">
              <span className="status-dot-active"></span>
              <span>Tri-Spectral Forensic Kernel v2.4 Active · Local &amp; S3 Hybrid Storage</span>
            </div>
          </div>

          {/* Right: Live Forensic Telemetry Showcase Card */}
          <HeroCard />

        </div>

        {/* Balanced Responsive Metric Strip */}
        <MetricStrip />
      </div>
    </section>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import logoImg from '../../assets/DeepGuard_AI_App_logo.png';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-wrap footer-inner">
        <div className="footer-top-row">
          <div className="footer-brand">
            <img src={logoImg} alt="DeepGuard AI" className="footer-logo" />
            <div>
              <div className="footer-name">DeepGuard AI</div>
              <div className="footer-tagline">Multimodal Synthetic Media Forensic Platform · v2.4</div>
            </div>
          </div>

          <div className="footer-links">
            <a href="#overview">Overview</a>
            <a href="#interactive-demo">Interactive Demo</a>
            <a href="#signals">Signals</a>
            <a href="#architecture">Architecture</a>
            <a href="#results">Results</a>
            <a href="#team">Team</a>
            <Link to="/console" style={{ color: 'var(--teal-primary)', fontWeight: 600 }}>
              Inspection Console →
            </Link>
          </div>
        </div>

        <div className="footer-copy">
          © 2026 Mohan Abhishek Gupta. All rights reserved.<br />
          <span className="footer-note">
            Built for academic research and forensic verification purposes. VNR Vignana Jyothi Institute of Engineering &amp; Technology (VNRVJIET) Capstone Project.
          </span>
        </div>
      </div>
    </footer>
  );
}

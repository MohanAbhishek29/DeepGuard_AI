import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logoImg from '../../assets/DeepGuard_AI_App_logo.png';
import { useForensic } from '../../context/ForensicContext';
import ThemeToggle from '../common/ThemeToggle';

export default function WorkspaceHeader() {
  const { triggerAuditReport } = useForensic();
  const navigate = useNavigate();

  const handleBack = () => {
    // If there is history in current session, go back; otherwise fallback to home
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  return (
    <header className="workspace-header">
      <div className="header-left-group">
        {/* MANDATORY TOP-LEFT BACK BUTTON */}
        <button
          type="button"
          onClick={handleBack}
          className="btn-console-back"
          id="consoleBackBtn"
          aria-label="Back to previous page"
          title="Back to previous page"
        >
          <span className="back-arrow-icon" aria-hidden="true">←</span>
          <span className="back-label">Back</span>
        </button>

        <div className="brand">
          <Link to="/" className="brand-logo-link" title="DeepGuard AI Home">
            <img src={logoImg} alt="DeepGuard AI Logo" className="brand-logo" />
          </Link>
          <div className="brand-info">
            <h1>
              <span>DeepGuard AI</span>
              <span className="tag-ver">Console v2.4</span>
              <span className="radar-status-dot" title="Kernel Live"></span>
            </h1>
            <p className="brand-sub">
              Enterprise Multimodal Synthetic Media Forensic Verification Platform
            </p>
          </div>
        </div>
      </div>

      <div className="header-actions">
        <ThemeToggle />
        <Link
          to="/evidence-lens"
          className="btn-lens-nav"
          id="openLensNavBtn"
          title="Launch Dedicated Tri-Signal Evidence Lens Investigation Workspace"
        >
          <span className="btn-icon">🔬</span>
          <span>Tri-Signal Evidence Lens</span>
          <span className="lens-nav-badge">LAB</span>
        </Link>
        <Link to="/website" className="btn-doc-link">
          <span className="btn-icon">📖</span>
          <span>Documentation</span>
        </Link>
        <button className="btn-audit-report" onClick={triggerAuditReport}>
          <span className="btn-icon">🛡️</span>
          <span>Export Audit Certificate</span>
          <span className="btn-glow-bar"></span>
        </button>
      </div>
    </header>
  );
}

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logoImg from '../../assets/DeepGuard_AI_App_logo.png';
import ThemeToggle from '../common/ThemeToggle';
import { classificationStyle } from '../../utils/verdict';

export default function LensHeader({ result, fileName, onExportNotes }) {
  const navigate = useNavigate();
  const verdict = result?.cross_modal;

  const handleBack = () => {
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate('/console');
    }
  };

  return (
    <header className="lens-header">
      <div className="lens-header-left">
        {/* Top-left Back button */}
        <button
          type="button"
          onClick={handleBack}
          className="btn-console-back"
          id="lensBackBtn"
          aria-label="Back to Open Inspector"
          title="Back to Open Inspector Console"
        >
          <span className="back-arrow-icon" aria-hidden="true">←</span>
          <span className="back-label">Back</span>
        </button>

        <Link to="/" className="brand-logo-link" title="DeepGuard AI Home">
          <img src={logoImg} alt="DeepGuard AI Logo" className="lens-brand-logo" />
        </Link>
        <div className="lens-brand-info">
          <div className="lens-title-row">
            <h1 className="lens-title">Tri-Signal Evidence Lens</h1>
            <span className="lens-version-badge">LAB v2.4</span>
          </div>
          <p className="lens-subtitle">
            Per-modality evidence for the latest analysis, with timestamped investigator notes
          </p>
        </div>
      </div>

      <div className="lens-header-center">
        {verdict ? (
          <div className="lens-session-chip">
            <div className="session-item">
              <span className="session-label">TARGET:</span>
              <strong className="session-val">{fileName}</strong>
            </div>
            <div className="session-divider">/</div>
            <div className="session-item">
              <span className="session-label">JOB:</span>
              <span className="session-val-mono">{result.job_id}</span>
            </div>
            <div className="session-divider">/</div>
            <div className="session-item">
              <span className="session-label">VERDICT:</span>
              <span className={`verdict-micro-pill ${classificationStyle(verdict.classification).pill}`}>
                {verdict.overall_verdict}
              </span>
            </div>
          </div>
        ) : (
          <div className="lens-session-chip idle">
            <span className="session-label">STATUS:</span>
            <span className="session-val-muted">Awaiting an analysis from the Inspector</span>
          </div>
        )}
      </div>

      <div className="lens-header-actions">
        <ThemeToggle />

        {onExportNotes && (
          <button
            type="button"
            className="btn-lens-secondary"
            onClick={onExportNotes}
            title="Export forensic investigation notes as formatted markdown dossier"
          >
            <span className="btn-icon">📋</span>
            <span>Export Notes</span>
          </button>
        )}

        {/* Back to Open Inspector button as explicitly required */}
        <Link to="/console" className="btn-back-inspector" id="backToInspectorBtn">
          <span className="btn-icon">←</span>
          <span>Back to Open Inspector</span>
        </Link>
      </div>
    </header>
  );
}

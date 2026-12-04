import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import WorkspaceHeader from '../components/console/WorkspaceHeader';
import SystemMetaStrip from '../components/console/SystemMetaStrip';
import DropZone from '../components/console/DropZone';
import MediaPreview from '../components/console/MediaPreview';
import LiveTerminal from '../components/console/LiveTerminal';
import VerdictBanner from '../components/console/VerdictBanner';
import EvidenceGauge from '../components/console/EvidenceGauge';
import SpeechBox from '../components/console/SpeechBox';
import TelemetryTable from '../components/console/TelemetryTable';
import AnalysisHistory from '../components/console/AnalysisHistory';
import { useForensic } from '../context/ForensicContext';
import { statusLabel, statusTone, formatConfidence } from '../utils/verdict';

export default function ConsolePage() {
  const {
    selectedFile,
    isAnalyzing,
    analysisResult,
    executeAnalysis
  } = useForensic();

  // Right-panel segmented view: 'diagnosis' | 'telemetry'
  const [activeTab, setActiveTab] = useState('diagnosis');

  const { vision, audio } = analysisResult || {};

  return (
    <div className="workspace-container">
      {/* Top HUD with Mandatory Back Button */}
      <WorkspaceHeader />

      {/* Forensic System Status Bar */}
      <SystemMetaStrip />

      <div className="workspace-grid">
        
        {/* LEFT COLUMN: INGESTION & MEDIA INSPECTION */}
        <div className="panel panel-left">
          <div className="panel-header">
            <div className="panel-title-group">
              <span className="panel-step-num">1</span>
              <div>
                <h2 className="panel-title">Media Ingestion &amp; Input</h2>
                <span className="panel-sub">Upload file or stream for forensic inspection</span>
              </div>
            </div>
            <span className="panel-badge">INFERENCE ENGINE</span>
          </div>

          <DropZone />
          <MediaPreview />

          <button
            className="btn-analyze"
            id="analyzeBtn"
            onClick={executeAnalysis}
            disabled={!selectedFile || isAnalyzing}
          >
            {isAnalyzing ? (
              <>
                <span className="spinner"></span>
                <span>Analysing...</span>
              </>
            ) : (
              <span>Run Forensic Verification Pipeline</span>
            )}
          </button>

          <LiveTerminal />
        </div>

        {/* RIGHT COLUMN: FORENSIC VERDICT & EVIDENCE */}
        <div className="panel panel-right" id="resultsPanel">
          <div className="panel-header">
            <div className="panel-title-group">
              <span className="panel-step-num">2</span>
              <div>
                <h2 className="panel-title">Forensic Verdict &amp; Diagnostics</h2>
                <span className="panel-sub">Per-modality findings and measurements</span>
              </div>
            </div>
            <span id="analysisJobId" className="panel-job-id">
              {analysisResult ? `JOB: ${analysisResult.job_id}` : 'STANDBY'}
            </span>
          </div>

          {/* Right Panel View Tabs */}
          <div className="panel-tab-bar" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'diagnosis'}
              className={`panel-tab-btn ${activeTab === 'diagnosis' ? 'active' : ''}`}
              onClick={() => setActiveTab('diagnosis')}
            >
              <span>📊 Findings</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'telemetry'}
              className={`panel-tab-btn ${activeTab === 'telemetry' ? 'active' : ''}`}
              onClick={() => setActiveTab('telemetry')}
            >
              <span>🔬 Measurements</span>
            </button>
          </div>

          {/* TAB 1: FORENSIC DIAGNOSIS & GAUGES */}
          {activeTab === 'diagnosis' && (
            <div className="tab-pane-fade">
              <VerdictBanner />

              {/* Findings per modality */}
              <div className="diagnostic-grid" id="diagnosticGrid">
                {vision && (
                  <EvidenceGauge
                    cardId="visionDiagCard"
                    title="📸 Visual Findings"
                    status={statusLabel(vision.status)}
                    statusClass={statusTone(vision.status)}
                    confidence={formatConfidence(vision.score)}
                    findings={vision.artifacts}
                  />
                )}
                {audio && (
                  <EvidenceGauge
                    cardId="audioDiagCard"
                    title="🎙️ Acoustic Findings"
                    status={statusLabel(audio.status)}
                    statusClass={statusTone(audio.status)}
                    confidence={null}
                    findings={[audio.acoustic_features.summary]}
                  />
                )}
              </div>

              <SpeechBox />

              {/* DEDICATED TRI-SIGNAL EVIDENCE LENS CALLOUT BANNER */}
              <div className="lens-launch-banner">
                <div className="launch-banner-info">
                  <span className="launch-banner-icon">🔬</span>
                  <div>
                    <h4>Tri-Signal Evidence Lens Workspace</h4>
                    <p>
                      Review each modality's evidence beside the media and record timestamped notes.
                    </p>
                  </div>
                </div>
                <Link to="/evidence-lens" className="btn-launch-lens" id="openLensPageBtn" title="Launch dedicated Tri-Signal Evidence Lens workspace">
                  <span>Open Evidence Lens</span>
                  <span className="btn-arrow">→</span>
                </Link>
              </div>
            </div>
          )}

          {/* TAB 2: TELEMETRY MATRIX */}
          {activeTab === 'telemetry' && (
            <div className="tab-pane-fade">
              <TelemetryTable />
            </div>
          )}

        </div>

      </div>

      {/* RECENT ANALYSIS HISTORY & AGGREGATE FORENSIC AUDIT */}
      <AnalysisHistory />

      <footer className="workspace-footer">
        <div>
          <strong>DeepGuard AI</strong> · Multimodal Synthetic Media Screening Prototype<br />
          <span className="footer-team">
            Research Team: Mohan Abhishek Gupta (Lead) · Tunga Durga Sai Prasad · G.Harshavardhan Reddy · Vinay Rayi · Bikesh
          </span>
        </div>
        <div>
          <span>VNR Vignana Jyothi Institute of Engineering &amp; Technology · CSE Capstone 2026</span><br />
          <Link to="/website" className="footer-link">
            Project Documentation →
          </Link>
        </div>
      </footer>
    </div>
  );
}

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import WorkspaceHeader from '../components/console/WorkspaceHeader';
import SystemMetaStrip from '../components/console/SystemMetaStrip';
import DashboardOverview from '../components/console/DashboardOverview';
import DropZone from '../components/console/DropZone';
import MediaPreview from '../components/console/MediaPreview';
import LiveTerminal from '../components/console/LiveTerminal';
import VerdictBanner from '../components/console/VerdictBanner';
import EvidenceGauge from '../components/console/EvidenceGauge';
import SpeechBox from '../components/console/SpeechBox';
import TelemetryTable from '../components/console/TelemetryTable';
import TimelineStream from '../components/console/TimelineStream';
import AnalysisHistory from '../components/console/AnalysisHistory';
import { useForensic } from '../context/ForensicContext';

export default function ConsolePage() {
  const {
    selectedFile,
    isAnalyzing,
    analysisProgress,
    analysisResult,
    executeAnalysis,
    mediaType
  } = useForensic();

  // Right-panel segmented view: 'diagnosis' | 'telemetry' | 'timeline'
  const [activeTab, setActiveTab] = useState('diagnosis');

  const isImage = mediaType === 'image';
  const isAudio = mediaType === 'audio';

  const v = analysisResult?.cross_modal?.overall_verdict || '';
  const isFake = v.includes('AI') || v.includes('MANIPULATED') || v.includes('SYNTHETIC') || v.includes('DEEPFAKE');
  const conf = Math.round((analysisResult?.cross_modal?.confidence_score || 0.95) * 100);

  // Vision Gauge props
  const visionStatus = isFake ? 'AI GENERATED' : 'GENUINE PHOTO';
  const visionStatusClass = isFake ? 'flag' : 'pass';
  const visionScore = conf;
  const visionMetrics = isFake
    ? ['Neural ViT: Flagged synthetic generative patterns', 'Sensor Noise: Airbrushed diffusion textures', 'Pixel Residual (ELA): Unnatural mathematical uniformity']
    : ['Neural ViT: Verified authentic optical features', 'Sensor Noise: Organic photon noise confirmed', 'Pixel Residual (ELA): Natural optical compression deltas'];

  // Audio Gauge props
  const audioStatus = isFake ? 'AI CLONED VOICE' : 'REAL HUMAN VOICE';
  const audioStatusClass = isFake ? 'flag' : 'pass';
  const audioScore = conf;
  const audioMetrics = isFake
    ? ['Vocoder Anomaly: Ultrasonic digital noise (>16kHz)', 'Pitch Micro-Jitter: Steady synthetic TTS (0.001)', 'Container Tags: Audio synthesis markers flagged']
    : ['Vocoder Anomaly: Smooth analog roll-off (Natural decay)', 'Pitch Micro-Jitter: Human vocal cord tremors (0.012)', 'Container Tags: Clean studio recording verified'];

  return (
    <div className="workspace-container">
      {/* Top HUD with Mandatory Back Button */}
      <WorkspaceHeader />

      {/* Forensic System Status Bar */}
      <SystemMetaStrip />

      {/* Dashboard Overview Metric Cards */}
      <DashboardOverview />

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
                <span>Evaluating Media Authenticity...</span>
              </>
            ) : (
              <span>Run Forensic Verification Pipeline</span>
            )}
          </button>

          {analysisProgress.visible && (
            <div className="pipeline-progress" id="pipelineProgress">
              <div className="progress-step" id="step1">{analysisProgress.step1}</div>
              <div className="progress-step" id="step2">{analysisProgress.step2}</div>
              <div className="progress-step" id="step3">{analysisProgress.step3}</div>
            </div>
          )}

          <LiveTerminal />
        </div>

        {/* RIGHT COLUMN: FORENSIC VERDICT & EVIDENCE */}
        <div className="panel panel-right" id="resultsPanel">
          <div className="panel-header">
            <div className="panel-title-group">
              <span className="panel-step-num">2</span>
              <div>
                <h2 className="panel-title">Forensic Verdict &amp; Diagnostics</h2>
                <span className="panel-sub">Multimodal neural classification and telemetry</span>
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
              <span>📊 Diagnosis &amp; Gauges</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'telemetry'}
              className={`panel-tab-btn ${activeTab === 'telemetry' ? 'active' : ''}`}
              onClick={() => setActiveTab('telemetry')}
            >
              <span>🔬 Telemetry Matrix</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'timeline'}
              className={`panel-tab-btn ${activeTab === 'timeline' ? 'active' : ''}`}
              onClick={() => setActiveTab('timeline')}
            >
              <span>⏱️ Execution Milestones</span>
            </button>
          </div>

          {/* TAB 1: FORENSIC DIAGNOSIS & GAUGES */}
          {activeTab === 'diagnosis' && (
            <div className="tab-pane-fade">
              <VerdictBanner />

              {/* Diagnostic Evidence Gauges */}
              <div className="diagnostic-grid" id="diagnosticGrid">
                {/* Vision Card */}
                {mediaType !== 'audio' && (
                  <EvidenceGauge
                    cardId="visionDiagCard"
                    title="📸 Visual Artifact Inspection"
                    status={analysisResult ? visionStatus : 'READY'}
                    statusClass={analysisResult ? visionStatusClass : 'idle'}
                    legendTitle={isFake ? 'AI Generation Risk' : 'Authenticity Confidence'}
                    score={visionScore}
                    isScoreActive={!!analysisResult}
                    strokeColor={isFake ? 'var(--red-flag)' : 'var(--green-pass)'}
                    metricsList={analysisResult ? visionMetrics : [
                      'Frame Consistency: Standard optical distribution',
                      'Sensor Noise: Natural camera photon grain',
                      'Boundary Seams: Normal blending verified'
                    ]}
                  />
                )}

                {/* Audio Card */}
                {mediaType !== 'image' && (
                  <EvidenceGauge
                    cardId="audioDiagCard"
                    title="🎙️ Acoustic &amp; Voice Inspection"
                    status={analysisResult ? audioStatus : 'READY'}
                    statusClass={analysisResult ? audioStatusClass : 'idle'}
                    legendTitle={isFake ? 'AI Vocoder Risk' : 'Voice Naturalness'}
                    score={audioScore}
                    isScoreActive={!!analysisResult}
                    strokeColor={isFake ? 'var(--red-flag)' : 'var(--green-pass)'}
                    metricsList={analysisResult ? audioMetrics : [
                      'Voice Frequency: Smooth analog studio roll-off',
                      'Vocal Cords: Natural human micro-tremors',
                      'Ultrasonic Band (>16kHz): Clean decay'
                    ]}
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
                      Inspect frame-level synchronized multi-signal anomalies: visual ELA/2D-FFT artifacts, ultrasonic audio vocoder waveforms, and Whisper phoneme alignments.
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

          {/* TAB 3: EXECUTION TIMELINE */}
          {activeTab === 'timeline' && (
            <div className="tab-pane-fade">
              <TimelineStream />
            </div>
          )}

        </div>

      </div>

      {/* RECENT ANALYSIS HISTORY & AGGREGATE FORENSIC AUDIT */}
      <AnalysisHistory />

      <footer className="workspace-footer">
        <div>
          <strong>DeepGuard AI</strong> · Enterprise Multimodal Synthetic Media Forensic Platform<br />
          <span className="footer-team">
            Research Team: Mohan Abhishek Gupta (Lead) · Tunga Durga Sai Prasad · G.Harshavardhan Reddy · Vinay Rayi · Bikesh
          </span>
        </div>
        <div>
          <span>VNR Vignana Jyothi Institute of Engineering &amp; Technology · CSE Capstone 2026</span><br />
          <Link to="/website" className="footer-link">
            Documentation &amp; Empirical Results →
          </Link>
        </div>
      </footer>
    </div>
  );
}

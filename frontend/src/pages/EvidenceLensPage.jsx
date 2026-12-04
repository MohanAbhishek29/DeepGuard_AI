import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForensic } from '../context/ForensicContext';
import LensHeader from '../components/lens/LensHeader';
import InvestigatorNotes from '../components/lens/InvestigatorNotes';
import { measurementRows, statusLabel, statusTone } from '../utils/verdict';
import '../styles/lens.css';

function EvidenceLane({ icon, title, status, findings, metrics }) {
  return (
    <section className="evidence-lane-card">
      <div className="evidence-lane-header">
        <div className="lane-header-title">
          <span className="lane-icon-badge">{icon}</span>
          <h3>{title}</h3>
        </div>
        <span className={`status-pill pill-${statusTone(status)}`}>{statusLabel(status)}</span>
      </div>
      <div className="lane-summary-details">
        {findings.map((finding) => <p key={finding}>{finding}</p>)}
        <div className="summary-stat-group">
          {measurementRows(metrics).map(([label, value]) => (
            <div key={label} className="summary-stat">
              <span className="s-label">{label}</span>
              <strong className="s-val">{value}</strong>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function EvidenceLensPage() {
  const { analysisResult, analysisHistory, mediaType, selectedFile, previewUrl } = useForensic();
  const playerRef = useRef(null);
  const [currentTime, setCurrentTime] = useState(0);

  const entry = analysisHistory.find((h) => h.job_id === analysisResult?.job_id);
  const fileName = entry?.filename || selectedFile?.name || '';
  // The preview belongs to the selected file; a result reloaded from history has no media.
  const showPreview = previewUrl && selectedFile?.name === fileName;
  const { vision, audio, speech, cross_modal: verdict } = analysisResult || {};

  const handleSeek = (time) => {
    if (playerRef.current) playerRef.current.currentTime = time;
    setCurrentTime(time);
  };

  const mediaProps = {
    ref: playerRef,
    src: previewUrl,
    controls: true,
    style: { width: '100%' },
    onTimeUpdate: (e) => setCurrentTime(e.target.currentTime)
  };

  const handleExportNotes = () => {
    const saved = window.localStorage.getItem('deepguard_investigator_notes');
    const notes = (saved ? JSON.parse(saved) : []).filter((n) => n.jobId === analysisResult.job_id);
    const content = [
      '# DeepGuard AI — Investigator Notes',
      '',
      `Generated: ${new Date().toLocaleString()}`,
      `File: ${fileName}`,
      `Verdict: ${verdict.overall_verdict}`,
      '',
      ...(notes.length ? notes.map((n) => `- **[${n.time}s]** [${n.tag}]: ${n.text}`) : ['No notes for this job.'])
    ].join('\n');

    const url = URL.createObjectURL(new Blob([content], { type: 'text/markdown' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `DeepGuard_Notes_${analysisResult.job_id}.md`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="lens-page-container">
      <LensHeader
        result={analysisResult}
        fileName={fileName}
        onExportNotes={analysisResult ? handleExportNotes : undefined}
      />

      {!analysisResult ? (
        <div className="lens-demo-notice">
          <div className="demo-notice-text">
            <span>Nothing to show yet. Analyse a file in the Inspector first.</span>
          </div>
          <div className="demo-notice-actions">
            <Link to="/console" className="btn-notice-inspector">Open Inspector →</Link>
          </div>
        </div>
      ) : (
        <div className="lens-workstation-grid">
          <main className="lens-main-column">
            {showPreview && mediaType === 'image' && (
              <img src={previewUrl} alt={fileName} style={{ maxWidth: '100%' }} />
            )}
            {showPreview && mediaType === 'video' && <video {...mediaProps} />}
            {showPreview && mediaType === 'audio' && <audio {...mediaProps} />}

            <EvidenceLane
              icon="⚖️"
              title="Combined Verdict"
              status={verdict.classification === 'SYNTHETIC' ? 'AI_GENERATED' : verdict.classification}
              findings={[verdict.overall_verdict, verdict.disagreement_reason]}
            />
            {vision && (
              <EvidenceLane
                icon="📸"
                title="Visual Evidence"
                status={vision.status}
                findings={vision.artifacts}
                metrics={vision.diagnostic_metrics}
              />
            )}
            {audio && (
              <EvidenceLane
                icon="🎙️"
                title="Audio Evidence"
                status={audio.status}
                findings={[audio.acoustic_features.summary]}
                metrics={audio.acoustic_features}
              />
            )}
            {speech && speech.status !== 'UNAVAILABLE' && (
              <EvidenceLane
                icon="📝"
                title={`Speech Transcript (${speech.language_detected.toUpperCase()})`}
                status={speech.status}
                findings={[speech.transcript || 'No speech recognised.']}
              />
            )}
          </main>

          <aside className="lens-side-column">
            <InvestigatorNotes currentTime={currentTime} onSeek={handleSeek} jobId={analysisResult.job_id} />
          </aside>
        </div>
      )}

      <footer className="lens-page-footer">
        <div className="footer-left">
          <strong>DeepGuard AI · Tri-Signal Evidence Lens</strong><br />
          <span className="footer-lead">
            Research Team: Mohan Abhishek Gupta (Lead) · Tunga Durga Sai Prasad · G.Harshavardhan Reddy · Vinay Rayi · Bikesh
          </span>
        </div>
        <div className="footer-right">
          <span>VNR Vignana Jyothi Institute of Engineering &amp; Technology · CSE Capstone 2026</span><br />
          <Link to="/console" className="footer-link-sub">← Return to Inspector</Link>
        </div>
      </footer>
    </div>
  );
}

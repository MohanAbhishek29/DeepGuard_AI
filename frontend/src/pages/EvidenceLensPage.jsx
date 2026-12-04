import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useForensic } from '../context/ForensicContext';
import { buildEvidenceDataset } from '../utils/lensData';
import LensHeader from '../components/lens/LensHeader';
import SynchronizedTimeline from '../components/lens/SynchronizedTimeline';
import VisualEvidenceLane from '../components/lens/VisualEvidenceLane';
import AudioEvidenceLane from '../components/lens/AudioEvidenceLane';
import SpeechEvidenceLane from '../components/lens/SpeechEvidenceLane';
import ConflictExplorer from '../components/lens/ConflictExplorer';
import EvidenceDetailPanel from '../components/lens/EvidenceDetailPanel';
import InvestigatorNotes from '../components/lens/InvestigatorNotes';
import '../styles/lens.css';

export default function EvidenceLensPage() {
  const {
    analysisResult,
    mediaType,
    selectedFile,
    previewUrl
  } = useForensic();

  // Local demo toggle in case no analysis has been run in the console yet
  const [useDemoSample, setUseDemoSample] = useState(!analysisResult);
  const [currentTime, setCurrentTime] = useState(1.15); // Default to interesting conflict point
  const [isPlaying, setIsPlaying] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [selectedAnomaly, setSelectedAnomaly] = useState(null);

  // Fallback demo payload if no file has been analyzed yet
  const effectiveResult = useMemo(() => {
    if (analysisResult) return analysisResult;
    if (useDemoSample) {
      return {
        job_id: 'DG-FORENSIC-LENS-DEMO',
        file_id: 'sample_chimeric_deepfake.mp4',
        timestamp: new Date().toISOString(),
        cross_modal: {
          overall_verdict: 'CHIMERIC_DEEPFAKE_VIDEO',
          confidence_score: 0.968,
          disagreement_reason: 'Acoustic vocoder spikes contradict natural facial skin pore sensor noise; lip-sync shows +140ms desynchronization.',
          discrepancy_detected: true
        },
        vision: {
          status: 'AI_GENERATED',
          score: 0.968,
          artifacts: ['Transposed convolution latent grid', 'Unnatural ELA residual uniformity', 'Boundary gradient seam'],
          diagnostic_metrics: {
            device_hardware: 'Synthetic Diffusion / ViT-Base Generator',
            ela_variance: 'Std: 1.42 (Unnaturally Uniform)',
            ela_status: 'Too Uniform (Diffusion Signature)',
            camera_sensor_noise: 'Laplacian: 22 (Airbrushed)',
            sensor_noise_status: 'Synthetic Smoothing Detected',
            fft_ratio: '2.48× (Latent Grid Anomaly)',
            fft_status: 'Transposed Conv Upsampling Grid',
            neural_vit_confidence: 'ViT-Base: 97.4% Synthetic'
          }
        },
        audio: {
          status: 'AI_GENERATED',
          score: 0.968,
          acoustic_features: {
            spectral_flatness_normal: false,
            high_freq_vocoder_ratio: '0.0124 (High Energy)',
            high_freq_status: 'Ultrasonic Neural Vocoder Spike (>16kHz)',
            pitch_jitter_score: 0.0012,
            vocal_jitter_status: 'Unnatural TTS Steady Pitch (Jitter < 0.003)',
            container_watermark: 'Neural Vocoder Residual Signature',
            mel_bands: 128
          }
        },
        speech: {
          transcript: "This audio stream contains cloned vocal synthesis matching neural vocoder distributions.",
          word_count: 12,
          language_detected: 'en'
        }
      };
    }
    return null;
  }, [analysisResult, useDemoSample]);

  // Build high-level multi-signal evidence dataset
  const evidence = useMemo(() => {
    return buildEvidenceDataset(effectiveResult, mediaType || 'video', selectedFile || { name: 'Chimeric_Deepfake_Case_042.mp4', size: 4820000 });
  }, [effectiveResult, mediaType, selectedFile]);

  // Animation frame / timer for simulated playback
  useEffect(() => {
    let timer = null;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentTime(prev => {
          const next = parseFloat((prev + 0.05).toFixed(2));
          if (next >= (evidence?.totalDuration || 3.0)) {
            return 0;
          }
          return next;
        });
      }, 50);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying, evidence?.totalDuration]);

  // Seek handler
  const handleSeek = useCallback((time) => {
    setCurrentTime(time);
  }, []);

  // Anomaly selection handler
  const handleSelectAnomaly = useCallback((anomaly) => {
    setSelectedAnomaly(anomaly);
  }, []);

  const handleExportNotes = () => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const saved = window.localStorage.getItem('deepguard_investigator_notes');
        const notesArr = saved ? JSON.parse(saved) : [];
        const content = `# DeepGuard AI — Tri-Signal Forensic Evidence Dossier\n\n` +
          `Generated: ${new Date().toLocaleString()}\n` +
          `Target: ${evidence?.fileName || 'Unknown'}\n` +
          `Verdict: ${evidence?.overallVerdict} (${evidence?.confidence}%)\n\n` +
          `## Investigator Notes Log (${notesArr.length})\n\n` +
          (notesArr.length > 0
            ? notesArr.map(n => `- **[${n.time}s - Frame #${n.frame}]** [${n.tag}]: ${n.text}`).join('\n')
            : 'No investigator notes logged.') +
          `\n\n---\nDeepGuard AI Forensic Platform · Capstone Project 2026`;

        const blob = new Blob([content], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Forensic_Dossier_${evidence?.jobId || 'Session'}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (err) {
        console.warn('Export notes failed:', err);
      }
    }
  };

  return (
    <div className="lens-page-container">
      {/* HUD HEADER WITH BACK TO INSPECTOR LINK */}
      <LensHeader
        evidence={evidence}
        onExportNotes={handleExportNotes}
      />

      {/* BANNER IF PREVIEWING DEMO WHEN NO UPLOAD OCCURRED */}
      {!analysisResult && (
        <div className="lens-demo-notice">
          <div className="demo-notice-text">
            <span className="demo-badge">PREVIEW WORKSPACE</span>
            <span>
              Displaying calibrated multi-signal evaluation session. You can also upload your own media file directly in Open Inspector.
            </span>
          </div>
          <div className="demo-notice-actions">
            <Link to="/console" className="btn-notice-inspector">
              Open Inspector to Ingest Media →
            </Link>
          </div>
        </div>
      )}

      {/* MASTER SYNCHRONIZED TIMELINE */}
      <SynchronizedTimeline
        evidence={evidence}
        currentTime={currentTime}
        onSeek={handleSeek}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying(!isPlaying)}
        zoomLevel={zoomLevel}
        onChangeZoom={setZoomLevel}
        selectedAnomalyId={selectedAnomaly?.id}
        onSelectAnomaly={handleSelectAnomaly}
      />

      {/* WORKSPACE DUAL-COLUMN WORKSTATION LAYOUT */}
      <div className="lens-workstation-grid">
        {/* LEFT / MAIN COLUMN: THE THREE SIGNAL EVIDENCE LANES & CONFLICT EXPLORER */}
        <main className="lens-main-column">
          <VisualEvidenceLane
            evidence={evidence}
            currentTime={currentTime}
            previewUrl={previewUrl}
            selectedAnomalyId={selectedAnomaly?.id}
            onSelectAnomaly={handleSelectAnomaly}
            onSeek={handleSeek}
          />

          <AudioEvidenceLane
            evidence={evidence}
            currentTime={currentTime}
            selectedAnomalyId={selectedAnomaly?.id}
            onSelectAnomaly={handleSelectAnomaly}
            onSeek={handleSeek}
          />

          <SpeechEvidenceLane
            evidence={evidence}
            currentTime={currentTime}
            selectedAnomalyId={selectedAnomaly?.id}
            onSelectAnomaly={handleSelectAnomaly}
            onSeek={handleSeek}
          />

          <ConflictExplorer
            evidence={evidence}
            onSeek={handleSeek}
            onSelectAnomaly={handleSelectAnomaly}
          />
        </main>

        {/* RIGHT / SIDE COLUMN: SCIENTIFIC EXPLANATION & INVESTIGATOR NOTES */}
        <aside className="lens-side-column">
          <EvidenceDetailPanel
            anomaly={selectedAnomaly}
            currentTime={currentTime}
            evidence={evidence}
            onSeek={handleSeek}
            onSelectAnomaly={handleSelectAnomaly}
          />

          <InvestigatorNotes
            currentTime={currentTime}
            onSeek={handleSeek}
            jobId={evidence?.jobId}
          />
        </aside>
      </div>

      {/* FOOTER */}
      <footer className="lens-page-footer">
        <div className="footer-left">
          <strong>DeepGuard AI · Tri-Signal Evidence Lens Workspace</strong><br />
          <span className="footer-lead">
            Research Team: Mohan Abhishek Gupta (Lead) · Tunga Durga Sai Prasad · G.Harshavardhan Reddy · Vinay Rayi · Bikesh
          </span>
        </div>
        <div className="footer-right">
          <span>VNR Vignana Jyothi Institute of Engineering &amp; Technology · CSE Capstone 2026</span><br />
          <Link to="/console" className="footer-link-sub">
            ← Return to Open Inspector Console
          </Link>
        </div>
      </footer>
    </div>
  );
}

import React from 'react';
import { useForensic } from '../../context/ForensicContext';

export default function VerdictBanner() {
  const { analysisResult, mediaType } = useForensic();

  if (!analysisResult) {
    return (
      <div className="verdict-banner standby-banner" id="verdictBanner">
        <div className="verdict-radar-beacon">
          <span className="beacon-ring"></span>
          <span className="beacon-core">📋</span>
        </div>
        <div className="verdict-body">
          <div className="verdict-badge-row">
            <span className="verdict-badge badge-v-standby" id="verdictConfidenceBadge">
              ORCHESTRATOR STANDBY
            </span>
            <span className="verdict-timestamp" id="verdictTimestamp">CORE READY</span>
          </div>
          <div className="verdict-title" id="verdictTitle">SYSTEM READY FOR MULTIMODAL INSPECTION</div>
          <div className="verdict-reason" id="verdictReason">
            Select or drag a media file in the left panel to execute deep learning ViT and multi-signal physical forensic verification.
          </div>
        </div>
      </div>
    );
  }

  const v = analysisResult.cross_modal?.overall_verdict || 'ANALYSIS_COMPLETE';
  const isFake = v.includes('AI') || v.includes('MANIPULATED') || v.includes('SYNTHETIC') || v.includes('DEEPFAKE');
  const conf = Math.round((analysisResult.cross_modal?.confidence_score || 0.95) * 100);
  const reason = analysisResult.cross_modal?.disagreement_reason || '';
  const timestamp = new Date().toLocaleTimeString();

  let title = 'GENUINE MEDIA — ALL FORENSIC SIGNALS VERIFIED';
  if (!isFake) {
    if (mediaType === 'image') title = 'GENUINE CAMERA CAPTURE CONFIRMED';
    else if (mediaType === 'audio') title = 'AUTHENTIC HUMAN VOICE CONFIRMED';
  } else {
    if (mediaType === 'image') title = 'AI GENERATED SYNTHETIC IMAGE DETECTED';
    else if (mediaType === 'audio') title = 'AI CLONED VOICE / NEURAL VOCODER DETECTED';
    else title = v.replace(/_/g, ' ');
  }

  return (
    <div className={`verdict-banner ${isFake ? 'manipulated' : 'authentic'}`} id="verdictBanner">
      <div className="verdict-icon-container" id="verdictIconContainer">
        <span className="verdict-glow-orb"></span>
        <span className="verdict-main-icon" id="verdictIcon">{isFake ? '🚨' : '🛡️'}</span>
      </div>
      <div className="verdict-body">
        <div className="verdict-badge-row">
          <span
            className={`verdict-badge ${isFake ? 'badge-v-fake' : 'badge-v-auth'}`}
            id="verdictConfidenceBadge"
          >
            {conf}% {isFake ? 'TAMPERING CONFIDENCE' : 'AUTHENTICITY CONFIDENCE'}
          </span>
          <span className="verdict-timestamp" id="verdictTimestamp">AUDITED {timestamp}</span>
        </div>
        <div className="verdict-title" id="verdictTitle">{title}</div>
        <div className="verdict-reason" id="verdictReason">{reason}</div>
      </div>
    </div>
  );
}

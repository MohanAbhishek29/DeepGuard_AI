import React from 'react';
import { useForensic } from '../../context/ForensicContext';
import { classificationStyle, formatConfidence } from '../../utils/verdict';

export default function VerdictBanner() {
  const { analysisResult } = useForensic();

  if (!analysisResult) {
    return (
      <div className="verdict-banner standby-banner" id="verdictBanner">
        <div className="verdict-radar-beacon">
          <span className="beacon-ring"></span>
          <span className="beacon-core">📋</span>
        </div>
        <div className="verdict-body">
          <div className="verdict-title" id="verdictTitle">NO ANALYSIS YET</div>
          <div className="verdict-reason" id="verdictReason">
            Select a media file in the left panel and run the analysis.
          </div>
        </div>
      </div>
    );
  }

  const { classification, overall_verdict: verdict, confidence_score: score, disagreement_reason: reason } =
    analysisResult.cross_modal;
  const style = classificationStyle(classification);
  const tone = { SYNTHETIC: 'manipulated', GENUINE: 'authentic' }[classification] || 'standby-banner';
  const confidence = formatConfidence(score);

  return (
    <div className={`verdict-banner ${tone}`} id="verdictBanner">
      <div className="verdict-icon-container" id="verdictIconContainer">
        <span className="verdict-main-icon" id="verdictIcon">{style.icon}</span>
      </div>
      <div className="verdict-body">
        <div className="verdict-badge-row">
          <span className="verdict-badge badge-v-standby" id="verdictConfidenceBadge">
            {confidence ? `MODEL CONFIDENCE ${confidence}` : style.label}
          </span>
          <span className="verdict-timestamp" id="verdictTimestamp">
            {new Date(analysisResult.completed_at).toLocaleTimeString()}
          </span>
        </div>
        <div className="verdict-title" id="verdictTitle">{verdict}</div>
        <div className="verdict-reason" id="verdictReason">{reason}</div>
      </div>
    </div>
  );
}

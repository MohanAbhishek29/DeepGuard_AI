import React from 'react';
import { useForensic } from '../../context/ForensicContext';

export default function SpeechBox() {
  const { analysisResult, mediaType } = useForensic();

  if (mediaType === 'image') return null;

  const transcript = analysisResult?.speech?.transcript || 'Awaiting media execution. Spoken words and recognized language will render here upon acoustic probing.';
  const lang = (analysisResult?.speech?.language_detected || 'AUTO').toUpperCase();

  return (
    <div className="speech-box" id="speechBox">
      <div className="speech-header">
        <span className="speech-title">
          <span>📝</span>
          <span>Whisper ASR Speech Telemetry</span>
        </span>
        <span className="lang-badge" id="speechLangBadge">
          <span>DETECTED LANG:</span> <strong>{lang}</strong>
        </span>
      </div>
      <div className="transcript-content" id="speechTranscriptText">
        "{transcript}"
      </div>
    </div>
  );
}

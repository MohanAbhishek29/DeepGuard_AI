import React from 'react';
import { useForensic } from '../../context/ForensicContext';

export default function SpeechBox() {
  const { analysisResult } = useForensic();
  const speech = analysisResult?.speech;
  if (!speech) return null;

  const available = speech.status !== 'UNAVAILABLE';

  return (
    <div className="speech-box" id="speechBox">
      <div className="speech-header">
        <span className="speech-title">
          <span>📝</span>
          <span>Speech Transcript</span>
        </span>
        {available && (
          <span className="lang-badge" id="speechLangBadge">
            <span>DETECTED LANG:</span> <strong>{speech.language_detected.toUpperCase()}</strong>
          </span>
        )}
      </div>
      <div className="transcript-content" id="speechTranscriptText">
        {available
          ? speech.transcript || 'No speech recognised.'
          : 'Transcription unavailable. Install openai-whisper on the server to enable it.'}
      </div>
    </div>
  );
}

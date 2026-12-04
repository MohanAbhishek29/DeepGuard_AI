import React from 'react';
import { useForensic } from '../../context/ForensicContext';

const SUBSYSTEMS = [
  ['VISION', 'vision_subsystem'],
  ['AUDIO', 'audio_subsystem'],
  ['SPEECH', 'speech_subsystem']
];

export default function SystemMetaStrip() {
  const { systemHealth, isAnalyzing } = useForensic();
  let state = 'SERVER UNREACHABLE';
  if (systemHealth) state = isAnalyzing ? 'ANALYSING' : 'ONLINE';

  return (
    <div className="system-meta-strip">
      <div className="meta-strip-item">
        <span className={`meta-strip-dot ${systemHealth ? 'active' : ''}`}></span>
        <span className="meta-strip-label">SERVER:</span>
        <strong className="meta-strip-val">{state}</strong>
      </div>

      {systemHealth && SUBSYSTEMS.map(([label, key]) => (
        <div key={key} className="meta-strip-item">
          <span className="meta-strip-label">{label}:</span>
          <span className="meta-strip-val">{systemHealth[key]}</span>
        </div>
      ))}

      <div className="meta-strip-item meta-strip-right">
        <span className="meta-strip-label">LAB:</span>
        <span className="meta-strip-val-muted">VNR VJIET · Research Lead: Mohan Abhishek Gupta</span>
      </div>
    </div>
  );
}

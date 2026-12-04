import React, { useRef, useEffect } from 'react';
import { useForensic } from '../../context/ForensicContext';

export default function LiveTerminal() {
  const { liveLogs, streamStatus, clearLogs } = useForensic();
  const logsContainerRef = useRef(null);

  useEffect(() => {
    if (logsContainerRef.current) {
      logsContainerRef.current.scrollTop = logsContainerRef.current.scrollHeight;
    }
  }, [liveLogs]);

  const getPillClass = (status) => {
    switch (status) {
      case 'GENUINE':
        return 'pill-pass';
      case 'FLAGGED':
        return 'pill-flag';
      case 'ANALYZING':
      case 'CORRELATING':
        return 'pill-info';
      default:
        return 'pill-idle';
    }
  };

  return (
    <div className="live-terminal-panel" id="liveTerminalPanel">
      <div className="live-terminal-header">
        <span className="terminal-stream-title">
          <span className="terminal-dot"></span>
          <span>Pipeline Telemetry Console</span>
          <span className={`status-pill ${getPillClass(streamStatus)}`} id="streamStatusBadge">
            {streamStatus}
          </span>
        </span>
        <button className="terminal-clear-btn" onClick={clearLogs}>
          Clear Console
        </button>
      </div>

      <div className="live-terminal-logs" id="liveTerminalLogs" ref={logsContainerRef}>
        {liveLogs.map((log) => (
          <div key={log.id} className="log-line">
            <span className="log-time">{log.time}</span>
            <span className={`log-tag tag-${log.category}`}>{log.tag}</span>
            <span className="log-msg">{log.msg}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

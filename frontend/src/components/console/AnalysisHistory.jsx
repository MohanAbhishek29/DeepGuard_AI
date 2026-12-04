import React from 'react';
import { useForensic } from '../../context/ForensicContext';
import { classificationStyle, formatConfidence } from '../../utils/verdict';

export default function AnalysisHistory() {
  const {
    analysisHistory,
    loadJobIntoView,
    removeJobFromHistory,
    clearAllHistory,
    analysisResult
  } = useForensic();

  if (!analysisHistory || analysisHistory.length === 0) {
    return (
      <div className="history-card" id="analysisHistorySection">
        <div className="history-header">
          <div className="history-title-wrap">
            <span className="history-icon">📜</span>
            <span className="history-title">Recent Forensic Analysis History</span>
          </div>
          <span className="history-count-badge">0 JOBS ARCHIVED</span>
        </div>
        <div className="history-empty-state">
          <span className="empty-icon">📂</span>
          <p className="empty-text">
            No analyses recorded in this browser yet.
          </p>
        </div>
      </div>
    );
  }

  const count = (classification) => analysisHistory.filter(h => h.classification === classification).length;

  return (
    <div className="history-card" id="analysisHistorySection">
      <div className="history-header">
        <div className="history-title-wrap">
          <span className="history-icon">📜</span>
          <span className="history-title">Recent Forensic Analysis History</span>
        </div>
        <div className="history-header-actions">
          <span className="history-count-badge">{analysisHistory.length} RECORDS</span>
          <button
            type="button"
            className="btn-purge-history"
            onClick={clearAllHistory}
            title="Purge all local session records"
          >
            Purge History
          </button>
        </div>
      </div>

      {/* Media Analysis Statistics Strip */}
      <div className="history-stats-grid">
        <div className="history-stat-box">
          <span className="h-stat-label">Total Media Scanned</span>
          <span className="h-stat-val">{analysisHistory.length}</span>
        </div>
        <div className="history-stat-box stat-pass">
          <span className="h-stat-label">No Manipulation Signs</span>
          <span className="h-stat-val">{count('GENUINE')}</span>
        </div>
        <div className="history-stat-box stat-flag">
          <span className="h-stat-label">Synthetic Signs</span>
          <span className="h-stat-val">{count('SYNTHETIC')}</span>
        </div>
        <div className="history-stat-box">
          <span className="h-stat-label">Inconclusive</span>
          <span className="h-stat-val">{count('INCONCLUSIVE')}</span>
        </div>
      </div>

      {/* Historical Records Table */}
      <div className="history-table-wrapper">
        <table className="history-table">
          <thead>
            <tr>
              <th>Job ID &amp; Timestamp</th>
              <th>Media Stream</th>
              <th>Verdict Classification</th>
              <th>Confidence</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {analysisHistory.map((job) => {
              const isCurrent = analysisResult && analysisResult.job_id === job.job_id;
              const formattedTime = new Date(job.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
              });
              const formattedDate = new Date(job.timestamp).toLocaleDateString([], {
                month: 'short',
                day: 'numeric'
              });

              return (
                <tr key={job.job_id} className={isCurrent ? 'current-active-row' : ''}>
                  <td>
                    <div className="history-job-id">
                      <code>{job.job_id}</code>
                      {isCurrent && <span className="active-pill">ACTIVE</span>}
                    </div>
                    <span className="history-job-time">{formattedDate} · {formattedTime}</span>
                  </td>
                  <td>
                    <div className="history-filename" title={job.filename}>
                      {job.filename}
                    </div>
                    <span className="history-filemeta">
                      {(job.size_bytes / (1024 * 1024)).toFixed(2)} MB · {job.media_type?.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    <span className={`status-pill ${classificationStyle(job.classification).pill}`}>
                      {classificationStyle(job.classification).label}
                    </span>
                  </td>
                  <td>
                    <span className="history-conf-val">{formatConfidence(job.confidence) || '—'}</span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="history-row-actions">
                      <button
                        type="button"
                        className="btn-inspect-job"
                        onClick={() => loadJobIntoView(job)}
                        title="Load this job's full forensic evidence"
                      >
                        Inspect ↗
                      </button>
                      <button
                        type="button"
                        className="btn-delete-job"
                        onClick={() => removeJobFromHistory(job.job_id, job.file_id)}
                        title="Delete record from history"
                        aria-label={`Delete record for ${job.job_id}`}
                      >
                        ✕
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

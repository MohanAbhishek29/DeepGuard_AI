import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import {
  uploadMedia,
  startAnalysis,
  getSystemHealth,
  deleteMedia,
  validateMediaFile
} from '../services/api';
import { exportForensicAudit } from '../services/auditExport';
import { formatConfidence } from '../utils/verdict';

const ForensicContext = createContext(null);

const HISTORY_STORAGE_KEY = 'deepguard_analysis_history_v2';

function formatLogTime() {
  const d = new Date();
  const pad = (n, len = 2) => String(n).padStart(len, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
}

// LiveTerminal's status pill uses FLAGGED for synthetic results.
const toStreamStatus = (classification) => (classification === 'SYNTHETIC' ? 'FLAGGED' : classification);

export function ForensicProvider({ children }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [mediaType, setMediaType] = useState(null); // 'image' | 'audio' | 'video'

  // Upload & Validation States
  const [uploadError, setUploadError] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [activeFileId, setActiveFileId] = useState(null);

  // Analysis States
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [streamStatus, setStreamStatus] = useState('READY');
  const [liveLogs, setLiveLogs] = useState([
    {
      id: 1,
      time: '[INIT]',
      tag: 'SYS',
      msg: 'DeepGuard AI multi-signal engine ready. Select or drop a file to run evaluation.',
      category: 'sys'
    }
  ]);

  const [analysisResult, setAnalysisResult] = useState(null);

  // Analysis History Persistence
  const [analysisHistory, setAnalysisHistory] = useState(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const saved = window.localStorage.getItem(HISTORY_STORAGE_KEY);
        return saved ? JSON.parse(saved) : [];
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  // Backend health; null while unknown or unreachable
  const [systemHealth, setSystemHealth] = useState(null);
  const previewUrlRef = useRef(null);

  // Save history to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(analysisHistory));
      } catch (e) {
        console.warn('Could not save history to localStorage:', e);
      }
    }
  }, [analysisHistory]);

  useEffect(() => {
    getSystemHealth().then(setSystemHealth).catch(() => setSystemHealth(null));
  }, []);

  // Helper to append a log
  const addLog = (tag, msg, category = 'sys') => {
    setLiveLogs(prev => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        time: `[${formatLogTime()}]`,
        tag: tag.toUpperCase(),
        msg,
        category
      }
    ]);
  };

  const clearLogs = () => {
    setLiveLogs([
      {
        id: Date.now(),
        time: `[${formatLogTime()}]`,
        tag: 'SYS',
        msg: 'Logs cleared. DeepGuard AI Orchestration Kernel ready.',
        category: 'sys'
      }
    ]);
  };

  // Clean up object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const selectFile = (file) => {
    if (!file) return;

    // Validate file type & size
    const validation = validateMediaFile(file);
    if (!validation.valid) {
      setUploadError(validation.error);
      setUploadSuccess(false);
      addLog('ERROR', validation.error, 'flag');
      return;
    }

    setUploadError(null);
    setUploadSuccess(true);

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const url = URL.createObjectURL(file);
    previewUrlRef.current = url;

    setSelectedFile(file);
    setPreviewUrl(url);

    let type = 'video';
    if (file.type.startsWith('image/')) type = 'image';
    else if (file.type.startsWith('audio/')) type = 'audio';
    setMediaType(type);

    // Reset previous analysis
    setAnalysisResult(null);
    setActiveFileId(null);

    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    addLog('INGEST', `'${file.name}' (${sizeMb} MB) selected. Ready to analyse.`, 'ingest');
    setStreamStatus('WAITING');
  };

  const clearFile = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setMediaType(null);
    setAnalysisResult(null);
    setActiveFileId(null);
    setUploadError(null);
    setUploadSuccess(false);
    setStreamStatus('READY');
  };

  const dismissUploadNotification = () => {
    setUploadError(null);
    setUploadSuccess(false);
  };

  const executeAnalysis = async () => {
    if (!selectedFile) {
      setUploadError('Please select or drag a valid media file first to analyze.');
      return;
    }

    try {
      setIsAnalyzing(true);
      setAnalysisResult(null);
      setUploadError(null);
      setStreamStatus('ANALYZING');

      addLog('UPLOAD', 'Uploading file to the analysis server...', 'ingest');
      const { file_id: fileId } = await uploadMedia(selectedFile);
      setActiveFileId(fileId);

      addLog('ANALYZE', `Stored as ${fileId}. Running analysis...`, 'sys');
      const result = await startAnalysis(fileId);

      const { classification, overall_verdict: verdict, confidence_score: score } = result.cross_modal;
      const confidence = formatConfidence(score);
      addLog(
        classification,
        confidence ? `${verdict} (model confidence ${confidence})` : verdict,
        classification === 'SYNTHETIC' ? 'flag' : 'verdict'
      );
      setStreamStatus(toStreamStatus(classification));
      setAnalysisResult(result);

      const historyEntry = {
        job_id: result.job_id,
        file_id: fileId,
        filename: selectedFile.name,
        size_bytes: selectedFile.size,
        media_type: mediaType,
        classification,
        confidence: score,
        timestamp: new Date().toISOString(),
        fullResult: result
      };
      setAnalysisHistory(prev => [historyEntry, ...prev].slice(0, 20));
    } catch (err) {
      console.error('Analysis failed:', err);
      setUploadError(`Analysis failed: ${err.message}`);
      addLog('ERROR', err.message, 'flag');
      setStreamStatus('FAILED');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const loadJobIntoView = (historyJob) => {
    setAnalysisResult(historyJob.fullResult);
    setMediaType(historyJob.media_type);
    setStreamStatus(toStreamStatus(historyJob.classification));
    addLog('HISTORY', `Loaded job ${historyJob.job_id} (${historyJob.filename})`, 'sys');
  };

  const removeJobFromHistory = async (jobId, fileId) => {
    setAnalysisHistory(prev => prev.filter(h => h.job_id !== jobId));
    try {
      await deleteMedia(fileId);
      addLog('PURGE', `Record ${jobId} and its uploaded file removed.`, 'sys');
    } catch (err) {
      addLog('PURGE', `Record ${jobId} removed; server file not deleted: ${err.message}`, 'flag');
    }
  };

  const clearAllHistory = () => {
    setAnalysisHistory([]);
    addLog('PURGE', 'All local forensic job history records purged.', 'sys');
  };

  const triggerAuditReport = async () => {
    if (!analysisResult) {
      setUploadError('Run an analysis before exporting a report.');
      return;
    }
    const entry = analysisHistory.find(h => h.job_id === analysisResult.job_id);
    try {
      await exportForensicAudit(analysisResult.job_id, entry?.filename);
    } catch (err) {
      setUploadError(`Report export failed: ${err.message}`);
    }
  };

  const value = {
    selectedFile,
    previewUrl,
    mediaType,
    isAnalyzing,
    uploadError,
    uploadSuccess,
    activeFileId,
    streamStatus,
    liveLogs,
    analysisResult,
    analysisHistory,
    systemHealth,
    selectFile,
    clearFile,
    clearLogs,
    dismissUploadNotification,
    executeAnalysis,
    loadJobIntoView,
    removeJobFromHistory,
    clearAllHistory,
    triggerAuditReport
  };

  return (
    <ForensicContext.Provider value={value}>
      {children}
    </ForensicContext.Provider>
  );
}

export function useForensic() {
  const ctx = useContext(ForensicContext);
  if (!ctx) {
    throw new Error('useForensic must be used within a ForensicProvider');
  }
  return ctx;
}

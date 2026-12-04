import React, { useRef, useState } from 'react';
import { useForensic } from '../../context/ForensicContext';
import { ALLOWED_EXTENSIONS, MAX_FILE_SIZE_MB } from '../../services/api';

export default function DropZone() {
  const {
    selectedFile,
    selectFile,
    clearFile,
    uploadError,
    uploadSuccess,
    dismissUploadNotification,
    isAnalyzing,
    mediaType
  } = useForensic();

  const fileInputRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragOver(true);
    } else if (e.type === 'dragleave') {
      setIsDragOver(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      selectFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      selectFile(e.target.files[0]);
    }
  };

  const sizeMb = selectedFile ? (selectedFile.size / (1024 * 1024)).toFixed(2) : null;

  return (
    <div className="dropzone-wrapper">
      {/* Upload Error Alert */}
      {uploadError && (
        <div className="upload-alert upload-error-alert" role="alert">
          <div className="alert-content">
            <span className="alert-icon">⚠️</span>
            <div className="alert-text">
              <strong>Ingestion Error:</strong> {uploadError}
            </div>
          </div>
          <button
            type="button"
            className="alert-dismiss-btn"
            onClick={dismissUploadNotification}
            aria-label="Dismiss error"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Drag & Drop Zone */}
      {!selectedFile ? (
        <div
          className={`dropzone ${isDragOver ? 'dragover' : ''}`}
          id="dropZone"
          onClick={() => fileInputRef.current && fileInputRef.current.click()}
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              fileInputRef.current && fileInputRef.current.click();
            }
          }}
        >
          <div className="dropzone-center-content">
            <div className="dropzone-icon-box">
              <span className="dropzone-icon">📁</span>
            </div>

            <div className="dropzone-title">
              Drag &amp; drop media file here, or <span className="browse-text">Browse</span>
            </div>

            <p className="dropzone-subtitle">
              Supports common video, audio and image formats (Max {MAX_FILE_SIZE_MB}MB)
            </p>

            <button
              type="button"
              className="btn-browse-file"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current && fileInputRef.current.click();
              }}
            >
              Select File from Computer
            </button>
          </div>
        </div>
      ) : (
        /* Selected File Card */
        <div className="selected-file-card">
          <div className="selected-file-info">
            <div className="file-type-icon">
              {mediaType === 'image' ? '📸' : (mediaType === 'audio' ? '🎙️' : '🎬')}
            </div>
            <div className="file-details">
              <strong className="file-name" title={selectedFile.name}>
                {selectedFile.name}
              </strong>
              <div className="file-meta-row">
                <span className="file-size">{sizeMb} MB</span>
                <span className="file-divider">·</span>
                <span className="file-type-tag">{(mediaType || 'media').toUpperCase()}</span>
                <span className="file-divider">·</span>
                <span className="file-status-tag">Ready for Inference</span>
              </div>
            </div>
          </div>

          <div className="selected-file-actions">
            <button
              type="button"
              className="btn-change-file"
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
              disabled={isAnalyzing}
            >
              Change
            </button>
            <button
              type="button"
              className="btn-remove-file"
              onClick={clearFile}
              disabled={isAnalyzing}
              title="Remove file"
            >
              ✕
            </button>
          </div>

        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        id="fileInput"
        className="file-input"
        accept={ALLOWED_EXTENSIONS.map((ext) => `.${ext}`).join(',')}
        onChange={handleChange}
      />
    </div>
  );
}

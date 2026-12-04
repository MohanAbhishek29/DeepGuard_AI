import React, { useState, useEffect } from 'react';

const NOTES_STORAGE_KEY = 'deepguard_investigator_notes';

export default function InvestigatorNotes({ currentTime, onSeek, jobId }) {
  const [notes, setNotes] = useState(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const saved = window.localStorage.getItem(NOTES_STORAGE_KEY);
        return saved ? JSON.parse(saved) : [];
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  const [text, setText] = useState('');
  const [tag, setTag] = useState('CRITICAL');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
      } catch (e) {
        console.warn('Could not save notes:', e);
      }
    }
  }, [notes]);

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    const newNote = {
      id: `note-${Date.now()}`,
      time: parseFloat(currentTime.toFixed(2)),
      frame: Math.floor(currentTime * 30),
      tag,
      text: text.trim(),
      created: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      jobId: jobId || 'DG-LENS'
    };

    setNotes(prev => [newNote, ...prev]);
    setText('');
  };

  const handleDelete = (id) => {
    setNotes(prev => prev.filter(n => n.id !== id));
  };

  const handleCopyNotes = () => {
    if (notes.length === 0) return;
    const formatted = notes.map(n =>
      `[00:0${n.time}s - Frame #${n.frame}] [${n.tag}] ${n.text}`
    ).join('\n');

    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(formatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="investigator-notes-card simplified">
      <div className="notes-header">
        <div className="notes-title-group">
          <span className="notes-icon">📝</span>
          <div>
            <h3>Investigator Notes</h3>
            <span className="notes-subtitle">Timestamp-indexed observations</span>
          </div>
        </div>

        <div className="notes-actions">
          {notes.length > 0 && (
            <button
              type="button"
              className="btn-copy-notes-simple"
              onClick={handleCopyNotes}
              title="Copy notes to clipboard"
            >
              {copied ? '✓ Copied' : 'Copy All'}
            </button>
          )}
          <span className="notes-count-pill">{notes.length}</span>
        </div>
      </div>

      {/* COMPACT ADD NOTE FORM */}
      <form onSubmit={handleAddNote} className="add-note-simple-form">
        <div className="form-input-bar">
          <button
            type="button"
            className="time-tag-btn"
            title="Current scrub time locked"
          >
            ⏱️ 00:0{currentTime.toFixed(2)}s
          </button>

          <select
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            className={`tag-select tag-${tag.toLowerCase()}`}
          >
            <option value="CRITICAL">CRITICAL</option>
            <option value="SUSPICIOUS">SUSPICIOUS</option>
            <option value="VERIFIED">VERIFIED</option>
            <option value="NOTE">NOTE</option>
          </select>

          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type observation and press Enter..."
            className="note-simple-input"
          />

          <button
            type="submit"
            className="btn-add-simple"
            disabled={!text.trim()}
          >
            Add
          </button>
        </div>
      </form>

      {/* NOTES LIST */}
      <div className="notes-simple-list">
        {notes.length === 0 ? (
          <div className="notes-empty-simple">
            <span>No notes logged yet. Position timeline playhead and add an observation above.</span>
          </div>
        ) : (
          notes.map(n => (
            <div key={n.id} className={`note-row-item tag-${n.tag.toLowerCase()}`}>
              <button
                type="button"
                className="note-seek-pill"
                onClick={() => onSeek(n.time)}
                title="Seek playhead to this note"
              >
                00:0{n.time}s
              </button>

              <span className={`note-type-badge ${n.tag.toLowerCase()}`}>
                {n.tag}
              </span>

              <span className="note-text-snippet" title={n.text}>
                {n.text}
              </span>

              <span className="note-meta-time">{n.created}</span>

              <button
                type="button"
                className="btn-delete-note"
                onClick={() => handleDelete(n.id)}
                title="Delete note"
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

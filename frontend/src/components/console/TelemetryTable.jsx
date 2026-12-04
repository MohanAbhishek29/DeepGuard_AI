import React from 'react';
import { useForensic } from '../../context/ForensicContext';
import { measurementRows } from '../../utils/verdict';

export default function TelemetryTable() {
  const { analysisResult } = useForensic();
  const rows = [
    ...measurementRows(analysisResult?.vision?.diagnostic_metrics).map((row) => ['Vision', ...row]),
    ...measurementRows(analysisResult?.audio?.acoustic_features).map((row) => ['Audio', ...row])
  ];

  return (
    <div className="breakdown-card" id="breakdownCard">
      <div className="breakdown-header">
        <span className="breakdown-title">
          <span className="icon-pulse">🔬</span>
          <span>Measurements returned by the server</span>
        </span>
      </div>
      <div className="breakdown-table-wrapper">
        <table className="breakdown-table">
          <thead>
            <tr>
              <th>Branch</th>
              <th>Measurement</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody id="breakdownTableBody">
            {rows.length === 0 && (
              <tr>
                <td colSpan="3" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                  No measurements. Run an analysis first.
                </td>
              </tr>
            )}
            {rows.map(([branch, label, value]) => (
              <tr key={`${branch}-${label}`}>
                <td><strong>{branch}</strong></td>
                <td>{label}</td>
                <td><code>{value}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

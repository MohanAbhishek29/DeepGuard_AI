/** Downloads a plain-text report built from the backend's own audit record. */
import { getAnalysisReport } from './api';

export async function exportForensicAudit(jobId, fileName) {
  const report = await getAnalysisReport(jobId);
  const { vision, audio, speech } = report.modalities_evaluated;
  const confidence = report.confidence_percentage === null ? 'Not available' : `${report.confidence_percentage}%`;

  const lines = [
    'DeepGuard AI — Analysis Report',
    '',
    `Report ID:   ${report.report_id}`,
    `Job ID:      ${report.job_id}`,
    `Generated:   ${report.generated_at}`,
    `File:        ${fileName || report.file_id}`,
    `SHA-256:     ${report.file_sha256 || 'File no longer on the server'}`,
    '',
    `Verdict:     ${report.executive_verdict}`,
    `Confidence:  ${confidence}`,
    `Reasoning:   ${report.disagreement_analysis.reason || '-'}`,
    '',
    `Vision:      ${vision.evaluated ? vision.status : 'Not evaluated'}`,
    ...vision.artifacts_identified.map((a) => `  - ${a}`),
    `Audio:       ${audio.evaluated ? audio.status : 'Not evaluated'}`,
    `Speech:      ${speech.evaluated ? `${speech.word_count} words (${speech.language})` : 'Not evaluated'}`,
    '',
    'Screening result from heuristic rules that have not been validated on a labelled benchmark.',
    'The SHA-256 identifies the analysed file. This report is not digitally signed.'
  ];

  const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `DeepGuard_Report_${report.job_id}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

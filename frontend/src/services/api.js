/**
 * DeepGuard AI — FastAPI client. Failures are thrown to the caller:
 * the UI never substitutes results of its own for a missing backend.
 */

// `vite dev` runs on :3000 next to the API on :8000; a built bundle is served by the API itself.
export const API_BASE =
  import.meta.env.VITE_API_BASE ?? (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '');

export const ALLOWED_EXTENSIONS = [
  'jpg', 'jpeg', 'png', 'webp', 'bmp', 'tiff',
  'mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a',
  'mp4', 'avi', 'mov', 'mkv', 'webm'
];

export const MAX_FILE_SIZE_MB = 100;

export function validateMediaFile(file) {
  if (!file) {
    return { valid: false, error: 'No media file provided.' };
  }
  const ext = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : '';
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return { valid: false, error: `Unsupported format ".${ext}". Allowed: ${ALLOWED_EXTENSIONS.join(', ')}` };
  }
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    return { valid: false, error: `File size (${sizeMb} MB) exceeds the ${MAX_FILE_SIZE_MB} MB limit.` };
  }
  return { valid: true };
}

async function request(path, { timeoutMs = 10000, ...options } = {}) {
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, { ...options, signal: AbortSignal.timeout(timeoutMs) });
  } catch (err) {
    throw new Error(err.name === 'TimeoutError' ? 'The analysis server timed out.' : 'Cannot reach the analysis server.');
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed with status ${res.status}`);
  }
  return res.json();
}

export function uploadMedia(file) {
  const body = new FormData();
  body.append('file', file);
  return request('/api/v1/media/upload', { method: 'POST', body, timeoutMs: 120000 });
}

export function startAnalysis(fileId) {
  return request('/api/v1/analysis/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ file_id: fileId }),
    timeoutMs: 300000
  });
}

export function getAnalysisReport(jobId) {
  return request(`/api/v1/analysis/jobs/${jobId}/report`);
}

export function getSystemHealth() {
  return request('/health', { timeoutMs: 5000 });
}

export function deleteMedia(fileId) {
  return request(`/api/v1/media/${fileId}`, { method: 'DELETE' });
}

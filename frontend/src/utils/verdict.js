/** Maps the backend's machine-readable classification to display values. */
const STYLES = {
  SYNTHETIC: { label: 'SYNTHETIC SIGNS DETECTED', tone: 'flag', icon: '🚨', pill: 'pill-flag' },
  GENUINE: { label: 'NO MANIPULATION SIGNS', tone: 'pass', icon: '🛡️', pill: 'pill-pass' },
  INCONCLUSIVE: { label: 'INCONCLUSIVE', tone: 'idle', icon: '❔', pill: 'pill-idle' }
};

export function classificationStyle(classification) {
  return STYLES[classification] || STYLES.INCONCLUSIVE;
}

/** Percentage string, or null when no model produced a probability. */
export function formatConfidence(score) {
  return typeof score === 'number' ? `${Math.round(score * 100)}%` : null;
}

const LABELS = {
  AI_GENERATED: 'SYNTHETIC SIGNS',
  GENUINE: 'NO SIGNS FOUND',
  INCONCLUSIVE: 'INCONCLUSIVE',
  UNAVAILABLE: 'UNAVAILABLE',
  NO_AUDIO_TRACK: 'NO AUDIO TRACK'
};

export function statusLabel(status) {
  return LABELS[status] || status;
}

export function statusTone(status) {
  if (status === 'AI_GENERATED') return 'flag';
  return status === 'GENUINE' ? 'pass' : 'idle';
}

const METRIC_NAMES = {
  ela_variance: 'Error level analysis residual',
  device_hardware: 'Camera EXIF',
  ai_signatures: 'Generator signature in metadata',
  resolution_profile: 'Resolution',
  camera_sensor_noise: 'Texture variance',
  fft_ratio: '2D-FFT high/low ratio',
  spatial_fft_ratio: '2D-FFT high/low ratio',
  face_seam_ratio: 'Face boundary seam ratio',
  neural_vit_confidence: 'ViT output (unreliable, not used in verdict)',
  neural_vit_video: 'ViT output (unreliable, not used in verdict)',
  face_jitter: 'Face change between sampled frames',
  frames_sampled: 'Frames sampled',
  face_detected: 'Face detected',
  frame_rate_fps: 'Frame rate',
  sampling_rate_hz: 'Sampling rate (Hz)',
  high_freq_vocoder_ratio: 'Energy ratio above 16 kHz',
  spectral_flatness: 'Spectral flatness (4–20 kHz)',
  pitch_jitter_score: 'Pitch jitter',
  container_watermark: 'Generator tag in container'
};

/** [label, value] rows for the measurements the backend actually returned. */
export function measurementRows(metrics = {}) {
  return Object.entries(metrics)
    .filter(([key]) => key in METRIC_NAMES)
    .map(([key, value]) => {
      let shown = value;
      if (value === null) shown = 'Not measurable';
      else if (typeof value === 'boolean') shown = value ? 'Yes' : 'No';
      return [METRIC_NAMES[key], String(shown)];
    });
}

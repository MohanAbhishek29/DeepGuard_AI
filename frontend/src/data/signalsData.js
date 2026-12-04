export const SIGNALS_DATA = [
  {
    id: '01',
    type: 'vision',
    title: 'Visual & Image Forensics',
    badge: 'ViT + Pixel Checks',
    badgeClass: 'badge-vision',
    description:
      'A local Vision Transformer classifier, plus metadata signatures, camera EXIF and face-boundary checks. ELA, texture and 2D-FFT values are reported as measurements.',
    features: [
      { icon: '🧠', title: 'Vision Transformer TTA', description: 'Multi-scale neural classification across sampled frames and images' },
      { icon: '🔬', title: 'Error Level Analysis (ELA)', description: 'Q=90 recompression residual, reported as a measurement' },
      { icon: '📱', title: 'Camera EXIF Check', description: 'Reads Make/Model tags and generator signatures. EXIF can be forged.' },
      { icon: '📊', title: '2D-FFT & Seam Ratio', description: 'Measures spectrum ratio and flags face-boundary sharpness mismatch' }
    ]
  },
  {
    id: '02',
    type: 'audio',
    title: 'Acoustic & Vocoder Forensics',
    badge: '1D-FFT + SciPy DSP',
    badgeClass: 'badge-audio',
    description:
      'Hand-tuned rules over 44.1 kHz audio: energy ratio above 16 kHz, spectral flatness, pitch jitter and container tags. Not yet calibrated.',
    features: [
      { icon: '🎙️', title: 'High-Frequency Energy (>16kHz)', description: 'Compares energy above 16 kHz with the speech band' },
      { icon: '📈', title: 'Spectral Flatness', description: 'Measures upper-band Wiener entropy via Welch power spectral density' },
      { icon: '🎵', title: 'Pitch Autocorrelation', description: 'Tracks short-term vocal cord perturbation across voiced frames' },
      { icon: '🏷️', title: 'Container Metadata Audit', description: 'Scans ID3/FFprobe tags for Suno, Udio, and ElevenLabs markers' }
    ]
  },
  {
    id: '03',
    type: 'speech',
    title: 'Cross-Modal Correlation',
    badge: 'Multi-Signal Fusion',
    badgeClass: 'badge-speech',
    description:
      'Correlates visual frame integrity against embedded audio track provenance to detect asymmetric deepfakes (e.g. genuine video with cloned voice or face-swaps with real audio).',
    features: [
      { icon: '🔗', title: 'Modality Disagreement', description: 'Reports when the visual and acoustic branches disagree' },
      { icon: '🔇', title: 'Silent Video Handling', description: 'Silent videos are judged on vision alone' },
      { icon: '⏱️', title: 'Evidence Lens', description: 'Side-by-side evidence per modality with timestamped notes' },
      { icon: '🔐', title: 'SHA-256 Report', description: 'Records the file checksum alongside the findings (unsigned)' }
    ]
  }
];

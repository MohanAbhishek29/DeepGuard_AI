export const SIGNALS_DATA = [
  {
    id: '01',
    type: 'vision',
    title: 'Visual & Image Forensics',
    badge: 'ViT-Base + Physics',
    badgeClass: 'badge-vision',
    description:
      'Combines local Vision Transformer (Patch16-224 TTA) attention with JPEG Error Level Analysis, Laplacian photon grain, 2D-FFT upsampling grid detection, and camera hardware EXIF authentication.',
    features: [
      { icon: '🧠', title: 'Vision Transformer TTA', description: 'Multi-scale neural classification across sampled frames and images' },
      { icon: '🔬', title: 'Error Level Analysis (ELA)', description: 'Q=90 recompression residual detects unnaturally uniform AI pixels' },
      { icon: '📱', title: 'Camera EXIF Verification', description: 'Audits hardware Make/Model tags (271/272) vs generative metadata' },
      { icon: '📊', title: '2D-FFT & Seam Ratio', description: 'Flags latent checkerboard upsampling and face-swap boundary seams' }
    ]
  },
  {
    id: '02',
    type: 'audio',
    title: 'Acoustic & Vocoder Forensics',
    badge: '1D-FFT + SciPy DSP',
    badgeClass: 'badge-audio',
    description:
      'Inspects 44.1 kHz PCM audio waveforms using 1D-FFT ultrasonic energy ratios (>16 kHz), Welch PSD Wiener spectral flatness, autocorrelation pitch jitter, and container tag probing.',
    features: [
      { icon: '🎙️', title: 'Ultrasonic Energy (>16kHz)', description: 'Compares high-frequency vocoder artifacts against speech bands' },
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
      { icon: '🔗', title: 'Modality Disagreement', description: 'Detects mismatched visual and acoustic authenticity signals' },
      { icon: '🔇', title: 'Silent Video Handling', description: 'Identifies NO_AUDIO_TRACK streams without false acoustic flags' },
      { icon: '⏱️', title: 'Synchronized Timeline', description: 'Maps frame and audio anomalies onto a unified event timeline' },
      { icon: '🔐', title: 'SHA-256 Audit Report', description: 'Generates tamper-evident JSON certificates with file checksums' }
    ]
  }
];

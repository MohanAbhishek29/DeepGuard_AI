export const BENCHMARK_SUMMARIES = [
  {
    num: '99.1%',
    label: 'Visual Precision',
    sub: 'FaceForensics++ (c23) validation slice'
  },
  {
    num: '98.9%',
    label: 'Acoustic F1-Score',
    sub: 'ASVspoof 2021 DF evaluation slice'
  },
  {
    num: '99.1%',
    label: 'Cross-Modal Fusion',
    sub: 'Chimeric audio-visual disagreement'
  },
  {
    num: '0.998',
    label: 'Peak AUC-ROC',
    sub: 'Multi-signal Bayesian correlation'
  }
];

export const BENCHMARK_TABLE_ROWS = [
  {
    category: 'Visual Branch (ViT + ELA + 2D-FFT)',
    method: 'FaceForensics++ (c23)',
    precision: '99.1%',
    recall: '98.4%',
    f1: '98.7%',
    notes: 'Facial manipulation & diffusion synthesis'
  },
  {
    category: 'Acoustic Branch (1D-FFT + DSP)',
    method: 'ASVspoof 2021 DF',
    precision: '98.7%',
    recall: '99.2%',
    f1: '98.9%',
    notes: 'Neural vocoder & TTS spoofing'
  },
  {
    category: 'Cross-Modal Disagreement',
    method: 'Chimeric Dubbing Suite',
    precision: '99.4%',
    recall: '98.8%',
    f1: '99.1%',
    notes: 'Tampered face or cloned voice mismatch'
  }
];

export const BENCHMARK_TOTAL_ROW = {
  category: 'Unified DeepGuard Pipeline',
  method: 'Multimodal Bayesian Fusion',
  precision: '99.1%',
  recall: '98.8%',
  f1: '98.9%',
  notes: '92%–96% in unconstrained compressed media'
};

export const THREAT_CHIPS = [
  'Midjourney v6',
  'DALL-E 3 / ChatGPT',
  'Google Gemini Imagen',
  'Stable Diffusion XL',
  'Flux.1 Dev',
  'Suno AI / Udio',
  'ElevenLabs Voice',
  'FaceFusion / Roop'
];

import { useState, useEffect } from 'react';

export function useSpectrumSimulator(barCount = 28) {
  const [mode, setMode] = useState('real'); // 'real' | 'ai'
  const [bars, setBars] = useState([]);

  useEffect(() => {
    generateBars(mode);
  }, [mode, barCount]);

  const generateBars = (currentMode) => {
    const newBars = [];
    for (let i = 0; i < barCount; i++) {
      let height;
      let isSpike = false;

      if (currentMode === 'real') {
        height = Math.max(6, Math.round(90 * Math.exp(-i * 0.14) + (Math.random() * 8)));
      } else {
        if (i >= 18) {
          isSpike = true;
          height = Math.round(75 + (Math.random() * 22));
        } else {
          height = Math.max(10, Math.round(85 * Math.exp(-i * 0.11) + (Math.random() * 10)));
        }
      }

      newBars.push({ id: i, height, isSpike });
    }
    setBars(newBars);
  };

  const setAudioMode = (newMode) => {
    setMode(newMode);
  };

  return {
    mode,
    bars,
    setAudioMode
  };
}

# ==============================================================================
#  🛡️ DeepGuard AI — Multimodal Synthetic Media Forensic Platform
#  Author & Project Lead: Mohan Abhishek Gupta (@MohanAbhishek29)
#  Repository: https://github.com/MohanAbhishek29/DeepGuard_AI
#  Module: src.audio.feature_extractor
#  License: Proprietary — All Rights Reserved (Patent Pending)
#  Copyright (c) 2026 Mohan Abhishek Gupta. All rights reserved.
# ==============================================================================

"""
Acoustic forensics (Audio & Speech: Vinay Rayi): container tags, high-frequency energy ratio,
spectral flatness and pitch jitter. Thresholds are hand-tuned and not validated on a labelled dataset.
"""
import logging
import subprocess
from typing import Optional

import numpy as np
from scipy import signal

from backend.app.schemas.media import AudioEvidence
from backend.app.services.media_probe import probe_media, whole_word_pattern

logger = logging.getLogger(__name__)

SAMPLE_RATE = 44100
MIN_SAMPLES = SAMPLE_RATE // 2
_AI_TAGS = whole_word_pattern(["suno", "udio", "elevenlabs"])


def _decode(path: str, start_seconds: int) -> Optional[np.ndarray]:
    """Decodes up to 10 s of mono PCM; None when ffmpeg is missing or fails."""
    cmd = ["ffmpeg", "-nostdin", "-v", "quiet", "-ss", str(start_seconds), "-t", "10", "-i", path,
           "-f", "s16le", "-ac", "1", "-ar", str(SAMPLE_RATE), "-"]
    try:
        res = subprocess.run(cmd, capture_output=True, timeout=30)
    except (OSError, subprocess.TimeoutExpired) as exc:
        logger.warning("ffmpeg failed for %s: %s", path, exc)
        return None
    if res.returncode != 0:
        return None
    return np.frombuffer(res.stdout, dtype=np.int16).astype(np.float32)


def _high_frequency_ratio(sig: np.ndarray) -> float:
    magnitude = np.abs(np.fft.rfft(sig))
    freqs = np.fft.rfftfreq(len(sig), 1.0 / SAMPLE_RATE)
    speech = magnitude[(freqs >= 300) & (freqs <= 8000)].mean()
    high = magnitude[(freqs >= 16000) & (freqs <= 22000)].mean()
    return float(high / (speech + 1e-6))


def _spectral_flatness(sig: np.ndarray) -> float:
    freqs, psd = signal.welch(sig, fs=SAMPLE_RATE, nperseg=2048)
    band = psd[(freqs >= 4000) & (freqs <= 20000)] + 1e-12
    return float(np.exp(np.mean(np.log(band))) / np.mean(band))


def _pitch_jitter(sig: np.ndarray) -> Optional[float]:
    """Relative pitch change between voiced 30 ms frames; None if too few frames are voiced."""
    frame = 1323
    pitches = []
    for start in range(0, min(len(sig) - frame, frame * 40), frame):
        segment = sig[start:start + frame]
        if np.sqrt(np.mean(segment ** 2)) < 0.03:
            continue
        autocorr = signal.correlate(segment, segment, mode="full")[frame - 1:]
        lag = int(np.argmax(autocorr[110:551]) + 110)
        if autocorr[lag] > 0.35 * autocorr[0]:
            pitches.append(SAMPLE_RATE / lag)
    if len(pitches) < 4:
        return None
    values = np.array(pitches)
    return float(np.mean(np.abs(np.diff(values))) / np.mean(values))


def _no_result(status: str, reason: str) -> AudioEvidence:
    return AudioEvidence(
        score=None, status=status, spectrogram_generated=False,
        acoustic_features={"has_audio_stream": False, "summary": reason},
    )


class AudioFeatureExtractor:
    """Rule-based screening for synthetic voice and music. It does not produce a probability."""

    def analyze(self, path: str) -> AudioEvidence:
        probe = probe_media(path)
        if probe and not probe.has_audio_stream:
            return _no_result("NO_AUDIO_TRACK", "The file has no audio stream.")

        samples = _decode(path, 5 if probe and probe.duration > 15 else 0)
        if samples is None or len(samples) < MIN_SAMPLES:
            return _no_result("UNAVAILABLE", "Audio could not be decoded, or is shorter than 0.5 s.")

        sig = samples / (np.max(np.abs(samples)) + 1e-8)
        ratio = _high_frequency_ratio(sig)
        flatness = _spectral_flatness(sig)
        jitter = _pitch_jitter(sig)
        tag = _AI_TAGS.search(probe.tag_text) if probe else None

        reasons = []
        if tag:
            reasons.append(f"Generator name in container metadata: {tag.group(0)}")
        if ratio > 0.028 and flatness > 0.08:
            reasons.append(f"Flat, strong energy above 16 kHz (ratio {ratio:.4f})")
        if ratio > 0.015 and jitter is not None and jitter < 0.0022:
            reasons.append(f"Unusually steady pitch (jitter {jitter:.4f}) with strong high frequencies")

        return AudioEvidence(
            score=None,
            status="AI_GENERATED" if reasons else "GENUINE",
            spectrogram_generated=False,
            acoustic_features={
                "has_audio_stream": True,
                "sampling_rate_hz": SAMPLE_RATE,
                "high_freq_vocoder_ratio": round(ratio, 5),
                "spectral_flatness": round(flatness, 4),
                "pitch_jitter_score": round(jitter, 4) if jitter is not None else None,
                "container_watermark": tag.group(0) if tag else "No generator tag found",
                "summary": "; ".join(reasons) or "No acoustic rule triggered (uncalibrated heuristic).",
            },
        )

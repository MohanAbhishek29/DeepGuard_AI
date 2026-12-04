# ==============================================================================
#  🛡️ DeepGuard AI — Multimodal Synthetic Media Forensic Platform
#  Author & Project Lead: Mohan Abhishek Gupta (@MohanAbhishek29)
#  Repository: https://github.com/MohanAbhishek29/DeepGuard_AI
#  Module: backend.app.services.video_analysis
#  License: Proprietary — All Rights Reserved (Patent Pending)
#  Copyright (c) 2026 Mohan Abhishek Gupta. All rights reserved.
# ==============================================================================

"""
Video forensics: container tags, face seam and jitter measurements, and ViT on keyframes.
Thresholds are hand-tuned and have not been validated on a labelled dataset.
"""
import logging
from typing import List

from backend.app.schemas.media import VisionEvidence
from backend.app.services import vit
from backend.app.services.media_probe import probe_media, whole_word_pattern

logger = logging.getLogger(__name__)

SAMPLED_FRAMES = 14
KEYFRAME_POSITIONS = (0.25, 0.50, 0.75)
_AI_TAGS = whole_word_pattern(
    ["runway", "pika", "sora", "veo", "kling", "genai", "deepfake", "facefusion", "roop", "simswap"]
)


def _unavailable(reason: str) -> VisionEvidence:
    return VisionEvidence(
        score=None, status="UNAVAILABLE", total_frames_analyzed=0, suspicious_frames_detected=0,
        face_detected=False, artifacts=[reason],
    )


def _sample_video(path: str):
    """Returns (fps, per-frame measurements, keyframe ViT probabilities)."""
    import cv2
    import numpy as np
    from PIL import Image

    from backend.app.services.pixel_signals import fft_high_low_ratio, laplacian_variance, largest_face

    data = {"lap": [], "fft": [], "face_lap": [], "seam": [], "jitter": []}
    keyframe_scores: List[float] = []
    cap = cv2.VideoCapture(path)
    try:
        if not cap.isOpened():
            return 0.0, data, keyframe_scores
        count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        fps = cap.get(cv2.CAP_PROP_FPS) or 25.0
        previous_face = None

        step = max(1, count // SAMPLED_FRAMES)
        for index in range(0, min(count, SAMPLED_FRAMES * step), step):
            cap.set(cv2.CAP_PROP_POS_FRAMES, index)
            ok, frame = cap.read()
            if not ok:
                continue
            small_gray = cv2.cvtColor(cv2.resize(frame, (256, 256)), cv2.COLOR_BGR2GRAY)
            data["lap"].append(laplacian_variance(small_gray))
            data["fft"].append(fft_high_low_ratio(small_gray))

            face = largest_face(cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY))
            if face:
                pixels, face_lap, seam = face
                data["face_lap"].append(face_lap)
                data["seam"].append(seam)
                resized = cv2.resize(pixels, (128, 128)).astype(float)
                if previous_face is not None:
                    data["jitter"].append(float(np.mean(np.abs(resized - previous_face))))
                previous_face = resized

        if count > 0 and vit.is_available():
            for index in sorted({min(count - 1, int(count * p)) for p in KEYFRAME_POSITIONS}):
                cap.set(cv2.CAP_PROP_POS_FRAMES, index)
                ok, frame = cap.read()
                if ok:
                    score = vit.synthetic_probability(Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)))
                    if score is not None:
                        keyframe_scores.append(score)
        return fps, data, keyframe_scores
    finally:
        cap.release()


def analyze_video(path: str) -> VisionEvidence:
    import numpy as np

    try:
        fps, data, vit_scores = _sample_video(path)
    except Exception as exc:
        logger.warning("Frame analysis failed for %s: %s", path, exc)
        return _unavailable("Video frames could not be analysed.")
    frames = len(data["lap"])
    if frames == 0:
        return _unavailable("No video frames could be decoded.")

    avg_lap = float(np.mean(data["lap"]))
    avg_fft = float(np.mean(data["fft"]))
    faces = len(data["seam"])
    has_face = faces > 0
    avg_face_lap = float(np.mean(data["face_lap"])) if has_face else None
    # 75th percentile, so one noisy frame cannot flag a real video.
    seam = float(np.percentile(data["seam"], 75)) if has_face else None
    jitter = float(np.median(data["jitter"])) if data["jitter"] else None
    avg_vit = float(np.mean(vit_scores)) if vit_scores else None
    max_vit = float(np.max(vit_scores)) if vit_scores else None

    probe = probe_media(path)
    ai_tag = _AI_TAGS.search(probe.tag_text) if probe else None

    seam_anomaly = faces >= 2 and seam > 1.90
    jitter_anomaly = len(data["jitter"]) >= 3 and jitter > 24.0
    smooth_face = faces >= 2 and avg_face_lap < 22.0 and (avg_vit or 0.0) >= 0.45
    vit_flag = avg_vit is not None and (
        avg_vit >= 0.72
        or max_vit >= 0.85
        or (avg_vit >= 0.52 and (avg_lap < 35.0 or (has_face and avg_face_lap < 35.0) or (has_face and seam > 1.65)))
    )
    blank_render = not has_face and avg_lap < 18.0 and avg_fft > 1.25 and (avg_vit or 0.0) >= 0.40
    # Non-integer frame rate with calm, clean faces is treated as a camera recording.
    looks_like_camera = (
        abs(fps - round(fps)) > 0.003
        and (seam is None or seam <= 1.55)
        and (jitter is None or jitter <= 16.0)
        and not ai_tag
        and (max_vit or 0.0) < 0.72
    )
    synthetic = not looks_like_camera and bool(
        ai_tag or vit_flag or seam_anomaly or (jitter_anomaly and smooth_face) or blank_render
    )

    artifacts = []
    if synthetic:
        status = "AI_GENERATED"
        if vit_flag:
            artifacts.append(f"ViT on keyframes: average {avg_vit * 100:.1f}%, peak {max_vit * 100:.1f}% AI probability")
        if ai_tag:
            artifacts.append(f"Generator name in container metadata: {ai_tag.group(0)}")
        if seam_anomaly:
            artifacts.append(f"Face boundary sharpness mismatch (75th percentile seam ratio {seam:.2f} > 1.90)")
        if jitter_anomaly:
            artifacts.append(f"Face changes sharply between sampled frames (median delta {jitter:.1f} > 24.0)")
        if smooth_face:
            artifacts.append(f"Unusually smooth facial texture (Laplacian {avg_face_lap:.0f} < 22)")
        if blank_render:
            artifacts.append(f"Smooth, face-less frames with unusual spectrum (FFT ratio {avg_fft:.2f})")
    elif avg_vit is None:
        status = "INCONCLUSIVE"
        artifacts.append("No rule triggered, but the ViT classifier is not available.")
    else:
        status = "GENUINE"
        artifacts.append(f"No rule triggered; ViT average {avg_vit * 100:.1f}% AI probability on keyframes")

    # A number is reported only when it is the model's own output and agrees with the verdict.
    score = None
    if avg_vit is not None and (vit_flag if synthetic else status == "GENUINE"):
        score = round(avg_vit, 2)

    diagnostics = {
        "frames_sampled": frames,
        "face_detected": has_face,
        "face_seam_ratio": f"{seam:.2f}x" if has_face else "N/A (no face)",
        "frame_rate_fps": f"{fps:.2f} FPS",
        "camera_sensor_noise": f"Laplacian {avg_lap:.1f}",
        "spatial_fft_ratio": f"{avg_fft:.2f}",
        "neural_vit_video": (
            f"{avg_vit * 100:.1f}% ({len(vit_scores)} keyframes)" if vit_scores else "Model not available"
        ),
    }

    return VisionEvidence(
        score=score,
        status=status,
        total_frames_analyzed=frames,
        suspicious_frames_detected=sum(s >= 0.5 for s in vit_scores),
        face_detected=has_face,
        artifacts=artifacts,
        diagnostic_metrics=diagnostics,
    )

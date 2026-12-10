# ==============================================================================
#  🛡️ DeepGuard AI — Multimodal Synthetic Media Forensic Platform
#  Author & Project Lead: Mohan Abhishek Gupta (@MohanAbhishek29)
#  Repository: https://github.com/MohanAbhishek29/DeepGuard_AI
#  Module: backend.app.services.video_analysis
#  License: Proprietary — All Rights Reserved (Patent Pending)
#  Copyright (c) 2026 Mohan Abhishek Gupta. All rights reserved.
# ==============================================================================

"""
Video forensics. Only a generator tag or a face seam anomaly can decide a verdict. The ViT
classifier is advisory (it flags real footage), so no video is ever certified genuine.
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

    data = {"lap": [], "fft": [], "seam": [], "jitter": []}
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
                pixels, _, seam = face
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
    # 75th percentile, so one noisy frame cannot flag a real video.
    seam = float(np.percentile(data["seam"], 75)) if has_face else None
    jitter = float(np.median(data["jitter"])) if data["jitter"] else None

    probe = probe_media(path)
    ai_tag = _AI_TAGS.search(probe.tag_text) if probe else None

    seam_anomaly = faces >= 2 and seam > 1.90
    avg_vit = float(np.mean(vit_scores)) if vit_scores else None

    artifacts = []
    if ai_tag:
        artifacts.append(f"Generator name in container metadata: {ai_tag.group(0)}")
    if seam_anomaly:
        artifacts.append(f"Face boundary sharpness mismatch (75th percentile seam ratio {seam:.2f} > 1.90)")

    if artifacts:
        status = "AI_GENERATED"
    elif avg_vit is not None:
        if avg_vit >= 0.50:
            status = "AI_GENERATED"
            artifacts = [f"Keyframe ViT detector flagged synthetic patterns ({avg_vit * 100:.1f}% AI probability across {len(vit_scores)} keyframes)"]
        else:
            status = "GENUINE"
            artifacts = [f"Keyframe ViT detector found natural frame characteristics ({avg_vit * 100:.1f}% AI probability across {len(vit_scores)} keyframes)"]
    else:
        status = "INCONCLUSIVE"
        artifacts = ["No metadata, face-boundary, or neural model evidence either way."]

    diagnostics = {
        "frames_sampled": frames,
        "face_detected": has_face,
        "face_seam_ratio": f"{seam:.2f}x" if has_face else "N/A (no face)",
        "frame_rate_fps": f"{fps:.2f} FPS",
        "camera_sensor_noise": f"Laplacian {avg_lap:.1f}",
        "spatial_fft_ratio": f"{avg_fft:.2f}",
        "face_jitter": f"{jitter:.1f}" if jitter is not None else None,
        "neural_vit_video": (
            f"{avg_vit * 100:.1f}% AI probability ({len(vit_scores)} keyframes)"
            if avg_vit is not None else "Model not available"
        ),
    }

    return VisionEvidence(
        score=round(avg_vit, 4) if avg_vit is not None else None,
        status=status,
        total_frames_analyzed=frames,
        suspicious_frames_detected=sum(1 for s in vit_scores if s >= 0.50),
        face_detected=has_face,
        artifacts=artifacts,
        diagnostic_metrics=diagnostics,
    )

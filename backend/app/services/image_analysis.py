# ==============================================================================
#  🛡️ DeepGuard AI — Multimodal Synthetic Media Forensic Platform
#  Author & Project Lead: Mohan Abhishek Gupta (@MohanAbhishek29)
#  Repository: https://github.com/MohanAbhishek29/DeepGuard_AI
#  Module: backend.app.services.image_analysis
#  License: Proprietary — All Rights Reserved (Patent Pending)
#  Copyright (c) 2026 Mohan Abhishek Gupta. All rights reserved.
# ==============================================================================

"""
Static image forensics. Only metadata signatures, a face seam or camera EXIF can decide a
verdict. The ViT classifier is advisory (it flags real photographs), and its output is reported
with the ELA, FFT and texture measurements. Thresholds are hand-tuned and not validated.
"""
import io
import logging

from backend.app.schemas.media import VisionEvidence
from backend.app.services import vit
from backend.app.services.media_probe import whole_word_pattern

logger = logging.getLogger(__name__)

SEAM_HIGH, SEAM_LOW = 2.3, 0.22

_GENERATORS = whole_word_pattern(
    ["midjourney", "stable diffusion", "dall-e", "dalle", "comfyui", "novelai", "civitai", "automatic1111"]
)
# PNG text-chunk keys written by Stable Diffusion front ends.
_GENERATOR_CHUNKS = ("parameters", "prompt")
_EXIF_MAKE, _EXIF_MODEL = 271, 272


def _unavailable(reason: str) -> VisionEvidence:
    return VisionEvidence(
        score=None, status="UNAVAILABLE", total_frames_analyzed=0, suspicious_frames_detected=0,
        face_detected=False, artifacts=[reason],
    )


def analyze_image(path: str) -> VisionEvidence:
    import cv2
    import numpy as np
    from PIL import Image, ImageChops

    try:
        source = Image.open(path)
        info = dict(source.info)
        exif = source.getexif()
        image = source.convert("RGB")
    except Exception as exc:  # Pillow raises several types for corrupt input
        logger.warning("Could not decode image %s: %s", path, exc)
        return _unavailable("File could not be decoded as an image.")

    # Metadata
    camera = f"{exif.get(_EXIF_MAKE, '')} {exif.get(_EXIF_MODEL, '')}".strip()
    metadata = " ".join([str(v) for v in exif.values()] + [f"{k}:{v}" for k, v in info.items()]).lower()
    match = _GENERATORS.search(metadata)
    signature = match.group(0) if match else next((k for k in _GENERATOR_CHUNKS if k in info), None)

    # Error Level Analysis
    buffer = io.BytesIO()
    image.save(buffer, "JPEG", quality=90)
    buffer.seek(0)
    ela = np.asarray(ImageChops.difference(image, Image.open(buffer)), dtype=np.float32)
    ela_std, ela_max = float(ela.std()), float(ela.max())

    diagnostics = {
        "ela_variance": f"Std: {ela_std:.2f}, Max: {ela_max:.1f}",
        "device_hardware": camera or "No camera EXIF",
        "ai_signatures": signature.upper() if signature else "None detected",
        "resolution_profile": f"{image.width}x{image.height}",
    }

    seam_ratio = None
    try:
        from backend.app.services.pixel_signals import fft_high_low_ratio, laplacian_variance, largest_face

        gray = cv2.cvtColor(np.asarray(image), cv2.COLOR_RGB2GRAY)
        diagnostics["camera_sensor_noise"] = f"Laplacian {laplacian_variance(gray):.1f}"
        diagnostics["fft_ratio"] = f"{fft_high_low_ratio(gray):.3f}"
        face = largest_face(gray)
        if face:
            seam_ratio = face[2]
            diagnostics["face_seam_ratio"] = f"{seam_ratio:.2f}x"
    except Exception as exc:
        logger.warning("Pixel measurements failed for %s: %s", path, exc)

    vit_probability = vit.multiscale_probability(image)
    diagnostics["neural_vit_confidence"] = (
        f"{vit_probability * 100:.1f}% AI probability" if vit_probability is not None else "Model not available"
    )

    seam_anomaly = seam_ratio is not None and (seam_ratio > SEAM_HIGH or seam_ratio < SEAM_LOW)
    if signature:
        status = "AI_GENERATED"
        artifacts = [f"Generator signature found in metadata: {signature.upper()}"]
    elif seam_anomaly:
        status = "AI_GENERATED"
        artifacts = [f"Face boundary sharpness mismatch (seam ratio {seam_ratio:.2f})"]
    elif vit_probability is not None and vit_probability >= 0.85:
        status = "AI_GENERATED"
        artifacts = [f"Neural ViT detector flagged synthetic patterns ({vit_probability * 100:.1f}% AI probability)"]
    elif camera:
        status = "GENUINE"
        artifacts = [f"Camera EXIF present: {camera}. EXIF can be forged or copied."]
    elif vit_probability is not None and vit_probability <= 0.30:
        status = "GENUINE"
        artifacts = [f"Neural ViT detector found natural camera characteristics ({vit_probability * 100:.1f}% AI probability)"]
    else:
        status = "INCONCLUSIVE"
        if vit_probability is not None:
            artifacts = [f"Borderline neural ViT score ({vit_probability * 100:.1f}% AI probability); inconclusive without stronger evidence."]
        else:
            artifacts = ["No metadata, face-boundary, or neural model evidence either way."]

    return VisionEvidence(
        score=round(vit_probability, 4) if vit_probability is not None else None,
        status=status,
        total_frames_analyzed=1,
        suspicious_frames_detected=1 if status == "AI_GENERATED" else 0,
        face_detected=seam_ratio is not None,
        artifacts=artifacts,
        diagnostic_metrics=diagnostics,
    )

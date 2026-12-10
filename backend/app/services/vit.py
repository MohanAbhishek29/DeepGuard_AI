# ==============================================================================
#  🛡️ DeepGuard AI — Multimodal Synthetic Media Forensic Platform
#  Author & Project Lead: Mohan Abhishek Gupta (@MohanAbhishek29)
#  Repository: https://github.com/MohanAbhishek29/DeepGuard_AI
#  Module: backend.app.services.vit
#  License: Proprietary — All Rights Reserved (Patent Pending)
#  Copyright (c) 2026 Mohan Abhishek Gupta. All rights reserved.
# ==============================================================================

"""Local Vision Transformer AI-image classifier. Weights are fetched by scripts/download_weights.py."""
import logging
import os
from functools import lru_cache
from typing import Optional

logger = logging.getLogger(__name__)

MODEL_ID = "Ateeqq/ai-vs-human-image-detector"
_SYNTHETIC_LABELS = {"fake", "ai", "synthetic", "generated", "artificial"}


@lru_cache(maxsize=1)
def _load():
    """Returns (processor, model, synthetic_class_index), or None when unavailable."""
    os.environ["USE_TF"] = "0"
    try:
        from transformers import AutoImageProcessor, AutoModelForImageClassification

        processor = AutoImageProcessor.from_pretrained(MODEL_ID, local_files_only=True, use_fast=False)
        model = AutoModelForImageClassification.from_pretrained(MODEL_ID, local_files_only=True)
        model.eval()
    except Exception as exc:  # transformers raises many unrelated types here
        logger.warning("ViT detector unavailable (%s). Run: python scripts/download_weights.py", exc)
        return None

    index = 1
    for idx, label in model.config.id2label.items():
        if _SYNTHETIC_LABELS & set(str(label).lower().replace("-", " ").replace("_", " ").split()):
            index = int(idx)
    return processor, model, index


def is_available() -> bool:
    return _load() is not None


def synthetic_probability(pil_image) -> Optional[float]:
    """Probability in [0, 1] that the image is AI-generated, or None if the model cannot run."""
    loaded = _load()
    if loaded is None:
        return None
    processor, model, index = loaded
    try:
        import torch

        with torch.no_grad():
            logits = model(**processor(images=pil_image, return_tensors="pt")).logits
        return float(torch.softmax(logits, dim=-1)[0, index].item())
    except Exception as exc:
        logger.warning("ViT inference failed: %s", exc)
        return None


def multiscale_probability(pil_image) -> Optional[float]:
    """Test-time augmentation over the full frame, an 80% centre crop and an upscaled copy."""
    from PIL import Image

    width, height = pil_image.size
    crop_w, crop_h = int(width * 0.8), int(height * 0.8)
    left, top = (width - crop_w) // 2, (height - crop_h) // 2
    variants = [
        pil_image,
        pil_image.crop((left, top, left + crop_w, top + crop_h)),
        pil_image.resize((min(width * 2, 1024), min(height * 2, 1024)), Image.LANCZOS),
    ]
    scores = [s for s in (synthetic_probability(v) for v in variants) if s is not None]
    if not scores:
        return None
    return 0.4 * max(scores) + 0.6 * (sum(scores) / len(scores))

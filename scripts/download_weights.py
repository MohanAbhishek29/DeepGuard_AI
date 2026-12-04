"""Downloads the Vision Transformer weights the backend loads offline."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from transformers import AutoImageProcessor, AutoModelForImageClassification

from backend.app.services.vit import MODEL_ID

if __name__ == "__main__":
    AutoImageProcessor.from_pretrained(MODEL_ID, use_fast=False)
    AutoModelForImageClassification.from_pretrained(MODEL_ID)
    print(f"Cached {MODEL_ID}")

# ==============================================================================
#  🛡️ DeepGuard AI — Multimodal Synthetic Media Forensic Platform
#  Author & Project Lead: Mohan Abhishek Gupta (@MohanAbhishek29)
#  Repository: https://github.com/MohanAbhishek29/DeepGuard_AI
#  Module: src.speech.transcriber
#  License: Proprietary — All Rights Reserved (Patent Pending)
#  Copyright (c) 2026 Mohan Abhishek Gupta. All rights reserved.
# ==============================================================================

"""Speech transcription with OpenAI Whisper (Speech: Vinay Rayi). Reports nothing when Whisper cannot run."""
import logging
from functools import lru_cache

from backend.app.schemas.media import SpeechEvidence

logger = logging.getLogger(__name__)


@lru_cache(maxsize=2)
def _load_model(size: str):
    import whisper  # optional: pip install openai-whisper

    return whisper.load_model(size)


class SpeechTranscriber:
    def __init__(self, model_size: str = "base"):
        self.model_size = model_size

    def transcribe(self, path: str) -> SpeechEvidence:
        try:
            result = _load_model(self.model_size).transcribe(path)
        except ImportError:
            return SpeechEvidence(status="UNAVAILABLE")
        except Exception as exc:  # decode and model errors surface as assorted types
            logger.warning("Transcription failed for %s: %s", path, exc)
            return SpeechEvidence(status="UNAVAILABLE")
        text = result.get("text", "").strip()
        return SpeechEvidence(
            transcript=text,
            status="SUPPORTING_INFO",
            language_detected=result.get("language", "unknown"),
            word_count=len(text.split()),
        )

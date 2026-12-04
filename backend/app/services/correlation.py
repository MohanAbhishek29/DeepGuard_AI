# ==============================================================================
#  🛡️ DeepGuard AI — Multimodal Synthetic Media Forensic Platform
#  Author & Project Lead: Mohan Abhishek Gupta (@MohanAbhishek29)
#  Repository: https://github.com/MohanAbhishek29/DeepGuard_AI
#  Module: backend.app.services.correlation
#  License: Proprietary — All Rights Reserved (Patent Pending)
#  Copyright (c) 2026 Mohan Abhishek Gupta. All rights reserved.
# ==============================================================================

"""
Cross-modal correlation. A modality that did not reach a decision never counts as genuine.
Confidence is reported only when a model produced a probability.
"""
from typing import Optional

from backend.app.schemas.media import AudioEvidence, CrossModalCorrelation, VisionEvidence

SYNTHETIC, GENUINE, INCONCLUSIVE = "SYNTHETIC", "GENUINE", "INCONCLUSIVE"


def _classify(status: str) -> str:
    return {"AI_GENERATED": SYNTHETIC, "GENUINE": GENUINE}.get(status, INCONCLUSIVE)


def _confidence(classification: str, score: Optional[float]) -> Optional[float]:
    if score is None or classification == INCONCLUSIVE:
        return None
    return round(score if classification == SYNTHETIC else 1.0 - score, 2)


def _result(classification, verdict, reason, score=None, disagreement=False) -> CrossModalCorrelation:
    return CrossModalCorrelation(
        classification=classification,
        overall_verdict=verdict,
        disagreement_detected=disagreement,
        disagreement_reason=reason,
        confidence_score=_confidence(classification, score),
    )


def _single(evidence, verdicts, score) -> CrossModalCorrelation:
    classification = _classify(evidence.status)
    reasons = getattr(evidence, "artifacts", None) or [evidence.acoustic_features.get("summary", "")]
    return _result(classification, verdicts[classification], " ".join(r for r in reasons if r), score)


def correlate_image(vision: VisionEvidence) -> CrossModalCorrelation:
    return _single(vision, {
        SYNTHETIC: "AI GENERATED IMAGE DETECTED",
        GENUINE: "GENUINE CAMERA PHOTO",
        INCONCLUSIVE: "INCONCLUSIVE — IMAGE COULD NOT BE VERIFIED",
    }, vision.score)


def correlate_audio(audio: AudioEvidence) -> CrossModalCorrelation:
    return _single(audio, {
        SYNTHETIC: "AI GENERATED AUDIO DETECTED",
        GENUINE: "NO SYNTHETIC AUDIO SIGNS DETECTED",
        INCONCLUSIVE: "INCONCLUSIVE — AUDIO COULD NOT BE ANALYSED",
    }, audio.score)


def correlate_video(vision: VisionEvidence, audio: AudioEvidence) -> CrossModalCorrelation:
    visual = _classify(vision.status)

    if audio.status == "NO_AUDIO_TRACK":
        verdict = {
            SYNTHETIC: "AI GENERATED VIDEO DETECTED",
            GENUINE: "GENUINE CAMERA VIDEO",
            INCONCLUSIVE: "INCONCLUSIVE — VIDEO COULD NOT BE VERIFIED",
        }[visual]
        return _result(visual, verdict, " ".join(vision.artifacts) + " (No audio track.)", vision.score)

    acoustic = _classify(audio.status)
    detail = " ".join(vision.artifacts + [audio.acoustic_features.get("summary", "")]).strip()
    both_decided = INCONCLUSIVE not in (visual, acoustic)

    if visual == SYNTHETIC and acoustic == SYNTHETIC:
        return _result(SYNTHETIC, "FULLY AI GENERATED — BOTH VISUAL AND AUDIO", detail, vision.score)
    if visual == SYNTHETIC:
        verdict = "VISUAL DEEPFAKE — GENUINE VOICE" if both_decided else "AI GENERATED VIDEO DETECTED"
        return _result(SYNTHETIC, verdict, detail, vision.score, disagreement=both_decided)
    if acoustic == SYNTHETIC:
        verdict = "AI CLONED VOICE — GENUINE VIDEO" if both_decided else "AI GENERATED AUDIO TRACK DETECTED"
        return _result(SYNTHETIC, verdict, detail, disagreement=both_decided)
    if both_decided:
        return _result(GENUINE, "NO SIGNS OF MANIPULATION DETECTED", detail, vision.score)
    return _result(INCONCLUSIVE, "INCONCLUSIVE — VIDEO COULD NOT BE VERIFIED", detail)

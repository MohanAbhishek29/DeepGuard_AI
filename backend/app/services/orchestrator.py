# ==============================================================================
#  🛡️ DeepGuard AI — Multimodal Synthetic Media Forensic Platform
#  Author & Project Lead: Mohan Abhishek Gupta (@MohanAbhishek29)
#  Repository: https://github.com/MohanAbhishek29/DeepGuard_AI
#  Module: backend.app.services.orchestrator
#  License: Proprietary — All Rights Reserved (Patent Pending)
#  Copyright (c) 2026 Mohan Abhishek Gupta. All rights reserved.
# ==============================================================================

import datetime
import logging
import time
import uuid
from typing import Any, Dict, List, Optional

from backend.app.core.storage import storage_manager
from backend.app.schemas.media import (
    AnalysisResultResponse,
    ForensicAuditReport,
    JobSummary,
)
from backend.app.services.correlation import correlate_audio, correlate_image, correlate_video
from backend.app.services.image_analysis import analyze_image
from backend.app.services.video_analysis import analyze_video
from src.audio.feature_extractor import AudioFeatureExtractor
from src.speech.transcriber import SpeechTranscriber

logger = logging.getLogger(__name__)

AUDIO_EXTENSIONS = {"mp3", "wav", "flac", "aac", "ogg", "m4a"}
VIDEO_EXTENSIONS = {"mp4", "avi", "mov", "mkv", "webm"}
IMAGE_EXTENSIONS = {"jpg", "jpeg", "png", "webp", "bmp", "tiff"}


def utcnow() -> datetime.datetime:
    return datetime.datetime.now(datetime.timezone.utc)


class PipelineOrchestrator:
    """
    Central Orchestrator for DeepGuard AI Multimodal Detection.
    Coordinates Vision, Audio, and Speech pipelines and computes Cross-Modal Correlation.
    Designed by Mohan Abhishek Gupta (Project Lead & Cloud / System Architecture).
    """

    def __init__(self):
        self.jobs: Dict[str, AnalysisResultResponse] = {}
        self.start_time = time.time()
        self.audio = AudioFeatureExtractor()
        self.speech = SpeechTranscriber()

    def create_job(self, file_id: str) -> AnalysisResultResponse:
        job = AnalysisResultResponse(
            job_id=f"dg_job_{uuid.uuid4().hex[:10]}",
            file_id=file_id,
            status="PENDING",
            created_at=utcnow(),
        )
        self.jobs[job.job_id] = job
        return job

    def execute_analysis(self, job_id: str, file_id: str) -> AnalysisResultResponse:
        """Runs the branches that apply to the media type, then correlates them."""
        job = self.jobs[job_id]
        job.status = "PROCESSING"
        try:
            path = storage_manager.get_local_path(file_id)
            ext = file_id.rsplit(".", 1)[-1].lower()
            if ext in IMAGE_EXTENSIONS:
                job.vision = analyze_image(path)
                job.cross_modal = correlate_image(job.vision)
            else:
                if ext not in AUDIO_EXTENSIONS:
                    job.vision = analyze_video(path)
                job.audio = self.audio.analyze(path)
                if job.audio.status not in ("NO_AUDIO_TRACK", "UNAVAILABLE"):
                    job.speech = self.speech.transcribe(path)
                job.cross_modal = (
                    correlate_video(job.vision, job.audio) if job.vision else correlate_audio(job.audio)
                )
        except Exception:
            job.status = "FAILED"
            logger.exception("Analysis failed for %s", file_id)
            raise
        job.status = "COMPLETED"
        job.completed_at = utcnow()
        return job

    def get_job(self, job_id: str) -> Optional[AnalysisResultResponse]:
        return self.jobs.get(job_id)

    def list_jobs(self, limit: int = 50) -> List[JobSummary]:
        """Returns recent analysis jobs summary."""
        summaries = []
        for job in list(self.jobs.values())[-limit:]:
            summaries.append(
                JobSummary(
                    job_id=job.job_id,
                    file_id=job.file_id,
                    status=job.status,
                    overall_verdict=job.cross_modal.overall_verdict if job.cross_modal else None,
                    confidence_score=job.cross_modal.confidence_score if job.cross_modal else None,
                    created_at=job.created_at,
                    completed_at=job.completed_at
                )
            )
        return summaries

    def get_orchestration_stats(self) -> Dict[str, Any]:
        """Returns runtime orchestrator stats for system telemetry."""
        total = len(self.jobs)
        completed = sum(1 for j in self.jobs.values() if j.status == "COMPLETED")
        processing = sum(1 for j in self.jobs.values() if j.status == "PROCESSING")
        pending = sum(1 for j in self.jobs.values() if j.status == "PENDING")

        return {
            "total_jobs": total,
            "completed_jobs": completed,
            "processing_jobs": processing,
            "pending_jobs": pending,
            "uptime_seconds": round(time.time() - self.start_time, 2)
        }

    def generate_audit_report(self, job_id: str) -> Optional[ForensicAuditReport]:
        """Builds a report for a completed job. The SHA-256 identifies the file; the report is not signed."""
        job = self.jobs.get(job_id)
        if not job or job.status != "COMPLETED":
            return None

        correlation = job.cross_modal
        confidence = correlation.confidence_score
        sha256 = storage_manager.compute_file_hash(job.file_id)

        modalities = {
            "vision": {
                "evaluated": job.vision is not None,
                "score": job.vision.score if job.vision else None,
                "status": job.vision.status if job.vision else "BYPASSED",
                "artifacts_identified": job.vision.artifacts if job.vision else [],
            },
            "audio": {
                "evaluated": job.audio is not None,
                "score": job.audio.score if job.audio else None,
                "status": job.audio.status if job.audio else "NOT_EVALUATED",
            },
            "speech": {
                "evaluated": job.speech is not None and job.speech.status != "UNAVAILABLE",
                "language": job.speech.language_detected if job.speech else None,
                "word_count": job.speech.word_count if job.speech else 0,
            },
        }

        return ForensicAuditReport(
            report_id=f"CERT-{uuid.uuid4().hex[:8].upper()}",
            job_id=job.job_id,
            file_id=job.file_id,
            file_sha256=sha256,
            executive_verdict=correlation.overall_verdict,
            confidence_percentage=None if confidence is None else round(confidence * 100, 2),
            disagreement_analysis={
                "detected": correlation.disagreement_detected,
                "reason": correlation.disagreement_reason,
            },
            modalities_evaluated=modalities,
            timeline_anomalies_count=len(correlation.timeline_events),
            chain_of_custody_status="SHA256_RECORDED" if sha256 else "FILE_NO_LONGER_AVAILABLE",
            generated_at=utcnow(),
        )


orchestrator = PipelineOrchestrator()

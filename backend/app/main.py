# ==============================================================================
#  🛡️ DeepGuard AI — Multimodal Synthetic Media Forensic Platform
#  Author & Project Lead: Mohan Abhishek Gupta (@MohanAbhishek29)
#  Repository: https://github.com/MohanAbhishek29/DeepGuard_AI
#  Module: backend.app.main
#  License: Proprietary — All Rights Reserved (Patent Pending)
#  Copyright (c) 2026 Mohan Abhishek Gupta. All rights reserved.
# ==============================================================================

from fastapi import FastAPI, Request
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from backend.app.core.config import settings
from backend.app.api.v1.router import api_router

app = FastAPI(
    title="DeepGuard AI — Forensic Orchestration & Inspection Engine",
    description="""
    ## Multimodal Synthetic Media & Deepfake Detection Intelligence Platform
    
    Production-grade forensic backend engine designed for real-time artifact inspection across physical optical sensors, ultrasonic neural vocoders, and cross-modal semantic coherence.
    
    ### Core System Capabilities:
    * **Media Ingestion & Streaming**: High-throughput media ingestion with cloud persistence (AWS S3 / Local Hybrid).
    * **Parallel Inspection Engine**: Dispatches parallel extraction to Vision (Laplacian/2D-FFT), Audio (Ultrasonic Vocoder), and Speech (Whisper ASR).
    * **Cross-Modal Disagreement Matrix**: Correlates separate modality signals and highlights chimeric audio-visual tampering.
    * **Forensic Audit & Certificate**: Generates tamper-evident cryptographic reports with SHA-256 verification hashes.
    
    **Architect & Lead:** Mohan Abhishek Gupta
    """,
    version=settings.PROJECT_VERSION,
    openapi_tags=[
        {"name": "System Health", "description": "Core health status and project metadata"},
        {"name": "Media Ingestion", "description": "Endpoints for media validation and cloud storage upload"},
        {"name": "Forensic Analysis & Correlation", "description": "Multimodal analysis dispatch and evidence aggregation"}
    ]
)

# CORS Middleware (Allows Next.js / React Vite localhost dev & production origins cleanly)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include V1 Routers
app.include_router(api_router, prefix=settings.API_V1_STR)

import os
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

frontend_root = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "frontend")
frontend_dist = os.path.join(frontend_root, "dist")
serve_dir = frontend_dist if os.path.exists(frontend_dist) else frontend_root

if os.path.exists(os.path.join(serve_dir, "assets")):
    app.mount("/dashboard/assets", StaticFiles(directory=os.path.join(serve_dir, "assets")), name="frontend-assets")

@app.get("/dashboard", include_in_schema=False)
@app.get("/dashboard/{full_path:path}", include_in_schema=False)
async def serve_spa(full_path: str = ""):
    if os.path.exists(serve_dir):
        candidate = os.path.normpath(os.path.join(serve_dir, full_path))
        if candidate.startswith(os.path.normpath(serve_dir)) and os.path.isfile(candidate):
            return FileResponse(candidate)
        index_file = os.path.join(serve_dir, "index.html")
        if os.path.isfile(index_file):
            return FileResponse(index_file)
    return RedirectResponse(url="/docs", status_code=303)

@app.get("/console", tags=["System Health"], summary="Direct Forensic Console Redirect")
async def console_redirect():
    return RedirectResponse(url="/dashboard/console", status_code=303)

@app.get("/website", tags=["System Health"], summary="Official Product Showcase Website Redirect")
async def website_redirect():
    return RedirectResponse(url="/dashboard/website", status_code=303)

@app.get("/", tags=["System Health"], summary="Root Health Check & Showcase Website Redirect")
async def root(request: Request):
    accept_header = request.headers.get("accept", "")
    if "text/html" in accept_header:
        return RedirectResponse(url="/dashboard/", status_code=303)

    return {
        "status": "online",
        "service": "DeepGuard AI Backend Orchestrator",
        "version": settings.PROJECT_VERSION,
        "group_code": settings.GROUP_CODE,
        "sih_mapping": settings.SIH_PROBLEM_ID,
        "storage_mode": "AWS S3" if settings.USE_S3_STORAGE else "Local Hybrid Storage",
        "console_url": "/dashboard/console",
        "website_url": "/dashboard/website",
        "dashboard_url": "/dashboard/",
        "docs_url": "/docs"
    }

@app.get("/health", tags=["System Health"], summary="Liveness & Readiness Probe")
async def health_check():
    return {
        "status": "healthy",
        "storage_ready": True,
        "vision_subsystem": "ready",
        "audio_subsystem": "ready",
        "speech_subsystem": "ready"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=True)

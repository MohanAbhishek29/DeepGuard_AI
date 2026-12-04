# ==============================================================================
#  🛡️ DeepGuard AI — Multimodal Synthetic Media Forensic Platform
#  Author & Project Lead: Mohan Abhishek Gupta (@MohanAbhishek29)
#  Repository: https://github.com/MohanAbhishek29/DeepGuard_AI
#  Module: backend.app.main
#  License: Proprietary — All Rights Reserved (Patent Pending)
#  Copyright (c) 2026 Mohan Abhishek Gupta. All rights reserved.
# ==============================================================================

import os
import shutil
from importlib.util import find_spec

from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, JSONResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from backend.app.core.config import settings
from backend.app.api.v1.router import api_router
from backend.app.core.storage import InvalidFileId
from backend.app.services import vit

app = FastAPI(
    title="DeepGuard AI — Forensic Orchestration & Inspection Engine",
    description="""
    ## Multimodal Synthetic Media & Deepfake Detection Intelligence Platform
    
    Research prototype that screens images, audio and video for signs of synthetic generation. Verdicts are heuristic and have not been validated on a labelled benchmark.
    
    ### Core System Capabilities:
    * **Media Ingestion & Streaming**: High-throughput media ingestion with cloud persistence (AWS S3 / Local Hybrid).
    * **Inspection Branches**: Vision (ViT, ELA, EXIF, face seam), Audio (spectral heuristics), and Speech (Whisper, optional).
    * **Cross-Modal Disagreement Matrix**: Correlates separate modality signals and reports disagreement between the visual and acoustic branches.
    * **Analysis Report**: Generates reports that record the SHA-256 of the analysed file.
    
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

@app.exception_handler(InvalidFileId)
async def invalid_file_id(request: Request, exc: InvalidFileId):
    return JSONResponse(status_code=404, content={"detail": "Media file not found."})

# Include V1 Routers
app.include_router(api_router, prefix=settings.API_V1_STR)

# Only the built bundle is served; run `npm run build` in frontend/ first.
frontend_dist = os.path.join(
    os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "frontend", "dist"
)

if os.path.isdir(os.path.join(frontend_dist, "assets")):
    app.mount("/dashboard/assets", StaticFiles(directory=os.path.join(frontend_dist, "assets")), name="frontend-assets")

@app.get("/dashboard", include_in_schema=False)
@app.get("/dashboard/{full_path:path}", include_in_schema=False)
async def serve_spa(full_path: str = ""):
    candidate = os.path.realpath(os.path.join(frontend_dist, full_path))
    root_dir = os.path.realpath(frontend_dist)
    if os.path.commonpath([candidate, root_dir]) == root_dir and os.path.isfile(candidate):
        return FileResponse(candidate)
    index_file = os.path.join(frontend_dist, "index.html")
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
    ffmpeg_ready = bool(shutil.which("ffmpeg") and shutil.which("ffprobe"))
    return {
        "status": "healthy",
        "storage_ready": True,
        "vision_subsystem": "rules only (ViT advisory)" if vit.is_available() else "rules only (ViT not downloaded)",
        "audio_subsystem": "ready" if ffmpeg_ready else "unavailable: ffmpeg not found",
        "speech_subsystem": "ready" if find_spec("whisper") else "unavailable: openai-whisper not installed",
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=True)

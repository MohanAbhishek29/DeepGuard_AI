<div align="center">

# 🛡️ DeepGuard AI
### **Multimodal Synthetic Media Screening — Research Prototype**

*Screens images, audio and video for signs of synthetic generation, and says so when the evidence is inconclusive.*

---

[![Python 3.10+](https://img.shields.io/badge/Python-3.10%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110%2B-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.0%2B-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)](https://pytorch.org/)
[![OpenCV](https://img.shields.io/badge/OpenCV-Computer%20Vision-5C3EE8?style=for-the-badge&logo=opencv&logoColor=white)](https://opencv.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![License: Proprietary](https://img.shields.io/badge/License-Proprietary%20%2F%20Patent%20Pending-crimson.svg?style=for-the-badge)](./LICENSE)
[![IP Status: All Rights Reserved](https://img.shields.io/badge/IP-All%20Rights%20Reserved-red.svg?style=for-the-badge)](./LICENSE)

[**How it decides**](#-how-it-decides) • [**Status**](#-project-status) • [**Running it**](#-running-it) • [**API**](#-api) • [**IP & Rights**](#-intellectual-property--proprietary-license)

</div>

---

> [!IMPORTANT]
> ### 🛡️ Intellectual Property, Patent Pending & Anti-Plagiarism Notice
> **DeepGuard AI** is a proprietary multimodal deepfake forensic platform engineered and authored exclusively by **Mohan Abhishek Gupta**.
> * **All Rights Reserved**: This repository is maintained on GitHub strictly for academic peer evaluation, portfolio presentation, and scientific showcase.
> * **Zero Tolerance on Cloning & Plagiarism**: **NO PERMISSION** is granted to copy, clone, fork, redistribute, or submit this codebase or its underlying algorithmic architectures for academic degrees, capstones, student submissions, or commercial products.
> * **Patent & Legal Protection**: The multimodal correlation matrix, ultrasonic vocoder ratio analysis, and optical noise verification algorithms are under active patent claims and protected by international copyright laws. Unauthorized duplication will be met with immediate institutional academic disciplinary and legal copyright enforcement.

---

## 📌 Summary

Most deepfake detectors score a whole file with one opaque number. DeepGuard AI inspects each modality separately and reports when they disagree, for example genuine footage carrying a cloned voice.

> [!NOTE]
> This is a research prototype. Its thresholds are hand-tuned and **have not been validated on a labelled benchmark**, so no accuracy figures are claimed. Treat every verdict as a screening hint, not proof.

## 🔬 How it decides

| Branch | Applies to | Evidence used |
| :--- | :--- | :--- |
| Vision (image) | Images | Generator signature in metadata, face-boundary seam, camera EXIF. ViT, ELA, texture and 2D-FFT values are reported as measurements only. |
| Vision (video) | Video | Container tags and face seam over 14 sampled frames. Jitter and ViT (3 keyframes) are measurements only. |
| Audio | Audio, video | Container tags, energy ratio above 16 kHz, spectral flatness, pitch jitter |
| Speech | Audio, video | Whisper transcript, when `openai-whisper` is installed (not used in the verdict) |

Each verdict is **SYNTHETIC**, **GENUINE** (no manipulation signs found) or **INCONCLUSIVE**. No confidence percentage is shown, because no validated model is in use.

```mermaid
flowchart LR
    Client[Browser] --> API[FastAPI] --> Store[(Local disk / S3 copy)]
    Store --> Vision --> Corr[Rule-based correlation]
    Store --> Audio --> Corr
    Store --> Speech
    Corr --> Result[Verdict and evidence]
    Speech --> Result
```

### Known limitations
- **The ViT classifier is not reliable, so it never decides a verdict.** In a small test it called 22 of 22 real photographs (metadata stripped) AI-generated, and scored noise and blank images 89–95% AI. Its training set, CIFAKE, is 32×32 images.
- AI images with no generator metadata or face-seam anomaly are INCONCLUSIVE, not caught. A video is never certified genuine.
- The audio frequency rules can flag simple tones and broadband noise.
- Camera EXIF can be forged or copied, and a generator tag can be stripped.
- Jobs are held in memory and lost on restart. There is no authentication and CORS is open, so do not expose the server publicly.

## 📂 Repository structure

```text
backend/app/        FastAPI app: endpoints, storage, schemas, analysis services
src/audio/          Acoustic analysis
src/speech/         Whisper transcription
src/vision/         Model, dataset, training and explainability toolkit (not yet used by the app)
frontend/           React + Vite UI
evaluation/         Metric calculators
notebooks/          Colab training notebook (its weights are not yet loaded by the app)
tests/              Test suite
```

## 📅 Project status

- [x] FastAPI ingestion, storage and job API
- [x] Image, video and audio rule-based analysis
- [x] Cross-modal disagreement reporting
- [x] React console, Evidence Lens, text report export
- [ ] Validation on FaceForensics++ / ASVspoof with measured metrics
- [ ] Trained project model integrated into the backend (`src/vision`, notebook)
- [ ] Anomaly localisation in time
- [ ] Phoneme alignment and lip-sync checks
- [ ] Persistent jobs, authentication, signed reports
- [ ] Real-time stream inspection, edge acceleration, multi-tenant deployment

## 🔒 Running it

Needs Python 3.10+, Node 18+, and FFmpeg.

```bash
pip install -r requirements.txt
python scripts/download_weights.py          # optional: advisory ViT output
cd frontend && npm ci && npm run build && cd ..
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

Open `http://127.0.0.1:8000/dashboard/console`. API docs are at `/docs`. Optional transcription: `pip install openai-whisper`.

## 🌐 API

| Method | Endpoint | Description |
| :---: | :--- | :--- |
| `POST` | `/api/v1/media/upload` | Upload a file (100 MB limit) |
| `GET` | `/api/v1/media/{file_id}/stream` | Stream an uploaded file |
| `GET` | `/api/v1/media/{file_id}/url` | Playback URL |
| `DELETE` | `/api/v1/media/{file_id}` | Delete an uploaded file |
| `POST` | `/api/v1/analysis/start` | Analyse an uploaded file |
| `GET` | `/api/v1/analysis/jobs` | List jobs |
| `GET` | `/api/v1/analysis/jobs/{job_id}` | Job result |
| `GET` | `/api/v1/analysis/jobs/{job_id}/report` | Report with the file's SHA-256 (unsigned) |
| `GET` | `/api/v1/system/telemetry` | Storage and job statistics |
| `GET` | `/health` | Which subsystems are available |

## 🧪 Tests

```bash
pip install -r requirements-dev.txt
python -m pytest
```

---

## 👨‍💻 Research Team & System Architecture

* **Mohan Abhishek Gupta** — *Project Lead & System Architect* ([@MohanAbhishek29](https://github.com/MohanAbhishek29))
* **Tunga Durga Sai Prasad** — *Computer Vision Lead*
* **Harsha Vardhan** — *Frontend & Console UI Engineering*
* **Vinay Rayi** — *Audio, Speech & Multimodal Forensics*
* **Bikesh** — *Data Engineering & Evaluation*

---

## 📄 Intellectual Property & Proprietary License

Copyright (c) 2026 **Mohan Abhishek Gupta**. All Rights Reserved.

This software, forensic architectures, and codebases are **Confidential & Proprietary (Patent / Academic IP Pending)**.
Strictly prohibited from unauthorized duplication, cloning, or submission for academic degree evaluation without prior written consent. See the complete [LICENSE](./LICENSE) notice for details.



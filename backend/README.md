# DeepGuard AI - Backend & Cloud Orchestrator ⚙️

**Author / Lead:** Mohan Abhishek Gupta  
**Role:** Cloud & System Architecture  
**Group Code:** K3C0175 | **SIH Problem:** SIH1683  

---

## 📌 Architecture Overview

The **DeepGuard AI Backend** is built using **FastAPI** to serve as the central nervous system of the platform. It runs the analysis branches:
1. **Computer Vision Branch** (`src/vision/` — Tunga Durga Sai Prasad)
2. **Audio & Speech Forensics** (1D-FFT vocoder, acoustic DSP & speech alignment — Vinay Rayi)
3. **Frontend & Forensic UI Engineering** (`frontend/` — Harsha Vardhan)
4. **Data Engineering & Evaluation** (Synthetic testbed curation — Bikesh)

And performs **Cross-Modal Evidence Correlation** to expose disagreement cases (e.g. authentic video with cloned audio).

---

Endpoints, setup and limitations are documented in the [main README](../README.md). Interactive API docs are at `http://localhost:8000/docs`.

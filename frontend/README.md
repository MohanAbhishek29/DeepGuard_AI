# DeepGuard AI — React.js Frontend Architecture & Documentation

> **Enterprise-Grade Multimodal Synthetic Media & Deepfake Forensic Platform**  
> B.Tech CSE Capstone Research Project (2026) · VNR Vignana Jyothi Institute of Engineering & Technology  
> **Project Lead & System Architect:** Mohan Abhishek Gupta ([@MohanAbhishek29](https://github.com/MohanAbhishek29))

---

## 1. Overview & Technology Stack

The **DeepGuard AI** frontend is a high-performance Single Page Application (SPA) built with React 18 and Vite. It connects to the FastAPI Python backend or operates as a standalone client with mathematical simulation fallback.

### Technology Stack
- **Framework & Runtime**: React 18.3.1 (Functional Components, React Hooks)
- **Bundler & Dev Server**: Vite 5.4.21 (Fast HMR, ESBuild, Rollup)
- **Routing**: React Router DOM 6.22.3 (Dynamic Basename for both Vite root `/` and FastAPI static `/dashboard`)
- **State Management**: React Context API (`ForensicContext`, `ThemeContext`)
- **Theme Engine**: Dual-Theme CSS Variable Design System (Light Mode & Decent Non-Blue Emerald Dark Mode)
- **Styling**: Modular CSS3 with Custom Properties, CSS Grid, Flexbox, Glassmorphism, and Fluid Typography
- **Typography**: Inter (Body & Display) and JetBrains Mono (Forensic Telemetry, Timestamps, & Hashes)

---

## 2. Directory & Modular Component Architecture

```
frontend/
├── package.json               # React dependencies & scripts (dev, build, preview)
├── vite.config.js             # Vite configuration with @vitejs/plugin-react
├── index.html                 # HTML5 entry mounting /src/main.jsx
├── README.md                  # Comprehensive frontend documentation
├── dist/                      # Production build assets & HTML entry
└── src/
    ├── assets/                # Platform logos & media iconography
    │   ├── DeepGuard_AI_App_logo.png
    │   ├── DeepGuard_AI_Main_Page_logo_Hero.png
    │   └── DeepGuard_AI_Website_logo.png
    │
    ├── components/
    │   ├── common/            # Cross-cutting layout components
    │   │   ├── Header.jsx     # Sticky navigation with mobile menu drawer
    │   │   ├── Footer.jsx     # Site footer with research credits
    │   │   └── ThemeToggle.jsx# Accessible Sun/Moon light & dark mode toggle
    │   │
    │   ├── home/              # Showcase page sections
    │   │   ├── HeroSection.jsx# Hero statement, abstract & action buttons
    │   │   ├── HeroCard.jsx   # Live interactive forensic telemetry card
    │   │   ├── MetricStrip.jsx# Key performance indicators
    │   │   ├── InteractiveSandbox.jsx # 1D-FFT audio spectrum simulator
    │   │   ├── DetectionSignals.jsx   # Tri-spectral modality cards
    │   │   ├── ArchitectureSection.jsx# Dataflow pipeline stage diagram
    │   │   ├── BenchmarkSection.jsx   # Quantitative benchmark evaluation table
    │   │   └── TeamSection.jsx# Research team roster and affiliations
    │   │
    │   └── console/           # Clinical forensic workspace components
    │       ├── WorkspaceHeader.jsx    # Top bar with radar status & audit trigger
    │       ├── SystemMetaStrip.jsx    # Project leads & active pipeline parameters
    │       ├── DashboardOverview.jsx  # 5 cyber metric stat cards with live telemetry
    │       ├── DropZone.jsx   # Drag-and-drop ingestion with validation & progress
    │       ├── MediaPreview.jsx # High-res HUD preview for image, video, audio
    │       ├── LiveTerminal.jsx # Monospaced real-time forensic event logger
    │       ├── VerdictBanner.jsx      # Standby, authentic, and synthetic alert banners
    │       ├── EvidenceGauge.jsx      # SVG circular confidence gauges with reticles
    │       ├── SpeechBox.jsx   # Whisper ASR transcription & language badge
    │       ├── TelemetryTable.jsx     # Detailed multi-signal inspection matrix
    │       ├── TimelineStream.jsx     # Milestone timecode laser stream
    │       └── AnalysisHistory.jsx    # Historical scan records & session stats
    │
    ├── components/lens/           # Dedicated Tri-Signal Evidence Lens workspace
    │   ├── LensHeader.jsx         # Lens HUD bar with "Back to Open Inspector" link
    │   ├── SynchronizedTimeline.jsx # Master 3-lane synchronized timeline with zoom & conflict ribbons
    │   ├── VisualEvidenceLane.jsx # Keyframe preview, 2D-FFT spectrum & ELA anomalies
    │   ├── AudioEvidenceLane.jsx  # Dynamic audio waveform & ultrasonic vocoder anomalies
    │   ├── SpeechEvidenceLane.jsx # Whisper ASR transcription & time-aligned phonemes
    │   ├── ConflictExplorer.jsx   # Tri-signal discrepancy matrix & chimeric cluster cards
    │   ├── EvidenceDetailPanel.jsx # Deep forensic explanation for active anomaly markers
    │   └── InvestigatorNotes.jsx  # Interactive timestamp-indexed case notes (add, edit, delete)
    │
    ├── utils/
    │   └── lensData.js            # Multimodal evidence normalization & conflict detection engine
    │
    ├── context/
    │   ├── ForensicContext.jsx # Global media, upload, logs, analysis & history state
    │   └── ThemeContext.jsx    # Persistent light/dark mode state & OS preference
    │
    ├── hooks/
    │   └── useSpectrumSimulator.js # 1D-FFT frequency spectrum mathematical hook
    │
    ├── services/
    │   ├── api.js             # Production FastAPI REST client with fallback
    │   └── auditExport.js     # Cryptographic SHA-256 audit certificate generator
    │
    ├── data/
    │   ├── benchmarksData.js  # Empirical corpus metrics & threat engine coverage
    │   ├── signalsData.js     # Vision, Audio, and Speech feature descriptions
    │   ├── teamData.js        # Research team roles & responsibilities
    │   └── techStackData.js   # Forensic architecture specifications
    │
    ├── styles/
    │   ├── global.css         # Design tokens, color system, CSS reset
    │   ├── website.css        # Academic showcase stylesheet
    │   ├── console.css        # Forensic command center stylesheet
    │   └── lens.css           # Dedicated Tri-Signal Evidence Lens stylesheet
    │
    ├── pages/
    │   ├── ShowcasePage.jsx   # Product landing & documentation page
    │   ├── ConsolePage.jsx    # Forensic command center workspace (Open Inspector)
    │   ├── EvidenceLensPage.jsx # Dedicated Tri-Signal Evidence Lens workspace
    │   └── NotFoundPage.jsx   # Custom 404 page
    │
    ├── App.jsx                # React Router DOM routing & provider composition
    └── main.jsx               # Application DOM root mount
```

---

## 3. Key UI/UX Capabilities

### 1. Dual-Theme Design System
- **Dark Mode (Default)**: Deep Obsidian (`#080c14`), Cyber Navy (`#0e1422`), and Decent Non-Blue Emerald / Sage-Jade (`#10b981` / `#34d399` / `#059669`). Eliminates generic AI neon slop in favor of high-contrast, serious surveillance aesthetics.
- **Light Mode**: Clean porcelain and cool slate (`#f8fafc` / `#ffffff`) with deep forest emerald accents (`#059669` / `#047857`) for optimal readability.
- **Theme Toggle**: Accessible `ThemeToggle` component with persistence in `localStorage`.

### 2. Media Upload & Ingestion Interface
- **Drag-and-Drop & File Picker**: Intuitive multi-format dropzone.
- **Format Validation**: Validates against allowed formats (`JPG, PNG, WEBP, MP3, WAV, FLAC, MP4, MOV, WEBM`).
- **Size Validation**: Enforces maximum upload limit of 100 MB with clear error notifications.
- **Upload Progress**: Visual progress bar indicator.
- **Notification Banners**: Dismissible error alerts and stream-buffered confirmation badges with file replacement controls.

### 3. Forensic Analysis Results & Visualization
- **Verification Verdict**: Tri-state banner displaying Authenticity / Synthetic classification with radar pulses and confidence scores.
- **Visual Artifact Inspection**: Circular SVG confidence gauges inspecting ELA recompression deltas, 2D-FFT upsampling grids, and Laplacian photon noise.
- **Acoustic & Voice Inspection**: Circular gauges detecting 1D-FFT ultrasonic vocoder anomalies (>16kHz) and vocal pitch jitter.
- **Speech Transcription**: Whisper ASR transcript panel with detected language tag.
- **Telemetry Matrix**: Monospaced table breaking down each inspection parameter, measured telemetry, and pass/flag verdicts.
- **Timeline Stream**: Step-by-step milestone execution stream.

### 4. Recent Analysis History & Statistics
- **Persistent History**: Records past analysis runs in `localStorage` with job ID, filename, size, media type, verdict, and confidence.
- **Clickable Inspection**: Click "Inspect ↗" on any historical record to reload its full forensic gauges, telemetry table, and timeline into view.
- **Aggregated Statistics**: Real-time counters for Total Scans, Genuine Media, Synthetic Media, and Average Pipeline Confidence.
- **Record Management**: Delete individual records or purge entire session history.

### 6. Tri-Signal Evidence Lens (Dedicated Workspace)
A dedicated, standalone investigation workspace accessible via `/evidence-lens` or `/lens`, and launched via the **"Tri-Signal Evidence Lens"** button inside the Open Inspector:
- **Visual Evidence Lane**: Video frame inspection, ELA residual variance, 2D-FFT spatial frequency decay maps, and Laplacian sensor photon noise grain indicators.
- **Audio Evidence Lane**: Dynamic waveform visualizer, ultrasonic vocoder energy ratio (>16 kHz), and pitch micro-jitter biomechanical tremor monitoring.
- **Speech Evidence Lane**: Whisper ASR transcript broken into timecoded words and phonetic articulatory categories, tracking audio-visual lip-sync asynchrony.
- **Synchronized Timeline**: Unified 3-lane timeline with scrub needle, transport playback controls, clickable anomaly markers, scale zoom (1x, 2x, 4x), and glowing conflict ribbon spans.
- **Cross-Modal Conflict Explorer**: Pairwise matrix assessing Vision ↔ Audio, Audio ↔ Speech, and Vision ↔ Speech consensus, identifying chimeric face-swaps and voice clone overdubs.
- **Evidence Explanation Panel**: In-depth scientific analysis of selected anomaly markers with timestamps, frames, causal mechanisms, and cross-stream interactions.
- **Investigator Notes**: Interactive timestamp-indexed notebook allowing investigators to add, edit, and delete observations tagged by severity and exported as markdown audit dossiers.
- **Two-Way Navigation**: Direct "← Back to Open Inspector" link to return to the console at any point without loss of state.

---

## 4. API Integration & Backend Communication

The frontend communicates with the FastAPI backend through `src/services/api.js`:

| Endpoint | Method | Purpose |
| :--- | :--- | :--- |
| `/api/v1/media/upload` | `POST` | Uploads media file via multipart/form-data with progress tracking |
| `/api/v1/media/{file_id}/stream` | `GET` | Streams media for HTML5 video/audio playback |
| `/api/v1/media/{file_id}/url` | `GET` | Generates secure playback URL |
| `/api/v1/media/{file_id}` | `DELETE` | Deletes media file from backend storage |
| `/api/v1/analysis/start` | `POST` | Dispatches multimodal analysis across Vision, Audio, and Speech pipelines |
| `/api/v1/analysis/jobs` | `GET` | Retrieves recent analysis jobs |
| `/api/v1/analysis/jobs/{job_id}` | `GET` | Retrieves job status and full forensic breakdown |
| `/api/v1/analysis/jobs/{job_id}/report` | `GET` | Retrieves cryptographic audit report |
| `/api/v1/system/telemetry` | `GET` | Retrieves system health, storage capacity, and orchestrator stats |
| `/api/v1/system/benchmarks` | `GET` | Retrieves quantitative performance metrics |

*Note: If the backend is offline or unreachable, `api.js` provides graceful fallback with scientifically grounded mathematical simulation to maintain seamless local UI exploration.*

---

## 5. Responsive Design

The application is fully responsive across all device breakpoints:
- **Desktop (> 1200px)**: 2-column forensic workspace (Ingestion HUD on left, Verdict & Evidence on right) with a 5-column dashboard overview strip.
- **Laptop / Small Desktop (980px - 1200px)**: 3-column overview strip, fluid table scaling.
- **Tablet (640px - 980px)**: Single-column stacked workspace grid, 2-column diagnostic gauges, 2-column stat cards.
- **Mobile (< 640px)**: Collapsible mobile navigation drawer, stacked header actions, 100% full-width buttons, and horizontal scroll wrappers for tables to prevent layout overflow.

---

## 6. How to Run & Build

### Development Server
```bash
cd frontend
npm run dev
```
Runs Vite dev server at **`http://localhost:3000`**.

### Production Build
```bash
cd frontend
npm run build
```
Generates production-optimized bundle into `frontend/dist/`.

### Preview Production Build
```bash
cd frontend
npm run preview
```
Runs local HTTP server hosting `frontend/dist/`.

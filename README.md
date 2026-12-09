# PhishShield AI

AI-powered phishing detection console that inspects suspicious URLs and email/message payloads using hybrid rule-based heuristics and machine learning classification, featuring explainable threat signals and a Dark Protocol cybersecurity UI.

---

## Features

### Part 1 — Scanner Core (`frontend/`)
- **Dark Protocol UI**: Deep obsidian surfaces (`#0B0F17` / `#111827`), high-contrast typography, and semantic risk indicators (Emerald = Safe, Amber = Suspicious, Crimson = Phishing, Cyan = Accent).
- **Live Phishing Scanner**: Supports both **URL Scan** (`is_url: true`) and **Email / Text** (`is_url: false`) modes, quick Safe & Phishing sample presets, and real-time scan loading states.
- **Verdict & Risk Score Gauge**: Animated radial Risk Score % gauge (`0–100%`), linear threshold bar (`0–24% Safe`, `25–64% Suspicious`, `65–100% Phishing`), and live backend health status indicator.
- **CORS-Free Dev Proxy**: Vite proxies `/api/*` directly to the local FastAPI backend (`http://127.0.0.1:8000` by default) with clear offline/retry handling.

### Part 2 — Threat Explainability, Scan History & Summary Stats (`frontend/`)
- **Threat Explainability & Signal Breakdown**: Categorizes and renders every signal returned in `reasons[]` (e.g., Trusted Whitelist, Transport / SSL, URL Obfuscation, Social Engineering Keywords, Brand Spoofing, ML Classifier) alongside a contextual verdict explanation.
- **Interactive Scan History Log**: Persists session scans in `localStorage`, supports full-text search, verdict filtering (`All` / `Safe` / `Suspicious` / `Phishing`), click-to-inspect signal details, and one-click **Load in Scanner**.
- **Summary Stats Bar & Analytics View**: Live session KPIs (**Total Scanned**, **Threats Detected**, **Safe Count**, **Avg Risk Score**), verdict distribution bars, URL vs. text breakdown, and top triggered signals.

---

## Project Structure

```text
PhishShieldAI/
├── .gitignore
├── README.md
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.ts
    └── src/
        ├── App.tsx
        ├── components/
        │   ├── analytics/SummaryStatsBar.tsx
        │   ├── layout/{HeroSection,Navbar}.tsx
        │   ├── part2/{Part2Slots,ScanHistoryPanel,SummaryStatsPanel,ThreatExplainabilityPanel}.tsx
        │   └── scanner/{ScannerPanel,VerdictCard}.tsx
        ├── constants/samples.ts
        ├── context/{ScannerContext,scannerContextObject}.tsx
        ├── hooks/useScanner.ts
        ├── services/scannerApi.ts
        ├── types/scanner.ts
        └── utils/signalClassifier.ts
```

---

## Expected Backend API Contract

The frontend communicates with a FastAPI backend on `http://127.0.0.1:8000` (via Vite's `/api` proxy in development, or `VITE_API_BASE_URL` in production):

- **`GET /`** — Health check returning `{ "message": "...", "status": "active" }`
- **`POST /analyze`** — Request JSON:
  ```json
  {
    "content": "http://secure-login-update.xyz/@fake",
    "is_url": true
  }
  ```
  Response JSON:
  ```json
  {
    "status": "Safe | Suspicious | Dangerous",
    "risk_score": 78,
    "reasons": [
      "Uses HTTP instead of secure HTTPS.",
      "Contains urgent keywords: login, update, secure."
    ]
  }
  ```

---

## How to Run Locally

### 1. Start the Backend Server (Port `8000`)
From your FastAPI backend directory (such as a `backend/` folder containing `main.py` and `requirements.txt`):

```bash
# Create and activate a virtual environment (recommended)
python -m venv .venv

# Windows (PowerShell)
.\.venv\Scripts\Activate.ps1
# macOS / Linux
# source .venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

Verify the backend health endpoint responds at `http://127.0.0.1:8000/`.

### 2. Start the Frontend Console (Port `5173`)
In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser. The Vite dev server automatically proxies `/api/*` requests to `http://127.0.0.1:8000` (override via `VITE_BACKEND_TARGET` in `frontend/.env` if your backend runs on a different port).

### 3. Production Build & Lint Check

```bash
cd frontend
npm run lint
npm run build
```

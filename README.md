# BreatheWise AI

> **"Breathe Better. Live Smarter. Build Cleaner Communities."**

BreatheWise AI is a full-stack, GenAI-powered urban air quality and sustainability decision-support platform designed for families, students, commuters, elderly caregivers, and apartment communities—especially during winter smog and urban pollution episodes.

---

## Table of Contents

1. [Problem Statement & Solution](#problem-statement--solution)
2. [Application Screenshots](#application-screenshots)
3. [Key Features](#key-features)
4. [Technology Stack & Repository Structure](#technology-stack--repository-structure)
5. [Gemini API Usage & Safety Guardrails](#gemini-api-usage--safety-guardrails)
6. [External Data Sources & Transparency](#external-data-sources--transparency)
7. [Environmental Calculation Assumptions](#environmental-calculation-assumptions)
8. [Installation & Local Development](#installation--local-development)
9. [Public Deployment Configuration (Cloud Run / Node 22+)](#public-deployment-configuration-cloud-run--node-22)
10. [Security Controls](#security-controls)
11. [Publishing as a Public GitHub Repository](#publishing-as-a-public-github-repository)
12. [License](#license)

---

## Problem Statement & Solution

Millions of urban residents receive daily AQI numbers without actionable clarity on:
- What US AQI, indicative CPCB NAQI, and individual pollutant concentrations (`PM2.5`, `PM10`, `NO₂`, `O₃`, `CO`, `SO₂`) mean for everyday decisions.
- When outdoor exercise, school play, or window ventilation should be adjusted.
- How to improve indoor air affordably without relying on myths (like houseplants alone or incense).
- The difference between **personal exposure protection**, **local smog precursor reduction (NOx / road PM2.5)**, and **greenhouse gas savings (CO₂e)**.

BreatheWise AI connects live Open-Meteo atmospheric estimates, transparent emissions mathematics, and server-side Google Gemini AI reasoning inside an accessible, privacy-first web application with no mandatory login.

---

## Application Screenshots

> All screenshots below were captured directly from the running BreatheWise AI application in headless Chromium across desktop (`1440×900`) and mobile (`390×844`) viewports.

### Landing Page & Live Snapshot (Desktop)
![BreatheWise AI Landing Page](docs/screenshots/01-landing-desktop.jpg)

### Live Air Quality Dashboard (Desktop)
![BreatheWise AI Air Quality Dashboard](docs/screenshots/02-dashboard-desktop.jpg)

### BreatheWise AI Assistant — Structured Gemini Guidance (Desktop)
![BreatheWise AI Assistant Response](docs/screenshots/03-assistant-desktop.jpg)

### Environmental Impact Calculator & 100-Household Simulator (Desktop)
![BreatheWise AI Environmental Impact Calculator](docs/screenshots/04-calculator-desktop.jpg)

### Mobile Responsive Layouts (`390×844`)
| Air Quality Dashboard (Mobile) | Community Challenges (Mobile) |
| :---: | :---: |
| ![Mobile Dashboard](docs/screenshots/05-dashboard-mobile.jpg) | ![Mobile Challenges](docs/screenshots/06-challenges-mobile.jpg) |

---

## Key Features

1. **Landing Page & Methodology Overview**: Live regional AQI snapshot, city picker, privacy guarantees, and explicit separation of exposure protection vs. emissions reduction.
2. **Location-Based Live Air Quality Dashboard**:
   - Real Open-Meteo Geocoding city search + optional browser geolocation.
   - Dual-scale display: **US EPA AQI** and **Indicative Indian CPCB NAQI** (explicitly labeled as indicative when derived from instantaneous modeled concentrations).
   - Six pollutants (`PM2.5`, `PM10`, `NO₂`, `O₃`, `CO`, `SO₂`) with plain-language explanations and WHO 2021 reference benchmarks.
   - 36-hour modeled history + short-term forecast trend charts (`Recharts`) with dark-mode contrast and empty-state fallbacks.
   - Practical activity guidance across 6 categories plus honest cached-fallback banners when upstream providers are unreachable.
3. **BreatheWise AI Assistant (`/assistant`)**:
   - Structured 6-part Gemini response (`Summary`, `Current Situation`, `Recommended Actions`, `Why It Matters`, `Expected Benefit`, `Confidence & Assumptions`, `Safety Disclaimer`).
   - Conversational history, suggested prompts, follow-up chips, copy-to-clipboard, clear chat, and optional household context.
4. **Smart Daily Planner (`/planner`)**: Gemini-generated Morning, Afternoon, Evening, and Night routines tailored to city AQI, work/student schedule, and budget, with `localStorage` check-offs and city-change sync alerts.
5. **Indoor Air Optimizer (`/indoor`)**: Optional home questionnaire generating a 6-category interactive checklist (`Ventilation`, `Air Filtration & CADR`, `Cleaning`, `Cooking`, `Household Sources`, `Bedroom`) with explicit non-sensor disclosure.
6. **Sustainable Alternatives (`/alternatives`)**: Interactive comparison across Transport, Household Energy, and Lifestyle choices with documented assumptions.
7. **Environmental Impact Calculator & Community Simulator (`/calculator`)**: Transparent `Activity × Emission Factor` engine separating transport vs. home electricity CO₂e, local NOx & road PM2.5, personal exposure guidance, and N-household projections.
8. **Community Challenges (`/challenges`)**: 7 practical 7-day and 14-day clean-air challenges with interactive step tracking and no fabricated participant counts.
9. **Family Protection Guide (`/family`)**: Tailored precautions for General Households, Children, Elderly Members, and Respiratory Sensitivity without collecting medical records.
10. **Settings & Insights (`/settings`)**: Light/dark mode, household defaults, in-app AQI shift/filter reminders, and one-click local storage reset.

---

## Technology Stack & Repository Structure

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router 7, Lucide React, Recharts 3
- **Backend**: Node.js (22+), Express 4, Zod 4 validation, `express-rate-limit`, `cors`
- **Generative AI**: `@google/genai` SDK executed exclusively server-side
- **Testing**: Vitest 5 & React Testing Library

```text
├── server.ts                           # Express app factory, strict CORS, rate limits, API routes, Vite/dist serving
├── server/services/
│   ├── airQualityService.ts            # Open-Meteo Geocoding & Air Quality + optional WAQI + bounded TTL caches
│   └── geminiService.ts                # Server-side @google/genai client, schemas, retry/fallback, safety guardrails
├── src/
│   ├── shared/
│   │   ├── aqi.ts                      # US EPA & CPCB breakpoint interpolation, pollutant info, activity guidance
│   │   ├── emissions.ts                # Documented transport/electricity factors & community impact simulator
│   │   ├── challenges.ts               # 7 interactive clean-air challenge definitions
│   │   ├── validation.ts               # Zod schemas & XML/control-char prompt-injection sanitization
│   │   └── types.ts                    # Shared TypeScript interfaces
│   ├── context/AppContext.tsx          # Global location, AQI refresh, preferences, theme, and localStorage state
│   ├── components/                     # AppShell, AqiBadge, LocationSelectorModal, NotificationsDrawer
│   ├── pages/                          # 10 lazy-loaded application pages
│   └── assets/images/                  # Bundled visual assets
├── docs/screenshots/                   # Verified desktop & mobile application screenshots
├── tests/                              # Vitest unit, REST API security/validation, and React Testing Library suites
├── .env.example                        # Environment variable template (no real secrets)
├── .gitignore                          # Excludes .env*, node_modules/, dist/, logs, and local caches
├── metadata.json                       # Application metadata & capabilities manifest
├── package.json                        # Scripts & dependencies
└── README.md                           # Documentation
```

---

## Gemini API Usage & Safety Guardrails

All Gemini AI requests are executed **strictly server-side** via `server/services/geminiService.ts` using `@google/genai`. `GEMINI_API_KEY` is never exposed to the browser bundle.

- **Models**:
  - Primary model: `gemini-4-hydrogen` with `ThinkingLevel.LOW` for fast, structured JSON responses.
  - Resilience fallback: If `gemini-4-hydrogen` encounters a transient `503 UNAVAILABLE` high-demand error, `generateWithResilience` retries once after `500ms` and falls back to real `gemini-3.1-flash-lite` API calls.
  - Missing key / upstream failure behavior: Returns HTTP `503` (`GEMINI_KEY_MISSING` or `GEMINI_HIGH_DEMAND`)—never fabricates AI answers.
- **API Endpoints**:
  - `POST /api/assistant/chat` → `AssistantStructuredResponse` JSON schema
  - `POST /api/assistant/routine` → `DailyRoutineResponse` JSON schema
  - `POST /api/assistant/indoor` → `IndoorOptimizationResponse` JSON schema
- **Prompt & Domain Guardrails (`SAFETY_SYSTEM_RULES`)**:
  - Enforces environmental/air-quality scope and XML-tag isolation (`<user_query>`, `<chat_history>`, `<user_context>`, `<air_quality_context>`).
  - Prohibits medical diagnoses, prescriptions, or disease-prevention promises.
  - Prohibits claims that houseplants purify an entire home or recommendations to mask pollution with incense/candles.
  - Requires citing only pollutant values actually present in `<air_quality_context>`.

---

## External Data Sources & Transparency

| Source | Endpoint / Usage | Data Type & Limitations |
| :--- | :--- | :--- |
| **Open-Meteo Geocoding API** | `https://geocoding-api.open-meteo.com/v1/search` | Resolves city/neighborhood queries to coordinates & timezones (`60 min` bounded TTL cache, max 250 entries). |
| **Open-Meteo Air Quality API** | `https://air-quality-api.open-meteo.com/v1/air-quality` | Provides regional CAMS/NOAA atmospheric model estimates and hourly forecasts (`us_aqi`, `european_aqi`, `pm2_5`, `pm10`, `nitrogen_dioxide`, `ozone`, `carbon_monoxide`, `sulphur_dioxide`, `dust`, `uv_index`). Regional grid estimates—not street-corner sensors. |
| **WAQI API (Optional)** | `https://api.waqi.info/feed/geo:{lat};{lon}/` | Activated only when optional `WAQI_API_TOKEN` is set on the server; supplements Open-Meteo with nearest ground monitoring station AQI. |

If the live Open-Meteo API fails after a recent successful fetch, the server returns the last valid cached reading explicitly flagged with `isCachedFallback: true` and its original `cachedAt` timestamp.

---

## Environmental Calculation Assumptions

All calculations live in `src/shared/aqi.ts` and `src/shared/emissions.ts` and run identically across backend validation and live frontend previews.

### 1. AQI Scales
- **US EPA AQI**: Taken from Open-Meteo `us_aqi` and mapped to official 6-tier US EPA categories (`0–50 Good`, `51–100 Moderate`, `101–150 Unhealthy for Sensitive Groups`, `151–200 Unhealthy`, `201–300 Very Unhealthy`, `301+ Hazardous`).
- **Indicative Indian CPCB NAQI**: Computed via piecewise linear sub-index interpolation over `PM2.5`, `PM10`, `NO₂`, `SO₂`, `CO` (converted from `µg/m³` to `mg/m³`), and `O₃` using official CPCB breakpoints. Always labeled `isIndicative: true` because official CPCB NAQI requires 24-hour / 8-hour rolling averages rather than instantaneous hourly model values.

### 2. Transport & Grid Electricity Emission Factors (`src/shared/emissions.ts`)

| Mode ID | Mode Label | CO₂e Factor (`kg CO₂e / km`) | Occupancy Divided? | Local NOx (`g / pkm`) | Road PM2.5 (`g / pkm`) |
| :--- | :--- | :---: | :---: | :---: | :---: |
| `petrol_car` | Petrol Car | `0.171` | Yes | `0.090` | `0.011` |
| `diesel_car` | Diesel Car | `0.173` | Yes | `0.380` | `0.019` |
| `hybrid_car` | Hybrid Car | `0.118` | Yes | `0.045` | `0.008` |
| `two_wheeler` | Petrol Two-Wheeler | `0.084` | Yes | `0.070` | `0.006` |
| `carpool` | Carpool (Shared Car) | `0.171` | Yes | `0.090` | `0.011` |
| `bus` | City Bus | `0.089` | No (per pkm) | `0.140` | `0.012` |
| `metro` | Metro / Electric Rail | `0.028` | No (per pkm) | `0.002` | `0.002` |
| `electric_car` | Electric Car (BEV) | `0.053` | Yes | `0.000` | `0.018` *(non-exhaust)* |
| `ebike` | Electric Bicycle | `0.008` | No | `0.000` | `0.001` |
| `cycling` | Bicycle | `0.000` | No | `0.000` | `0.000` |
| `walking` | Walking | `0.000` | No | `0.000` | `0.000` |

- **Grid Electricity Factor**: `0.45 kg CO₂e / kWh` (world/regional mixed-grid benchmark).
- **Formulas**:
  - `weeklyDistanceKm = dailyDistanceKm × commuteDaysPerWeek`
  - `transportWeeklyCo2SavingsKg = (baselineWeeklyCo2Kg - alternativeWeeklyCo2Kg)`
  - `electricityWeeklyCo2SavingsKg = electricityKwhSavedPerWeek × 0.45`
  - `weeklyCo2SavingsKg = transportWeeklyCo2SavingsKg + electricityWeeklyCo2SavingsKg`
  - `monthlyCo2SavingsKg = weeklyCo2SavingsKg × 4.33`, `annualCo2SavingsKg = weeklyCo2SavingsKg × 52`
  - **Community Simulator**: `annualCo2SavingsTonnes = (annualCo2SavingsKg × households) / 1000` — explicitly tagged as a mathematical projection (`"Projection only: assumes N households adopt the exact same weekly shift"`), never as verified real-world adoption.
  - **Scientific Distinction**: Greenhouse gas savings (`CO₂e`), local smog precursors (`NOx` & road `PM2.5`), and personal inhaled exposure do **not** scale `1:1`; e.g., switching to cycling cuts emissions to zero, yet requires checking ambient AQI to avoid high personal exposure.

---

## Installation & Local Development

### Prerequisites
- **Node.js 22+** (supports native TypeScript execution for `server.ts` in production via `node server.ts`)
- **npm** (or Bun)
- A **Google Gemini API Key** (`GEMINI_API_KEY`)

### Setup Steps

```bash
# 1. Install dependencies
npm install

# 2. Create local environment file (never commit .env)
cp .env.example .env
# Edit .env and set GEMINI_API_KEY="your_actual_key"

# 3. Start full-stack dev server (Express + Vite middleware on http://localhost:3000)
npm run dev

# 4. Run TypeScript type check & full test suite
npm run lint
npm test

# 5. Build frontend for production & start production server
npm run build
NODE_ENV=production npm start
```

### Environment Variables

| Variable | Required | Purpose |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | **Yes** (for AI features) | Server-side Google Gemini API key. App returns `503 GEMINI_KEY_MISSING` if absent. |
| `APP_URL` | Recommended in prod | Public base URL (`https://...`) used in strict CORS origin allowlisting. |
| `WAQI_API_TOKEN` | Optional | Enables supplementary ground-station AQI alongside Open-Meteo. |
| `PORT` | Optional (default `3000`) | HTTP server listening port (`0.0.0.0:$PORT`). |
| `NODE_ENV` | Optional | Set to `production` to serve prebuilt static assets from `dist/`. |

---

## Public Deployment Configuration (Cloud Run / Node 22+)

BreatheWise AI is configured for single-service full-stack deployment:
- **Build Command**: `npm run build` (outputs optimized static SPA to `dist/` and copies bundled assets under `dist/src/assets/`).
- **Start Command**: `npm start` (`node server.ts`, listening on `0.0.0.0` and `process.env.PORT ?? 3000`).
- **Production Static Serving**: When `NODE_ENV=production`, `server.ts` serves `dist/` with SPA fallback (`* -> dist/index.html`) alongside all `/api/*` endpoints.
- **CORS Allowlist**: Permits exact request host matches (`x-forwarded-host` / `host`), `localhost` / `127.0.0.1`, configured `APP_URL`, and `.aistudio.google.com` origins while rejecting unrelated origins.
- **Secrets Injection**: Set `GEMINI_API_KEY`, `APP_URL`, `NODE_ENV=production` (and optional `WAQI_API_TOKEN`) via your hosting provider's secret manager / environment configuration (e.g., Google Cloud Run environment variables or AI Studio Secrets).

---

## Security Controls

- **Server-Side Secret Isolation**: `GEMINI_API_KEY` and `WAQI_API_TOKEN` are read solely in `server/` and `server.ts`.
- **Input Validation & Body Limits**: All `/api/*` requests are validated with Zod schemas and capped at `64kb` JSON payloads.
- **Prompt Injection Mitigation**: User text is stripped of control characters and XML role delimiters before prompt interpolation.
- **Rate Limiting & Headers**: `/api/assistant/*` is limited to `20 req/min/IP`; `/api/*` is limited to `120 req/min/IP`; `X-Powered-By` is disabled; `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy` headers are set.
- **Bounded Memory & Timeouts**: External API calls abort cleanly after 8 seconds, and in-memory geocode/AQI caches are bounded to `250` entries.

---

## Publishing as a Public GitHub Repository

Run the following commands from the project root after verifying `.env` is excluded:

```bash
# 1. Verify .gitignore and ensure no .env file or secrets are tracked
git init -b main
git status --short

# 2. Verify repository size excluding node_modules and dist (< 10 MB)
du -sh --exclude=node_modules --exclude=dist .

# 3. Stage, inspect staged files, and commit
git add .
git status
git commit -m "feat: BreatheWise AI urban air quality & sustainability platform"

# 4. Create a new public GitHub repository (via GitHub UI or GitHub CLI) and push
# Example using GitHub CLI:
gh repo create breathewise-ai --public --source=. --remote=origin --push

# Or with a manual GitHub remote URL:
# git remote add origin https://github.com/<your-username>/breathewise-ai.git
# git push -u origin main
```

---

## License

Released under the [MIT License](LICENSE).

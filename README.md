# WebLoad — AI-Powered Website Load & Performance Testing System

**Software Testing & Quality Assurance (STQA) Capstone Project**  
*Built with Next.js (React 19, TypeScript, Tailwind CSS), Node.js / Express (TypeScript), MongoDB Atlas, Grafana k6 CLI, and Google Gemini AI.*

---

## 🌟 Project Overview

**WebLoad** is an end-to-end, local-first performance testing platform that conducts **real HTTP load tests** against authorized target websites and APIs using **Grafana k6**. It records aggregate metrics (Latency Percentiles: Min, Med, Avg, P90, P95, Max; Throughput RPS; and Error Rates) in **MongoDB Atlas**, displays interactive visualizations and pass/fail thresholds in a dashboard, and uses **Google Gemini** to produce explanatory engineering insights, bottleneck hypotheses, and prioritized recommendations.

### Key Capabilities
- **Real Load Generation:** Uses local Grafana k6 process execution (`k6 run`) — **zero simulated metrics**.
- **Workload Profiles:**
  - **Load Profile:** Gradual ramp-up, steady state load, and graceful ramp-down.
  - **Stress Profile:** 4-stage stepped increase (25%, 50%, 75%, 100%) to observe breaking points.
  - **Spike Profile:** Rapid surge to peak traffic to evaluate surge recovery.
- **Pass / Fail Quality Thresholds:** Evaluates user-defined acceptance criteria (e.g. P95 &le; 1000ms, Error Rate &le; 1%).
- **AI Engineering Analysis:** Google Gemini explains measured performance, identifies potential bottlenecks, and recommends three prioritized mitigations.
- **Rule-Based Fallback:** If the AI provider is unavailable or quota is exceeded, internal heuristics provide seamless diagnostic analysis.
- **Side-by-Side Run Comparison:** Compares any two test runs and computes exact metric deltas.
- **PDF Report Generation:** One-click export of an executive PDF performance report.
- **Strict Security & SSRF Protection:** Prevents testing localhost, private IP subnets (`127.0.0.1`, `10.x`, `192.168.x`), credentials in URLs, and command injection.

---

## 🏗️ System Architecture

```
Browser (Next.js Dashboard, Charts, Reports)
   │
   ▼ HTTP REST
Express.js Backend (TypeScript)
   ├── Zod Schema Validation & SSRF / DNS Safety Guard
   ├── Single-Concurrency Lock
   ├── MongoDB Atlas Persistence (testRuns Collection)
   ├── k6 Process Orchestrator (child_process.spawn)
   │     └── Executes k6 CLI -> generates summary.json
   ├── Summary Parser & Threshold Evaluator
   ├── Google Gemini AI Analysis Service (@google/genai)
   └── PDF Report Generator (pdfkit)
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js:** v20.9+ or v22+ (tested on Node v22.19.0)
- **Windows Package Manager (`winget`)** or installed **Grafana k6** (`k6 version`)
- **MongoDB Atlas Connection URI** (configured)
- **Google Gemini API Key** (configured)

### 2. Verify or Install k6
k6 is already installed on the system at `C:\Program Files\k6\k6.exe`.
To verify in PowerShell:
```powershell
k6 version
# Output: k6.exe v2.4.0 (or latest)
```

### 3. Backend Setup & Startup
```powershell
cd e:\Hasan_work\web-performance-test\backend

# Install dependencies (already completed)
npm install

# Run backend development server
npm run dev
# Server starts on http://localhost:5000
# Health check available at: http://localhost:5000/api/health
```

### 4. Frontend Setup & Startup
In a separate terminal:
```powershell
cd e:\Hasan_work\web-performance-test\frontend

# Install dependencies (already completed)
npm install

# Run frontend development server
npm run dev
# Web application opens on http://localhost:3000
```

---

## 🔒 Security & Responsible Testing Limits

- **Authorized Testing Only:** Users must explicitly confirm authorization before starting a test. For open testing, use Grafana's official sandbox: `https://test.k6.io`.
- **SSRF Defenses:** Targets resolving to `localhost`, loopback, or private subnets (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`) are strictly rejected.
- **Localhost Demo Guardrails:** Max 20 VUs, Max 60 seconds duration, and 1 concurrent test execution.
- **Process Security:** k6 is executed using `spawn(binary, [args])` without shell interpolation (`shell: false`), completely eliminating shell injection vulnerabilities.

---

## 🧪 STQA Test Suite & Verification

To run the automated verification suite covering all 15 QA scenarios:
```powershell
cd e:\Hasan_work\web-performance-test\backend
npm test
```

### QA Verification Matrix:
- **TC-01:** Valid authorized HTTPS URL accepted
- **TC-02:** Malformed URL rejected
- **TC-03:** Non-HTTP protocols (FTP) rejected
- **TC-04:** Localhost, 127.0.0.1, private IPs, and embedded credentials rejected
- **TC-05 - TC-07:** Out-of-bounds VUs and durations rejected
- **TC-08:** Real k6 test completes and metrics persist to MongoDB
- **TC-10:** k6 executable availability reported in `/api/health`
- **TC-11:** Gemini AI analysis generation & fail-safe fallback
- **TC-13:** PDF report download
- **TC-14:** Concurrency limit (HTTP 409 Conflict when concurrent run requested)

---

## 📄 License
Academic Capstone Project for Software Testing & Quality Assurance (STQA).


# VESPER Platform — Complete Project Context & Laptop Onboarding Guide

> **Target Audience:** Developers, AI Agents, and Engineers setting up VESPER on a new laptop or staging environment.  
> **Repository:** `QEVRA` (VESPER Desktop Suite + SaaS Launchpad)  
> **Status:** Phase 1 Production Ready • 356/356 Tests Passing • Staging Verified  
> **Generated:** October 2026  

---

## 1. Executive Summary & Vision

**VESPER** is a Windows-native, context-aware, voice-first productivity platform with an integrated SaaS subscription backend.

### The Product Vision:
> *"Quiet when idle. Immediate when activated. Clear while processing. Trustworthy when executing."*

Unlike generic chat overlays or browser-based voice tools:
1. **Zero Focus Stealing:** VESPER runs as an ambient desktop companion. When you hold `Right Alt` (push-to-talk), it never steals keyboard focus from your active editor (Cursor, VS Code, Word, Slack, Terminal).
2. **Sub-250ms Direct Injection:** Audio is captured in-memory (16kHz Float32), streamed to Groq Cloud Whisper-Turbo (<180ms) or on-device models, polished via Llama 3.3 / rule engines, and injected directly into your cursor location via native Win32 keyboard simulation.
3. **Context Sensitivity:** VESPER queries the active window title, process name, and clipboard to intelligently adjust formatting (e.g. Markdown for chat, camelCase for code, polite prose for email).
4. **SaaS Revenue & Device Pairing:** Includes a full web portal (`launchpad/`) with cryptographic device pairing, Stripe billing ($10/mo Pro, ₹249/mo Pro India), token usage quotas, and MongoDB persistence.

---

## 2. Repository Architecture & Directory Map

```
QEVRA/
├── Production/                # Electron Desktop Application (Core Product)
│   ├── src/
│   │   ├── main/              # Electron Main Process (C# Win32 helpers, IPC, hotkeys)
│   │   │   ├── index.ts       # Main process entrypoint & window manager
│   │   │   ├── hold-to-talk.ts# Global Alt-to-talk & key event engine
│   │   │   ├── binary-resolver.ts # Physical path resolution for Win32 .exe helpers
│   │   │   ├── update-manager.ts  # In-app auto-update checker & alert modal
│   │   │   ├── detect-window.exe  # Compiled native Win32 window inspector
│   │   │   ├── send-input.exe     # Compiled native Win32 keystroke injector
│   │   │   └── WinKeyServer.exe   # Low-level Windows keyboard hook daemon
│   │   ├── preload/           # Secure Electron ContextBridge IPC interfaces
│   │   └── renderer/          # React 18 + Vite Frontend (Capsule HUD & Dashboard)
│   │       └── src/
│   │           ├── App.tsx    # Floating Capsule HUD (frameless, transparent, always-on-top)
│   │           ├── main.tsx   # Dual-window hash router (#dashboard vs capsule)
│   │           ├── components/# UI components (VesperDashboard, Pricing, Visualizer, etc.)
│   │           ├── core/      # Audio recording, Groq STT, Intent Engine, Local Vector RAG
│   │           └── styles/    # CSS stylesheets (hud.css, dashboard.css)
│   ├── tests/                 # Vitest test suite (356 unit & integration tests)
│   └── package.json           # Desktop dependencies (Electron 34, React 18, Vite 5)
│
├── launchpad/                 # SaaS Web Portal, Gateway & Billing API
│   ├── src/
│   │   ├── routes/            # TanStack Start SSR pages (/, /pricing, /download, /admin, etc.)
│   │   ├── components/        # ReactBits & Tailwind UI components
│   │   ├── server/            # API Gateway (/api/pair/*, /api/usage/*, /api/license/*)
│   │   │   ├── api-handler.ts # Server-side request router & auth guard
│   │   │   ├── mongodb.ts     # MongoDB Atlas client & schema models
│   │   │   └── db.ts          # Storage abstraction (MongoDB with resilient in-memory fallback)
│   │   └── lib/               # Auth contexts, CRM service, stripe client
│   └── package.json           # Web portal dependencies (TanStack Start, Nitro, Tailwind v4)
│
├── docs/                      # Complete Architecture, Security, Audit & Strategy Docs
│   ├── Brain.md               # Deep system memory & architecture specs
│   ├── vesper_startup_master_plan.md # Commercial strategy & financial modeling
│   ├── SAAS_ARCHITECTURE.md   # SaaS gateway & device pairing mechanics
│   └── STRIPE_BILLING_RUNBOOK.md # Production payment setup & webhook guides
│
├── .env                       # Root environment configuration
└── package.json               # Monorepo root orchestration scripts
```

---

## 3. Prerequisites for the New Laptop

To run and build VESPER on another machine:

| Requirement | Recommended Version | Notes |
| :--- | :--- | :--- |
| **Operating System** | **Windows 10 or 11 (64-bit)** | Native Win32 binaries (`send-input.exe`, `WinKeyServer.exe`) require Windows. |
| **Node.js** | **v20.x or v22.x LTS** (v26.x supported) | Ensure `node` and `npm` are in your system PATH. |
| **PowerShell** | **PowerShell 5.1 or 7.x** | Used for automated builds and testing scripts. |
| **Microphone** | Standard internal or USB mic | Required for testing live speech recording. |
| **Git** | Standard Git for Windows | With CRLF line-ending awareness. |

---

## 4. Setup & Installation (Step-by-Step)

### Step 1: Clone or Copy the Repository
If copying via USB or zip archive, extract the files to your desired folder (e.g. `C:\Users\<YourUser>\Projects\VESPER`).

### Step 2: Install Dependencies
Open PowerShell in the project root and run:

```powershell
# 1. Install root dependencies
npm install

# 2. Install Desktop Suite dependencies
cd Production
npm install
cd ..

# 3. Install SaaS Launchpad dependencies
cd launchpad
npm install
cd ..
```

### Step 3: Configure Environment Variables

#### A. Desktop Suite Environment (`Production/.env`):
Create or check `Production/.env`:
```env
# Cloud Launchpad Connection
VITE_VESPER_API_URL=http://localhost:8080

# Free-Tier AI Providers (Groq Whisper & Llama 3.3 70B)
# Get a free key at: https://console.groq.com/keys
GROQ_API_KEY=gsk_your_groq_api_key_here
VITE_GROQ_API_KEY=

# Optional: Google AI Studio Gemini API Key
GEMINI_API_KEY=
VITE_GEMINI_API_KEY=

# Speech & Hardware Defaults
WHISPER_MODEL=whisper-large-v3
WHISPER_LANGUAGE=auto
DICTATION_MODE=direct
HOLD_KEY=RIGHT ALT
AI_POLISHING=true
```

#### B. Web Launchpad Environment (`launchpad/.env`):
Create or check `launchpad/.env` (see `launchpad/.env.example`):
```env
NODE_ENV=development
PORT=8080
HOST=0.0.0.0
APP_URL=http://localhost:8080

# MongoDB (Optional for local testing; in-memory fallback engages automatically if omitted)
MONGODB_URI=
MONGODB_DB_NAME=vesper_staging

# Stripe Billing (Test mode keys)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRO_PRICE_ID=price_pro_test_monthly

# AI & Session
GROQ_API_KEY=gsk_your_groq_api_key_here
SESSION_SECRET=dev_session_secret_32_characters_long_minimum
```

---

## 5. Daily Development Commands

Run these from the repository root:

```powershell
# --- Desktop Assistant (Production) ---
npm run dev               # Starts Electron Desktop App in hot-reloading dev mode
npm run test              # Runs the complete Vitest suite (356 unit & integration tests)
npm run build             # Compiles Vite renderer and electron-vite main process
npm run pack              # Packages unpacked Windows desktop app into Production/dist/win-unpacked

# --- Web Launchpad (launchpad) ---
npm run launchpad:dev     # Starts TanStack Start dev server (web portal & API) at http://localhost:3000
npm run launchpad:build   # Produces optimized SSR Nitro production bundle in launchpad/.vercel

# --- MCP Tooling ---
npm run mcp               # Runs VESPER MCP server for Cursor, Windsurf, and Claude Code
```

---

## 6. Understanding Core Subsystems

### 1. Dual-Window Architecture
- **Capsule HUD Window:** Frameless, transparent, `alwaysOnTop: true`, `skipTaskbar: true`. Loads `index.html#` (default route) rendering `<App />`. Stays non-focusable during hold-to-talk so foreground text inputs do not lose focus.
- **Dashboard Window:** Frameless `1040x680` window. Loads `index.html#dashboard` rendering `<VesperDashboard standalone={true} />`. Contains Home, Activity History, Usage, Plans, and Settings.

### 2. Push-to-Talk (`HoldToTalkManager`)
- Low-level keyboard hook implemented via `node-global-key-listener` backed by `WinKeyServer.exe`.
- Listens globally for `RIGHT ALT` (or `LEFT ALT`, `ANY ALT`, `CAPS LOCK`, `FN`).
- Pressing down triggers `onHoldStart` -> Audio recording begins in RAM.
- Releasing triggers `onHoldEnd` -> Audio is normalized, sent to Groq Whisper STT, polished, and inserted via `send-input.exe`.

### 3. Native Win32 Helper Executables
Precompiled C# / C++ binaries live in `Production/src/main/` and are copied to `Production/out/main/` during build:
1. `detect-window.exe`: Uses Windows Win32 API (`GetForegroundWindow`, `GetWindowTextW`, `GetWindowThreadProcessId`) to retrieve the active editor context.
2. `send-input.exe`: Uses `SendInput` API to simulate hardware-level keystrokes or clipboard paste (`Ctrl+V`) directly into the target app.
3. `WinKeyServer.exe`: Out-of-process raw input hook server ensuring low-latency key detection even during heavy UI rendering.

### 4. SaaS Device Pairing & Licensing
- User logs in or purchases a plan on `launchpad`.
- Desktop displays a 6-character pairing code (or QR code).
- Desktop polls `/api/pair/status?code=XYZ123`.
- User inputs the code in `launchpad/dashboard` -> Web app calls `/api/pair/claim`.
- Desktop receives cryptographic session token and unlocks unlimited cloud minutes.

---

## 7. Troubleshooting on a New Laptop

### Issue A: Native Win32 Binaries Flagged by Windows Defender
- **Symptom:** Antivirus warning or missing `.exe` files in `Production/src/main/`.
- **Fix:** Precompiled binaries are in `Production/resources/bin/` as backups. If needed, copy them into `Production/src/main/`:
  ```powershell
  Copy-Item Production/resources/bin/*.exe Production/src/main/
  ```

### Issue B: Microphone Permission / No Audio Recorded
- **Symptom:** Push-to-talk completes but transcript is empty or visualizer does not move.
- **Fix:** Open Windows Settings -> **Privacy & Security -> Microphone**. Ensure "Let desktop apps access your microphone" is toggled **ON**.

### Issue C: PowerShell Execution Policy Warning
- **Symptom:** `File ... cannot be loaded because running scripts is disabled on this system.`
- **Fix:** Run in an elevated or user PowerShell prompt:
  ```powershell
  Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
  ```

### Issue D: Running Vitest Tests
- All 356 tests are standalone and mock external hardware and networks where appropriate:
  ```powershell
  npm --prefix Production run test
  ```
- All tests should pass in under 7 seconds.

---

## 8. Git & Branch Hygiene

- **Active Branch:** `main`
- **Merge State:** Clean (all upstream conflicts resolved and committed).
- When moving code between laptops via Git:
  ```powershell
  git pull origin main
  npm run build
  npm test
  ```

*VESPER is ready for development, testing, and deployment.*

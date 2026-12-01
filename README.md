# VESPER

**Local-First, Context-Aware AI Voice-to-Action Platform for Windows**

VESPER is a Windows desktop voice assistant and companion SaaS platform built for developers, writers, and power users. Hold a push-to-talk key anywhere in Windows, speak naturally, and have cleaned, context-formatted text or actions injected directly at your active cursor without stealing window focus.

- **Live Web Portal & Download:** [https://vesperflow-ai.vercel.app/](https://vesperflow-ai.vercel.app/)
- **Source Repository:** [https://github.com/Narayaaana11/VESPER](https://github.com/Narayaaana11/VESPER)
- **Windows Installer (v1.0.0):** [VESPER-Setup-1.0.0.exe](https://github.com/Narayaaana11/vesper-release/releases/download/v1.0.0/VESPER-Setup-1.0.0.exe) (~170 MB NSIS installer, Windows 10/11 x64)

---

## Why VESPER

Most voice tools either live inside a browser tab (forcing you to switch windows and copy-paste) or send every utterance to a cloud-only pipeline with no awareness of what you are working on.

VESPER runs as a lightweight Windows background companion with two windows:
1. **Floating Capsule HUD:** A frameless, transparent, always-on-top indicator (`showInactive()`) that stays non-focusable so your IDE, terminal, browser, or chat app never loses cursor focus.
2. **VESPER Flow Dashboard:** A `1040x680` workspace (`Ctrl + Shift + Space` or system tray) for dictation history, usage tracking, local context inspection, and engine configuration.

---

## Quick Start for Users (Download + Free Groq API Key)

You can install and use the desktop app in under two minutes using your own free Groq API key (or run offline using on-device models).

### 1. Download & Install (Windows 10 / 11 x64)

**Option A: Download from the Web Portal**
Visit **[https://vesperflow-ai.vercel.app/](https://vesperflow-ai.vercel.app/)** and download **VESPER-Setup-1.0.0.exe** from the Download section (or grab it directly from [GitHub Releases](https://github.com/Narayaaana11/vesper-release/releases/download/v1.0.0/VESPER-Setup-1.0.0.exe)).

**Option B: PowerShell One-Liner**
```powershell
irm https://vesperflow-ai.vercel.app/api/download/windows -OutFile VESPER-Setup.exe; .\VESPER-Setup.exe
```

> **Windows SmartScreen Note:** Because this preview build is an unsigned community release, Windows SmartScreen may show a warning on first launch. Click **More info** -> **Run anyway**.
>
> **SHA-256 Checksum (`VESPER-Setup-1.0.0.exe`):**
> `9c2639de9aa7012d3855a2335993c17322258e2bbbc800bbacad16e053f91d7f`

### 2. Enable Microphone Access

In Windows: **Settings -> Privacy & security -> Microphone -> Let desktop apps access your microphone (On)**.

### 3. Add Your Groq API Key (Free Tier)

VESPER uses **Groq Cloud** (`whisper-large-v3-turbo` / `whisper-large-v3` for sub-200ms speech-to-text and `llama-3.3-70b-versatile` for context-aware text polishing):

1. Create a free API key at **[https://console.groq.com/keys](https://console.groq.com/keys)** (keys start with `gsk_`).
2. Launch **VESPER Flow** and paste your key in **Onboarding -> Groq Cloud Whisper Key -> Verify Key** (or later under **Settings -> Inference Engine -> Groq Cloud -> Groq API Key**).
3. Select your preferred **Hold-to-Talk Key** (`Right Alt` by default, or `Any Alt`, `Left Alt`, `Right Ctrl`, `Caps Lock`, `F8`, `Fn`).
4. Hold the key in any app (VS Code, Cursor, Chrome, Slack, Terminal, Word), speak, and release to inject text at your cursor.

> **Offline / Local Mode:** If no Groq API key is configured, or if you go offline or hit a rate limit, VESPER supports local ONNX Whisper (`@xenova/transformers`), local LLM polishing via **Ollama** (`llama3.2`), and a built-in deterministic rule engine.

---

## Core Use Cases

| Use Case | Target Apps | What VESPER Does |
|---|---|---|
| **AI Coding & Prompting** | Cursor, VS Code, Windsurf, Windows Terminal | Dictate detailed coding prompts or CLI/Git commands at speaking speed without losing editor focus. Detects code context (`detect-window.exe`) to preserve identifiers (`camelCase`, `snake_case`, flags). |
| **In-Place Selection Editing** | Any editor, browser, or doc | Highlight existing text, hold your hotkey, and say *"make this concise"*, *"make this professional"*, *"fix grammar"*, or *"translate into Spanish"*. `SelectionTransformer` rewrites the selection in place. |
| **Messaging & Email Drafting** | Slack, Discord, Microsoft Teams, Gmail, Outlook | Strips filler words (*"um"*, *"uh"*, *"like"*), resolves mid-sentence self-corrections (*"at three, actually four PM"* -> *"4:00 PM"*), and formats drafts without auto-sending (`draft` and `send` are strictly isolated). |
| **Long-Form Writing & Ergonomics** | Obsidian, Notion, Microsoft Word, Excel | Supports hands-free/persistent workflows, `SileroVAD` speech boundary detection, silence hallucination filtering, and custom key remapping (`F8`, `Caps Lock`, `Right Alt`) for RSI relief. |
| **Multilingual Speech to English Text** | Global apps | Supports spoken input across languages and mixed speech (e.g., Hinglish, Spanish, French, German, Hindi, Telugu, Tamil) with configurable Latin-script English output. |
| **Ambient Desktop Memory & MCP** | Cursor, Windsurf, Claude Code | Runs an embedded Model Context Protocol (MCP) server (`vesper-mcp-server`) backed by local SQLite (`sql.js`) and vector embeddings (`all-MiniLM-L6-v2`) for timeline search and day reconstruction. |

---

## System Architecture

VESPER is split into a native Windows Electron desktop suite (`Production/`) and a full-stack SaaS web portal (`launchpad/`).

```mermaid
flowchart LR
    A["Global Hotkey\nWinKeyServer.exe"] --> B["Audio Capture\n16kHz + Silero VAD"]
    B --> C{"STT Router"}
    C -->|Online + Key| D["Groq Whisper\nLarge v3 / Turbo"]
    C -->|Offline| E["Local Whisper ONNX\n@xenova/transformers"]
    D --> F["Validation & Intent\nAnti-Hallucination + 12-Intent Classifier"]
    E --> F
    G["Window & Context\ndetect-window.exe + PrivacyShield + Local RAG"] --> F
    F --> H["Polishing & Safety\nLlama 3.3 / Ollama / Rules + SecurityGate"]
    H --> I["Direct Injection\nContextRevalidator + send-input.exe"]
```

### Desktop Pipeline Highlights (`Production/`)

- **Low-Latency Audio & VAD:** `audio-recorder.ts` captures 16kHz audio with hardware stream pre-warming and `SileroVAD` speech boundary detection.
- **Anti-Hallucination Validation:** `transcription-validator.ts` filters silence artifacts and Whisper loop hallucinations before polishing or injection.
- **Dual-Engine Speech & Polishing:** `groq-service.ts` pairs Groq Cloud Whisper (`whisper-large-v3-turbo` / `whisper-large-v3`) and Llama 3.3 70B with on-device `@xenova/transformers` ONNX Whisper, local Ollama (`llama3.2`), and a deterministic rule engine.
- **Zero-Focus Keystroke Injection:** `action-executor.ts` uses `ContextRevalidator` to confirm the foreground window has not shifted before firing `send-input.exe` (`SendInput`) so your active editor keeps cursor focus.
- **12-Intent Classifier & Safety Guards:** `intent-classifier.ts`, `ContextChainer`, `SemanticDriftGuard`, and `SecurityGate` distinguish literal dictation from structured prompt generation (`PromptArchitect`), terminal command extraction (`TerminalCommandExtractor`), and high-risk actions requiring confirmation.
- **Privacy Shield & Local Context Engine:** `ContextManager` + `ContextStore` (`sql.js` WebAssembly SQLite) + `LocalVectorRAG` (`all-MiniLM-L6-v2`) index desktop context locally while `PrivacyShield` excludes password managers (1Password, Bitwarden, KeePass), banking titles, private keys, and API tokens (`gsk_`, `sk-`, `ghp_`, `glpat-`).
- **Embedded MCP Server:** `VesperMcpServer` (`Production/src/main/mcp/vesper-mcp-server.ts`, HTTP port `32123` + stdio CLI) exposes 6 MCP tools: `search_user_context`, `get_day_reconstruction`, `get_active_screen_context`, `vesper_inject_text`, `vesper_get_recent_operations`, and `vesper_navigate_screen`.

### Web Launchpad & SaaS Backend (`launchpad/`)

- **Frontend & SSR:** Built with TanStack Start, TanStack Router, React 19, Tailwind CSS v4, Radix UI, Framer Motion / Motion, Recharts, and Nitro server output deployed on Vercel.
- **Auth, Pairing & Billing:** Includes email/PIN authentication (`auth-engine.ts`), cryptographic desktop-to-web device pairing (`/api/pair/*`), tiered plans (`Free Starter`, `VESPER Pro`, `VESPER Enterprise`), Stripe checkout/webhooks (`stripe-service.ts`), and MongoDB storage (`mongodb.ts`) with automatic in-memory fallback (`db.ts`) for zero-dependency local testing.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Desktop Shell** | Electron 34, TypeScript 5.7, Vite 5, `electron-vite`, `electron-builder` (NSIS) |
| **Desktop UI** | React 18, Lucide icons, Anime.js, Motion, custom dark/light HUD & Dashboard |
| **Native Windows Hooks** | `node-global-key-listener`, `WinKeyServer.exe`, `detect-window.exe`, `send-input.exe` |
| **Audio & Speech** | Web Audio API (16kHz PCM), `SileroVAD`, Groq Whisper (`whisper-large-v3-turbo`), `@xenova/transformers` (ONNX Whisper) |
| **LLM & Context Intelligence** | Groq (`llama-3.3-70b-versatile`, `llama-3.1-8b-instant`, `llama-3.2-11b-vision-preview`), Ollama (`llama3.2`), Gemini/OpenAI/Anthropic adapters, `sql.js`, `all-MiniLM-L6-v2` vector RAG, Model Context Protocol (MCP) |
| **Web Portal & API** | TanStack Start, TanStack Router, React 19, Tailwind CSS v4, Nitro, Stripe, MongoDB, Nodemailer, Zod |
| **Testing & Quality** | Vitest 2.1.9 (unit & integration test suites), Playwright validator scripts, ESLint, Prettier |

---

## Repository Structure

```text
VESPER/
├── Production/                  # Electron desktop application
│   ├── src/
│   │   ├── main/                # Electron main process, Win32 .exe helpers, Context Engine, MCP server
│   │   ├── preload/             # ContextBridge IPC APIs
│   │   └── renderer/            # React 18 HUD & Dashboard, audio pipeline, STT, intent & RAG engines
│   ├── resources/               # Icons, NSIS installer script, ONNX/VAD resources
│   ├── tests/                   # Vitest unit, boundary, cross-feature, and scenario test suites
│   ├── electron-builder.yml     # Windows NSIS packaging configuration
│   └── package.json
├── launchpad/                   # TanStack Start SaaS portal & API gateway (vesperflow-ai.vercel.app)
│   ├── src/
│   │   ├── routes/              # SSR pages (/, /download, /pricing, /dashboard, /architecture, /admin, etc.)
│   │   ├── components/vesper/   # Interactive simulator, download center, persona demos, modals
│   │   ├── server/              # API router, auth engine, MongoDB/fallback DB, Stripe, plans
│   │   └── lib/                 # Auth context, CRM helpers, utilities
│   └── package.json
├── docs/                        # Architecture specs, Whisper Flow gap analysis, SaaS & billing runbooks
├── package.json                 # Root workspace scripts (dev, build, test, pack, launchpad:*, mcp)
├── PROJECT_CONTEXT.md           # Cross-machine developer onboarding guide
└── README.md
```

---

## Running from Source (Developers)

### Prerequisites

- **OS:** Windows 10 or Windows 11 (64-bit) for native Win32 binaries (`WinKeyServer.exe`, `detect-window.exe`, `send-input.exe`)
- **Node.js:** v20.x or v22.x LTS
- **Microphone:** Enabled in Windows Privacy Settings

### 1. Install Dependencies

```powershell
git clone https://github.com/Narayaaana11/VESPER.git
cd VESPER

npm install
npm --prefix Production install
npm --prefix launchpad install
```

### 2. Configure Environment Variables

Copy `Production/.env.example` to `Production/.env` and add your Groq API key (optional if entering it via the UI or using local mode):

```env
VITE_VESPER_API_URL=http://localhost:8080
GROQ_API_KEY=gsk_your_groq_api_key_here
VITE_GROQ_API_KEY=gsk_your_groq_api_key_here
WHISPER_MODEL=whisper-large-v3
WHISPER_LANGUAGE=auto
DICTATION_MODE=direct
HOLD_KEY=RIGHT ALT
AI_POLISHING=true
```

For the web portal, copy `launchpad/.env.example` to `launchpad/.env` (MongoDB and Stripe keys are optional for local development because an in-memory fallback store engages automatically).

### 3. Run, Test, and Build

```powershell
# Desktop App (Production/)
npm run dev               # Boot Electron desktop app in dev mode
npm test                  # Run the Vitest unit & integration test suite
npm run build             # Build main, preload, renderer, and copy Win32 binaries
npm run pack              # Package unpacked Windows build in Production/dist/
npm run mcp               # Start the VESPER MCP server

# Web Launchpad (launchpad/)
npm run launchpad:dev     # Start TanStack Start dev server
npm run launchpad:build   # Build SSR Nitro bundle
```

---

## Verification & Documentation

- **Automated Test Suite:** Run `npm test` (`vitest run` in `Production/`) to execute the unit and integration test suites.
- **Architecture & Engineering Docs:**
  - [VESPER Architecture Specification](docs/VESPER_ARCHITECTURE.md)
  - [Open-Source Adoption Plan](docs/OPEN_SOURCE_ADOPTION_PLAN.md)
  - [SaaS Architecture](docs/SAAS_ARCHITECTURE.md) and [Stripe Billing Runbook](docs/STRIPE_BILLING_RUNBOOK.md)
  - [Cross-Machine Developer Setup Guide](PROJECT_CONTEXT.md)

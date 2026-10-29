# VESPER Phase 1 Product Specification

**Document Version:** 1.0.0-phase1-rc1  
**Target Release:** Commercial Phase 1 Release  
**Status:** Approved for Release Verification  
**Author:** VESPER Systems Architecture & Product Engineering  

---

## 1. Executive Summary & Product Vision

### 1.1 Product Definition
**VESPER** is a context-aware, voice-first productivity assistant for Windows that understands a user's intent, adapts dynamically to the active foreground application, produces professional written text or code, and executes supported computer operations safely.

### 1.2 Target Persona & Value Proposition
- **Target Users:** Solo founders, software developers, technical operators, and knowledge executives who spend hours writing code, technical specifications, customer communications, pull requests, and documentation across multiple desktop applications.
- **Value Proposition:** Eliminates friction between thought and typed execution. Rather than raw speech-to-text dictation requiring tedious manual cleanup of filler words and formatting, VESPER uses active window context and ultra-low-latency cloud intelligence to inject articulate, publication-ready text directly at the cursor.

---

## 2. Phase 1 Architecture & Scope Boundaries

### 2.1 The Two-Tier Architecture
1. **Desktop Client (`Production/`):**
   - High-performance Windows desktop application built with Electron 33, Node.js 20, React 18, and TypeScript 5.
   - Operates with an ultra-lightweight floating HUD ("Capsule") positioned at the top of the primary display.
   - Captures low-latency 16 kHz mono audio via browser audio APIs, runs Silero VAD energy/voice filtering, and handles system-wide push-to-talk hotkeys via native Windows keyboard hooks.
   - Interacts with the Windows operating system via native caret detection, clipboard injection, Windows UI Automation (UIA COM), and safe terminal execution APIs.

2. **Cloud SaaS Platform (`launchpad/`):**
   - Full-stack web portal and API gateway built on TanStack Start / Nitro / React 18 / TypeScript.
   - Handles customer signups, magic-link/session authentication, cryptographically signed device pairing, Stripe customer billing, plan entitlements, real-time usage meters, and founder administration.
   - Provides an API proxy for token consumption and quota validation.

### 2.2 Phase 1 Scope vs. Phase 2 Deferrals
| Capability | Phase 1 Status | Phase 2 Future Scope |
| :--- | :--- | :--- |
| **Operating System** | **Windows 10/11 x64 (Primary)** | macOS, Linux, Android/iOS companion |
| **Speech-to-Text (STT)** | **Groq Cloud Whisper (`whisper-large-v3-turbo` with fallback to `whisper-large-v3`)** | Self-hosted ONNX Whisper, Deepgram, Azure Speech |
| **Text Polishing & Intelligence** | **Groq Cloud Llama (`llama-3.3-70b-versatile` with fallback to `llama-3.1-8b-instant`)** | Local Ollama/vLLM, Anthropic Claude, OpenAI GPT-4o, Google Gemini |
| **Input Methods** | **Global Alt-to-Talk (Hold-to-Talk & Double-Tap Lock)**; Opt-in wake-word ("type") with explicit user toggle | Continuous ambient listening, wake-word cascade |
| **Screen Interaction** | **Active window detection, UIA accessibility control tree, focused control inspection, caret paste** | Autonomous computer-use agent, multi-monitor visual clicking |
| **Terminal & Automation** | **Safe Git operations (status, diff, branch, log, staged review) & whitelisted terminal execution** | Arbitrary autonomous shell agent, automated cloud deployments |

---

## 3. Cloud AI Architecture (Strict Groq Cloud Pipeline)

### 3.1 Speech Recognition Pipeline
- **Engine:** Groq Cloud Speech API (`https://api.groq.com/openai/v1/audio/transcriptions`).
- **Primary Model:** `whisper-large-v3-turbo` for near-instant (<400ms) transcription latency.
- **Secondary Fallback:** `whisper-large-v3` if turbo is unavailable or regional downtime occurs.
- **Configuration:** Temperature `0.0`, dynamic vocabulary prompt composed from active application window titles, git project context, and programming language tokens.
- **Strict Error Handling:** If the user has not configured an API key or paired their device, or if the Groq service encounters an HTTP error, the desktop client halts with clear, honest error notifications. No silent local fallback occurs in the standard Phase 1 path.

### 3.2 Context-Aware Polishing Pipeline
- **Engine:** Groq Cloud Chat Completions (`https://api.groq.com/openai/v1/chat/completions`).
- **Primary Model:** `llama-3.3-70b-versatile`.
- **Secondary Model:** `llama-3.1-8b-instant` (automatic fallback if rate limits or 404 occur).
- **System Prompting:** Contextually infused with:
  1. Active application name and window title (e.g. `Cursor - App.tsx`, `Slack - #general`, `Outlook - Meeting Request`).
  2. Detected application category: `code`, `chat`, `email`, `browser`, `terminal`, `document`.
  3. Dictation style:
     - **Literal Mode:** Exact phonetic transcription with grammar, capitalization, and punctuation correction; retains informal phrasing verbatim.
     - **Professional Mode:** Executive polish, filler word stripping ("um", "uh", "you know", "like"), self-correction resolution, and domain-appropriate technical terminology formatting (`camelCase`, `PR`, `API`).

### 3.3 Security & API Key Isolation
- The desktop installer and binaries contain **zero shared production API keys**.
- Individual users provide their own Groq API key in Desktop Settings (`localStorage` / encrypted configuration store), or access Groq quotas pooled through their paired Launchpad Pro/Enterprise subscription.

---

## 4. Desktop Client User Experience & Interaction Model

### 4.1 Global Activation Hotkeys
- **Primary Activation:** **Hold Alt to Talk** (configurable to Right Alt, Left Alt, or Any Alt).
  - Press and hold: Audio recording begins immediately; Capsule visualizer pulses cyan.
  - Release Alt: Recording ceases; audio dispatches to Groq STT; polished text injects at active cursor.
- **Hands-Free Lock:** Double-tap Alt to enter persistent recording mode. Tap Escape or Alt once to stop and commit.
- **Spoken Activation ("Type" Mode):**
  - Strictly opt-in feature requiring explicit checkbox enablement in Settings.
  - Prompts user with a privacy dialog: *"Enable spoken activation ('type')? VESPER will continuously listen for the trigger word 'type' while active."*

### 4.2 Non-Stealing HUD ("Capsule")
- **Window Characteristics:** `width: 260px`, `height: 52px`, frameless, transparent, `alwaysOnTop: 'screen-saver'`, `skipTaskbar: true`.
- **Focus Preservation:** HUD displays using `capsuleWindow.showInactive()`. It does not claim OS foreground focus, ensuring the user's active typing cursor in VS Code, Slack, Word, or Chrome remains unperturbed.
- **Visual States:**
  1. *Idle:* Hidden or collapsed mini-pill (12px top margin).
  2. *Listening:* Live waveform visualizer with active energy feedback.
  3. *Processing:* Indigo indeterminate pulse animation indicating cloud inference.
  4. *Success:* Emerald confirmation tick with transient word count badge.
  5. *Error:* Amber/Red alert with human-readable error toast.

### 4.3 Text Injection & Context Revalidation
- Before typing text into the foreground application, the client runs `ContextRevalidator.revalidate(targetContext)`:
  - If the user switched windows during speech processing, auto-paste aborts, the polished text is copied to the clipboard, and a notification warns the user that the destination window changed.
  - If the context matches, text is pasted via native clipboard buffer with synthetic Windows keystroke injection (`Ctrl+V`), and clipboard state is verified.

---

## 5. SaaS Commercial Infrastructure & Plans

### 5.1 Plan Specifications (Source of Truth: `launchpad/src/server/plans.ts`)
| Tier | Price | Devices | Included Monthly Cloud STT | Monthly Cloud Tokens | Overage Policy |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Free** | **$0 / mo** | 1 Device | 0 hrs (BYO Groq Key) | 500,000 BYO Tokens | Hard limit; user supplies own Groq API key |
| **Pro** | **$29 / mo** | 3 Devices | 20 hours Groq Whisper Turbo | 5,000,000 Tokens | Soft limit with grace; opt-in auto-billing or BYO fallback |
| **Enterprise** | **$199 / mo** | 999 Devices | 100 hours Groq Whisper Turbo | 25,000,000 Tokens | Dedicated support, custom pooled quotas |

### 5.2 Device Pairing Protocol
- Authenticated web dashboard generates an ephemeral 6-digit cryptographic pairing code with a 10-minute TTL.
- Desktop client enters the pairing code; the server verifies the code against active account device allowances and issues an Ed25519-signed JWT device token.
- Device tokens are stored securely in the desktop client and validated on every cloud gateway API call.

### 5.3 Billing & Revenue Management
- **Billing Engine:** Stripe Checkout and Stripe Customer Portal integration.
- **Webhooks Handled:**
  - `checkout.session.completed`: Provisions initial subscription and entitlements.
  - `customer.subscription.updated`: Reconciles plan upgrades, downgrades, and status changes.
  - `customer.subscription.deleted`: Gracefully demotes account to Free tier; revokes excess device authorizations.
  - `invoice.payment_succeeded`: Resets monthly quota counters.
  - `invoice.payment_failed`: Initiates 7-day dunning grace period with warning alerts.

---

## 6. Security, Privacy & Operational Guardrails

1. **Audio Data Privacy:** Audio buffers exist solely in volatile RAM. No audio is ever recorded to disk or retained after cloud transcription finishes.
2. **Deterministic Destructive Action Blocker:** Any terminal command containing dangerous constructs (`rm -rf`, `format`, `dd`, `git reset --hard`, `drop table`, `chmod -R 777`) is blocked unconditionally by the Universal Action Guardrail and requires manual terminal confirmation.
3. **No Unauthenticated Admin APIs:** All routes under `/api/admin/*` require verified session authentication and check `user.role === 'admin'`. Unauthenticated or non-admin requests receive HTTP 403 Forbidden.

# VESPER SaaS Architecture & Service Boundaries

> **Document:** `docs/SAAS_ARCHITECTURE.md`  
> **Status:** Production Architecture Specification  
> **Classification:** Hybrid Desktop-SaaS Distributed System  
> **Date:** October 2026  

---

## 1. Architectural Vision & Core Principles

VESPER is a **local-first, context-aware desktop AI assistant** powered by a **unified SaaS infrastructure**. 

The architecture strictly decouples private local execution (ambient screen analysis, microphone streams, clipboard inspection, and Windows UI automation) from cloud-hosted multi-tenant SaaS services (accounts, licenses, subscriptions, rate limiting, and optional cloud AI fallback).

```
+---------------------------------------------------------------------------------+
|                       VESPER CLIENT (Windows Desktop)                           |
|  - Electron 34 / Node.js 20 / React 18 / TypeScript 5                           |
|  - Push-to-Talk Subsystem (WinKeyServer.exe low-level keyboard hook)            |
|  - Local Speech Fallback (ONNX Whisper-tiny via @xenova/transformers)           |
|  - Local Dense Vector RAG (sql.js SQLite + cosine similarity)                  |
|  - Windows UI Automation (.NET UIAutomationClient invoke & inspect)             |
|  - Privacy Shield: Local-first by default; zero unprompted cloud sync          |
+---------------------------------------------------------------------------------+
                                       |
                   HTTPS / WSS (Bearer Auth + Hardware Token)
                                       v
+---------------------------------------------------------------------------------+
|                         VESPER SAAS PORTAL & API                                |
|  - Web Application: TanStack Start / Nitro / Vite / React 19 / Tailwind CSS    |
|  - Authentication: Session Cookies + Bearer API Tokens (Better Auth design)     |
|  - Unified Backend Persistence: MongoDB Atlas / Managed SQL with in-memory store|
|  - Multi-Tenant Engine: Strict userId boundary enforcement on all queries       |
|  - Stripe Subscriptions: Checkout sessions, Customer Portal, Webhook engine     |
|  - Server-Side Cloud AI Proxy: Token quotas, rate limits, server secret custody |
|  - Device Licensing Gateway: Machine ID hardware binding, remote revocation     |
+---------------------------------------------------------------------------------+
          |                                   |                       |
          v                                   v                       v
+-------------------+               +-------------------+   +--------------------+
|   Stripe Cloud    |               |  Groq / OpenAI    |   | Transactional Mail |
| Subscriptions,    |               | LPU Speech & LLM  |   | Resend / SMTP      |
| Invoicing, Portal |               | Server-side keys  |   | Verification & OTP |
+-------------------+               +-------------------+   +--------------------+
```

### Core Design Tenets:
1. **Privacy Invariance:** Screen pixels, raw microphone recordings, window titles, and local source code files remain on the local workstation. Cloud requests occur exclusively when the user invokes an explicit cloud feature or telemetry quota sync.
2. **Single Source of Truth:** Account profiles, active subscriptions, device registrations, and monthly usage allowances live on the SaaS server. The desktop client cannot elevate its tier or bypass quotas through local flag modifications.
3. **Resilient Local Fallback:** If internet access is severed or cloud APIs encounter latency, the desktop app continues to operate using its embedded ONNX Whisper transcription engine and local SQLite vector store.
4. **Idempotent Billing Lifecycle:** All billing state changes originate from cryptographically verified Stripe webhook events, processed with deduplication keys to guarantee consistent financial data.

---

## 2. Component Boundaries & Responsibilities

| Subsystem | Location | Technologies | Primary Responsibilities |
| :--- | :--- | :--- | :--- |
| **Desktop Core** | `Production/src/main` | Electron, C#, PowerShell | Native OS integration, push-to-talk key interception, Win32 input injection, UIA tree inspection, local SQLite storage. |
| **Desktop UI** | `Production/src/renderer` | React 18, Tailwind CSS, Lucide | Ambient floating HUD, dictation history, prompt preview, settings modal, pairing UI. |
| **SaaS Web Portal** | `launchpad/src/routes` | TanStack Start, React 19, Radix UI | Marketing landing page, customer `/dashboard`, plan selector, hardware device manager. |
| **SaaS API Server** | `launchpad/src/server` | Nitro, Node.js HTTP | Authentication, Stripe webhooks, license issuance, AI completions proxy, telemetry collection. |
| **Persistence Layer** | `launchpad/src/server/db.ts` | MongoDB / SQL / In-Memory | Unified schema for users, subscriptions, devices, quotas, and audit logs. |

---

## 3. Authentication & Device Pairing Flow

```
[Desktop User]                     [Desktop Client]                  [SaaS Server]
      |                                   |                                |
      |--- 1. Enters Email/Password ----->|                                |
      |    or License Key in Settings     |                                |
      |                                   |--- 2. POST /api/desktop/pair ->|
      |                                   |       { email, password,       |
      |                                   |         machineId, machineName}|
      |                                   |                                |-- 3. Authenticate User
      |                                   |                                |-- 4. Check Device Limit (e.g. max 3 for Pro)
      |                                   |                                |-- 5. Bind Device to Account
      |                                   |<-- 6. Returns Bearer Token + --|
      |                                   |       Tier Quotas & Expiry     |
      |                                   |                                |
      |                                   |-- 7. Persists Token Securely   |
      |                                   |      in Encrypted Local Config |
```

### Device Revocation & Expiration:
- Users can view all active desktop workstations inside the web `/dashboard`.
- Clicking **Revoke Access** updates `boundDevices[i].revoked = true` on the server.
- The next periodic ping (`POST /api/license/verify`) returns `403 Forbidden`, instantly locking the desktop client into the Free Tier or prompting re-authentication.

---

## 4. Billing & Subscription Lifecycle

```
[User]                 [SaaS Dashboard]            [Stripe Checkout]        [VESPER Webhook API]
  |                           |                           |                         |
  |--- 1. Selects Pro Plan -->|                           |                         |
  |                           |--- 2. POST /billing/checkout                        |
  |                           |       (Generates Stripe Session)                    |
  |                           |<-- 3. Redirects to Stripe URL                       |
  |                           |                           |                         |
  |--- 4. Completes Card Payment ------------------------>|                         |
  |                                                       |-- 5. Dispatches Event ->|
  |                                                       |   checkout.session.     |
  |                                                       |   completed             |
  |                                                       |                         |-- 6. Verify HMAC Sig
  |                                                       |                         |-- 7. Check Idempotency Key
  |                                                       |                         |-- 8. Elevate User to "pro"
  |                                                       |                         |-- 9. Increase Token Quota (5M)
  |                                                       |                         |-- 10. Record Audit Log
  |<-- 11. Redirected to /dashboard?upgraded=true --------+                         |
```

### Plan Entitlement Matrix:

| Feature / Limit | Free Starter | Pro Power-User | Enterprise Team |
| :--- | :--- | :--- | :--- |
| **Price** | $0 / mo | $19 / mo | $79 / user / mo |
| **Max Bound Devices** | 1 Workstation | 3 Workstations | 10 Workstations |
| **Monthly Speech Processing** | 60 minutes | 1,200 minutes (20 hrs) | Unlimited (6,000 hrs pool) |
| **Monthly AI Cloud Tokens** | 500,000 tokens | 5,000,000 tokens | 25,000,000 tokens |
| **Local Offline ONNX Whisper** | Unlimited | Unlimited | Unlimited |
| **Local Vector RAG Knowledge** | 50 documents | Unlimited | Unlimited + Shared Team RAG |
| **Windows UI Automation** | Basic Inspect | Full Invoke + Guidance | Full Invoke + Custom Scripts |
| **Support SLA** | Community | Priority Email | Dedicated Account Engineer |

---

## 5. Cloud AI Proxy & Metering Architecture

To protect third-party API keys (Groq, OpenAI, Anthropic), the desktop client never ships with hardcoded production cloud credentials.

### Secure Proxy Protocol (`/api/ai/complete`):
1. **Authorization:** Request must present `Authorization: Bearer vesper-token-...`.
2. **Quota Verification:** Server queries user's `tokenQuota.usedTokens` vs `tokenQuota.monthlyAllowance`. If exceeded, responds with `429 Too Many Requests (Monthly token allowance exceeded)`.
3. **Execution:** Server dispatches prompt to model provider using server environment secret (`GROQ_API_KEY`).
4. **Metering:** Response token usage (`usage.prompt_tokens`, `usage.completion_tokens`) is deducted transactionally from the user's quota.
5. **Privacy Audit:** The server does not log prompt payloads or completions to disk; only numeric token counts and timestamped event records are persisted.

---

## 6. Known Limitations & Roadmap
- **Self-Hosted LLM Clusters:** Enterprise on-premise model gateways (vLLM / Ollama bridges) will be introduced in Phase 2.
- **Team Workspace Sharing:** Organizational team invites and shared dictionary libraries are planned for the Enterprise tier.

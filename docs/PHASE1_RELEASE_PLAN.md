# VESPER Phase 1 Release Plan & Milestone Strategy

**Document Version:** 1.0.0-phase1-rc1  
**Target Release Date:** Q4 2026  
**Status:** Approved for Execution  
**Lead Architect:** VESPER Release Engineering & Operations  

---

## 1. Release Goals & Milestones

The objective of the Phase 1 Release Plan is to transition VESPER from an internally verified codebase into a commercial, revenue-generating SaaS product in a controlled, low-risk manner.

### Milestone Schedule Overview
```
+---------------------------------------------------------------------------------------+
| Milestone 1: Internal Staging Dogfooding (Current - Day 0)                            |
| Target: 1-5 internal developers/founders | 100% test pass rate | Multi-process builds |
+---------------------------------------------------------------------------------------+
                                           |
                                           v
+---------------------------------------------------------------------------------------+
| Milestone 2: Closed Private Beta (Days 1 - 21)                                        |
| Target: 25 - 50 technical founders & power users | Real Stripe test/live charges     |
| Focus: Focus preservation, latency optimization, onboarding feedback, quota tracking |
+---------------------------------------------------------------------------------------+
                                           |
                                           v
+---------------------------------------------------------------------------------------+
| Milestone 3: Public Commercial Launch (Day 30+)                                       |
| Target: Unrestricted public availability | Full marketing funnel & self-serve billing  |
+---------------------------------------------------------------------------------------+
```

---

## 2. Release Gates & Exit Criteria

### Gate 1: Code Quality, Integrity & Build Validation
- **Requirement 1.1:** 100% pass rate across the desktop Vitest test suite (`Production/`): 50 test files, 355+ tests.
- **Requirement 1.2:** Zero TypeScript compiler errors in both `Production/` and `launchpad/` (`npx tsc --noEmit`).
- **Requirement 1.3:** Deterministic, reproducible production builds for both desktop (`npm run build` via Electron Builder) and SaaS gateway (`NITRO_PRESET=node-server npm run build`).
- **Requirement 1.4:** 100% pass rate in the SaaS production acceptance suite (13/13 scenarios), multi-process database concurrency suite (3/3 tests), and Playwright headless browser onboarding suite (7/7 checks).

### Gate 2: Performance & Experience Budgets
- **Budget 2.1 — End-to-End Latency:** 
  - Audio capture to Groq `whisper-large-v3-turbo` transcript output: **< 500 ms** (P50), **< 900 ms** (P95) on broadband internet.
  - Context-aware Llama polish: **< 600 ms** (P50) for standard sentences.
- **Budget 2.2 — Memory & CPU Footprint:**
  - Desktop client idle footprint: **< 120 MB RAM** combined (Main + Renderer processes).
  - Background CPU utilization: **< 0.5%** when idle; **< 8%** during live audio streaming and visualizer rendering.
- **Budget 2.3 — Focus & Window Management:**
  - Zero foreground window stealing: Opening and closing the floating Capsule HUD must never blur or disrupt the active typing cursor in foreground applications (VS Code, Slack, Word, Chrome).

### Gate 3: Security & Privacy Compliance
- **Requirement 3.1 — Ephemeral Audio Handling:** No spoken audio may be persisted to disk or external storage. Audio buffers exist exclusively in volatile memory and are cleared immediately upon cloud transcription dispatch.
- **Requirement 3.2 — Secret Key Isolation:** Zero embedded production API keys in client binaries or public source repositories.
- **Requirement 3.3 — Destructive Action Blocking:** All terminal command invocations pass through deterministic regular expression filters blocking recursive deletion, filesystem formatting, and destructive git resets without interactive operator confirmation.
- **Requirement 3.4 — Strict Admin Authorization:** All routes under `/api/admin/*` must verify active user session and confirm `user.role === 'admin'`. Non-admin or unauthenticated requests receive HTTP 403 Forbidden.

### Gate 4: Commercial & Billing Verification
- **Requirement 4.1 — Authoritative Plans:** Single source of truth in `launchpad/src/server/plans.ts` correctly reflected across Stripe product configurations, web portal pricing, and desktop entitlement checks:
  - Free ($0/mo, 1 device, BYO Groq key)
  - Pro ($29/mo, 3 devices, 20 hrs cloud STT, 5M tokens)
  - Enterprise ($199/mo, 999 devices, 100 hrs cloud STT, 25M tokens)
- **Requirement 4.2 — Cryptographic Device Pairing:** Ephemeral 6-digit codes generate signed Ed25519 device JWTs and enforce plan device limits.
- **Requirement 4.3 — Webhook Integrity:** Stripe webhook signatures validated using `stripe.webhooks.constructEvent` with automated retries and idempotent database state synchronization.

---

## 3. Rollout Phases & Staging Progression

### Phase 1A: Staging Environment Deployment
1. Provision staging MongoDB instance or verified file-backed multi-process persistent database.
2. Deploy Launchpad web portal to staging URL (e.g. `staging.vesper.dev` or local test port `3001`).
3. Configure Stripe test-mode keys (`pk_test_...`, `sk_test_...`, `whsec_...`).
4. Package Windows staging desktop installer (`VESPER-Setup-1.0.0-staging.exe`).

### Phase 1B: Private Beta Onboarding (Cohort 1: 25 Users)
1. Onboard initial cohort of 25 technical founders and engineering leads.
2. Provide direct download link and magic-link invitation tokens.
3. Monitor real-time error telemetry, Groq API token consumption, and feedback tickets via the Founder CRM.
4. Triage and resolve any edge-case window manager incompatibilities or regional network variances.

### Phase 1C: Commercial Readiness Sign-off & Public Launch
1. Transition Stripe configuration to live mode (`pk_live_...`, `sk_live_...`).
2. Update DNS records to production domain.
3. Publish signed production Windows executable.
4. Announce general availability.

---

## 4. Rollback & Incident Response Procedures

### 4.1 Severity 1 Incidents (SaaS Gateway Down or Auth Failure)
- **Action:** Revert Launchpad deployment to previous known-good container image.
- **Desktop Resilience:** Desktop client continues operating in BYO Key mode; users who have configured local Groq API keys experience zero interruption.

### 4.2 Severity 2 Incidents (Groq Cloud Outage or Rate Limit)
- **Action:** Groq STT client automatically fails over from `whisper-large-v3-turbo` to `whisper-large-v3`.
- **Text Polisher:** Automatically fails over from `llama-3.3-70b-versatile` to `llama-3.1-8b-instant`.
- **User Notification:** If both cloud endpoints are unreachable, client displays an explicit toast: *"Groq Cloud AI service is temporarily unreachable. Please check your internet connection or status.groq.com."*

### 4.3 Severity 3 Incidents (Desktop App Crash or Hook Failure)
- **Action:** Global keyboard listener operates with native exception wrappers. If the hook unregisters unexpectedly, the system tray icon provides a one-click *"Restart Audio Hook"* action without requiring application restart.

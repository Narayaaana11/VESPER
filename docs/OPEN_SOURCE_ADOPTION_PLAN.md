# VESPER Open-Source Research & Adoption Plan

> **Document:** `docs/OPEN_SOURCE_ADOPTION_PLAN.md`  
> **Status:** Production Component Selection & Evaluation  
> **Date:** October 2026  

---

## 1. Executive Summary

To build a reliable, enterprise-grade SaaS infrastructure without reinventing mature components, VESPER evaluated 15 leading open-source repositories across SaaS foundations, billing, AI routing, reliability, UI design, and background infrastructure.

Each repository was assessed under 6 strict decisions:
1. **Cloned as an isolated reference or starter**
2. **Installed as a dependency**
3. **Used through a hosted service**
4. **Adapted selectively**
5. **Deferred**
6. **Rejected**

---

## 2. Comprehensive Candidate Evaluation Matrix

| Repository | Exact License | Purpose | Supported Runtimes | Maintenance / Security | Adoption Decision | Direct Rationale |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **[nextjs/saas-starter](https://github.com/nextjs/saas-starter)** | MIT | Reference architecture for Next.js, Stripe, Drizzle ORM, and team auth. | Node.js 18+, Next.js 15 | Active (Vercel) | **Cloned as reference** (`reference/saas-starter`) | Cloned into isolated directory to extract verified patterns for Stripe Checkout, Customer Portal sessions, and schema relationships without altering existing desktop structure. |
| **[better-auth/better-auth](https://github.com/better-auth/better-auth)** | MIT | TypeScript-first modular authentication engine supporting session cookies and Bearer tokens. | Node.js 18+, Bun, Edge | Very Active | **Adapted selectively** | Architectural patterns adapted for dual cookie and Bearer token issuance (`vesper-token-*`) without adding heavy multi-adapter complexity. |
| **[supabase/supabase-js](https://github.com/supabase/supabase-js)** | MIT | Client SDK for managed PostgreSQL, GoTrue auth, and real-time pub/sub. | Universal JS / Node | High (Supabase) | **Used through hosted service** (Selective) | Evaluated as managed PostgreSQL cloud alternative. Kept available via connection string while preserving zero-dependency local in-memory/MongoDB store. |
| **[stripe/stripe-node](https://github.com/stripe/stripe-node)** | MIT | Official Stripe Node.js SDK for subscriptions, checkout, and webhook verification. | Node.js 16+ | High (Stripe) | **Installed as dependency** (`launchpad`) | Core payment infrastructure. Handles cryptographic webhook signature verification, checkout sessions, and customer portal. |
| **[razorpay/razorpay-node](https://github.com/razorpay/razorpay-node)** | MIT | Official Razorpay Node.js SDK for India UPI, NetBanking, and recurring mandate payments. | Node.js 14+ | Maintained | **Adapted selectively** / Standby | Preserved architectural hooks for India-first launch; primary active checkout uses Stripe to prevent dual billing engine fragmentation. |
| **[vercel/ai](https://github.com/vercel/ai)** | Apache 2.0 | Unified TypeScript toolkit for model streaming, function calling, and structured outputs. | Node.js 18+, Edge | Extremely Active | **Adapted selectively** | Desktop client retains direct Groq LPU speech/LLM and ONNX runtime for ultra-low latency; server-side completions proxy adopts standard OpenAI/Groq streaming protocols. |
| **[getsentry/sentry-electron](https://github.com/getsentry/sentry-electron)** | MIT | Electron main and renderer process crash reporting and symbolication. | Electron 35+ | Active | **Deferred** | Requires Electron 35+; VESPER Production runs Electron 34.2.0. Deferred to prevent native binary binding breaks with `WinKeyServer.exe`. Native error handlers used in interim. |
| **[PostHog/posthog](https://github.com/PostHog/posthog)** | MIT (Core) | Privacy-friendly product analytics, session replay, and feature flags. | Universal JS / Node | Active | **Used through hosted service** (Selective) | Client telemetry remains opt-in via transparent privacy toggle. Server records aggregated numeric token and license counts without collecting private screen or audio data. |
| **[microsoft/playwright](https://github.com/microsoft/playwright)** | Apache 2.0 | Multi-browser end-to-end automation and test framework. | Node.js 18+, Chromium, Firefox, WebKit | Extremely Active | **Installed as dependency** (`launchpad`) | Powers end-to-end verification of registration, login, dashboard management, checkout flows, and tenant isolation. |
| **[resend/resend-node](https://github.com/resend/resend-node)** | MIT | Modern transactional email SDK for verification and welcome emails. | Node.js 16+ | Active | **Installed as dependency** / Integrated | Integrated in `mailer.ts` with fallback to local SMTP/simulated delivery for offline test environments. |
| **[shadcn/ui](https://github.com/shadcn-ui/ui)** | MIT | Reusable, accessible Radix UI component system styled with Tailwind CSS. | React 18 / 19 | Extremely Active | **Adapted selectively** | Copied select accessible primitives (Dialog, Select, Tabs, DropdownMenu, Progress) into `launchpad` and `Production` adhering to VESPER's dark obsidian identity. |
| **[DavidHDev/react-bits](https://github.com/DavidHDev/react-bits)** | MIT + Commons Clause | Curated micro-animations and physics-based React components. | React 18 / 19 | Active | **Adapted selectively** | Preserved selected visual components (`CountUp`, `DecryptedText`, `SpotlightCard`) in `launchpad` and `Production` within strict Commons Clause terms (not redistributing component library). |
| **[fuma-nama/fumadocs](https://github.com/fuma-nama/fumadocs)** | MIT | Fast, customizable React documentation framework for Next.js and Vite. | Node.js 18+ | Active | **Deferred** | Help documentation currently served via markdown in `docs/` and landing page guidance view. Full framework deferred until enterprise documentation portal expands. |
| **[triggerdotdev/trigger.dev](https://github.com/triggerdotdev/trigger.dev)** | Apache 2.0 | Background jobs, workflow orchestration, and resilient async queue engine. | Node.js 18+ | Active | **Deferred** | Desktop agent runs in-process tasks via LangGraph/action-executor; long-running cloud workflow engine deferred to Phase 2 team orchestration. |
| **[pgvector/pgvector](https://github.com/pgvector/pgvector)** | PostgreSQL License | Vector similarity search extension for PostgreSQL. | PostgreSQL 12+ | Active | **Deferred** | VESPER currently uses embedded local vector RAG (WASM SQLite + ONNX embeddings) for privacy and zero cloud latency. Deferred until cloud team memory sharing is deployed. |

---

## 3. Cloned Repositories & Local Directories
- **`reference/saas-starter`**: Cloned from `https://github.com/nextjs/saas-starter` (commit hash `depth=1`).
  - *Purpose:* Isolated architectural reference for Stripe Checkout session schemas, Drizzle table relationships, and Customer Portal integration.
  - *Status:* Read-only reference; not packaged into desktop production binary.

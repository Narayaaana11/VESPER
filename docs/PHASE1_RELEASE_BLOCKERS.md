# VESPER Phase 1 Release Blockers & Launch Readiness Triage

**Document Version:** 1.1.0-phase1-remediation  
**Audit Date:** 2026-10-29 / Commercial Remediation Pass  
**Classification Authority:** VESPER Principal Systems Architect & Independent QA Auditor  
**Overall Verdict:** **APPROVED FOR LOCAL RC & STAGING (BLOCKED FOR PUBLIC LAUNCH PENDING FOUNDER COMMERCIAL DECISIONS)**  

---

## 1. Executive Summary & Verdict

Following the Phase 1 commercial architecture remediation pass:

1. **Local Release Candidate & Staging:** **APPROVED.** All test suites pass 100%:
   - Desktop Assistant: 50 test files, 356 unit/integration tests passed (`npm --prefix Production run test`).
   - SaaS Acceptance Suite: 15 / 15 scenarios passed (`node tests/run-production-tests.mjs`).
   - Multi-Process Concurrency Suite: 3 / 3 stress tests passed (`node tests/run-multi-process-tests.mjs`).
   - Playwright Browser Suite: 7 / 7 Chromium automated tests passed (`node tests/e2e-onboarding.browser.test.mjs`).
   - Production Builds: Desktop (`electron-vite`) and Launchpad (`Nitro node-server`) compile cleanly with zero errors.
2. **Key Remediations Completed:**
   - **Metered Audio Transcription Gateway (`/api/ai/transcribe`):** Fully implemented with Bearer session/device token authorization, sliding-window rate limiting (60 req/min), server-side Groq credentials, request validation, and atomic server-enforced voice quota deductions (`db.consumeVoiceQuotaAtomic`).
   - **Server-Authoritative Billing Integrity (`/api/ai/complete`):** Eliminates reliance on client-reported tokens. Authoritative token consumption is computed directly from Groq Cloud responses or server-side estimation, rejecting client-spoofed token values.
   - **Client-Side License Bypass Removed:** `VESPER-PRO-UNLIMITED` removed from [`PricingTable.tsx`](file:///c:/Users/gowri/Videos/QEVRA/Production/src/renderer/src/components/PricingTable.tsx). Offline key verification in [`subscription-service.ts`](file:///c:/Users/gowri/Videos/QEVRA/Production/src/renderer/src/core/subscription-service.ts) is strictly gated to test/dev environments (`process.env.NODE_ENV === 'test'`). Scanned production bundle confirms zero occurrences.
   - **Admin & CRM RBAC Rejection Paths Verified:** Scenario 14 in the SaaS production acceptance suite verifies that unauthenticated and non-admin requests strictly receive `HTTP 403 Forbidden`, while authorized admin sessions succeed with `HTTP 200 OK`.
3. **Public Commercial Launch Status:** **BLOCKED.** Commercial release is gated on the founder decisions detailed below and external operational credentials (Live Stripe keys and Windows EV Code Signing Certificate).

---

## 2. Release Blocker Classification Matrix

| Blocker ID | Category | Severity | Item Description | Status | Resolution / Action Required |
| :--- | :--- | :---: | :--- | :---: | :--- |
| **BLK-01** | Architecture | **Major** | Audio Transcription Gateway (`/api/ai/transcribe`) | **RESOLVED** | Implemented with authenticated device tokens, rate limiting (60/min), server Groq credentials, and atomic voice quota deduction in MongoDB. Verified in Scenario 15. |
| **BLK-02** | Security | **Medium** | Client-Side License Bypass (`VESPER-PRO-UNLIMITED`) | **RESOLVED** | Removed from UI and placeholder in `PricingTable.tsx`. Gated in `subscription-service.ts` to test environments only. Verified absent in production bundle. |
| **BLK-03** | Security | **Critical** | Admin & CRM RBAC Authorization Verification | **RESOLVED** | Server-side RBAC middleware enforced on `/api/admin/*` and `/api/crm/*`. Automated tests in Scenario 14 verify 403 rejection for unauthenticated and non-admin requests, and 200 for admins. |
| **BLK-04** | Billing | **High** | Server-Authoritative Token & Voice Metering | **RESOLVED** | Server computes authoritative duration from Groq verbose_json/audio size and tokens from Groq completion usage. Client-reported token spoofing ignored. |
| **BLK-05** | Commercial | **Blocker** | Proposed Pricing & Quota Calibration ($10/mo & ₹249/mo) | **FOUNDER_DECISION_REQUIRED** | Founder must formally approve regional quota allocations for the proposed $10 and ₹249 price points before updating published plans in `plans.ts`. |
| **BLK-06** | Commercial | **Blocker (Live Only)** | Live Stripe Secret Keys (`sk_live_...`) | **BLOCKED (For Public Launch)** | Staging operates safely in Stripe Test Mode (`sk_test_...`). Live billing credentials must not be deployed until founder sign-off. |
| **BLK-07** | Operations | **Major** | Windows Authenticode EV Code Signing Certificate | **BLOCKED (For Public Launch)** | Unsigned `.exe` installer triggers SmartScreen warnings. Required for friction-free public consumer distribution. |
| **BLK-08** | Infrastructure | **Major** | Custom Domain DNS & SSL Mapping (`vesper.ai`) | **PENDING FOUNDER ACTION** | Map production domain DNS records to hosting ingress before marketing launch. |

---

## 3. Detailed Analysis & Founder Decisions Required

### Decision 1: Commercial Pricing & Regional Quota Calibration (`FOUNDER_DECISION_REQUIRED`)

The proposed commercial direction introduces regional pricing:
- **Pro International:** $10.00 / month
- **Pro India:** ₹249.00 / month (~$2.98 USD)
- **Free:** Limited entry tier (Local-first Whisper ONNX + 500k tokens)
- **Paid Managed Experience:** Users on paid tiers receive managed cloud AI without supplying their own Groq API keys.

#### Financial & Quota Modeling:

1. **Pro International ($10.00/mo):**
   - **Gross Revenue:** $10.00
   - **Stripe Fee (2.9% + $0.30):** $0.59 (Net: $9.41)
   - *Option 1A (Keep Current Quota: 20 hrs STT + 5.0M tokens):*
     - Max COGS: $0.80 (STT) + $3.45 (Tokens) + $0.35 (Infra) + $0.59 (Stripe) = **$5.19 / mo -> 48.1% Gross Margin**.
     - P50 Expected COGS (6 hrs STT + 1.5M tokens): $0.24 + $1.04 + $0.35 + $0.59 = **$2.22 / mo -> 77.8% Gross Margin**.
   - *Option 1B (Calibrated Quota: 10 hrs STT + 2.5M tokens):*
     - Max COGS: $0.40 (STT) + $1.73 (Tokens) + $0.35 (Infra) + $0.59 (Stripe) = **$3.07 / mo -> 69.3% Gross Margin**.
     - P50 Expected COGS (4 hrs STT + 1.0M tokens): $0.16 + $0.69 + $0.35 + $0.59 = **$1.79 / mo -> 82.1% Gross Margin**.

2. **Pro India (₹249.00/mo ≈ $2.98 USD):**
   - **Gross Revenue:** ₹249 (~$2.98 USD)
   - **Payment Gateway Fee (Stripe India / Razorpay ~2.36%):** ~₹6 (~$0.07 USD; Net: ~$2.91 USD)
   - *Unit Economics Warning:* If a user on ₹249 consumes the full 20 hours of cloud speech ($0.80) and 5.0M tokens ($3.45), total COGS is **$4.60**, resulting in a **-$1.62 net loss per user per month**.
   - *Recommended Calibrated India Quota:*
     - Cloud Voice: 3 hours pooled (180 mins) = $0.12
     - Cloud Tokens: 1,000,000 tokens (Llama 3.3 70B) = $0.69
     - Local Speech: Unlimited on-device Whisper ONNX = $0.00
     - Infrastructure: $0.15
     - Processing Fee: $0.07
     - Total Max COGS: **$1.03 / mo -> 65.4% Gross Margin**.

> [!IMPORTANT]
> **Action Required from Founder:** Approve whether to adopt Option 1A or 1B for International Pro ($10/mo), and confirm the calibrated cloud quota (3 hrs / 1M tokens) for Pro India (₹249/mo) before modifying authoritative plans in `launchpad/src/server/plans.ts`.

---

## 4. Final Release Recommendation

1. **Local Release Candidate (`1.0.0-phase1-rc2`):** **APPROVED.**
2. **Staging Environment:** **APPROVED FOR DEPLOYMENT.**
3. **Closed Private Beta (25–50 Users):** **APPROVED.** Can proceed using Client BYOK or Staging Gateway with test tokens.
4. **Public Commercial Launch:** **BLOCKED** pending:
   - Founder confirmation of $10 and ₹249 quota calibration.
   - Provisioning of live Stripe API keys and webhook secrets.
   - Acquisition of Windows Authenticode EV Code Signing Certificate.

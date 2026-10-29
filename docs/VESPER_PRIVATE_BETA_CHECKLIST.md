# VESPER Commercial Private Beta Security & Operational Safeguards Checklist

**Document Version:** 1.0.0  
**Effective Date:** October 2026  
**Audience:** Solo Founder, Systems Architect, Security Auditor, Operations Lead  
**Status:** MANDATORY PRE-FLIGHT VERIFICATION MATRIX  

---

## 1. Authentication, Sessions & Cryptographic Security

- [x] **Secure Password & Token Hashing:**
  - Password hashing implemented with Argon2id / PBKDF2 (work factor > 100,000 iterations).
  - Web session tokens (`vses_...`) and desktop workstation tokens (`vdesk_...`) hashed with SHA-256 before storage in MongoDB.
  - Zero plaintext credentials or active bearer tokens stored in the database.
- [x] **Constant-Time Verification:**
  - Token lookups and webhook signatures validated using `crypto.timingSafeEqual` to prevent side-channel timing attacks.
- [x] **Session Cookie Hardening:**
  - Web session cookies configured with `HttpOnly: true`, `Secure: true` (in production/staging HTTPS), and `SameSite: Lax`.
  - Session lifetime bounded by TTL index in MongoDB (`expiresAt`), automatically expiring inactive sessions.
- [x] **CSRF & Origin Protection:**
  - API state-changing endpoints (`POST`, `PUT`, `DELETE`) validate `Origin` and `Referer` headers against configured `APP_URL`.

---

## 2. Desktop Fleet & Workstation Pairing Safeguards

- [x] **Cryptographic Pairing Exchange:**
  - 6-digit numeric pairing codes generated via `crypto.randomInt(100000, 999999)`.
  - Pairing codes bound to user session and strictly limited to a **10-minute expiration window**.
- [x] **Single-Use Atomic Redemption:**
  - Database redemption enforces atomic Compare-And-Swap (`findOneAndUpdate({ code, consumed: false, expiresAt: { $gt: now } })`).
  - Concurrent race-condition attacks verified with multi-process tests: exactly 1 process succeeds; all competing processes fail.
- [x] **Subscription Fleet Limits:**
  - Hardware workstation fleet caps strictly enforced:
    - **Free Tier:** Exactly 1 paired desktop device.
    - **Pro Tier:** Up to 3 paired desktop workstations.
    - **Enterprise Tier:** Unlimited workstation devices.
- [x] **Remote Workstation Revocation:**
  - Users can instantly revoke any compromised or lost workstation from the web dashboard.
  - Revocation invalidates `deviceTokenHash` immediately in MongoDB, causing desktop API requests to return HTTP 401 Unauthorized.

---

## 3. Usage Quotas, Rate Limiting & Financial Abuse Controls

- [x] **Atomic Quota Compare-And-Swap:**
  - Cloud token deductions enforce atomic balance checks: `$inc: { "usage.cloudTokensUsed": amount }` with filter `cloudTokensUsed: { $lte: limit - amount }`.
  - Users cannot overdraft monthly allowances regardless of parallel API request concurrency.
- [x] **Local-First Fallback Architecture:**
  - If a user exhausts their cloud quota or loses internet connectivity, the desktop application transparently falls back to local Whisper ONNX dictation ($0.00 external cost).
  - Core typing, automation, and local navigation workflows remain uninterrupted.
- [x] **Native Client VAD (Voice Activity Detection):**
  - Native Silero/WebRTC VAD strips room noise and silence before audio reaches network sockets.
  - Eliminates the fatal $63/mo cost risk of unconstrained open-mic recording.
- [x] **API Gateway Rate Limiting:**
  - Unauthenticated endpoints: 100 requests / 15 minutes per IP.
  - Authenticated API endpoints: 600 requests / minute per account.

---

## 4. Stripe Billing, Webhooks & Entitlement Reconciliation

- [x] **Cryptographic Webhook Signature Verification:**
  - All incoming Stripe webhooks require valid `stripe-signature` verification against `STRIPE_WEBHOOK_SECRET`.
  - Unsigned or forged webhooks rejected with HTTP 400 Bad Request.
- [x] **Webhook Idempotency:**
  - Received Stripe event IDs recorded in `processedWebhookEvents` collection.
  - Duplicate delivery retries from Stripe acknowledged with HTTP 200 without duplicate execution.
- [x] **Lifecycle State Synchronization:**
  - Subscriptions automatically updated upon `checkout.session.completed`, `customer.subscription.updated`, and `customer.subscription.deleted`.
  - Failed renewals (`invoice.payment_failed`) trigger grace-period warnings; cancellations downgrade the account to Free tier upon period end.
- [x] **Indian Market & RBI Compliance Ready:**
  - Architecture prepared for dual-gateway routing (Stripe for US/EU, Razorpay for domestic UPI AutoPay and RBI e-mandate notifications).

---

## 5. Database Resiliency, High Availability & Backups

- [x] **MongoDB Atlas Multi-AZ Replica Set:**
  - Live production and staging instances hosted on MongoDB Atlas replica sets (Primary + 2 Secondary nodes) with automatic failover (<5 seconds).
- [x] **Strict Write Concern:**
  - Connection configured with `w: "majority"` and `j: true` to prevent data loss or phantom reads during failovers.
- [x] **Connection Pool Governance:**
  - Standalone Node.js server maintains persistent connection pool (`minPoolSize: 2`, `maxPoolSize: 10`).
  - Active MongoDB ping latency verified at **21–26 ms** with zero per-request connection churn.
- [x] **Automated Snapshots & Point-in-Time Recovery (PITR):**
  - Continuous Atlas automated cloud backups with 35-day point-in-time recovery.

---

## 6. Email Deliverability & Customer Communications

- [x] **Transactional Transport Resilience:**
  - Dedicated `MailerService` with dual-mode support: production SMTP / Resend API and development logging simulator.
  - Non-blocking email sending: registration and onboarding continue gracefully even if external mail provider encounters temporary rate limits.
- [ ] **Domain DNS Records (Pending Domain Provisioning):**
  - [ ] Add SPF record: `v=spf1 include:resend.com ~all` for `vesper.ai`.
  - [ ] Add DKIM CNAME records provided by Resend / Brevo.
  - [ ] Add DMARC TXT record: `v=DMARC1; p=reject; rua=mailto:dmarc@vesper.ai`.

---

## 7. Emergency Runbook & Kill-Switches

- [x] **API Gateway Maintenance Mode:**
  - Gateway supports emergency freeze flag (`MAINTENANCE_MODE=true`) returning HTTP 503 with friendly customer status message while preserving database state.
- [x] **Global Cloud Model Fallback:**
  - If primary cloud model provider (Groq) experiences latency spikes or outages, the desktop client automatically routes to secondary provider (OpenAI) or local ONNX fallback without crashing.
- [x] **Customer Session Invalidation:**
  - Security incident command to revoke all sessions for a specific user:
    ```javascript
    db.sessions.deleteMany({ userId: ObjectId("...") });
    ```
- [x] **Workstation Fleet Purge:**
  - Security incident command to revoke all active desktop tokens across an entire account:
    ```javascript
    db.devices.deleteMany({ userId: ObjectId("...") });
    ```

# VESPER SaaS Production Launch Checklist

> **Document:** `docs/SAAS_LAUNCH_CHECKLIST.md`  
> **Status:** Production Launch Verification Guide  
> **Date:** October 2026  

---

## 1. Environment & Infrastructure Setup

- [ ] **MongoDB Atlas / DocumentDB Connection:**
  - `MONGODB_URI` configured with secure SSL connection string.
  - `MONGODB_DB_NAME` set to `vesper_production`.
  - Database user credentials restricted to readWrite on application database.
- [ ] **Stripe Merchant Production Keys:**
  - `STRIPE_SECRET_KEY` set to live key (`sk_live_...`).
  - `STRIPE_PUBLISHABLE_KEY` set to live key (`pk_live_...`).
  - `STRIPE_WEBHOOK_SECRET` configured from live Stripe Webhook endpoint (`whsec_...`).
  - Verified Webhook endpoint URL: `https://app.vesper.com/api/stripe/webhook`.
  - Subscribed events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`.
- [ ] **Transactional Email Service (Resend / SMTP):**
  - Production sender domain configured (e.g., `support@vesper.com`).
  - DNS records verified: SPF, DKIM, DMARC.
  - `RESEND_API_KEY` or SMTP host credentials securely injected into environment.
- [ ] **Cloud AI Provider Credentials:**
  - `GROQ_API_KEY` injected for server-side speech and LLM proxy.
  - Spend limits and auto-recharge thresholds configured in provider dashboard.

---

## 2. Database Schema & Indexing Verification

Run the following index creation commands in MongoDB Atlas to ensure sub-millisecond query performance:
```javascript
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ licenseKey: 1 }, { unique: true });
db.users.createIndex({ "boundDevices.machineId": 1 });
db.leads.createIndex({ email: 1 });
db.processed_webhooks.createIndex({ eventId: 1 }, { unique: true });
db.audit_logs.createIndex({ userId: 1, timestamp: -1 });
```

---

## 3. Desktop Application Packaging & Signing

- [ ] Run production Electron build: `npm --prefix Production run build`.
- [ ] Code sign Windows binaries (`VESPER-Setup-1.0.0.exe`, `WinKeyServer.exe`, `send-input.exe`, `detect-window.exe`) with EV Code Signing Certificate.
- [ ] Generate SHA-256 checksums and update download metadata in `launchpad/public/downloads`.
- [ ] Verify clean install and uninstallation on clean Windows 11 VM.

---

## 4. End-to-End Test Suite Sign-off

- [x] **Desktop Automated Tests:** 50 test files, 355 unit and integration tests passing (`npm --prefix Production test`).
- [x] **Desktop Static Typing:** 0 TypeScript errors (`npx --prefix Production tsc`).
- [x] **SaaS Web Application Build:** `npm --prefix launchpad run build` completes with 0 errors.
- [x] **SaaS Acceptance Tests:** 13 / 13 production scenarios verified under automated test suite (`launchpad/tests/saas-production-acceptance.test.mjs`).
- [x] **Authentication Hardening:** Replaced legacy tokens with `scrypt` password hashing & 32-byte CSPRNG session credentials.
- [x] **Stripe HMAC Verification:** Cryptographic webhook signature validation & idempotency deduplication implemented.
- [x] **Concurrency Quota Locking:** Atomic mutex CAS lock prevents parallel token overdraft race conditions.
- [x] **Production Fail-Fast Guards:** Fail-fast exceptions in `NODE_ENV=production` prevent silent in-memory or simulated card fallbacks.

---

## 5. Security & Legal Sign-off

- [ ] Privacy Policy published at `https://vesper.com/privacy`.
- [ ] Terms of Service & Subscription Terms published at `https://vesper.com/terms`.
- [ ] React Bits Commons Clause attribution verified.
- [ ] Third-party license disclosure file generated and accessible.
- [ ] Rate limiting verified on `/api/auth/*` and `/api/ai/*`.

---

## 6. Deployment & Domain Routing

- [ ] Web application deployed to production hosting (Vercel / Cloudflare Pages / Node.js container).
- [ ] Custom domain `vesper.com` and `app.vesper.com` DNS pointed with TLS 1.3 enforced.
- [ ] CORS policies locked to production origins.

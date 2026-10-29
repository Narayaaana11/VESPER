# VESPER Stripe Billing Runbook & Subscription Integration Guide

> **Document:** `docs/STRIPE_BILLING_RUNBOOK.md`  
> **Classification:** Operations & Billing Engineering  
> **Status:** Production Verified & Runbook Standard  
> **Version:** 2.0 (Mission 4 Release)

---

## 1. Overview & Business Model

VESPER generates recurring revenue through monthly software subscriptions managed by Stripe. The cloud platform exposes Stripe Checkout Sessions for subscription purchase, the Stripe Customer Billing Portal for self-service payment management, and an HMAC-verified Webhook Gateway for instantaneous entitlement synchronization.

---

## 2. Plan Catalog & Pricing Tiers

The authoritative plan definitions are defined in `launchpad/src/server/stripe-service.ts`:

| Plan Tier | Price (USD) | Max Workstations | Speech Allowance | Monthly Tokens | Local Vector Search |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Starter (Free)** | $0 / mo | 1 workstation | 60 min / mo | 500,000 tokens | 50 documents |
| **Pro Power-User** | $19 / mo | 3 workstations | 1,200 min / mo | 5,000,000 tokens | 100,000 documents |
| **Enterprise Team**| $79 / mo | 10 workstations | Pooled unlimited | 25,000,000 tokens | 1,000,000 documents |

---

## 3. Stripe Checkout & Customer Portal Architecture

### 3.1 Checkout Session Flow (`POST /api/billing/checkout`)
1. User logs into the VESPER Launchpad web dashboard.
2. User selects Pro or Enterprise and clicks "Upgrade".
3. The server checks whether the user already has a `stripeCustomerId`:
   - If yes: associates the checkout session directly with the existing customer.
   - If no: passes the user's verified email and `client_reference_id = user.id`.
4. Returns Stripe Checkout redirect URL.
5. In test environment (or development), if `STRIPE_SECRET_KEY` is not set, it safely returns a simulated test session. In production (`NODE_ENV === "production"`), it throws a fatal configuration exception rather than silently simulating card transactions.

### 3.2 Customer Billing Portal (`POST /api/billing/portal`)
Users with an active Stripe customer record can access the Stripe Customer Billing Portal to update credit cards, download invoices, or cancel their subscription. The portal session returns a secure short-lived Stripe URL returning to `https://app.vesper.ai/dashboard`.

---

## 4. Cryptographic Webhook Gateway (`POST /api/stripe/webhook`)

### 4.1 HMAC SHA-256 Signature Verification
All incoming webhook requests from Stripe must carry the `stripe-signature` header. The webhook handler verifies the signature against the configured `STRIPE_WEBHOOK_SECRET` using `stripeService.verifyWebhookEvent(rawText, sigHeader)`:
- If `STRIPE_WEBHOOK_SECRET` is configured and the signature header is missing, the request is rejected with `400 Bad Request`.
- If the signature hash does not match, `constructEvent` throws and returns `400 Bad Request` with `{ error: "Invalid webhook signature" }`.

### 4.2 Idempotency & Replay Protection
Webhooks may be re-delivered by Stripe due to network delays. To prevent duplicate entitlement provisioning or duplicated welcome emails:
1. Every event has a unique `eventId` (e.g., `evt_1M5...`).
2. The server queries `db.isWebhookProcessed(eventId)`.
3. If already processed, it immediately responds with `200 OK` and payload `{ received: true, deduplicated: true, eventId }`.
4. If new, the event is atomically recorded in the `processed_webhooks` collection before performing state mutations.

---

## 5. Subscription Lifecycle State Machine

The server synchronizes user access based on incoming Stripe webhook events:

```
                 [ checkout.session.completed ]
      +----------------------------------------------------> [ ACTIVE ]
      |                                                        |   ^
      |                                  [ payment_failed ]    |   | [ invoice.paid ]
      |                                                        v   |
[ STARTER (Free) ] <---------------------------------------- [ PAST_DUE ]
                     [ customer.subscription.deleted ]
```

1. **`checkout.session.completed`:**
   - Upgrades user to `pro` (or enterprise).
   - Sets `subscriptionStatus = "active"`.
   - Activates software license (`licenseActive = true`).
   - Sets monthly token quota to 5,000,000 tokens.
   - Dispatches welcome confirmation email.

2. **`invoice.payment_failed`:**
   - Sets `subscriptionStatus = "past_due"`.
   - Entitlement engine immediately disables cloud AI (`canUseCloudAI = false`) and pauses license activation until payment succeeds.

3. **`customer.subscription.deleted`:**
   - Sets `subscriptionStatus = "canceled"`.
   - Downgrades account tier to `free`.
   - Sets `licenseActive = false`.

---

## 6. Atomic Token Quota & Concurrency Protection

To prevent concurrent requests from overdrafting token quotas:
- Quota deductions are governed by `db.consumeTokenQuotaAtomic(userId, tokens)`.
- A per-user mutex lock queue guarantees serial execution of quota evaluations.
- Verified in Scenario 11: 5 simultaneous parallel requests to `/api/ai/complete` on a 200-token balance allowed exactly 2 requests (100 tokens each) and rejected the remaining 3 with `429 Too Many Requests`. Final database usage was strictly capped at 200/200 tokens.

---

## 7. Operational Incident Runbook

### Incident: Webhook Signature Failures
- **Symptom:** Stripe Dashboard shows webhook deliveries failing with HTTP 400.
- **Root Cause:** `STRIPE_WEBHOOK_SECRET` mismatch between Stripe Dashboard and environment.
- **Remediation:**
  1. Open Stripe Dashboard -> Developers -> Webhooks.
  2. Select the endpoint (`https://app.vesper.ai/api/stripe/webhook`).
  3. Click "Reveal Signing Secret" (`whsec_...`).
  4. Update `STRIPE_WEBHOOK_SECRET` in production environment variables and restart container.

### Incident: Duplicate Charge Replays
- **Symptom:** Customer claims double billing.
- **Investigation:** Inspect Stripe event log and query `db.isWebhookProcessed(eventId)`.
- **Mitigation:** The idempotency layer guarantees each event is credited once. If Stripe shows two distinct payment intents, review customer checkout history and issue a refund via Stripe Dashboard.

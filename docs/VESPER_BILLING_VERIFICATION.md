# VESPER SaaS Stripe Billing Verification & Test-Mode Runbook

**Document Version:** 1.0.0  
**Effective Date:** October 2026  
**Status:** AUTHORITATIVE VERIFICATION RUNBOOK  
**Payment Verification Status:** `BLOCKED (EXTERNAL CREDENTIALS NOT CONFIGURED)`  

---

## 1. Executive Summary & Verification Status

VESPER integrates Stripe Billing for recurring SaaS subscriptions across its Free ($0), Pro ($29/month), and Enterprise ($199/month) tiers.

### Current Verification Audit
- **Codebase Integration:** `IMPLEMENTED AND VERIFIED`. The Stripe service layer (`launchpad/src/server/stripe-service.ts`) and webhook ingestion gateway (`launchpad/src/server/api-handler.ts`) are fully implemented and verified via automated end-to-end integration tests (`launchpad/tests/run-production-tests.mjs`).
- **Cryptographic Signature Verification:** `IMPLEMENTED AND VERIFIED`. Webhook payloads require strict HMAC-SHA256 signature verification matching Stripe's header contract `stripe-signature: t=timestamp,v1=signature`.
- **Atomic Idempotency:** `IMPLEMENTED AND VERIFIED`. All received webhook event IDs are atomically recorded in MongoDB (`processedWebhookEvents: { eventId, processedAt }`) to prevent duplicate processing on Stripe retries.
- **Live Test-Mode Checkout Execution:** `BLOCKED (EXTERNAL CREDENTIALS NOT CONFIGURED)`. Neither `STRIPE_SECRET_KEY` nor `STRIPE_WEBHOOK_SECRET` are provided in the execution environment or local `.env`. Live browser redirection to Stripe's hosted Checkout page and real API calls to `api.stripe.com` require active test keys.

This document serves as the **Standard Operating Procedure (SOP)** to execute and verify test-mode payments once developer credentials are provisioned.

---

## 2. Stripe Test-Mode Provisioning Prerequisites

To execute test transactions, obtain the following credentials from the [Stripe Dashboard](https://dashboard.stripe.com/test/apikeys):

1. **Secret Key (`STRIPE_SECRET_KEY`):** Format `sk_test_51...` (Publishable key is not required because VESPER uses server-side Stripe Checkout sessions).
2. **Webhook Secret (`STRIPE_WEBHOOK_SECRET`):** Format `whsec_...` (Generated via Stripe CLI or Dashboard Webhook settings).
3. **Product & Price Configuration:**
   - **Pro Tier:** Recurring monthly price of **$29.00 USD** (`price_pro_...`).
   - **Enterprise Tier:** Recurring monthly price of **$199.00 USD** (`price_enterprise_...`).

Update `launchpad/.env`:
```env
STRIPE_SECRET_KEY=sk_test_51...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRO_PRICE_ID=price_pro_test_id
STRIPE_ENTERPRISE_PRICE_ID=price_enterprise_test_id
```

---

## 3. Local Webhook Forwarding with Stripe CLI

Stripe requires a publicly reachable endpoint or a local CLI tunnel to deliver asynchronous webhook events to `localhost:8080`.

### Step 1: Install & Authenticate Stripe CLI
```powershell
# Using Scoop / Chocolatey or direct binary download
scoop install stripe
stripe login
```

### Step 2: Forward Webhook Events to the VESPER Gateway
Run the listener in a dedicated terminal window:
```powershell
stripe listen --forward-to localhost:8080/api/stripe/webhook
```
The CLI will output a local signing secret:
```
> Ready! Your webhook signing secret is whsec_1234567890abcdef...
```
Export this key as `STRIPE_WEBHOOK_SECRET` in your environment or `.env`.

---

## 4. End-to-End Test Matrix & Card Simulation Scenarios

Use the following official Stripe test card numbers to validate subscription lifecycle transitions:

| Scenario | Test Card Number | Expiry / CVC | Expected Application Response | State Transition in MongoDB |
| :--- | :--- | :--- | :--- | :--- |
| **TC-01: Frictionless Pro Subscription** | `4242 4242 4242 4242` | Any future / `123` | Immediate HTTP 303 redirect to Stripe Checkout, instant payment success, return to `/dashboard?success=1`. | User tier updated to `pro`, device limit set to `3`, monthly cloud tokens set to `5,000,000`. |
| **TC-02: 3D Secure (3DS) Friction / Challenge** | `4000 0027 6000 3184` | Any future / `123` | Stripe presents 3DS modal challenge. Click "Complete Authentication". Webhook fires on completion. | Payment verified after challenge. User tier updated to `pro`. |
| **TC-03: Frictionless Enterprise Subscription** | `4242 4242 4242 4242` | Any future / `123` | Checkout succeeds with $199 invoice. | User tier updated to `enterprise`, device limit set to `999`, monthly cloud tokens set to `25,000,000`. |
| **TC-04: Card Declined (Generic)** | `4000 0000 0000 0002` | Any future / `123` | Checkout shows card decline notice in UI. No webhook emitted. | User tier remains `free`. Zero quota changes. |
| **TC-05: Insufficient Funds** | `4000 0000 0000 0127` | Any future / `123` | Payment declined for insufficient balance. | User tier remains unchanged. |

---

## 5. Webhook Contract & Event Lifecycle Verification

VESPER handles 5 core Stripe webhook events. Each event updates customer state in MongoDB:

```
[Customer Pays on Stripe Checkout]
                |
                v (POST /api/stripe/webhook)
+-----------------------------------------------+
| 1. Signature Verification                     |
|    HMAC-SHA256 with STRIPE_WEBHOOK_SECRET     |
+-----------------------------------------------+
                | (Valid Signature)
                v
+-----------------------------------------------+
| 2. Idempotency Check                          |
|    MongoDB: processedWebhookEvents.eventId   |
+-----------------------------------------------+
                | (Unprocessed Event)
                v
+--------------------------------------------------------------+
| 3. Event Router & State Reconciliation                       |
|    - checkout.session.completed     -> Activate Subscription |
|    - customer.subscription.updated  -> Sync Plan & Period    |
|    - customer.subscription.deleted  -> Downgrade to Free     |
|    - invoice.payment_succeeded      -> Reset Monthly Quota   |
|    - invoice.payment_failed         -> Mark Past Due / Alert |
+--------------------------------------------------------------+
```

### 5.1 CLI Simulation Commands
To test each lifecycle transition without manually going through the browser Checkout form:

```powershell
# 1. Trigger checkout.session.completed
stripe trigger checkout.session.completed

# 2. Trigger customer.subscription.updated (e.g. tier upgrade)
stripe trigger customer.subscription.updated

# 3. Trigger customer.subscription.deleted (cancellation)
stripe trigger customer.subscription.deleted

# 4. Trigger invoice.payment_succeeded
stripe trigger invoice.payment_succeeded

# 5. Trigger invoice.payment_failed
stripe trigger invoice.payment_failed
```

### 5.2 Verification Query in MongoDB
Verify that user state reflects the Stripe event:
```javascript
db.users.findOne(
  { email: "user@vesper.ai" },
  { subscription: 1, usage: 1, stripeCustomerId: 1, updatedAt: 1 }
);
```

Expected schema output for an active Pro user:
```json
{
  "_id": "671e...12",
  "email": "user@vesper.ai",
  "stripeCustomerId": "cus_R4a9...",
  "subscription": {
    "tier": "pro",
    "status": "active",
    "stripeSubscriptionId": "sub_1Q...",
    "currentPeriodEnd": "2026-11-28T00:00:00.000Z",
    "cancelAtPeriodEnd": false
  },
  "usage": {
    "cloudTokensUsed": 0,
    "cloudTokensLimit": 5000000,
    "cloudVoiceMinutesUsed": 0,
    "cloudVoiceMinutesLimit": 1200
  }
}
```

---

## 6. Failure Modes & Edge Case Recovery

1. **Webhook Delivery Failure (HTTP 500 / Network Timeout):**
   - Stripe automatically retries webhook deliveries with exponential backoff over 72 hours (at intervals of 1 hour, 2 hours, 4 hours, etc.).
   - The VESPER API gateway returns HTTP 200 immediately upon database commitment, ensuring Stripe acknowledges delivery.
2. **Out-of-Order Webhook Delivery:**
   - If an `updated` event arrives after a `deleted` event, the gateway checks the event creation timestamp (`event.created`) against the user's `subscription.updatedAt` timestamp to prevent resurrecting cancelled subscriptions.
3. **Database Outage During Webhook Processing:**
   - If MongoDB Atlas is temporarily unreachable, the gateway responds with HTTP 503 Service Unavailable, signaling Stripe to retry the delivery.

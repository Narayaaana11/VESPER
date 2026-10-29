# VESPER Authoritative Pricing, Entitlements & Subscription Architecture

**Document Version:** 1.0.0  
**Effective Date:** October 2026  
**Audience:** Founder, Revenue Operations, Systems Architects, Support Engineering  
**Source Code Baseline:** `launchpad/src/server/plans.ts`, `stripe-service.ts`, `db.ts`, `PricingTable.tsx`  
**Status:** OFFICIAL AUTHORITATIVE SPECIFICATION  

---

## 1. Single Source of Truth Plan Specification

All pricing tiers, feature flags, token quotas, and hardware pairing allowances across the VESPER ecosystem are governed by a single authoritative module: `launchpad/src/server/plans.ts`.

This configuration is enforced uniformly across:
- **Public Marketing & Landing Page:** `launchpad/src/components/PricingSection.tsx`
- **Subscriber Dashboard:** `launchpad/src/routes/dashboard.tsx`
- **Stripe Checkout & Billing Portal Service:** `launchpad/src/server/stripe-service.ts`
- **API Webhook Lifecycle Processor:** `launchpad/src/server/api-handler.ts`
- **Database Atomic Entitlements Check:** `launchpad/src/server/db.ts` (`checkEntitlements`, `consumeTokenQuotaAtomic`)
- **Desktop Electron Assistant:** `Production/src/renderer/src/components/PricingTable.tsx`

---

## 2. Authoritative Subscription Tier Matrix

| Dimension | Free Tier | Pro Tier (Most Popular) | Enterprise Fleet Tier |
| :--- | :--- | :--- | :--- |
| **Monthly Price (USD)** | **$0.00 / month** | **$29.00 / month** | **$199.00 / month** |
| **Annual Price (USD)** | **$0.00 / year** | **$290.00 / year** ($24.17/mo, ~17% off) | **$1,980.00 / year** ($165.00/mo, ~17% off) |
| **Allowed Paired Devices** | **1 Workstation** | **Up to 3 Workstations** | **Unlimited / 999 Workstations** |
| **Local Whisper ONNX Transcription**| **UNLIMITED ($0.00 cost)** | **UNLIMITED ($0.00 cost)** | **UNLIMITED ($0.00 cost)** |
| **Pooled Cloud Voice Allocation** | **0 mins / month** | **1,200 mins / mo (20.0 hours)** | **6,000 mins / mo (100.0 hours)** |
| **Cloud Speech Provider & Model** | N/A (Local compute only) | Groq Whisper Large-v3-Turbo | Groq Whisper Large-v3-Turbo |
| **Cloud Speech Rate / Cost** | $0.00 | $0.0400 / audio hour | $0.0400 / audio hour |
| **Monthly Cloud AI Token Allowance**| **500,000 tokens / month** | **5,000,000 tokens / month** | **25,000,000 tokens / month** |
| **Primary Cloud LLM Model** | Groq Llama 3.1 8B Instant | Groq Llama 3.3 70B Versatile | Groq Llama 3.3 70B + Custom Adapters |
| **Local Vector RAG Document Index** | **50 documents** | **100,000 documents** | **1,000,000 documents** |
| **Silero Voice Activity Detection** | Included (Local C++ / WASM) | Included (Local C++ / WASM) | Included (Local C++ / WASM) |
| **Selection Transformer (Smart QA)**| Basic grammar polish | Full in-place rewriting & code gen | Fleet-wide custom prompts & rules |
| **Support SLA & Infrastructure** | Community Discord | Priority Email (<24 hr response) | Dedicated Support Engineer & 99.9% SLA |

---

## 3. Reconciling "Unlimited Speech": Edge Compute vs Cloud Quotas

### The Fatal Flaw of Pure-Cloud AI Desktop Wrappers
Unscrupulous AI products frequently advertise "unlimited voice" while blindly piping customer audio to commercial cloud speech APIs. 
- A full-time developer or knowledge worker dictating 8 hours/workday accumulates **176 hours/month of audio**.
- On OpenAI Whisper API ($0.006/min = $0.36/hr), 176 hours costs **$63.36/month**.
- Charging $29/month results in an immediate **loss of -$34.36/month (-118% gross margin)** per active customer.
- If a user leaves the microphone open in a conference room or office (720 hours/month), OpenAI Whisper API costs **$259.20/month**.

### The VESPER Hybrid Economic Defense Architecture
VESPER eliminates this existential SaaS liability through an engineered multi-tier pipeline:

```
[User Speaks Into Microphone]
              |
              v
+-------------------------------+
|  1. Local Silero VAD Filter   | ---> [Silence / Ambient Noise] ---> DISCARDED ON CLIENT ($0.00)
|     (Native Audio Thread)     |
+-------------------------------+
              |
              v (Valid Voice Activity Confirmed)
+-------------------------------+
|   2. Dictation Mode Router    |
+-------------------------------+
         /            \
        /              \
       v                v
[Literal Typing Mode]  [Smart Transform / Rewrite]
       |                        |
       v                        v
+--------------------+   +-----------------------+
| Local Whisper ONNX |   | Gateway Quota Check   |
| Engine on Hardware |   | (Atomic MongoDB CAS)  |
| ($0.00 API Cost)   |   +-----------------------+
+--------------------+               |
                                     v (Within 20 hr pooled quota)
                         +-----------------------+
                         | Groq Whisper Turbo    |
                         | ($0.04 / audio hour)  |
                         +-----------------------+
```

1. **Unlimited Local Whisper ONNX ($0 Marginal Cost):** Literal text dictation (code, comments, emails, regular typing) executes entirely on client hardware using DirectML, CUDA, or CPU ONNX runtime. It operates with 0ms network latency, functions offline on airplanes, and incurs **$0.00 external API cost**.
2. **Pooled Cloud Voice (20 Hours / Month on Pro):** Reserved for complex multi-turn voice commands, intelligent rewriting, and cross-application tool routing where low latency and semantic processing matter. Groq Whisper Large-v3-Turbo costs **$0.04/hour ($0.00067/minute)**.
   - At full 20-hour quota exhaustion, maximum cloud speech cost is strictly **$0.80 / month**.
   - Combined with 5M tokens on Llama 3.3 70B ($3.45 max cost), total infrastructure COGS is capped at **$4.40 / month**.
   - Net gross profit on $29/mo is **$23.31 (80.4% gross margin)** under worst-case 100% quota consumption.
3. **Graceful Quota Degradation:** When a user exhausts their 20-hour cloud pool, the assistant **does not halt or block the user**. It gracefully routes all further dictation to the unlimited local Whisper ONNX engine while alerting the user in the desktop status bar that cloud acceleration has shifted to local processing until the billing cycle resets.

---

## 4. Workstation Device Binding & Cryptographic Pairing Flow

Subscribers cannot share license keys across unentitled machines:
- **Free:** 1 Workstation.
- **Pro:** 3 Workstations (e.g. Work PC, Home PC, Laptop).
- **Enterprise:** Unlimited Workstation Fleet.

### Cryptographic Handshake Protocol
```
[Desktop Assistant Client]                   [VESPER SaaS Gateway]
           |                                           |
           | 1. User clicks "Pair Workstation"         |
           | ----------------------------------------> |
           |                                           | 2. Generates 6-digit CSPRNG code
           |                                           |    Stores in MongoDB with 10m TTL
           | <---------------------------------------- |
           | 3. Displays Code "921041" on Web Portal   |
           |                                           |
           | 4. User inputs code into Desktop App      |
           | ----------------------------------------> |
           |    POST /api/device/pair                  | 5. Atomically consumes code (CAS)
           |    { code: "921041", machineId: "win11" } |    Verifies active device count < limit
           |                                           |    Issues 64-char token: vdesk_...
           | <---------------------------------------- |
           | 6. Stores vdesk_ token in Windows DPAPI   |
```

- **Replay Protection:** Pairing codes are single-use (`consumed: true`). Competing pairing attempts trigger 400 Bad Request.
- **Multi-Tenant Isolation:** Users cannot revoke or view devices belonging to other accounts. Cross-tenant device queries are strictly rejected with 404/403.
- **Revocation:** Users can revoke workstations directly from the dashboard. Once revoked, the desktop client receives 401 Unauthorized and halts cloud AI execution.

---

## 5. Subscription Lifecycle & Automated State Machine

Stripe webhook events update account entitlements in real time via HMAC-verified payloads:

| Stripe Event | Internal State | Desktop Behavior | Cloud Voice | Cloud Tokens |
| :--- | :--- | :--- | :--- | :--- |
| `checkout.session.completed` | `tier: "pro"`, `licenseActive: true` | Pro badge active; 3 device slots enabled | 20 hours pooled | 5,000,000 |
| `invoice.paid` | `licenseActive: true`, quotas reset | Full entitlements refreshed for new 30-day period | Reset to 20 hrs | Reset to 5M |
| `customer.subscription.updated` (`past_due`) | `subscriptionStatus: "past_due"` | Warning notification; Cloud AI temporarily gated | Falling back to local ONNX | Gated |
| `customer.subscription.deleted` | `tier: "free"`, `licenseActive: false` | Account downgraded to Free Tier; excess devices revoked | Local ONNX only | Reset to 500k |

All webhook events enforce SHA-256 HMAC signature verification (`whsec_...`) and database-level event deduplication to guarantee idempotency across network retries.

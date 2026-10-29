# VESPER SaaS Unit Economics, Pricing Strategy & Sustainability Report

**Document Version:** 1.0.0  
**Effective Date:** October 2026  
**Audience:** Founder, Systems Architect, Finance & Revenue Operations  
**Status:** AUTHORITATIVE BASELINE  

---

## 1. Executive Summary & Core Economic Thesis

VESPER is a hybrid desktop-cloud AI computer assistant combining native Windows automation, offline-capable local neural models, and high-throughput cloud inference.

Transitioning from an open desktop utility to a commercial SaaS product requires strict alignment between infrastructure costs, subscription pricing, and user consumption patterns.

### The Core Finding
**Unconstrained cloud AI and naive "unlimited cloud speech" are economically fatal to a $29/month subscription.**
- A single user running open-mic cloud dictation for 8 hours/day (176 hours/month) on standard OpenAI Whisper API costs **$63.36/month**, resulting in an immediate **-$34.36 net loss (-118% gross margin)** on a $29 subscription.
- On Deepgram Nova-2, that same usage costs **$45.41/month**, yielding a **-$16.41 net loss**.

### The Hybrid Solution
VESPER achieves exceptional SaaS unit economics (**81% to 92% gross margins**) by enforcing a **Hybrid Edge-Cloud Architecture**:
1. **Local Voice Activity Detection (VAD):** Silero/WebRTC VAD executes entirely in the Electron native process (`WinKeyServer` / audio capture thread), eliminating 100% of background noise and room silence before audio reaches any network socket.
2. **Local Literal Dictation:** Direct speech-to-text is processed via bundled local Whisper ONNX (running on client CPU/DirectML/CUDA) at **$0.00 external API cost**.
3. **Targeted Cloud Inference:** Cloud speech (Groq Whisper Large-v3-Turbo at $0.04/hour) is metered and pooled for complex voice commands, intelligent rewriting, and smart Q&A.
4. **Token Quota Enforcement:** Strict database-level atomic Compare-And-Swap (CAS) ensures users cannot overdraft allocated monthly token allowances.

---

## 2. Official Provider Pricing Baseline

All pricing data verified from official provider documentation as of October 2026.

| Category | Provider & Model | Pricing Metric | Unit Cost | Verified Source URL |
| :--- | :--- | :--- | :--- | :--- |
| **Speech-to-Text** | Groq Whisper Large-v3-Turbo | Per Audio Hour | **$0.0400 / hr** ($0.00067/min) | [groq.com/pricing](https://groq.com/pricing) |
| **Speech-to-Text** | Deepgram Nova-2 (Batch) | Per Audio Minute | **$0.0043 / min** ($0.2580/hr) | [deepgram.com/pricing](https://deepgram.com/pricing) |
| **Speech-to-Text** | OpenAI Whisper (`whisper-1`) | Per Audio Minute | **$0.0060 / min** ($0.3600/hr) | [openai.com/pricing](https://openai.com/pricing) |
| **Speech-to-Text** | Local Whisper ONNX | Edge Compute (Client) | **$0.0000** (Zero marginal cost) | Local Binary |
| **Cloud LLM** | Groq Llama 3.3 70B Versatile | Per 1M Tokens | **$0.59 In / $0.79 Out** (~$0.69 blended) | [groq.com/pricing](https://groq.com/pricing) |
| **Cloud LLM** | Groq Llama 3.1 8B Instant | Per 1M Tokens | **$0.05 In / $0.08 Out** (~$0.065 blended) | [groq.com/pricing](https://groq.com/pricing) |
| **Cloud LLM** | OpenAI GPT-4o-mini | Per 1M Tokens | **$0.15 In / $0.60 Out** (~$0.30 blended) | [openai.com/pricing](https://openai.com/pricing) |
| **Database** | MongoDB Atlas M0 | Free Tier Cluster | **$0.00 / mo** (512 MB storage) | [mongodb.com/pricing](https://www.mongodb.com/pricing) |
| **Database** | MongoDB Atlas Dedicated M10 | General Purpose Cluster | **~$56.94 / mo** ($0.08/hr, 2GB RAM, 10GB SSD) | [mongodb.com/pricing](https://www.mongodb.com/pricing) |
| **Email** | Resend / Brevo (Transactional) | Free Tier -> Pro | **3k free/mo**, then **$20.00 / mo** for 50k emails | [resend.com/pricing](https://resend.com/pricing) |
| **Payment (US)** | Stripe US | Per Successful Charge | **2.9% + $0.30** + 0.5% Billing = **3.4% + $0.30** | [stripe.com/pricing](https://stripe.com/pricing) |
| **Payment (IN)**| Razorpay / Stripe India | Domestic Cards & UPI | **2.0% + 18% GST** on fees = **~2.36% net** | [razorpay.com/pricing](https://razorpay.com/pricing) |

---

## 3. Subscription Tier Architecture & Quota Design

VESPER offers three subscription tiers designed to maximize customer lifetime value (LTV) while limiting infrastructure liabilities:

### Free Tier ($0 / month)
- **Target Audience:** Open-source adopters, evaluators, students, and trial users.
- **Voice Capabilities:** Unlimited Local Dictation via bundled Whisper ONNX ($0 cost). No cloud speech hours.
- **Cloud AI Quota:** 500,000 tokens/month (routed primarily to high-speed Llama 3.1 8B Instant for prompt crafting and grammar polish).
- **Workstations:** 1 paired desktop device.
- **Marginal Infrastructure Cost:** **$0.04 / active user / month**.

### Pro Tier ($29 / month or $290 / year)
- **Target Audience:** Solo founders, software engineers, content creators, and remote executives.
- **Voice Capabilities:** Unlimited Local Dictation + **20 hours/month pooled Cloud Voice** (Groq Whisper Turbo for complex multi-turn voice commands and smart transcription).
- **Cloud AI Quota:** **5,000,000 tokens/month** (Llama 3.3 70B Versatile for context reasoning, Git inspection, email drafting, and code generation).
- **Workstations:** Up to 3 paired desktop workstations.
- **Priority:** Dedicated low-latency API gateway routing.

### Enterprise Tier ($199 / month)
- **Target Audience:** Software consultancies, agencies, engineering teams, and high-volume professionals.
- **Voice Capabilities:** Unlimited Local Dictation + **100 hours/month pooled Cloud Voice**.
- **Cloud AI Quota:** **25,000,000 tokens/month** (Priority Llama 3.3 70B + custom model adapters).
- **Workstations:** Unlimited paired desktop workstations across team fleets.
- **Support:** Priority onboarding, custom domain integration, and 99.9% uptime SLA.

---

## 4. Comprehensive Unit Economics Matrix (5 User Archetypes)

The following financial models break down unit costs, gross margins, and contribution margins for each usage profile on the **Pro Tier ($29.00/month)**.

Assumptions:
- Payment processing: Stripe US (3.4% + $0.30 = $1.29 fee on $29 charge).
- Cloud voice provider: Groq Whisper Large-v3-Turbo ($0.04/hour).
- Cloud LLM provider: Groq Llama 3.3 70B ($0.69/1M blended tokens).
- Database & infrastructure amortization: $0.15/user/month (MongoDB M10 + transactional email + gateway compute amortized across 500 paid users).

```
+----------------------------------------------------------------------------------------------------+
|                                 PRO TIER ($29.00 / MONTH) UNIT ECONOMICS                           |
+-------------------+---------------+---------------+---------------+----------------+---------------+
| Metric            | Profile 1:    | Profile 2:    | Profile 3:    | Profile 4:     | Profile 5:    |
|                   | Low (20%)     | Typical (40%) | High (75%)    | Full (100%)    | Abusive (Max) |
+-------------------+---------------+---------------+---------------+----------------+---------------+
| Cloud Voice Used  | 4.0 hrs       | 8.0 hrs       | 15.0 hrs      | 20.0 hrs       | 20.0 hrs(Cap) |
| Local Voice Used  | 10.0 hrs      | 25.0 hrs      | 60.0 hrs      | 100.0 hrs      | Unlimited     |
| Cloud Tokens Used | 1,000,000     | 2,000,000     | 3,750,000     | 5,000,000      | 5,000,000(Cap)|
+-------------------+---------------+---------------+---------------+----------------+---------------+
| Revenue (Net VAT) | $29.00        | $29.00        | $29.00        | $29.00         | $29.00        |
| Stripe Fee        | $1.29         | $1.29         | $1.29         | $1.29          | $1.29         |
| Cloud Voice Cost  | $0.16         | $0.32         | $0.60         | $0.80          | $0.80         |
| Local Voice Cost  | $0.00         | $0.00         | $0.00         | $0.00          | $0.00         |
| Cloud LLM Cost    | $0.69         | $1.38         | $2.59         | $3.45          | $3.45         |
| Shared Infra Cost | $0.15         | $0.15         | $0.15         | $0.15          | $0.15         |
+-------------------+---------------+---------------+---------------+----------------+---------------+
| Total COGS        | $2.29         | $3.14         | $4.63         | $5.69          | $5.69         |
| Gross Profit ($)  | $26.71        | $25.86        | $24.37        | $23.31         | $23.31        |
| Gross Margin (%)  | 92.1%         | 89.2%         | 84.0%         | 80.4%          | 80.4%         |
+-------------------+---------------+---------------+---------------+----------------+---------------+
```

### Key Takeaway on Pro Margins
Even at **100% full quota utilization** (Profile 4) where the user exhausts all 20 cloud voice hours and all 5,000,000 tokens, VESPER generates **$23.31 in gross profit per month (80.4% gross margin)**. 

### Enterprise Tier ($199.00 / month) Economics

```
+----------------------------------------------------------------------------------------------------+
| Metric                            | Typical (40% Quota)           | Full Cap (100% Quota)          |
+-----------------------------------+-------------------------------+--------------------------------+
| Cloud Voice Used                  | 40.0 hrs                      | 100.0 hrs                      |
| Cloud Tokens Used                 | 10,000,000                    | 25,000,000                     |
| Revenue                           | $199.00                       | $199.00                        |
| Stripe Fee (3.4% + $0.30)         | $7.07                         | $7.07                          |
| Cloud Voice Cost ($0.04/hr)       | $1.60                         | $4.00                          |
| Cloud LLM Cost ($0.69/1M)         | $6.90                         | $17.25                         |
| Shared Infra & Support            | $1.50                         | $1.50                          |
+-----------------------------------+-------------------------------+--------------------------------+
| Total COGS                        | $17.07                        | $29.82                         |
| Gross Profit ($)                  | $181.93                       | $169.18                        |
| Gross Margin (%)                  | 91.4%                         | 85.0%                          |
+-----------------------------------+-------------------------------+--------------------------------+
```

---

## 5. The "Unlimited Speech" Economic Hazard & Architectural Solution

### Why "Unlimited Cloud Speech" Destroys SaaS Businesses
Many desktop AI wrappers advertise "unlimited speech" while routing raw client audio directly to commercial cloud speech APIs.

Here is the exact math of what happens if VESPER offered unconstrained cloud speech on standard cloud APIs:

| Speech API Provider | Rate per Min | Rate per Hr | Typical Full-Time User (176 hrs/mo) | 24/7 Unmuted Room (720 hrs/mo) |
| :--- | :--- | :--- | :--- | :--- |
| **OpenAI Whisper** | $0.0060 | $0.3600 | **$63.36 / mo** (-$34.36 Net Loss!) | **$259.20 / mo** (-$230.20 Loss!) |
| **Deepgram Nova-2** | $0.0043 | $0.2580 | **$45.41 / mo** (-$16.41 Net Loss!) | **$185.76 / mo** (-$156.76 Loss!) |
| **Groq Whisper Turbo** | $0.00067 | $0.0400 | **$7.04 / mo** (+$21.96 Profit) | **$28.80 / mo** (-$0.20 Loss!) |

### The VESPER Hybrid Edge-Cloud Speech Engine
To guarantee 80%+ margins regardless of user behavior, VESPER employs a 4-layer defense in depth:

```
[User Speaks Into Microphone]
              |
              v
+-------------------------------+
|  1. Native Silero / WebRTC VAD| ---> [Silence / Room Noise] ---> DISCARDED LOCALLY ($0.00)
|     (Client Native Process)   |
+-------------------------------+
              |
              v (Valid Speech Detected)
+-------------------------------+
|   2. Dictation Mode Router    |
+-------------------------------+
         /            \
        /              \
       v                v
[Literal Dictation]   [Smart Command / Rewrite]
       |                        |
       v                        v
+------------------+    +-----------------------+
| Local Whisper    |    | Gateway Quota Check   |
| ONNX Engine      |    | (Atomic MongoDB CAS)  |
| ($0.00 API Cost) |    +-----------------------+
+------------------+                |
                                    v (If within 20 hrs quota)
                        +-----------------------+
                        | Groq Whisper Turbo    |
                        | ($0.04 / audio hour)  |
                        +-----------------------+
```

1. **Native Client VAD:** Never stream raw silence. VAD only emits chunks when active speech exceeds confidence thresholds.
2. **Local Whisper Default:** Literal dictation (writing code, drafting paragraphs, standard typing replacement) executes on the user's hardware via Whisper ONNX (`whisper-base.en` or `whisper-small.en`). Costs $0.00 in external APIs, operates with <150ms latency, and works completely offline.
3. **Metered Cloud Allocation:** Cloud voice is reserved for semantic processing (e.g. "Take my last 3 paragraphs, fix the tone for an investor email, and format the bullet points"). Pro accounts receive a pooled allowance of 20 cloud hours per month.
4. **Hard Database Quota Enforcement:** When 20 cloud hours are reached, the application automatically falls back to the high-performance local Whisper engine without breaking the user's workflow.

---

## 6. Free Tier Sustainability & Conversion Dynamics

### Cost per Monthly Active User (MAU) on Free Tier
- **Voice:** $0.00 (Local Whisper ONNX only).
- **AI Completion:** 500,000 tokens on Groq Llama 3.1 8B Instant ($0.065/1M) = **$0.033 / user / month**.
- **Storage & Auth:** MongoDB Atlas shared storage + session hashing = **~$0.005 / user / month**.
- **Total Free MAU Cost:** **~$0.038 / month** (under 4 cents).

### Free-to-Paid Conversion Threshold
- At an average Pro gross profit of **$25.86 / month** (Typical Profile):
$$\text{Free Users Subsidized per Paid User} = \frac{\$25.86}{\$0.038} \approx 680 \text{ free users}$$
- Even at a conservative **1.5% conversion rate**, every 1,000 signups yields:
  - 15 Pro subscribers = $387.90 net profit.
  - 985 Free users = $37.43 infrastructure cost.
  - **Net Monthly Profit = $350.47** (Organic virality is profitable from day one).

---

## 7. International Expansion & Indian Market Strategy

### 1. Payment Infrastructure: Stripe vs Razorpay
| Dimension | Stripe India | Razorpay | Recommendation |
| :--- | :--- | :--- | :--- |
| **Domestic UPI Support** | Supported via UPI QR/Intent | Native UPI AutoPay recurring | **Razorpay for India domestic** |
| **Credit/Debit Cards** | 2% + 18% GST | 2% + 18% GST | Parity |
| **International Cards** | Global coverage, 135+ currencies | Supported via PayPal / Stripe bridge | **Stripe for Global / US / EU** |
| **Dual Gateway Routing** | Default for USD/EUR/GBP | Default for INR transactions | Implement currency-based routing |

### 2. Reserve Bank of India (RBI) Recurring E-Mandate Compliance
Under RBI regulations (Circular DPSS.CO.PD.No.447/02.14.003/2021-22):
- Recurring subscriptions on Indian credit/debit cards require **AFA (Additional Factor of Authentication / 3D Secure OTP)** during initial registration.
- Subsequent recurring debits up to **₹15,000** require a pre-debit SMS/email notification at least 24 hours prior to charge.
- Debits above ₹15,000 require OTP authentication for every renewal.
- **Implementation:** Razorpay Subscriptions or Stripe India Billing handles automated pre-debit notifications out of the box.

### 3. Goods and Services Tax (GST) Compliance
- SaaS exports to international customers (outside India) qualify as "Zero-Rated Supplies" under LUT (Letter of Undertaking), with 0% GST applicable.
- Domestic Indian customers must be invoiced with **18% GST** (9% CGST + 9% SGST or 18% IGST).
- Stripe Tax and Razorpay Invoicing dynamically calculate and collect GST based on customer billing address and GSTIN.

### 4. Purchasing Power Parity (PPP) Pricing
Selling a desktop utility at $29/month (~₹2,450/month) encounters strong price resistance in emerging markets.
**Recommended Regional Pricing:**
- **United States / Tier 1 (US, UK, EU, CA, AU):** **$29.00 / month** ($290/yr).
- **India / Emerging Markets (IN, BR, SEA):** **₹1,499 / month** (~$17.80/mo) or ₹14,990 / year.
- **Margins at ₹1,499:**
  - Revenue: ₹1,499 ($17.80).
  - Razorpay fee (2.36%): ₹35.38 ($0.42).
  - Typical COGS (Voice + LLM): $1.70 (₹143).
  - **Gross Profit: $15.68 (88% margin)** — fully sustainable and competitive.

---

## 8. Profitability Roadmap & Strategic Milestones

```
+-----------------------------------------------------------------------------------+
| Milestone        | Paid Users | Free Users | MRR       | Total COGS | Net Profit  |
+-----------------------------------------------------------------------------------+
| Seed Launch      | 50         | 1,500      | $1,450    | $175       | $1,275 /mo  |
| Expansion        | 250        | 8,000      | $7,250    | $890       | $6,360 /mo  |
| Growth (Solo MRR)| 1,000      | 35,000     | $29,000   | $3,600     | $25,400 /mo |
| Scale            | 5,000      | 150,000    | $145,000  | $18,200    | $126,800 /mo|
+-----------------------------------------------------------------------------------+
```

### Final Conclusion
VESPER's unit economics are exceptionally robust. Because the core compute architecture leverages client-side neural processing for continuous dictation while reserving fast Groq cloud inference for high-value reasoning, **VESPER avoids the catastrophic cost traps that plague pure cloud wrappers**. 

The Pro Tier ($29/mo) delivers an **80.4% to 92.1% gross margin** across all legitimate usage profiles and maintains a high safety margin against abuse.

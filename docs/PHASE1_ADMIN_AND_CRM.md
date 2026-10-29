# VESPER Phase 1 Founder Administration & CRM Operations Manual

**Document Version:** 1.0.0-phase1-rc1  
**Target Release:** Commercial Phase 1 Release  
**Status:** Approved for Release Operations  
**Author:** VESPER Product Architecture & Founder Operations  

---

## 1. Executive Summary & Purpose

The **VESPER Admin & CRM Portal** is an integrated operational command center embedded directly within the Launchpad SaaS platform ([`launchpad/src/routes/admin.tsx`](file:///c:/Users/gowri/Videos/QEVRA/launchpad/src/routes/admin.tsx)). Designed specifically for a solo founder or lean founding team, it unifies real-time business metrics, customer subscription controls, workstation fleet management, sales lead tracking, and product feedback triage into a single, high-performance interface.

---

## 2. Founder Business Metrics & KPIs

The Admin Overview tab provides live metrics computed from active customer records and Stripe billing states:

### 2.1 KPI Metric Cards
1. **Monthly Recurring Revenue (MRR):**
   - Formula: `(Total Active Pro Users * $29) + (Total Active Enterprise Users * $199)`
   - Formatted in USD with real-time updates upon subscription webhook events.
2. **Annual Recurring Revenue (ARR):**
   - Formula: `MRR * 12`
3. **Total Registered Accounts:**
   - Active count of registered accounts across Free, Pro, and Enterprise tiers.
4. **Active Paired Workstations:**
   - Real-time count of connected Windows desktop workstations currently authorized via cryptographic Ed25519 tokens.
5. **Paid Conversion Rate:**
   - Formula: `(Active Paid Users / Total Registered Accounts) * 100%`

### 2.2 Revenue & Tier Distribution
- Interactive visual breakdown showing customer distribution across Free (BYO), Pro ($29/mo), and Enterprise ($199/mo) plans.

---

## 3. Customer & Subscription Management

The **Users** management interface provides direct administrative control over customer accounts without requiring manual database queries.

### 3.1 Customer Search & Filter
- Search across accounts by email address, customer ID, or Stripe customer ID (`cus_...`).
- Filter by subscription tier (`All`, `Free`, `Pro`, `Enterprise`) or account status (`Active`, `Past Due`, `Canceled`).

### 3.2 Subscription Plan Override
- **Use Case:** Granting complimentary Pro or Enterprise licenses to private beta testers, design partners, or VIP influencers.
- **Action:** Select user -> Click *Edit Tier* -> Choose target tier (`Pro` or `Enterprise`) -> Apply.
- **Backend Effect:** Invokes `/api/admin/users/update-tier`, instantly updating database entitlements and allowing the user to pair additional workstations immediately.

### 3.3 Workstation Fleet Revocation
- View all active devices paired to any customer account.
- Remotely revoke compromised, lost, or decommissioned devices with a single click.
- De-authorized workstations are barred from the cloud API gateway upon their next request.

---

## 4. Founder CRM Pipeline (Sales & Design Partners)

The **CRM Pipeline** tab enables the solo founder to manage sales leads, outbound prospects, enterprise pilots, and design partner conversations directly in Launchpad.

### 4.1 Lead Stages & Workflow
```
+---------------+     +---------------+     +---------------+     +---------------+     +---------------+
|     NEW       | --> |   CONTACTED   | --> |     DEMO      | --> |   CUSTOMER    |     |    CHURNED    |
| Inbound leads |     | Outbound sent |     | Live call set |     | Paid license  |     | Lost or left  |
+---------------+     +---------------+     +---------------+     +---------------+     +---------------+
```

### 4.2 Lead Attributes
- **Contact:** Lead name, email, and company/organization.
- **Estimated Deal Value:** Estimated monthly/annual contract value (e.g. $199/mo for team pilot).
- **Priority:** `Low`, `Medium`, `High`, `Urgent`.
- **Notes & Activity Log:** Freeform interaction history and next-step commitments.

---

## 5. Customer Feedback & Bug Triage Inbox

The **Feedback Inbox** consolidates incoming user inquiries, desktop crash alerts, feature suggestions, and usability issues into an actionable triage queue.

### 5.1 Feedback Attributes & Lifecycle
- **Status States:** `Open` -> `In Review` -> `Resolved` -> `Closed`.
- **Category:** `Bug`, `Feature Request`, `Dictation Accuracy`, `Performance`, `General`.
- **Source Context:** Active application where feedback was submitted (e.g. `VS Code`, `Slack`, `Word`), operating system version, and desktop client build version.
- **Founder Resolution:** One-click status updates with internal resolution notes.

---

## 6. Administrative Security & Audit Governance

### 6.1 Role-Based Access Control (RBAC)
- **Strict Route Protection:** All API handlers under `/api/admin/*` require verified session authentication and validate:
  ```typescript
  if (!user || user.role !== 'admin') {
    return { status: 403, error: 'Forbidden: Administrative access required.' }
  }
  ```
- **Session Expiration:** Admin sessions expire after 24 hours of inactivity.

### 6.2 Immutable Audit Trail
- All administrative actions (plan tier overrides, device revocations, user status modifications) are logged to the `admin_audit_logs` collection with timestamp, administrator user ID, target customer ID, action type, and previous/new values.

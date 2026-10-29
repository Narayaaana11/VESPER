# VESPER SaaS Dependency & License Inventory

> **Document:** `docs/DEPENDENCY_AND_LICENSE_INVENTORY.md`  
> **Status:** Legal Compliance & Supply Chain Audit  
> **Date:** October 2026  

---

## 1. Compliance Statement & Legal Posture

VESPER is a proprietary commercial desktop and SaaS application. All external open-source software (OSS) libraries integrated into the codebase have been evaluated to ensure:
1. Zero inclusion of restrictive copyleft licenses (GPL v2/v3, AGPL, SSPL) in distributed client binaries.
2. Compliance with attribution, notice preservation, and source-available conditions.
3. Adherence to special terms, including the **Commons Clause** restriction on React Bits.

---

## 2. Production Desktop Application (`Production/`)

| Package Name | Version | License | Commercial Compatibility | Purpose / Usage |
| :--- | :--- | :--- | :--- | :--- |
| `electron` | `^34.2.0` | MIT | Approved | Desktop runtime container |
| `electron-vite` | `^2.3.0` | MIT | Approved | Build system and bundling |
| `react` / `react-dom` | `^18.3.1` | MIT | Approved | User interface framework |
| `@xenova/transformers` | `^2.17.2` | Apache 2.0 | Approved | In-process local ONNX speech & embedding models |
| `sql.js` | `^1.14.2` | MIT | Approved | WebAssembly SQLite database for local vector RAG |
| `node-global-key-listener`| `^0.3.0` | MIT | Approved | Low-level push-to-talk keyboard hook |
| `lucide-react` | `^1.16.0` | ISC | Approved | Minimalist interface icons |
| `motion` | `^13.3.0` | MIT | Approved | Hardware-accelerated UI transitions |
| `animejs` | `^4.5.0` | MIT | Approved | Smooth cursor guidance animations |
| `ws` | `^8.22.0` | MIT | Approved | Local MCP server websocket communication |
| `dotenv` | `^17.4.2` | BSD-2-Clause | Approved | Environment variable loading |
| `vitest` | `^2.1.9` | MIT | Approved (Dev) | Unit and integration test runner |

---

## 3. SaaS Web Portal & API Server (`launchpad/`)

| Package Name | Version | License | Commercial Compatibility | Purpose / Usage |
| :--- | :--- | :--- | :--- | :--- |
| `stripe` | `^17.7.0` | MIT | Approved | Stripe billing, checkout, and webhook verification |
| `@playwright/test` | `^1.51.0` | Apache 2.0 | Approved (Dev) | Multi-browser end-to-end acceptance testing |
| `@tanstack/react-router` | `1.170.18` | MIT | Approved | Client-side routing with type safety |
| `@tanstack/react-start` | `1.168.32` | MIT | Approved | Full-stack server-side rendering framework |
| `nitro` | `3.0.260603-beta`| MIT | Approved | Universal HTTP server engine |
| `tailwindcss` | `^4.2.1` | MIT | Approved | Utility-first styling engine |
| `@radix-ui/react-*` | `^1.1.x` | MIT | Approved | Headless accessible UI component primitives |
| `mongodb` | `^7.7.0` | Apache 2.0 | Approved | MongoDB Atlas cloud persistence driver |
| `nodemailer` | `^10.0.16` | MIT | Approved | Transactional verification and welcome emails |
| `zod` | `^3.25.76`| MIT | Approved | Type-safe schema validation |
| `lucide-react` | `^0.575.0`| ISC | Approved | SaaS dashboard iconography |
| `sonner` | `^2.0.7` | MIT | Approved | Toast notifications |

---

## 4. Special License Notice: React Bits (DavidHDev/react-bits)
- **License:** MIT License with Commons Clause Condition.
- **Specific Term:** *"The Software is provided to you under the terms of the MIT License, except that the Software may not be sold, sublicensed, or redistributed as a standalone component library, template, or development tool."*
- **VESPER Implementation Compliance:** VESPER selectively uses customized React Bits animation components (`CountUp`, `DecryptedText`, `SpotlightCard`) purely as internal UI styling elements for its commercial desktop application and dashboard. VESPER does not resell, sublicense, or distribute React Bits as a standalone library or UI kit. All original copyright headers and notices are preserved.

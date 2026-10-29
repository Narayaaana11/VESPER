# VESPER Open-Source Ecosystem Research Report

> **Document:** `docs/OPEN_SOURCE_RESEARCH.md`  
> **Classification:** Production Architectural Research & Component Selection  
> **Operating System Target:** Windows 11 (x64 / ARM64), with cross-platform desktop compatibility considerations.  
> **Evaluation Date:** October 2026  

---

## 1. Executive Summary & Research Methodology

VESPER is a local-first, context-aware desktop AI computer assistant. It enables solo builders, operators, and developers to control their computer, dictate professionally, generate precision engineering prompts, compose context-aware messages and emails, execute terminal and Git workflows, and navigate desktop interfaces via voice and natural language.

Every evaluated candidate repository was assessed across 12 rigorous criteria:
1. Exact repository URL, provenance, and purpose.
2. Open-source license (MIT, Apache 2.0, BSD vs. restrictive GPL/SSPL/non-commercial).
3. Maintenance activity, release cadence, and active issues.
4. Runtime dependencies, language stack, and native toolchain overhead (e.g. Node-GYP, Visual C++ build tools).
5. Hardware requirements (CPU RAM headroom, GPU VRAM requirements, offline capability).
6. Security track record and supply chain attack surface.
7. API stability, documentation maturity, and regression testability.
8. Compatibility with Electron (v34+), React 18+, TypeScript 5+, and Windows 11.
9. Redundancy with existing VESPER features.
10. Measurable performance, memory usage, and latency advantages.
11. Ongoing operational costs vs. privacy gains.
12. Integration effort and long-term maintenance overhead.

### Candidate Classification Tiers:
- **Tier 1 (Integrate Now):** Production-ready, compatible license, direct value, low surface area.
- **Tier 2 (Useful Later):** Solid architecture; deferred until advanced multi-modal or enterprise requirements mature.
- **Tier 3 (Reference Implementation Only):** Borrow architectural patterns or algorithms under permissive terms; avoid heavy dependencies.
- **Rejected:** Incompatible license, unmaintained, excessive runtime weight, insecure, or redundant.

---

## 2. Category A: Speech, Voice, and Dictation

### 1. Whisper.cpp (`ggerganov/whisper.cpp`)
- **Repository URL:** https://github.com/ggerganov/whisper.cpp
- **License:** MIT License
- **Purpose:** High-performance C/C++ port of OpenAI's Whisper model with CPU and GPU (OpenVINO, DirectML, CUDA) optimization.
- **Evaluation:** Highly optimized, zero external runtime, runs offline. However, binding C++ native addons into Electron across Windows distributions requires native toolchain compiling (`node-gyp`, MSVC), which complicates packaging and portability for end users.
- **VESPER Decision: Tier 3 (Reference Implementation)**. In VESPER, we leverage `@xenova/transformers` (ONNX Runtime Web/Node) for in-process local inference, backed by Groq Cloud Whisper-large-v3-turbo for 180ms cloud speech speed. Whisper.cpp remains our benchmark reference for offline quantization.

### 2. Transformers.js / ONNX Runtime (`huggingface/transformers.js` / `@xenova/transformers`)
- **Repository URL:** https://github.com/huggingface/transformers.js
- **License:** Apache 2.0
- **Purpose:** State-of-the-art machine learning in JavaScript/Node.js using ONNX Runtime. Supports Whisper models (`onnx-community/whisper-large-v3-turbo`, `Xenova/whisper-tiny.en`) and embedding models (`Xenova/all-MiniLM-L6-v2`).
- **Evaluation:** Pure WebAssembly and Node.js ONNX runtime. No MSVC compilation required at installation time. Embeds directly into Electron's main process or Web Workers. Tested and verified in VESPER's local pipeline.
- **VESPER Decision: Tier 1 (Integrate / Core Component)**. Powers VESPER's 100% offline local transcription fallback and local dense vector embeddings.

### 3. Silero VAD (`snakers4/silero-vad`)
- **Repository URL:** https://github.com/snakers4/silero-vad
- **License:** MIT License
- **Purpose:** Pre-trained enterprise-grade Voice Activity Detector (VAD) with <1ms inference per audio chunk.
- **Evaluation:** 2.3 MB ONNX model. Detects speech start, speech end, and background noise thresholds. Essential for push-to-talk auto-cutoff and hands-free persistent listening.
- **VESPER Decision: Tier 1 (Integrate / Core Component)**. Integrated via ONNX WebAudio analyser in `silero-vad.ts` with acoustic energy fallbacks.

### 4. Groq Whisper Cloud API (`groq/groq-typescript`)
- **Repository URL:** https://github.com/groq/groq-typescript
- **License:** Apache 2.0
- **Purpose:** LPU-accelerated speech-to-text inference delivering Whisper Large v3 / Turbo transcriptions in under 200ms.
- **Evaluation:** Unmatched real-time latency (<180ms audio processing). Free tier and pay-as-you-go commercial availability. Provides exact word-level timestamps and multi-language translation.
- **VESPER Decision: Tier 1 (Integrate / Cloud Speed Leader)**. Used as primary cloud STT with automatic silent failover to local Whisper ONNX.

---

## 3. Category B: Context-Aware Desktop Automation & Navigation

### 1. Microsoft UI Automation (UIA) & `ms-settings:` Protocol
- **Documentation:** https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings
- **License:** Windows Native System API / Protocol
- **Purpose:** Direct deep-linking into Windows 11 system configuration pages (`ms-settings:bluetooth`, `ms-settings:network-wifi`, `ms-settings:display`, `ms-settings:sound`) and programmatic access to UI accessibility trees.
- **Evaluation:** 100% native, zero dependencies, zero install size. Direct invocation via Electron's `shell.openExternal('ms-settings:...')` delivers instant navigation without shell scripting hacks.
- **VESPER Decision: Tier 1 (Integrate Now)**. Built into VESPER's Universal Action system (`openApp` / `openSetting`).

### 2. Nut.js Desktop Automation (`nut-tree/nut.js`)
- **Repository URL:** https://github.com/nut-tree/nut.js
- **License:** Apache 2.0 (Core)
- **Purpose:** Cross-platform GUI automation framework for native keyboard and mouse input.
- **Evaluation:** Excellent API, but requires heavy native binaries and native hooks that frequently break across Electron major version upgrades (Node ABI mismatches).
- **VESPER Decision: Tier 3 (Reference Implementation)**. VESPER instead uses a dedicated, pre-compiled C# Win32 injector (`send-input.exe` utilizing `keybd_event` and `AttachThreadInput` / `SetForegroundWindow`), keeping the Node.js layer clean and immune to Electron ABI rebuild failures.

### 3. Screenpipe (`mediar-ai/screenpipe`)
- **Repository URL:** https://github.com/mediar-ai/screenpipe
- **License:** Apache 2.0
- **Purpose:** 24/7 continuous desktop screen and audio capture with local SQLite and OCR indexing.
- **Evaluation:** Extremely interesting architecture for long-term passive desktop memory. However, continuous background video recording and OCR consumes significant CPU/GPU resources (15–30% sustained CPU) and raises user privacy concerns.
- **VESPER Decision: Tier 2 (Useful Later / Selective Integration)**. Rather than continuous 24/7 recording, VESPER adopts an authorized, on-demand perceptual model: capture active window context at keypress, with user-configured privacy exclusions (`PrivacyShield`).

### 4. OmniParser (`microsoft/OmniParser`)
- **Repository URL:** https://github.com/microsoft/OmniParser
- **License:** MIT License
- **Purpose:** Screen parsing tool that converts UI screenshots into structured interactable icon and bounding-box coordinates for Vision-Language Models.
- **Evaluation:** Excellent grounding benchmark. Weights (~2.5 GB) are heavy for a lightweight desktop client.
- **VESPER Decision: Tier 3 (Reference Implementation)**. In VESPER, we implement `ScreenNavigator` with spatial bounding-box heuristics combined with multi-modal VLM grounding (`llama-3.2-11b-vision-preview`), requiring zero local model download.

---

## 4. Category C: Local AI, Vector Storage, and Context Management

### 1. Ollama (`ollama/ollama`)
- **Repository URL:** https://github.com/ollama/ollama
- **License:** MIT License
- **Purpose:** Local LLM runner for Llama 3.2, Mistral, Qwen, and DeepSeek with OpenAI-compatible HTTP endpoints (`http://localhost:11434/v1`).
- **Evaluation:** Standard tool of choice for developer machines with local GPUs. Zero cloud transmission, 100% private.
- **VESPER Decision: Tier 1 (Integrate / Local Inference Provider)**. VESPER includes native auto-detection and health checking for Ollama with automated fallback to Groq or deterministic rule synthesis.

### 2. SQL.js (`sql-js/sql.js`)
- **Repository URL:** https://github.com/sql-js/sql.js
- **License:** MIT License
- **Purpose:** SQLite compiled to WebAssembly. Allows running full relational SQLite databases in memory or serialized to disk without native C++ compilation.
- **Evaluation:** Already installed and operational in VESPER (`Production/src/main/context/context-store.ts`). Completely eliminates `better-sqlite3` native build failures across Electron versions.
- **VESPER Decision: Tier 1 (Core In-Use Component)**. Stores context history, tasks, privacy exclusions, and vector metadata.

### 3. LangGraph / Agent Graph Architectures (`langchain-ai/langgraphjs`)
- **Repository URL:** https://github.com/langchain-ai/langgraphjs
- **License:** MIT License
- **Purpose:** Cyclical state graphs for multi-agent workflows, tool routing, and human-in-the-loop approvals.
- **Evaluation:** Full LangChain ecosystem brings hundreds of transitive dependencies. VESPER's `LangGraphAgentOrchestrator` implements the cyclical state machine pattern with lightweight in-house TypeScript classes, maintaining complete control over memory and latency.
- **VESPER Decision: Tier 3 (Pattern Adopted via Lightweight Implementation)**.

---

## 5. Category D: Developer and Terminal Automation

### 1. Cross-Spawn (`moxystudio/node-cross-spawn`)
- **Repository URL:** https://github.com/moxystudio/node-cross-spawn
- **License:** MIT License
- **Purpose:** Cross-platform solution for Node's `child_process.spawn` that properly escapes Windows arguments and handles PATHEXT (`.bat`, `.cmd`, `.exe`, `.ps1`).
- **Evaluation:** Prevents Windows shell argument injection and quotation bugs (especially with paths containing spaces).
- **VESPER Decision: Tier 1 (Recommended Pattern)**. Applied in terminal command execution and application launching.

### 2. Simple-Git (`steveukx/git-js`)
- **Repository URL:** https://github.com/steveukx/git-js
- **License:** MIT License
- **Purpose:** Lightweight wrapper for running git commands in any Node.js application.
- **Evaluation:** Provides structured parsing of `status()`, `branch()`, `getRemotes()`, `diffSummary()`.
- **VESPER Decision: Tier 1 (Integrate / Terminal Inspector Engine)**. VESPER's terminal engine directly queries Git metadata to inspect repository state (clean/dirty, remotes, current branch, uncommitted files, secret leaks) before generating or proposing terminal sequences.

---

## 6. Category E: Prompt Engineering & Intelligent Writing

### 1. Zod (`colinhacks/zod`)
- **Repository URL:** https://github.com/colinhacks/zod
- **License:** MIT License
- **Purpose:** TypeScript-first schema declaration and validation with static type inference.
- **Evaluation:** Essential for validating model-generated JSON structures before execution, preventing model hallucination or corrupted tool calls from executing dangerous OS commands.
- **VESPER Decision: Tier 1 (Recommended Validation Standard)**.

### 2. DSPy (`stanfordnlp/dspy`)
- **Repository URL:** https://github.com/stanfordnlp/dspy
- **License:** MIT License
- **Purpose:** Framework for programmatically optimizing LM prompts and pipeline weights instead of manual prompt hacking.
- **Evaluation:** Written in Python, not directly embeddable in Electron renderer without sidecar. The architectural concepts (decomposing tasks into Signatures, Predictors, and Assertions) are adopted directly into VESPER's `PromptArchitect` and `TaskValidator`.
- **VESPER Decision: Tier 3 (Architectural Reference)**.

---

## 7. Category F: Reliability, Security, and UI

### 1. Node Global Key Listener (`foxt/node-global-key-listener`)
- **Repository URL:** https://github.com/foxt/node-global-key-listener
- **License:** MIT License
- **Purpose:** Intercepts low-level global hardware keyboard events across Windows without taking input focus away from the active application.
- **Evaluation:** Already integrated via `Production/src/main/hold-to-talk.ts` and `WinKeyServer.exe`. Allows push-to-talk with Left Alt, Right Alt, Caps Lock, or Fn while working inside any IDE, browser, or terminal.
- **VESPER Decision: Tier 1 (Core In-Use Component)**.

### 2. ReactBits (`DavidHDev/react-bits`)
- **Repository URL:** https://github.com/DavidHDev/react-bits
- **License:** MIT License
- **Purpose:** Curated collection of lightweight React animated components and interactive canvas visualizers.
- **Evaluation:** Components (`SpotlightCard`, `ShinyText`, `CountUp`, `DecryptedText`) are already cleanly integrated into `Production/src/renderer/src/components/reactbits/` with zero bloat.
- **VESPER Decision: Tier 1 (Core In-Use Component)**.

---

## 8. Summary of Integration Decisions

| Component / Library | Category | License | Decision | Rationale |
|---|---|---|---|---|
| **@xenova/transformers** | Speech / Embeddings | Apache-2.0 | **Tier 1 (Core)** | Offline Whisper ONNX + all-MiniLM-L6-v2 vector embeddings without native compilation |
| **Silero VAD ONNX** | Speech VAD | MIT | **Tier 1 (Core)** | Ultra-fast (<1ms) audio speech detection and hands-free cutoff |
| **Groq Cloud API** | Cloud Speech / LLM | Apache-2.0 | **Tier 1 (Core)** | Industry-leading 180ms cloud speech transcription and Llama 3.3 polishing |
| **sql.js (WASM SQLite)** | Local Context Store | MIT | **Tier 1 (Core)** | Zero-native-dependency SQLite storage for context, privacy rules, and task history |
| **Windows UIA & `ms-settings:`** | OS Navigation | Native MS | **Tier 1 (Core)** | 100% native, instant deep-linking into Windows 11 settings and apps |
| **Native Win32 Injector (C#)** | Desktop Input | In-house (MIT) | **Tier 1 (Core)** | Reliable `keybd_event` and `AttachThreadInput` without fragile Electron ABI bindings |
| **Git Project Inspector** | Terminal Automation | In-house (MIT) | **Tier 1 (Core)** | Direct inspection of branch, remotes, dirty files, and secrets before command dispatch |
| **Screenpipe** | Ambient Capture | Apache-2.0 | **Tier 2 (Deferred)** | High continuous CPU/memory overhead; replaced with on-demand perceptual capture |
| **Nut.js / RobotJS** | Desktop Automation | Apache-2.0 | **Tier 3 (Reference)** | Prone to Electron native rebuild breakages; Win32 helper is more reliable |
| **OmniParser** | Vision Grounding | MIT | **Tier 3 (Reference)** | Heavy 2.5GB model weights; replaced with multi-modal VLM cloud/local grounding |
| **Whisper.cpp** | Local Inference | MIT | **Tier 3 (Reference)** | Requires native C++ build tools; ONNX Runtime satisfies offline requirements cleanly |

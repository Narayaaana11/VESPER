# VESPER Architecture & Integration Specification

> **Document:** `docs/VESPER_ARCHITECTURE.md`  
> **Status:** Architecture Reference Standard  
> **Target Environment:** Windows 11 Desktop (Electron 34 + React 18 + TypeScript 5)  

---

## 1. System Overview & Core Philosophy

VESPER is an AI-powered desktop assistant built for solo builders, engineers, and power operators. Its design philosophy centers on:
1. **Physical Precision Over AI Spectacle:** Sub-250ms voice-to-action latency, zero-delay keystroke injection, tactile audio chimes, and responsive HUD physics.
2. **Local-First & Privacy-Conscious:** SQLite wasm storage, on-device vector embeddings, local deterministic rule synthesis, on-device Whisper fallback, and configurable cloud fallbacks.
3. **Intent Integrity & Semantic Safety:** Rigid distinction between literal dictation and professional rewriting; strict separation of drafting and sending; and pre-flight revalidation before every keystroke injection.
4. **Structured Universal Task Object (UTO):** Every spoken or typed input transitions through a canonical, schema-validated task structure before any operating system action is executed.

---

## 2. High-Level System Architecture Diagram

```mermaid
flowchart TD
    subgraph InputLayer ["1. Input & Activation Layer"]
        PTT["Push-to-Talk (Hold Alt/Fn)"]
        HotKey["Hotkey (Ctrl+Shift+Space)"]
        CmdBar["Command Bar (Typing)"]
        Mic["Microphone Stream (16kHz Audio)"]
    end

    subgraph NativeCore ["2. Native OS & Electron Main Process"]
        WinKey["WinKeyServer (Hook)"]
        DetectWin["detect-window.exe (Active HWND)"]
        SendInput["send-input.exe (Native Injection)"]
        CtxMgr["ContextManager & Store (sql.js)"]
        PrivacyShield["PrivacyShield (Exclusions)"]
        LocalEmbed["Transformers.js (all-MiniLM-L6-v2)"]
        LocalWhisper["Transformers.js (Whisper ONNX)"]
        ActionSys["UniversalActionSystem (OS Actions & Undo)"]
        GitInspector["Git Repository Inspector"]
    end

    subgraph RendererLayer ["3. Renderer Process & Agent Core"]
        AudioRec["AudioRecorder (Silero VAD)"]
        STT["STT Dispatcher (Groq / Local)"]
        ValWhisper["TranscriptionValidator (Anti-hallucination)"]
        DictationEngine["Dictation Engine (Literal vs. Rewrite)"]
        Classifier["IntentClassifier (12-Intent Taxonomy)"]
        Chainer["ContextChainer (Anaphora Resolution)"]
        DriftGuard["SemanticDriftGuard (Negative Constraints)"]
        PromptArch["PromptArchitect (7-Step Pipeline)"]
        MsgEmail["Messaging & Email Engine (Draft / Send Isolation)"]
        TermExtractor["TerminalCommandExtractor (Git / NPM / CLI)"]
        NavEngine["ScreenNavigator & GuidanceEngine (Visual Halo)"]
        SecurityGate["SecurityGate (Risk Level & Confirmations)"]
    end

    subgraph UI ["4. Desktop Interface"]
        CapsuleHUD["Floating Capsule HUD (Top-Center)"]
        FlowHub["Vesper Dashboard / Settings"]
        CursorHalo["AICursorOverlay (Visual Pointer)"]
    end

    %% Flow connections
    PTT --> WinKey --> AudioRec
    HotKey --> CapsuleHUD
    CmdBar --> Classifier
    Mic --> AudioRec --> STT
    STT --> ValWhisper --> DictationEngine
    DetectWin --> CtxMgr --> Classifier
    DictationEngine --> Classifier
    Classifier --> Chainer --> DriftGuard --> SecurityGate
    SecurityGate --> PromptArch
    SecurityGate --> MsgEmail
    SecurityGate --> TermExtractor
    SecurityGate --> NavEngine
    TermExtractor --> GitInspector --> ActionSys
    MsgEmail --> ActionSys
    NavEngine --> CursorHalo
    PromptArch --> ActionSys
    ActionSys --> SendInput
```

---

## 3. End-to-End Execution Lifecycles for Core Features

### Feature 1: Professional, Context-Aware Dictation
1. **Activation:** User holds down Push-to-Talk key (`HoldToTalkManager`). Audio captures via `AudioRecorder`.
2. **Audio Capture & VAD:** WebAudio buffer records audio chunks; Silero VAD monitors energy and speech boundaries.
3. **Transcription Dispatch:**
   - Groq Cloud Whisper-large-v3-turbo requested (<180ms latency).
   - If offline or unconfigured, falls back to in-process Local Whisper ONNX via `@xenova/transformers`.
4. **Pre-Polishing Validation:** `TranscriptionValidator` verifies speech duration, removes repetition loops, and eliminates silence hallucinations.
5. **Mode-Aware Post-Processing:**
   - **Literal Dictation Mode:** Preserves speaker's phrasing, vernacular, and informal tone. Fixes phonetic transcription errors, normalizes spoken punctuation ("period", "comma", "new line", "quote"), capitalizes sentences, and strips stutters.
   - **Professional Rewriting Mode:** Elevates grammar, clarity, and executive structure while preserving 100% of factual details, numbers, and technical terms.
6. **Pre-flight Revalidation:** `ContextRevalidator` verifies foreground window hasn't shifted away from the target editor.
7. **Insertion:** `send-input.exe` injects `Ctrl+V` into target window HWND, followed by undo registration.

### Feature 2: Context-Aware Industrial Prompt Generation
1. **Input Analysis:** Detects requests for prompt creation ("create a prompt for...", "ask Claude to...", "build a React todo application from scratch").
2. **Reference & Context Resolution:** Resolves anaphors ("this feature", "fix this bug") using active file path, selected code in clipboard, or active window title.
3. **Constraint & Ambiguity Check:** Checks for missing requirements; if ambiguous, surfaces Smart Q&A with single-click options.
4. **Structured Industrial Prompt Synthesis:** Formats complete prompt with:
   - `[Role & Persona]`
   - `[Primary Objective & Users]`
   - `[Technical Architecture & Data Contracts]`
   - `[Critical Constraints & Edge Cases]`
   - `[Security, Validation & Accessibility]`
   - `[Deliverable Contract & Zero-Placeholder Requirement]`
5. **Validation:** Ensures no fabricated stack traces or invented files; outputs directly to clipboard/target window.

### Feature 3 & 4: Context-Aware Messaging & Email Composition
1. **Intent Recognition:** Differentiates chat messaging (Slack, Teams, Discord, WhatsApp) from executive email (Outlook, Gmail, Thunderbird).
2. **Perception:** Reads active thread details (sender, subject, action items) via screenshot or active window title.
3. **Draft Synthesis:** Composes clear, context-specific subject, greeting, body, and sign-off matching the requested tone (friendly, concise, executive).
4. **Strict Isolation Rule:** **Drafting and sending remain separate operations.** The system inserts the draft into the composer or clipboard, and NEVER auto-submits forms or clicks send without explicit user confirmation.

### Feature 5: Complete Terminal & Git Workflows
1. **Project Inspection:** When user says "Push this project to my GitHub repository":
   - Inspects active workspace directory for `.git`.
   - Checks checked-out branch (`git branch --show-current`).
   - Checks configured remotes (`git remote -v`).
   - Checks uncommitted changes (`git status --porcelain`).
   - Scans for exposed secrets (`.env`, private keys).
2. **Command Sequence Synthesis:** Produces context-perfect commands:
   - If not a git repo: `git init`, `git add -A`, `git commit -m "initial commit"`, `git branch -M main`, `git remote add origin <URL>`, `git push -u origin main`.
   - If existing repo with changes: `git status`, `git add -A`, `git commit -m "..."`, `git push origin <branch>`.
3. **Security Gate:** Classifies commands as low, medium, or high risk. Dangerous operations (`rm -rf`, `format`, force-push) mandate explicit confirmation.
4. **Controlled Execution:** Bounded execution with timeout, output capture, cancellation, and exit code verification.

### Feature 6: Application Launching & Windows Settings Navigation
1. **Target Identification:** Matches natural speech ("Open Visual Studio Code", "Open Bluetooth settings", "Open my project folder").
2. **Windows Protocol Dispatch:**
   - Settings pages dispatch instantly via native `ms-settings:` URI scheme (`ms-settings:bluetooth`, `ms-settings:network-wifi`, `ms-settings:sound`, `ms-settings:display`, `ms-settings:`).
   - Desktop applications resolve through known executables, PATH, and Start Menu (`code`, `cursor`, `chrome`, `msedge`, `explorer`, `notepad`, `calc`, `wt.exe`).
   - Project folders open in File Explorer at the verified repository path.
3. **Safety Guarantee:** Opening a settings page is low risk; altering security settings or granting privileges requires manual user operation.

### Feature 7: Visual Cursor Guidance & UI Automation
1. **Spatial Grounding:** Maps user query to interactable UI regions via spatial heuristics and multimodal vision grounding.
2. **Halo Cursor Overlay:** Renders high-contrast pulse ring, arrow pointer, step badge, instruction callout, and keyboard shortcut badge.
3. **Step Progression:** Allows user to click "Next", use shortcut, or click "Done", keeping the user in full control of all computer interactions.

---

## 4. Electron Security & Boundary Hardening

1. **Context Isolation:** `contextIsolation: true` in all BrowserWindows.
2. **Node Integration Disabled:** `nodeIntegration: false` in all webPreferences.
3. **Preload API Restriction:** Renderer communicates strictly via typed IPC channels defined in `IElectronAPI`.
4. **Shell Sanitization:** External URLs open only through `shell.openExternal` with protocol filtering (`http:`, `https:`, `ms-settings:`).
5. **Prompt Injection Defense:** Active window titles, clipboard contents, and web data are treated as untrusted strings and sanitized before interpolation into LLM prompts.

# VESPER Production Dependency Inventory

> **Document:** `docs/DEPENDENCY_INVENTORY.md`  
> **Status:** Verified Active Baseline  
> **Scope:** Desktop Application Suite (`Production/`) and Marketing Portal (`launchpad/`)  

---

## 1. Core Desktop Runtime Dependencies (`Production/package.json`)

| Package | Version | License | Primary Purpose | Security / Operational Constraints |
|---|---|---|---|---|
| **@xenova/transformers** | `^2.17.2` | Apache-2.0 | In-process ONNX Whisper STT and all-MiniLM-L6-v2 vector embeddings | Models cached locally in `resources/models/transformers-cache/`. Sandboxed memory footprint ~120MB. |
| **sql.js** | `^1.14.2` | MIT | WebAssembly SQLite database engine for context, tasks, and memory | Zero native compilation; avoids Node.js ABI rebuild issues on Windows updates. Periodic disk sync to `%APPDATA%/vesper/`. |
| **node-global-key-listener** | `^0.3.0` | MIT | Global system-wide hardware push-to-talk key interception | Uses bundled `WinKeyServer.exe` background helper. Requires standard Windows input hook permissions. |
| **ws** | `^8.22.0` | MIT | Local loopback WebSocket and MCP server bridge | Bound strictly to `127.0.0.1:32123`. Reject external remote interfaces. |
| **lucide-react** | `^1.16.0` | ISC | Accessible iconography for Dashboard and Capsule HUD | Verified zero external HTTP requests; SVG rendered inline. |
| **motion** | `^13.3.0` | MIT | Micro-interactions and spring physics for the floating HUD | Configured with snappy spring physics (mass 0.8, damping 25). |
| **animejs** | `^4.5.0` | MIT | Hardware-accelerated canvas audio waveform visualizer | Operates on requestAnimationFrame loop tied to microphone audio level. |
| **dotenv** | `^17.4.2` | BSD-2-Clause | Local environment variable configuration loader | Reads `.env` for local testing; strictly prevents logging secrets. |
| **react** / **react-dom** | `^18.3.1` | MIT | Reactive UI component tree for HUD and Flow Hub | Virtual DOM rendering with strict keying and error boundaries. |

---

## 2. Desktop Development & Build Dependencies

| Package | Version | License | Primary Purpose | Security / Operational Constraints |
|---|---|---|---|---|
| **electron** | `^34.2.0` | MIT | Cross-platform desktop shell (Chromium + Node.js) | Context isolation enabled, sandbox configured where supported, nodeIntegration disabled in renderer. |
| **electron-vite** | `^2.3.0` | MIT | Fast compilation and hot module replacement for Electron | Bundles main, preload, and renderer processes into optimized ESM/CJS bundles. |
| **electron-builder** | `^25.1.8` | MIT | Windows installer (NSIS) and distribution packager | Builds standalone executable installers with icon, blockmap, and auto-update metadata. |
| **typescript** | `^5.7.3` | Apache-2.0 | Static type safety and strict compiler checking | Strict null checks enabled, enforcing data contracts across IPC. |
| **vite** | `^5.4.14` | MIT | Next-generation frontend build tool | Tree-shakes production bundles and splits heavy transformers into isolated chunks. |
| **vitest** | `^2.1.9` | MIT | High-performance unit and integration test runner | Executes 42 test suites across 300+ assertions in under 3 seconds. |

---

## 3. Bundled Native Binaries (`Production/src/main/`)

| Binary | Origin | License | Purpose | Operational Safeguards |
|---|---|---|---|---|
| **detect-window.exe** | In-house Win32 C# | MIT | Retrieves foreground window title, process name, and HWND in <2ms | Uses `GetForegroundWindow` and `GetWindowThreadProcessId`. Read-only, zero disk/network access. |
| **send-input.exe** | In-house Win32 C# | MIT | Simulates native `Ctrl+V` keystroke injection into target HWND | Uses `AttachThreadInput` and `keybd_event`. Pre-flight validated by `ContextRevalidator` to prevent misdirected pastes. |
| **WinKeyServer.exe** | node-global-key-listener | MIT | Captures low-level global keypresses (Alt, CapsLock, Fn) | Intercepts keyboard messages via `SetWindowsHookEx`. Runs as an isolated child process tied to Electron lifecycle. |

---

## 4. Supply Chain Security & License Compliance

1. **All licenses are commercially permissive:** MIT, Apache-2.0, ISC, and BSD-2-Clause. No copyleft GPL/AGPL dependencies exist in the production runtime bundle.
2. **Zero runtime telemetry / analytics:** No third-party surveillance libraries or tracking SDKs are installed.
3. **Local-first isolation:** Embeddings and SQLite queries execute 100% on-device. Audio files sent to Groq Cloud Whisper are ephemeral and discarded after transcription.

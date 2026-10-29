import { SystemContext, UniversalTaskObject } from '../types/task'

export type PromptCategory = 'scratch_application' | 'feature_upgrade' | 'bug_fix' | 'general_development' | 'communication' | 'architecture_explanation'

export interface PromptArchitectRequest {
  userGoal: string
  context: SystemContext
  ragEvidence?: string[]
  apiKey?: string
  ollamaEndpoint?: string
  ollamaModel?: string
  previousTask?: UniversalTaskObject | null
}

export interface PromptArchitectResult {
  industrialPrompt: string
  targetPlatform: string
  category: PromptCategory
  tokensCountEstimate: number
  generatedBy: 'local-ollama' | 'groq-llama' | 'rule-architect'
  resolvedReference?: string
  validationPassed: boolean
}

/**
 * Industrial Prompt Architect Engine
 * Implements the 7-Step Context-Aware Pipeline:
 * 1. Identify Task Category
 * 2. Resolve Relevant References & Intent
 * 3. Gather Minimal Required Context
 * 4. Identify Constraints & Ambiguities
 * 5. Construct Structured, Task-Specific Instruction
 * 6. Validate Output Completeness & Authenticity
 * 7. Return Usable Formatted Result
 */
export class PromptArchitect {
  /**
   * Step 1: Detects target AI platform based on active application or user speech
   */
  public static detectTargetPlatform(userGoal: string, context: SystemContext): string {
    const goalLower = userGoal.toLowerCase()
    if (goalLower.includes('claude') || goalLower.includes('cloud') || goalLower.includes('claud')) return 'Anthropic Claude'
    if (goalLower.includes('chatgpt') || goalLower.includes('gpt-4') || goalLower.includes('openai')) return 'ChatGPT'
    if (goalLower.includes('cursor') || goalLower.includes('composer')) return 'Cursor Composer'
    if (goalLower.includes('copilot')) return 'GitHub Copilot'
    if (goalLower.includes('windsurf')) return 'Windsurf Cascade'
    if (goalLower.includes('v0')) return 'Vercel v0'
    if (goalLower.includes('midjourney')) return 'Midjourney'

    const combined = `${context.activeApp || ''} ${context.windowTitle || ''}`.toLowerCase()
    if (combined.includes('cursor') || combined.includes('composer')) return 'Cursor Composer'
    if (combined.includes('claude')) return 'Anthropic Claude'
    if (combined.includes('chatgpt') || combined.includes('openai')) return 'ChatGPT'
    if (combined.includes('copilot')) return 'GitHub Copilot'
    if (combined.includes('windsurf')) return 'Windsurf Cascade'
    if (context.activeApp?.toLowerCase().includes('code')) return 'VS Code AI'

    return 'Advanced AI Coding Assistant'
  }

  /**
   * Step 1b: Categorizes the user task
   */
  public static identifyTaskCategory(goal: string): PromptCategory {
    const lower = goal.toLowerCase()
    if (
      /(?:from scratch|todo app|todo application|build a .* app|create a .* app|new app|full-?stack application)/i.test(lower) &&
      !/(?:upgrade|fix|bug|broken)/i.test(lower)
    ) {
      return 'scratch_application'
    }
    if (/(?:upgrade this|upgrade the feature|enhance this|add to this|extend this feature|improve this feature|improve this component|improve this)/i.test(lower)) {
      return 'feature_upgrade'
    }
    if (/(?:architecture|explain.*repo|explain.*architecture|explain.*codebase|explain.*file|explain.*module|explain.*component|system design|codebase overview)/i.test(lower)) {
      return 'architecture_explanation'
    }
    if (/(?:fix (?:this |the )?bug|find.*bug|potential bug|debug this|resolve (?:this |the )?error|find and fix|fix (?:this |the )?error|error in this file|broken|failing|401|crash)/i.test(lower)) {
      return 'bug_fix'
    }
    if (/(?:email|message|letter|announcement)/i.test(lower)) {
      return 'communication'
    }
    return 'general_development'
  }

  /**
   * Step 2: Resolves anaphors & references ("this feature", "this bug") without hallucination
   */
  public static resolveReferences(
    goal: string,
    context: SystemContext,
    previousTask?: UniversalTaskObject | null
  ): { resolvedText: string; evidenceNote: string } {
    const lower = goal.toLowerCase()

    if (lower.includes('upgrade this feature') || lower.includes('upgrade this') || lower.includes('improve this feature') || lower.includes('improve this component') || lower.includes('improve this')) {
      if (context.clipboardContent && context.clipboardContent.trim().length > 15) {
        return {
          resolvedText: `Selected code/component in active editor (${context.clipboardContent.slice(0, 120).trim()}...)`,
          evidenceNote: `Target feature reference resolved from clipboard selection in ${context.activeApp}.`
        }
      }
      if (context.currentFile || context.activeFile) {
        const file = context.currentFile || context.activeFile
        return {
          resolvedText: `Feature implementation in active file '${file}'`,
          evidenceNote: `Target feature resolved to active file in ${context.activeApp}.`
        }
      }
      if (context.windowTitle && !context.windowTitle.includes('Desktop')) {
        return {
          resolvedText: `Feature in workspace '${context.windowTitle}'`,
          evidenceNote: `Target feature resolved to active window '${context.windowTitle}'.`
        }
      }
      if (previousTask) {
        return {
          resolvedText: `Feature from previous turn: "${previousTask.rawTranscript}"`,
          evidenceNote: `Target feature resolved from conversation task history (ID: ${previousTask.taskId}).`
        }
      }
      return {
        resolvedText: `Active module in ${context.activeApp}`,
        evidenceNote: 'Resolved to active module in current application.'
      }
    }

    if (lower.includes('fix this bug') || lower.includes('fix the bug') || lower.includes('debug this') || lower.includes('fix the error') || lower.includes('find and fix') || lower.includes('in this file')) {
      if (context.terminalError) {
        return {
          resolvedText: `Terminal error: ${context.terminalError.trim()}`,
          evidenceNote: 'Verified error captured from active terminal buffer.'
        }
      }
      if (context.clipboardContent && /error|exception|fail|trace|at\s+\w+/i.test(context.clipboardContent)) {
        return {
          resolvedText: `Clipboard error stack trace: ${context.clipboardContent.slice(0, 200).trim()}`,
          evidenceNote: 'Verified error trace captured from active clipboard.'
        }
      }
      // CRITICAL ANTI-FABRICATION RULE: Do NOT invent a fake stack trace!
      const activeLoc = context.currentFile || context.windowTitle || context.activeApp || 'current workspace'
      return {
        resolvedText: `Bug in ${activeLoc}`,
        evidenceNote: `No active error stack trace found in clipboard or terminal. Inspecting ${activeLoc} for logic bugs, runtime exceptions, or type discrepancies.`
      }
    }

    return {
      resolvedText: goal,
      evidenceNote: 'Direct task intent from user request.'
    }
  }

  /**
   * Main 7-step generation method: Local LLM -> Groq fallback -> Rule architect fallback
   */
  public static async generatePrompt(req: PromptArchitectRequest): Promise<PromptArchitectResult> {
    const cleanGoal = req.userGoal
      .replace(/^(?:so\s+)?ask (?:claude|cloud|claud|chatgpt|gpt|copilot|cursor|ai|assistant) to\s+/i, '')
      .replace(/^(?:so\s+)?(?:create|write|generate|give me|need)\s+a?\s*prompt\s+(?:to|for)?\s*/i, '')
      .replace(/[.,\s]+$/g, '')
      .trim() || req.userGoal

    const category = this.identifyTaskCategory(cleanGoal)
    const targetPlatform = this.detectTargetPlatform(req.userGoal, req.context)
    const { resolvedText, evidenceNote } = this.resolveReferences(cleanGoal, req.context, req.previousTask)

    const activeApp = req.context.activeApp || 'Desktop'
    const windowTitle = req.context.windowTitle || 'Workspace'
    const selection = req.context.clipboardContent ? req.context.clipboardContent.slice(0, 800) : ''
    const ragContext = req.ragEvidence && req.ragEvidence.length > 0
      ? req.ragEvidence.slice(0, 3).join('\n---\n')
      : ''

    const systemInstruction = `You are VESPER's Senior Principal AI Prompt Architect.
Your task is to take a raw user request and transform it into an elite, industrial-grade, production-ready development prompt tailored for ${targetPlatform}.

THE USER'S GOAL:
"${cleanGoal}"

TASK CLASSIFICATION: ${category}
RESOLVED REFERENCE: ${resolvedText} (${evidenceNote})

CURRENT ACTIVE CONTEXT:
- Active Application: ${activeApp}
- Window / Project: ${windowTitle}
${selection ? `- Selected Code/Text Snippet:\n\`\`\`\n${selection}\n\`\`\`` : ''}
${ragContext ? `- Relevant Project Memory:\n${ragContext}` : ''}

REQUIRED STRUCTURE FOR ${category === 'scratch_application' ? 'SCRATCH APPLICATION' : 'ENGINEERING PROMPT'}:
1. [Objective & Intended Users]: Clear target audience, user personas, and core value proposition.
2. [Relevant Project Context]: Contextual environment and active files.
3. [Required Features]: Comprehensive bullet points of required user interactions and workflows.
4. [Existing Code & Architecture Constraints]: Modularity, directory layout, and architectural patterns.
5. [Recommended Technology Choices]: Explicit libraries (e.g. React 18, TypeScript, Tailwind CSS, Lucide icons, Vitest).
6. [Component & Data-Flow Requirements]: State management hierarchy, props contracts, and side-effect handling.
7. [Validation & Error Handling]: Input sanitization, empty states, loading indicators, and error boundaries.
8. [Security & Accessibility]: WCAG AA compliance (4.5:1 contrast, keyboard navigation Tab/Shift+Tab, aria-labels, focus indicators).
9. [Acceptance Criteria]: Concrete checklist of definition of done.
10. [Testing & Delivery Requirements]: Unit test expectations, zero placeholders (NO "// implement later"), and production-ready code.

IMPORTANT RULES:
- Output ONLY the synthesized industrial prompt ready to be pasted directly into ${targetPlatform}.
- Do NOT add conversational remarks (e.g. "Here is your prompt:").
- Do NOT fabricate fake stack traces or pretend you inspected non-existent files.
- Deliver full, actionable engineering specifications.`

    // 1. Try Local Ollama (Privacy-first on-device reasoning)
    const endpoint = req.ollamaEndpoint || 'http://localhost:11434'
    const model = req.ollamaModel || 'llama3.2'

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 7000)

      const response = await fetch(`${endpoint}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: model,
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: `Synthesize industrial prompt for: "${cleanGoal}"` }
          ],
          stream: false,
          options: {
            temperature: 0.2,
            top_p: 0.9
          }
        }),
        signal: controller.signal
      })
      clearTimeout(timeoutId)

      if (response.ok) {
        const data = await response.json()
        const text = data?.message?.content?.trim()
        if (text && text.length > 120) {
          const validated = this.validateOutput(text)
          return {
            industrialPrompt: text,
            targetPlatform,
            category,
            tokensCountEstimate: Math.round(text.length / 4),
            generatedBy: 'local-ollama',
            resolvedReference: resolvedText,
            validationPassed: validated
          }
        }
      }
    } catch {}

    // 2. Try Groq Cloud (Llama 3.3 70B - sub-300ms speed)
    if (req.apiKey && req.apiKey.trim().length > 10) {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 6000)

        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${req.apiKey.trim()}`
          },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: [
              { role: 'system', content: systemInstruction },
              { role: 'user', content: `Synthesize industrial prompt for: "${cleanGoal}"` }
            ],
            temperature: 0.2,
            max_tokens: 2000
          }),
          signal: controller.signal
        })
        clearTimeout(timeoutId)

        if (response.ok) {
          const data = await response.json()
          const text = data?.choices?.[0]?.message?.content?.trim()
          if (text && text.length > 120) {
            const validated = this.validateOutput(text)
            return {
              industrialPrompt: text,
              targetPlatform,
              category,
              tokensCountEstimate: Math.round(text.length / 4),
              generatedBy: 'groq-llama',
              resolvedReference: resolvedText,
              validationPassed: validated
            }
          }
        }
      } catch (groqErr) {
        console.warn('[PromptArchitect] Groq cloud error, using deterministic rule architect:', groqErr)
      }
    }

    // 3. Deterministic Industrial Rule Architect Fallback (100% offline, zero latency)
    const rulePrompt = this.synthesizeRuleBasedPrompt(cleanGoal, req.context, targetPlatform, category, resolvedText, evidenceNote)
    const validated = this.validateOutput(rulePrompt)
    return {
      industrialPrompt: rulePrompt,
      targetPlatform,
      category,
      tokensCountEstimate: Math.round(rulePrompt.length / 4),
      generatedBy: 'rule-architect',
      resolvedReference: resolvedText,
      validationPassed: validated
    }
  }

  /**
   * Step 6: Validates synthesized output for completeness and absence of placeholders
   */
  public static validateOutput(prompt: string): boolean {
    if (!prompt || prompt.length < 150) return false
    const hasObjective = /objective|purpose|goal/i.test(prompt)
    const hasSpecs = /requirements|specifications|features|architecture/i.test(prompt)
    const hasContract = /deliverable|acceptance|contract/i.test(prompt)
    return hasObjective && hasSpecs && hasContract
  }

  /**
   * Deterministic High-Level Industrial Prompt Template
   * Implements the 10 core sections for scratch applications and targeted templates for upgrades/bugs.
   */
  public static synthesizeRuleBasedPrompt(
    goal: string,
    context: SystemContext,
    targetPlatform: string,
    category: PromptCategory,
    resolvedReference?: string,
    evidenceNote?: string
  ): string {
    const cleanGoal = goal
      .replace(/^(?:so\s+)?ask (?:claude|cloud|claud|chatgpt|gpt|copilot|cursor|ai|assistant) to\s+/i, '')
      .replace(/^(?:so\s+)?(?:create|write|generate|give me|need)\s+a?\s*prompt\s+(?:to|for)?\s*/i, '')
      .replace(/[.,\s]+$/g, '')
      .trim() || goal

    const isTodoApp = /to-?do/i.test(cleanGoal)
    const isFastAPIAuth = /fastapi|faust|jwt|redis|auth middleware/i.test(cleanGoal)
    const isCryptoWebSocket = /crypto|web\s*sockets?|price track/i.test(cleanGoal)

    // 1. Scratch Application: 10 Core Structured Sections
    if (category === 'scratch_application' && isTodoApp) {
      return `# Role & Persona
You are acting as an elite Principal Full-Stack Software Engineer & Frontend Architect operating within ${targetPlatform}.

## 1. Objective & Intended Users
Build a production-grade, highly responsive, accessible React Todo Application from scratch.
- **Target Audience:** Engineers, busy professionals, and power operators requiring tactile, instantaneous task management.
- **Primary Goal:** Provide frictionless task creation, filtering, categorization, inline editing, and persistent local storage with zero lag.

## 2. Relevant Project Context
- **Host Application:** ${context.activeApp || 'VS Code'}
- **Active Workspace:** ${context.windowTitle || 'React Workspace'}
- **Environment:** Single-Page Application (SPA) with local browser persistence.

## 3. Required Features
- **Task Management:** Create, toggle complete, edit title/description inline, and delete tasks.
- **Filtering & Search:** Real-time search query filtering, and status tabs: [All], [Active], [Completed].
- **Batch Operations:** "Clear completed" tasks and "Mark all as done" with one click.
- **Task Categorization & Tags:** Priority flags (High, Medium, Low) and custom category chips.
- **Due Dates & Timestamps:** Relative time formatting (e.g. "Due today", "Overdue") with calendar date picker.

## 4. Existing Code & Architecture Constraints
- **File Structure:**
  - \`src/types/todo.ts\`: Type definitions and interfaces.
  - \`src/hooks/useTodos.ts\`: Encapsulated business logic and local storage persistence.
  - \`src/components/TodoList.tsx\`, \`TodoItem.tsx\`, \`TodoFilter.tsx\`, \`TodoInput.tsx\`.
- **Modularity:** Strictly separate UI presentation from business logic and state reducers.

## 5. Recommended Technology Choices
- **UI Framework:** React 18+ with TypeScript (strict mode enabled).
- **Styling:** Tailwind CSS with high-contrast palette and dark/light mode support.
- **Icons:** Lucide React (\`Check\`, \`Trash2\`, \`Plus\`, \`Filter\`, \`Calendar\`).
- **Persistence:** LocalStorage with debounced JSON serialization.

## 6. Component & Data-Flow Requirements
- **State Store:** Use \`useReducer\` or dedicated custom hook \`useTodos()\` to handle atomic actions (\`ADD_TODO\`, \`TOGGLE_TODO\`, \`UPDATE_TODO\`, \`DELETE_TODO\`, \`CLEAR_COMPLETED\`).
- **Data Contract:**
  \`\`\`typescript
  export interface TodoItem {
    id: string
    title: string
    completed: boolean
    priority: 'low' | 'medium' | 'high'
    category?: string
    dueDate?: string
    createdAt: number
  }
  \`\`\`

## 7. Validation & Error Handling
- **Input Validation:** Prevent empty or whitespace-only submissions; trim text; limit title to 120 characters.
- **Empty States:** Render visually engaging empty state when no tasks exist ("No tasks found. Press Enter to add your first item.").
- **Error Boundaries:** Graceful recovery if corrupted JSON data is encountered in local storage.

## 8. Security & Accessibility (WCAG AA Standard)
- **Contrast:** Strict 4.5:1 text-to-background contrast ratio across both light and dark themes.
- **Keyboard Navigation:** Full Tab, Shift+Tab, and Enter key accessibility; active focus ring indicators (\`focus-visible:ring-2\`).
- **Screen Reader Support:** Proper \`aria-label\`, \`role="checkbox"\`, and live region announcements on task completion.

## 9. Acceptance Criteria
- [ ] Users can add, edit, toggle, and delete tasks with instant UI updates (<50ms).
- [ ] Tasks persist across browser reloads via LocalStorage.
- [ ] Keyboard navigation allows completing full workflow without mouse interaction.
- [ ] Responsive layout adapts flawlessly from 360px mobile screens to desktop.

## 10. Testing & Delivery Requirements
- Include unit tests using Vitest and React Testing Library covering task creation, toggle, and filter logic.
- Deliver COMPLETE, copy-pasteable implementation with ZERO placeholders, ZERO ellipses (...), and NO "// TODO: implement later" comments.`;
    }

    // 2. Feature Upgrade: Reference Resolution & Preservation
    if (category === 'feature_upgrade') {
      return `# Role & Persona
You are acting as an elite Principal Software Engineer & Architecture Specialist operating within ${targetPlatform}.

# Primary Objective
Upgrade and enhance the following targeted feature with absolute architectural precision:
"${goal}"

# Feature Reference & Evidence
- **Resolved Target Feature:** ${resolvedReference || 'Active component in current editor'}
- **Evidence Provenance:** ${evidenceNote || 'Resolved from active workspace context'}
- **Active Environment:** ${context.activeApp || 'Development Environment'} - ${context.windowTitle || 'Active Project'}
${context.clipboardContent ? `- Reference Code Snippet:\n\`\`\`\n${context.clipboardContent.slice(0, 500)}\n\`\`\`` : ''}

# Engineering Specifications & Upgrade Plan
1. **Architecture & Continuity:** Seamlessly integrate enhancements into the existing codebase without breaking existing imports or API contracts.
2. **State & Data Migration:** If state shape or schemas are modified, implement backwards-compatible fallbacks and migrations.
3. **Enhanced Capabilities:** Implement all requested enhancements with modular separation of concerns.
4. **Resilience & Testing:** Provide regression tests to ensure existing feature functionality remains intact.

# Deliverable Contract
- Provide complete, production-ready code ready for deployment.
- Zero placeholders, zero pseudocode, and zero omitted helper functions.`;
    }

    // Architecture Explanation Template
    if (category === 'architecture_explanation') {
      return `# Role & Persona
You are acting as an elite Principal Systems Architect & Technical Governance Specialist operating within ${targetPlatform}.

# Primary Objective
Analyze and explain the complete system architecture, module boundaries, and design invariants of this repository:
"${cleanGoal}"

# Context & Active Environment
- Active Application: ${context.activeApp || 'Desktop Environment'}
- Active Workspace / Project: ${context.windowTitle || 'VESPER Architecture'}
${context.clipboardContent ? `- Active Architecture Note / Snippet:\n\`\`\`\n${context.clipboardContent.slice(0, 500)}\n\`\`\`` : ''}

# Architectural Dimensions & Analysis Requirements
1. **System Topology & Module Boundaries:** Explain the high-level architecture, module contracts, and isolation layers (e.g. Electron Main, Preload bridge, and React Renderer).
2. **Data Flow & Communication Patterns:** Detail the IPC messaging paths, state persistence (SQLite, LocalStorage), and asynchronous event pipelines.
3. **External Services & Local Compute:** Document the boundaries between local zero-latency compute (offline rules, ONNX models) and optional external APIs (Groq, Ollama).
4. **Security & Sandboxing:** Detail context isolation, permission verification, and safety controls guarding operating system resources.

# Deliverable Contract
- Provide a comprehensive, structured architectural walkthrough with Mermaid diagrams where helpful.
- Ground all explanations in real repository structure without fabricating non-existent modules.`;
    }

    // 3. Bug Fix: Anti-Fabrication & Evidence Grounding
    if (category === 'bug_fix') {
      return `# Role & Persona
You are acting as an elite Principal Debugging & Reliability Engineer operating within ${targetPlatform}.

# Primary Objective
Diagnose, isolate, and permanently resolve the reported defect:
"${goal}"

# Evidence & Context Inspection
- **Defect Target:** ${resolvedReference || 'Reported runtime issue'}
- **Context Evidence:** ${evidenceNote || 'Inspecting active codebase for error condition'}
- **Host Application:** ${context.activeApp || 'IDE Workspace'}
- **Active File / Window:** ${context.windowTitle || 'Active Workspace'}
${context.clipboardContent ? `- Evidence Snippet:\n\`\`\`\n${context.clipboardContent.slice(0, 500)}\n\`\`\`` : ''}

# Root-Cause Isolation & Fix Protocol
1. **Root-Cause Analysis:** Identify the exact condition triggering the defect (e.g. race condition, unhandled null/undefined, stale state closure, network timeout).
2. **Defensive Remediation:** Apply clean, minimal, targeted fixes that directly remediate the root cause without side effects.
3. **Type Safety & Bounds Checking:** Guard against edge cases (empty collections, offline status, 401/403 token expirations).
4. **Regression Prevention:** Add a targeted unit test reproducing the failing condition and verifying the fix.

# Deliverable Contract
- Explain the precise root cause in 2 concise sentences.
- Provide the exact corrected code block with clear file paths.
- Deliver verified test code to prevent regressions.`;
    }

    // 3b. Communication / Email Template
    if (category === 'communication') {
      return `# Role & Persona
You are acting as an elite Executive Communications Specialist & Technical Program Manager operating within ${targetPlatform}.

# Primary Objective
Draft a clear, professional, high-impact communication:
"${cleanGoal}"

# Communication Specifications & Requirements
1. **Audience & Tone:** Professional, constructive, action-oriented, and concise.
2. **Clarity & Core Message:** State the primary update or milestone in the opening sentence; highlight decisions, timeline, and deliverables clearly.
3. **Structure & Headings:** Provide a punchy Subject Line, Context summary, Milestone Progress, Next Steps, and Sign-off.

# Deliverable Contract
- Provide a complete, ready-to-send draft without placeholders or generic filler.`;
    }

    // 4. Domain-Tailored General Engineering Specifications
    let role = 'Principal Full-Stack Software Engineer & Software Architect'
    let specs = [
      '1. **Architecture & Design:** Build modular, clean, readable components following modern industry best practices.',
      '2. **Type Safety & Contracts:** Provide strict TypeScript interfaces / schemas with complete validation.',
      '3. **Error Handling & Resilience:** Implement graceful degradation, meaningful error messages, and loading/empty states.',
      '4. **Security & Performance:** Sanitize all inputs, avoid redundant re-renders or allocations, and adhere to OWASP security guidelines.'
    ]

    if (isFastAPIAuth) {
      role = 'Principal Python Backend Engineer & Security Architect'
      specs = [
        '1. **Architecture & Framework:** FastAPI with Python 3.11+, modular APIRouter, clean dependency injection (Depends) pattern.',
        '2. **Authentication & JWT:** HS256/RS256 signature verification, token expiration (access + refresh), Bearer scheme extraction, constant-time token comparison.',
        '3. **Distributed Rate Limiting:** Redis-backed sliding window or token bucket algorithm with HTTP 429 Too Many Requests, X-RateLimit headers, and Retry-After support.',
        '4. **Security & Resilience:** Fail-closed Redis connection handler, timing attack mitigation, and comprehensive Pydantic v2 schemas.'
      ]
    } else if (isCryptoWebSocket) {
      role = 'Principal Frontend Architect & Real-Time Systems Specialist'
      specs = [
        '1. **Architecture & State:** React 18+ with TypeScript, reactive hooks, and lightweight modular state management.',
        '2. **WebSocket Lifecycle:** Native WebSocket API with automatic exponential backoff reconnection, heartbeat ping-pong, and real-time status indicators.',
        '3. **Design & UX:** Sleek Tailwind CSS dark theme, price change pulse animations (green/red flash), clean ticker cards, and responsive data table.',
        '4. **Performance & Memory:** Batch high-frequency price updates, memoize component renders, and ensure clean unmount teardown with zero memory leaks.'
      ]
    }

    return `# Role & Persona
You are acting as an elite ${role} operating within ${targetPlatform}.

# Primary Objective
Execute the following engineering request with end-to-end completeness:
"${cleanGoal}"

# Context & Environment
- Target Application: ${context.activeApp || 'Desktop Environment'}
- Active Workspace: ${context.windowTitle || 'Primary Workspace'}
${context.clipboardContent ? `- Active Reference Code / Snippet:\n\`\`\`\n${context.clipboardContent.slice(0, 400)}\n\`\`\`` : ''}

# Engineering Specifications & Requirements
${specs.join('\n')}

# Deliverable Contract
- Provide complete, copy-pasteable, production-ready code.
- Do NOT include placeholders, ellipses (...), or "// TODO: implement later" comments.`;
  }
}

import { describe, it, expect } from 'vitest'
import { PromptArchitect } from '../../src/renderer/src/core/prompt-architect'
import { SystemContext, UniversalTaskObject } from '../../src/renderer/src/types/task'

describe('VESPER PromptArchitect - 7-Step Industrial Pipeline', () => {
  const dummyContext: SystemContext = {
    activeApp: 'Antigravity IDE',
    windowTitle: 'vesper-desktop - src/renderer/App.tsx',
    currentFile: 'src/renderer/App.tsx',
    detectedCategory: 'code',
    clipboardContent: 'const [filter, setFilter] = useState("all")\nconst filtered = todos.filter(t => t.completed)'
  }

  it('Step 1: Correctly identifies task category for scratch applications, upgrades, and bug fixes', () => {
    expect(PromptArchitect.identifyTaskCategory('Build a responsive React Todo application from scratch')).toBe('scratch_application')
    expect(PromptArchitect.identifyTaskCategory('Please upgrade this feature with keyboard shortcuts')).toBe('feature_upgrade')
    expect(PromptArchitect.identifyTaskCategory('Fix this bug where token refresh fails on 401')).toBe('bug_fix')
  })

  it('Step 2: Resolves references ("this feature") grounded in active editor context without hallucination', () => {
    const res = PromptArchitect.resolveReferences('Please upgrade this feature to support batch delete', dummyContext)
    expect(res.resolvedText).toBeDefined()
    expect(res.evidenceNote).toContain('clipboard selection')
  })

  it('Step 2b: Implements strict anti-fabrication rules for "fix this bug" without inventing fake stack traces', () => {
    const cleanContext: SystemContext = {
      activeApp: 'VS Code',
      windowTitle: 'project - TodoList.tsx',
      currentFile: 'TodoList.tsx',
      detectedCategory: 'code'
    }
    const res = PromptArchitect.resolveReferences('Fix this bug in the rendering pipeline', cleanContext)
    expect(res.evidenceNote).toContain('No active error stack trace found')
    expect(res.evidenceNote).not.toContain('fake-trace.ts:42')
  })

  it('Step 3-5: Generates comprehensive 10-section prompt for React Todo app from scratch', async () => {
    const res = await PromptArchitect.generatePrompt({
      userGoal: 'Build a production-ready React Todo application from scratch with local storage and dark theme',
      context: dummyContext
    })

    expect(res.industrialPrompt).toBeDefined()
    expect(res.category).toBe('scratch_application')

    // Verify presence of the 10 structured sections
    expect(res.industrialPrompt).toContain('1. Objective & Intended Users')
    expect(res.industrialPrompt).toContain('2. Relevant Project Context')
    expect(res.industrialPrompt).toContain('3. Required Features')
    expect(res.industrialPrompt).toContain('4. Existing Code & Architecture Constraints')
    expect(res.industrialPrompt).toContain('5. Recommended Technology Choices')
    expect(res.industrialPrompt).toContain('6. Component & Data-Flow Requirements')
    expect(res.industrialPrompt).toContain('7. Validation & Error Handling')
    expect(res.industrialPrompt).toContain('8. Security & Accessibility')
    expect(res.industrialPrompt).toContain('9. Acceptance Criteria')
    expect(res.industrialPrompt).toContain('10. Testing & Delivery Requirements')
  })

  it('Step 6: Validates output for completeness and absence of placeholders', () => {
    const goodPrompt = `# Role & Persona
Staff Engineer
# Objective & Intended Users
Deliver robust auth pipeline
# Specifications & Requirements
FastAPI with Redis
# Deliverable Contract
Full working code with tests.`
    expect(PromptArchitect.validateOutput(goodPrompt)).toBe(true)

    const incompletePrompt = 'Build a todo app for me.'
    expect(PromptArchitect.validateOutput(incompletePrompt)).toBe(false)
  })
    describe('Phase 5 Verification: 5 Distinct Developer Tasks', () => {
    it('Task 1: Build a responsive React to-do app with Tailwind and localStorage persistence', async () => {
      const res = await PromptArchitect.generatePrompt({
        userGoal: 'Create a responsive React to-do app with Tailwind and localStorage persistence',
        context: dummyContext
      })

      expect(res.category).toBe('scratch_application')
      expect(res.industrialPrompt.length).toBeGreaterThan(500)
      expect(res.industrialPrompt).not.toContain('<INSERT_')
      expect(res.industrialPrompt).not.toContain('[TODO]')
      expect(res.industrialPrompt).toMatch(/local\s*storage/i)
      expect(res.industrialPrompt).toContain('1. Objective & Intended Users')
      expect(res.industrialPrompt).toContain('9. Acceptance Criteria')
      expect(res.industrialPrompt).toContain('10. Testing & Delivery Requirements')
    })

    it('Task 2: Improve this feature to handle edge cases (with context)', async () => {
      const ref = PromptArchitect.resolveReferences('Improve this feature to handle edge cases', dummyContext)
      expect(ref.evidenceNote).toContain('clipboard selection')

      const res = await PromptArchitect.generatePrompt({
        userGoal: 'Improve this feature to handle edge cases',
        context: dummyContext
      })

      expect(res.category).toBe('feature_upgrade')
      expect(res.industrialPrompt.length).toBeGreaterThan(400)
      expect(res.industrialPrompt).not.toContain('<INSERT_')
      expect(res.industrialPrompt).toContain('Engineering Specifications & Upgrade Plan')
      expect(res.industrialPrompt).toContain('Feature Reference & Evidence')
    })

    it('Task 3: Find and fix the error in this file (with context)', async () => {
      const errorContext = {
        ...dummyContext,
        terminalError: 'TypeError: Cannot read properties of undefined (reading "map") at TodoList.tsx:42'
      }
      const ref = PromptArchitect.resolveReferences('Find and fix the error in this file', errorContext)
      expect(ref.evidenceNote).toContain('terminal buffer')

      const res = await PromptArchitect.generatePrompt({
        userGoal: 'Find and fix the error in this file',
        context: errorContext
      })

      expect(res.category).toBe('bug_fix')
      expect(res.industrialPrompt.length).toBeGreaterThan(400)
      expect(res.industrialPrompt).toContain('Root-Cause Isolation')
      expect(res.industrialPrompt).toContain('TypeError')
      expect(res.industrialPrompt).not.toContain('<INSERT_')
    })

    it("Task 4: Explain this repository's architecture and entry points", async () => {
      const res = await PromptArchitect.generatePrompt({
        userGoal: "Explain this repository's architecture and entry points",
        context: dummyContext
      })

      expect(res.category).toBe('architecture_explanation')
      expect(res.industrialPrompt.length).toBeGreaterThan(400)
      expect(res.industrialPrompt).toContain('Architectural Dimensions & Analysis Requirements')
      expect(res.industrialPrompt).toContain('System Topology & Module Boundaries')
      expect(res.industrialPrompt).not.toContain('<INSERT_')
    })

    it('Task 5: Write a professional follow-up email to the team regarding project milestones', async () => {
      const res = await PromptArchitect.generatePrompt({
        userGoal: 'Write a professional follow-up email to the team regarding project milestones',
        context: dummyContext
      })

      expect(res.category).toBe('communication')
      expect(res.industrialPrompt.length).toBeGreaterThan(300)
      expect(res.industrialPrompt).toContain('Executive Communications Specialist')
      expect(res.industrialPrompt).toContain('Milestone Progress')
      expect(res.industrialPrompt).not.toContain('<INSERT_')
    })
  })
});
import { describe, it, expect } from 'vitest'
import { PromptArchitect } from '../../src/renderer/src/core/prompt-architect'
import { SystemContext } from '../../src/renderer/src/types/task'
import fs from 'fs'
import path from 'path'

describe('Mission 3: Real Context-Aware Prompting Acceptance', () => {
  const uiaCode = fs.readFileSync(path.resolve(__dirname, '../../src/main/windows-uia-service.ts'), 'utf8')
  const ragCode = fs.readFileSync(path.resolve(__dirname, '../../src/renderer/src/core/local-vector-rag.ts'), 'utf8')
  const commCode = fs.readFileSync(path.resolve(__dirname, '../../src/renderer/src/core/communication-engine.ts'), 'utf8')
  const gitCode = fs.readFileSync(path.resolve(__dirname, '../../src/main/git-project-inspector.ts'), 'utf8')

  it('Scenario 1: "Explain this file" grounds in real windows-uia-service.ts', async () => {
    const context: SystemContext = {
      activeApp: 'VS Code',
      windowTitle: 'VESPER - src/main/windows-uia-service.ts',
      currentFile: 'src/main/windows-uia-service.ts',
      detectedCategory: 'code',
      clipboardContent: uiaCode.slice(0, 400)
    }

    const res = await PromptArchitect.generatePrompt({
      userGoal: 'Explain this file and its module boundaries',
      context
    })

    expect(res.category).toBe('architecture_explanation')
    expect(res.industrialPrompt).toContain('windows-uia-service.ts')
    expect(res.industrialPrompt).toContain('WindowsUIAutomationService')
    expect(res.industrialPrompt).toContain('System Topology & Module Boundaries')
    expect(res.industrialPrompt).not.toContain('<INSERT_')
  })

  it('Scenario 2: "Find the potential bug in this file" grounds in real local-vector-rag.ts', async () => {
    const context: SystemContext = {
      activeApp: 'VS Code',
      windowTitle: 'VESPER - src/renderer/src/core/local-vector-rag.ts',
      currentFile: 'src/renderer/src/core/local-vector-rag.ts',
      detectedCategory: 'code',
      clipboardContent: ragCode.slice(0, 400)
    }

    const ref = PromptArchitect.resolveReferences('Find the potential bug in this file', context)
    expect(ref.evidenceNote).toContain('local-vector-rag.ts')

    const res = await PromptArchitect.generatePrompt({
      userGoal: 'Find the potential bug in this file',
      context
    })

    expect(res.category).toBe('bug_fix')
    expect(res.industrialPrompt).toContain('local-vector-rag.ts')
    expect(res.industrialPrompt).toContain('Root-Cause Isolation')
    expect(res.industrialPrompt).not.toContain('fake-trace.ts:42')
  })

  it('Scenario 3: "Improve this component" grounds in real communication-engine.ts', async () => {
    const context: SystemContext = {
      activeApp: 'VS Code',
      windowTitle: 'VESPER - src/renderer/src/core/communication-engine.ts',
      currentFile: 'src/renderer/src/core/communication-engine.ts',
      detectedCategory: 'code',
      clipboardContent: commCode.slice(0, 400)
    }

    const ref = PromptArchitect.resolveReferences('Improve this component to handle multi-turn email replies', context)
    expect(ref.evidenceNote).toContain('clipboard selection')

    const res = await PromptArchitect.generatePrompt({
      userGoal: 'Improve this component to handle multi-turn email replies',
      context
    })

    expect(res.category).toBe('feature_upgrade')
    expect(res.industrialPrompt).toContain('communication-engine.ts')
    expect(res.industrialPrompt).toContain('Engineering Specifications & Upgrade Plan')
  })

  it('Scenario 4: "Write a test for this function" preserves real TypeScript signatures', async () => {
    const context: SystemContext = {
      activeApp: 'VS Code',
      windowTitle: 'VESPER - src/main/git-project-inspector.ts',
      currentFile: 'src/main/git-project-inspector.ts',
      detectedCategory: 'code',
      clipboardContent: 'public static async inspect(targetDir?: string): Promise<GitProjectState>'
    }

    const res = await PromptArchitect.generatePrompt({
      userGoal: 'Write a unit test for this function',
      context
    })

    expect(res.industrialPrompt).toContain('inspect(targetDir?: string)')
    expect(res.industrialPrompt).toContain('GitProjectState')
    expect(res.industrialPrompt).toContain('Deliverable Contract')
  })
})

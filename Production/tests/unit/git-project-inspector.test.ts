import { describe, it, expect } from 'vitest'
import { GitProjectInspector } from '../../src/main/git-project-inspector'
import { TerminalCommandExtractor } from '../../src/renderer/src/core/terminal-command-extractor'

describe('VESPER Git Project Inspector & Terminal Automation', () => {
  it('correctly inspects the current repository state', async () => {
    const state = await GitProjectInspector.inspect()

    expect(state).toBeDefined()
    expect(state.isGitRepo).toBe(true)
    expect(state.currentBranch).toBeDefined()
    expect(Array.isArray(state.remotes)).toBe(true)
    expect(Array.isArray(state.suggestedSequence)).toBe(true)
    expect(state.explanation).toBeDefined()
  })

  it('detects sensitive files and warns the user before staging', async () => {
    const mockState = {
      isGitRepo: true,
      workspaceDir: '/test/repo',
      currentBranch: 'main',
      remotes: [{ name: 'origin', url: 'https://github.com/user/repo.git', type: 'push' as const }],
      hasRemote: true,
      hasUncommittedChanges: true,
      uncommittedFiles: ['.env', 'src/app.ts'],
      untrackedFiles: ['.env'],
      sensitiveFilesDetected: ['.env'],
      suggestedSequence: ['git add -A', 'git commit -m "update: sync changes"', 'git push origin main'],
      explanation: 'Active git repository with remote.',
      warnings: ['Sensitive files detected (.env). Ensure these are in .gitignore!']
    }

    const commandRes = TerminalCommandExtractor.extractCommand('Push this project to my GitHub repository', mockState)

    expect(commandRes.isTerminalCommand).toBe(true)
    expect(commandRes.command).toContain('git push origin main')
    expect(commandRes.explanation).toContain('SECURITY WARNING')
    expect(commandRes.explanation).toContain('.env')
  })

  it('generates a full git init sequence for brand new uninitialized directories', () => {
    const mockNewRepo = {
      isGitRepo: false,
      workspaceDir: '/test/new-project',
      remotes: [],
      hasRemote: false,
      hasUncommittedChanges: true,
      uncommittedFiles: [],
      untrackedFiles: ['index.html', 'package.json'],
      sensitiveFilesDetected: [],
      suggestedSequence: [],
      explanation: 'Not a git repository.',
      warnings: []
    }

    const commandRes = TerminalCommandExtractor.extractCommand('Push this project to my GitHub repository', mockNewRepo)

    expect(commandRes.isTerminalCommand).toBe(true)
    expect(commandRes.command).toContain('git init')
    expect(commandRes.command).toContain('git branch -M main')
    expect(commandRes.command).toContain('git remote add origin <REMOTE_URL>')
    expect(commandRes.command).toContain('git push -u origin main')
  })
})

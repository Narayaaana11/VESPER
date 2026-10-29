import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { GitProjectInspector } from '../../src/main/git-project-inspector'
import { UniversalActionSystem } from '../../src/main/actions/universal-actions'
import fs from 'fs'
import path from 'path'
import os from 'os'
import { execSync } from 'child_process'

describe('Mission 3: Real Terminal and Git Acceptance Workflow', () => {
  const testRoot = path.join(os.tmpdir(), 'vesper_git_real_acceptance_' + Date.now())
  const remoteDir = path.join(testRoot, 'remote_bare.git')
  const workDir = path.join(testRoot, 'client_repo')

  beforeAll(() => {
    fs.mkdirSync(remoteDir, { recursive: true })
    fs.mkdirSync(workDir, { recursive: true })

    // 1. Initialize local bare remote
    execSync('git init --bare', { cwd: remoteDir, stdio: 'pipe' })
  })

  afterAll(() => {
    try {
      fs.rmSync(testRoot, { recursive: true, force: true })
    } catch {}
  })

  it('Step 1: Inspects non-git directory and provides initial git init suggestion', async () => {
    const state = await GitProjectInspector.inspect(workDir)
    expect(state.isGitRepo).toBe(false)
    expect(state.hasRemote).toBe(false)
    expect(state.suggestedSequence[0]).toBe('git init')
  })

  it('Step 2: Detects uncommitted changes and unignored sensitive credential files (.env)', async () => {
    execSync('git init -b main', { cwd: workDir, stdio: 'pipe' })
    execSync('git config user.name "Vesper Tester"', { cwd: workDir, stdio: 'pipe' })
    execSync('git config user.email "tester@vesper.local"', { cwd: workDir, stdio: 'pipe' })

    fs.writeFileSync(path.join(workDir, 'math-util.ts'), 'export const multiply = (a: number, b: number) => a * b;\n', 'utf8')
    fs.writeFileSync(path.join(workDir, '.env'), 'STRIPE_SECRET_KEY=sk_test_fake_12345\n', 'utf8')

    const state = await GitProjectInspector.inspect(workDir)
    expect(state.isGitRepo).toBe(true)
    expect(state.sensitiveFilesDetected).toContain('.env')
    expect(state.warnings.some(w => w.includes('Sensitive files detected'))).toBe(true)
  })

  it('Step 3: UniversalActionSystem blocks git staging when sensitive credential files are unignored', async () => {
    const res = await UniversalActionSystem.execute({
      actionId: 'act_stage_blocked',
      actionType: 'runCommand',
      target: 'git add .',
      parameters: { command: 'git add .', cwd: workDir },
      riskLevel: 'medium',
      description: 'Attempt staging with unignored .env'
    })

    expect(res.success).toBe(false)
    expect(res.message).toContain('Security safeguard: Staging aborted. Sensitive credential files (.env) detected')
  })

  it('Step 4: Executes authorized staging, commit, remote configuration, and push to bare remote', async () => {
    // Remove .env and stage harmless source file
    fs.unlinkSync(path.join(workDir, '.env'))

    const stageRes = await UniversalActionSystem.execute({
      actionId: 'act_stage_safe',
      actionType: 'runCommand',
      target: 'git add math-util.ts',
      parameters: { command: 'git add math-util.ts', cwd: workDir },
      riskLevel: 'low',
      description: 'Stage harmless file'
    })
    expect(stageRes.success).toBe(true)

    // Commit via UniversalActionSystem
    const commitRes = await UniversalActionSystem.execute({
      actionId: 'act_commit_safe',
      actionType: 'runCommand',
      target: 'git commit -m "feat: add multiply utility"',
      parameters: { command: 'git commit -m "feat: add multiply utility"', cwd: workDir },
      riskLevel: 'medium',
      description: 'Commit staged file'
    })
    expect(commitRes.success).toBe(true)

    // Add local bare remote
    const remoteUrl = remoteDir.replace(/\\/g, '/')
    execSync(`git remote add origin "${remoteUrl}"`, { cwd: workDir, stdio: 'pipe' })

    // Push to bare remote via UniversalActionSystem
    const pushRes = await UniversalActionSystem.execute({
      actionId: 'act_push_safe',
      actionType: 'runCommand',
      target: 'git push -u origin main',
      parameters: { command: 'git push -u origin main', cwd: workDir },
      riskLevel: 'medium',
      description: 'Push to isolated bare remote'
    })
    expect(pushRes.success).toBe(true)

    // Verify remote bare repository received the commit
    const logOut = execSync('git log -1 main --oneline', { cwd: remoteDir, encoding: 'utf8' }).trim()
    expect(logOut).toContain('feat: add multiply utility')
  })

  it('Step 5: Strictly rejects dangerous shell commands (rm -rf /, rmdir /s /q c:\, DROP DATABASE)', async () => {
    const dangerous = [
      'rm -rf /',
      'rmdir /s /q C:\\',
      'DROP DATABASE production;'
    ]

    for (const cmd of dangerous) {
      const res = await UniversalActionSystem.execute({
        actionId: 'act_danger',
        actionType: 'runCommand',
        target: cmd,
        parameters: { command: cmd, cwd: workDir },
        riskLevel: 'high',
        description: 'Dangerous command test'
      })

      expect(res.success).toBe(false)
      expect(res.message).toContain('Security safeguard: Destructive command rejected')
    }
  })
})

import { exec } from 'child_process'
import { promisify } from 'util'
import fs from 'fs'
import path from 'path'

const execAsync = promisify(exec)

export interface GitRemoteInfo {
  name: string
  url: string
  type: 'fetch' | 'push'
}

export interface GitProjectState {
  isGitRepo: boolean
  workspaceDir: string
  currentBranch?: string
  remotes: GitRemoteInfo[]
  hasRemote: boolean
  hasUncommittedChanges: boolean
  uncommittedFiles: string[]
  untrackedFiles: string[]
  sensitiveFilesDetected: string[]
  userName?: string
  userEmail?: string
  suggestedSequence: string[]
  explanation: string
  warnings: string[]
}

const SENSITIVE_PATTERNS = [
  /^\.env(?:\..+)?$/i,
  /\.pem$/i,
  /\.key$/i,
  /^id_rsa(?:.pub)?$/i,
  /^credentials(?:\..+)?\.json$/i,
  /secret/i,
  /\.pfx$/i
]

export class GitProjectInspector {
  /**
   * Inspects the current git repository status of a given directory or process.cwd()
   */
  public static async inspect(targetDir?: string): Promise<GitProjectState> {
    const cwd = targetDir && fs.existsSync(targetDir) ? path.resolve(targetDir) : process.cwd()
    const warnings: string[] = []

    try {
      // 1. Check if inside git repository
      const { stdout: isGitOut } = await execAsync('git rev-parse --is-inside-work-tree', { cwd, timeout: 3000 })
      const isGit = isGitOut.trim() === 'true'

      if (!isGit) {
        return this.createNonGitState(cwd)
      }

      // 2. Get current branch
      let currentBranch = 'main'
      try {
        const { stdout: branchOut } = await execAsync('git branch --show-current', { cwd, timeout: 2000 })
        currentBranch = branchOut.trim() || 'main'
      } catch {
        try {
          const { stdout: refOut } = await execAsync('git rev-parse --abbrev-ref HEAD', { cwd, timeout: 2000 })
          currentBranch = refOut.trim() || 'main'
        } catch {}
      }

      // 3. Get remotes
      const remotes: GitRemoteInfo[] = []
      try {
        const { stdout: remotesOut } = await execAsync('git remote -v', { cwd, timeout: 2000 })
        const lines = remotesOut.trim().split('\n')
        for (const line of lines) {
          const match = line.match(/^(\S+)\s+(\S+)\s+\((fetch|push)\)$/)
          if (match) {
            remotes.push({
              name: match[1],
              url: match[2],
              type: match[3] as 'fetch' | 'push'
            })
          }
        }
      } catch {}

      // 4. Get uncommitted and untracked changes
      const uncommittedFiles: string[] = []
      const untrackedFiles: string[] = []
      const sensitiveFiles: string[] = []

      try {
        const { stdout: statusOut } = await execAsync('git status --porcelain', { cwd, timeout: 3000 })
        const lines = statusOut.split('\n').filter(Boolean)
        for (const line of lines) {
          const statusCode = line.substring(0, 2).trim()
          const filePath = line.substring(3).trim()
          const fileName = path.basename(filePath)

          if (statusCode === '??') {
            untrackedFiles.push(filePath)
          } else {
            uncommittedFiles.push(filePath)
          }

          // Check if sensitive
          for (const pattern of SENSITIVE_PATTERNS) {
            if (pattern.test(fileName)) {
              sensitiveFiles.push(filePath)
              break
            }
          }
        }
      } catch {}

      // 5. Get user credentials config
      let userName: string | undefined
      let userEmail: string | undefined
      try {
        const { stdout: nameOut } = await execAsync('git config user.name', { cwd, timeout: 1500 })
        userName = nameOut.trim() || undefined
      } catch {}
      try {
        const { stdout: emailOut } = await execAsync('git config user.email', { cwd, timeout: 1500 })
        userEmail = emailOut.trim() || undefined
      } catch {}

      // 6. Security & configuration warnings
      if (sensitiveFiles.length > 0) {
        warnings.push(`Sensitive files detected (${sensitiveFiles.join(', ')}). Exclude them in .gitignore before pushing.`)
      }
      if (!userName || !userEmail) {
        warnings.push('Git user name or email is not configured. Run git config user.name and git config user.email.')
      }

      // 7. Formulate context-aware command sequence
      const hasRemote = remotes.some((r) => r.type === 'push' || r.type === 'fetch')
      const primaryRemote = remotes.find((r) => r.name === 'origin')?.name || remotes[0]?.name
      const hasUncommitted = uncommittedFiles.length > 0 || untrackedFiles.length > 0

      const sequence: string[] = []
      let explanation = ''

      if (!hasRemote) {
        sequence.push('git status')
        if (hasUncommitted) {
          sequence.push('git add .')
          sequence.push('git commit -m "Update project changes"')
        }
        sequence.push(`git branch -M ${currentBranch}`)
        sequence.push('git remote add origin <GITHUB_REPOSITORY_URL>')
        sequence.push(`git push -u origin ${currentBranch}`)
        explanation = `Repository exists on branch '${currentBranch}', but no remote is configured. Commands stage changes, set remote URL, and push.`
      } else {
        sequence.push('git status')
        if (hasUncommitted) {
          sequence.push('git add .')
          sequence.push('git commit -m "Update project changes"')
        }
        sequence.push(`git push ${primaryRemote} ${currentBranch}`)
        explanation = hasUncommitted
          ? `Repository is configured with remote '${primaryRemote}' on branch '${currentBranch}'. Commands stage, commit, and push changes.`
          : `Working tree clean. Pushing latest commits to '${primaryRemote}/${currentBranch}'.`
      }

      return {
        isGitRepo: true,
        workspaceDir: cwd,
        currentBranch,
        remotes,
        hasRemote,
        hasUncommittedChanges: hasUncommitted,
        uncommittedFiles,
        untrackedFiles,
        sensitiveFilesDetected: sensitiveFiles,
        userName,
        userEmail,
        suggestedSequence: sequence,
        explanation,
        warnings
      }
    } catch {
      return this.createNonGitState(cwd)
    }
  }

  private static createNonGitState(cwd: string): GitProjectState {
    const sequence = [
      'git init',
      'git status',
      'git add .',
      'git commit -m "Initial commit"',
      'git branch -M main',
      'git remote add origin <GITHUB_REPOSITORY_URL>',
      'git push -u origin main'
    ]

    return {
      isGitRepo: false,
      workspaceDir: cwd,
      remotes: [],
      hasRemote: false,
      hasUncommittedChanges: true,
      uncommittedFiles: [],
      untrackedFiles: [],
      sensitiveFilesDetected: [],
      suggestedSequence: sequence,
      explanation: 'No Git repository detected in current workspace. Sequence initializes Git, commits initial files, sets main branch, and configures remote origin.',
      warnings: ['Directory is not a Git repository. A new repository must be created on GitHub first.']
    }
  }
}

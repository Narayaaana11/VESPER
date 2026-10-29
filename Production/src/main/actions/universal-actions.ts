import { shell, clipboard } from 'electron'
import { spawn, exec } from 'child_process'
import { promisify } from 'util'
import fs from 'fs'
import path from 'path'
import { UniversalActionPayload, UniversalActionResult, ActionRiskLevel } from './action-types'
import { executeAction } from '../action-executor'
import { ContextRevalidator } from '../context/context-revalidator'

const execAsync = promisify(exec)

export class UniversalActionSystem {
  private static undoStack: UniversalActionPayload[] = []
  private static MAX_UNDO_STACK = 50

  /**
   * Evaluates risk level for an action
   */
  public static evaluateRisk(actionType: string, parameters: Record<string, any>): ActionRiskLevel {
    switch (actionType) {
      case 'typeText':
      case 'pasteText':
      case 'openApp':
      case 'openURL':
        return 'low'

      case 'createFile':
      case 'saveFile':
      case 'editFile':
        return 'medium'

      case 'runCommand':
        // Check command for destructive operations
        const cmd = (parameters.command || '').toLowerCase()
        if (
          cmd.includes('rm ') ||
          cmd.includes('del ') ||
          cmd.includes('remove-item') ||
          cmd.includes('format ') ||
          cmd.includes('drop ') ||
          cmd.includes('shutdown') ||
          cmd.includes('restart')
        ) {
          return 'high'
        }
        return 'medium'

      case 'composeEmail':
        return parameters.autoSend ? 'high' : 'low'

      case 'sendMessage':
        return parameters.autoSend ? 'high' : 'low'

      default:
        return 'medium'
    }
  }

  /**
   * Executes a universal action with precondition checks, verification, and undo recording
   */
  public static async execute(action: UniversalActionPayload): Promise<UniversalActionResult> {
    const startTime = Date.now()
    console.log(`[VESPER UniversalAction] Executing "${action.actionType}" on target "${action.target}" (risk: ${action.riskLevel})`)

    try {
      switch (action.actionType) {
        case 'pasteText':
        case 'typeText': {
          const content = action.parameters.content || ''
          const autoPaste = action.parameters.autoPaste !== false
          const targetContext = action.parameters.targetContext

          const res = await executeAction(content, autoPaste, targetContext)
          return {
            success: res.success,
            actionId: action.actionId,
            actionType: action.actionType,
            outcome: res.outcome,
            message: res.message,
            verification: {
              verified: res.verificationDetails?.targetMatched || false,
              checks: ['clipboard_verified', res.verificationDetails?.targetMatched ? 'target_matched' : 'target_diverged'],
              timestamp: Date.now()
            },
            reversalAvailable: false
          }
        }

        case 'openApp': {
          let appTarget = (action.target || action.parameters.appName || '').trim().replace(/[.,;!?]+$/, '')
          if (!appTarget) {
            return this.failureResult(action, 'No application name specified')
          }

          const lower = appTarget.toLowerCase()

          // 1. Windows Settings Protocol Handlers (ms-settings:)
          const settingsMap: Record<string, string> = {
            'settings': 'ms-settings:',
            'windows settings': 'ms-settings:',
            'system settings': 'ms-settings:',
            'bluetooth': 'ms-settings:bluetooth',
            'bluetooth settings': 'ms-settings:bluetooth',
            'bluetooth devices': 'ms-settings:bluetooth',
            'wifi': 'ms-settings:network-wifi',
            'wifi settings': 'ms-settings:network-wifi',
            'network': 'ms-settings:network-wifi',
            'network settings': 'ms-settings:network-wifi',
            'internet settings': 'ms-settings:network-wifi',
            'sound': 'ms-settings:sound',
            'sound settings': 'ms-settings:sound',
            'audio settings': 'ms-settings:sound',
            'volume settings': 'ms-settings:sound',
            'display': 'ms-settings:display',
            'display settings': 'ms-settings:display',
            'screen settings': 'ms-settings:display',
            'apps': 'ms-settings:appsfeatures',
            'installed apps': 'ms-settings:appsfeatures',
            'apps settings': 'ms-settings:appsfeatures',
            'windows update': 'ms-settings:windowsupdate',
            'update settings': 'ms-settings:windowsupdate',
            'privacy settings': 'ms-settings:privacy',
            'notifications': 'ms-settings:notifications',
            'battery': 'ms-settings:powersleep',
            'power settings': 'ms-settings:powersleep'
          }

          if (settingsMap[lower]) {
            const uri = settingsMap[lower]
            await shell.openExternal(uri)
            return {
              success: true,
              actionId: action.actionId,
              actionType: 'openApp',
              outcome: 'success',
              message: `Opened Windows Settings: ${appTarget}`,
              verification: {
                verified: true,
                checks: ['ms_settings_uri_dispatched'],
                timestamp: Date.now()
              },
              reversalAvailable: false
            }
          }

          // 2. Project Folder Navigation
          if (lower === 'project folder' || lower === 'my project folder' || lower === 'my project' || lower === 'project directory') {
            const folderPath = action.parameters.folderPath || process.cwd()
            shell.openPath(folderPath)
            return {
              success: true,
              actionId: action.actionId,
              actionType: 'openApp',
              outcome: 'success',
              message: `Opened project folder in File Explorer: ${folderPath}`,
              verification: {
                verified: true,
                checks: ['folder_opened_in_explorer'],
                timestamp: Date.now()
              },
              reversalAvailable: false
            }
          }

          // 3. Browser Navigation
          if (lower === 'browser' || lower === 'the browser' || lower === 'default browser') {
            await shell.openExternal('https://google.com')
            return {
              success: true,
              actionId: action.actionId,
              actionType: 'openApp',
              outcome: 'success',
              message: 'Opened default browser',
              verification: {
                verified: true,
                checks: ['browser_launched'],
                timestamp: Date.now()
              },
              reversalAvailable: false
            }
          }

          if (lower === 'file manager' || lower === 'files' || lower === 'explorer') {
            appTarget = 'explorer'
          } else if (lower === 'edge' || lower === 'openedge' || lower === 'microsoft edge') {
            appTarget = 'msedge'
          } else if (lower === 'terminal' || lower === 'command prompt' || lower === 'cmd' || lower === 'windows terminal') {
            appTarget = 'cmd'
          } else if (lower === 'calculator' || lower === 'calc') {
            appTarget = 'calc'
          } else if (lower === 'chrome' || lower === 'google chrome') {
            appTarget = 'chrome'
          } else if (lower === 'notepad') {
            appTarget = 'notepad'
          } else if (lower === 'visual studio code' || lower === 'vs code' || lower === 'vscode') {
            appTarget = 'code'
          } else if (lower === 'cursor') {
            appTarget = 'cursor'
          } else if (lower === 'powershell') {
            appTarget = 'powershell'
          }

          // Windows app launching: handle common names or full paths
          let launched = false
          if (process.platform === 'win32') {
            try {
              // Try via shell start command
              const child = spawn('cmd.exe', ['/c', 'start', '', appTarget], {
                detached: true,
                stdio: 'ignore',
                windowsHide: true
              })
              child.unref()
              launched = true
            } catch (spawnErr) {
              console.warn('[VESPER Action] Windows spawn notice:', spawnErr)
            }
          } else {
            shell.openPath(appTarget)
            launched = true
          }

          return {
            success: launched,
            actionId: action.actionId,
            actionType: 'openApp',
            outcome: launched ? 'success' : 'failure',
            message: launched ? `Launched ${appTarget}` : `Failed to launch ${appTarget}`,
            verification: {
              verified: launched,
              checks: ['process_spawned'],
              timestamp: Date.now()
            },
            reversalAvailable: false
          }
        }

        case 'openURL': {
          let url = (action.target || action.parameters.url || '').trim()
          if (!url) {
            return this.failureResult(action, 'No URL specified')
          }
          if (!url.startsWith('http://') && !url.startsWith('https://')) {
            url = 'https://' + url
          }
          await shell.openExternal(url)
          return {
            success: true,
            actionId: action.actionId,
            actionType: 'openURL',
            outcome: 'success',
            message: `Opened ${url} in default browser`,
            verification: {
              verified: true,
              checks: ['url_dispatched_to_os'],
              timestamp: Date.now()
            },
            reversalAvailable: false
          }
        }

        case 'createFile':
        case 'saveFile': {
          const filePath = action.target || action.parameters.filePath
          const fileContent = action.parameters.content ?? ''

          if (!filePath) {
            return this.failureResult(action, 'File path must be specified')
          }

          const resolvedPath = path.resolve(filePath)
          const dir = path.dirname(resolvedPath)
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true })
          }

          // Record previous content if file already exists
          let prevContent: string | undefined = undefined
          if (fs.existsSync(resolvedPath)) {
            prevContent = fs.readFileSync(resolvedPath, 'utf-8')
          }

          fs.writeFileSync(resolvedPath, fileContent, 'utf-8')

          // Record to undo stack
          this.recordUndo({
            ...action,
            reversalInfo: {
              isReversible: true,
              previousContent: prevContent,
              targetPath: resolvedPath,
              reversalActionType: prevContent !== undefined ? 'editFile' : 'createFile'
            }
          })

          const verified = fs.existsSync(resolvedPath) && fs.readFileSync(resolvedPath, 'utf-8') === fileContent
          return {
            success: verified,
            actionId: action.actionId,
            actionType: action.actionType,
            outcome: 'success',
            message: `File saved successfully: ${path.basename(resolvedPath)}`,
            verification: {
              verified,
              checks: ['file_exists', 'content_matches'],
              timestamp: Date.now()
            },
            reversalAvailable: true
          }
        }

        case 'editFile': {
          const targetFile = action.target || action.parameters.filePath
          const newContent = action.parameters.content ?? ''
          if (!targetFile || !fs.existsSync(targetFile)) {
            return this.failureResult(action, `File not found: ${targetFile}`)
          }

          const previousContent = fs.readFileSync(targetFile, 'utf-8')
          fs.writeFileSync(targetFile, newContent, 'utf-8')

          this.recordUndo({
            ...action,
            reversalInfo: {
              isReversible: true,
              previousContent,
              targetPath: targetFile,
              reversalActionType: 'editFile'
            }
          })

          const verified = fs.readFileSync(targetFile, 'utf-8') === newContent
          return {
            success: verified,
            actionId: action.actionId,
            actionType: 'editFile',
            outcome: 'success',
            message: `File updated: ${path.basename(targetFile)}`,
            verification: {
              verified,
              checks: ['content_verified'],
              timestamp: Date.now()
            },
            reversalAvailable: true
          }
        }

        case 'runCommand': {
          const rawCommand = (action.parameters.command || action.target || '').trim()
          if (!rawCommand) {
            return this.failureResult(action, 'No command specified')
          }

          const cwd = action.parameters.cwd && fs.existsSync(action.parameters.cwd)
            ? path.resolve(action.parameters.cwd)
            : process.cwd()

          // 1. High-Risk Command Protection
          const lowerCmd = rawCommand.toLowerCase()
          const dangerousPatterns = [
            /\brm\s+-rf\s+[\/\*]/i,
            /\brmdir\s+.*\/s/i,
            /\bdel\s+.*(?:\/s|\/f)\s+[a-z]:/i,
            /\bformat\s+[a-z]:/i,
            /\bdrop\s+database\b/i,
            /\bgit\s+push\s+.*--force\s+.*(?:main|master)/i
          ]
          if (dangerousPatterns.some(pattern => pattern.test(lowerCmd))) {
            return this.failureResult(action, `Security safeguard: Destructive command rejected: "${rawCommand}"`)
          }

          // 2. Sensitive Credentials Staging Safeguard
          if (lowerCmd.includes('git add') && (lowerCmd.includes('-a') || lowerCmd.includes(' .') || lowerCmd.includes(' *'))) {
            const sensitiveFiles = ['.env', '.env.local', 'id_rsa', 'credentials.json']
            const foundSensitive = sensitiveFiles.filter(f => fs.existsSync(path.join(cwd, f)))
            if (foundSensitive.length > 0) {
              return this.failureResult(
                action,
                `Security safeguard: Staging aborted. Sensitive credential files (${foundSensitive.join(', ')}) detected in ${path.basename(cwd)}. Ensure these files are listed in .gitignore before running git add.`
              )
            }
          }

          const timeoutMs = Math.min(action.parameters.timeoutMs || 8000, 30000)
          const maxBuffer = 2 * 1024 * 1024 // 2MB limit

          const { stdout, stderr } = await execAsync(rawCommand, { timeout: timeoutMs, cwd, maxBuffer })

          // Bound output to max 50KB to protect IPC
          const boundedStdout = stdout && stdout.length > 50000 ? stdout.slice(0, 50000) + '... [OUTPUT TRUNCATED]' : stdout?.trim()
          const boundedStderr = stderr && stderr.length > 50000 ? stderr.slice(0, 50000) + '... [OUTPUT TRUNCATED]' : stderr?.trim()

          return {
            success: true,
            actionId: action.actionId,
            actionType: 'runCommand',
            outcome: 'success',
            message: 'Command executed successfully',
            details: {
              stdout: boundedStdout,
              stderr: boundedStderr,
              cwd
            },
            verification: {
              verified: true,
              checks: ['exit_code_zero', 'safe_command_execution'],
              timestamp: Date.now()
            },
            reversalAvailable: false
          }
        }

        default:
          return this.failureResult(action, `Unsupported action type: ${action.actionType}`)
      }
    } catch (err: any) {
      console.error(`[VESPER UniversalAction] Execution error:`, err)
      return {
        success: false,
        actionId: action.actionId,
        actionType: action.actionType,
        outcome: 'failure',
        message: err?.message || 'Execution error',
        verification: {
          verified: false,
          checks: ['exception_thrown'],
          timestamp: Date.now()
        },
        reversalAvailable: false
      }
    }
  }

  /**
   * Reverts the most recent reversible action
   */
  public static async undoLastAction(): Promise<{ success: boolean; message: string }> {
    const item = this.undoStack.pop()
    if (!item || !item.reversalInfo?.isReversible) {
      return { success: false, message: 'No reversible action in undo history' }
    }

    try {
      const targetPath = item.reversalInfo.targetPath
      if (!targetPath) return { success: false, message: 'Invalid target path for undo' }

      if (item.reversalInfo.previousContent !== undefined) {
        fs.writeFileSync(targetPath, item.reversalInfo.previousContent, 'utf-8')
        return { success: true, message: `Reverted changes to ${path.basename(targetPath)}` }
      } else {
        // File was newly created, undo means removing it safely
        if (fs.existsSync(targetPath)) {
          fs.unlinkSync(targetPath)
        }
        return { success: true, message: `Removed created file ${path.basename(targetPath)}` }
      }
    } catch (err: any) {
      return { success: false, message: `Undo failed: ${err.message}` }
    }
  }

  private static recordUndo(action: UniversalActionPayload): void {
    if (this.undoStack.length >= this.MAX_UNDO_STACK) {
      this.undoStack.shift()
    }
    this.undoStack.push(action)
  }

  private static failureResult(action: UniversalActionPayload, reason: string): UniversalActionResult {
    return {
      success: false,
      actionId: action.actionId,
      actionType: action.actionType,
      outcome: 'failure',
      message: reason,
      verification: {
        verified: false,
        checks: ['precondition_failed'],
        timestamp: Date.now()
      },
      reversalAvailable: false
    }
  }
}

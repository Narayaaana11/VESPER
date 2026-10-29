process.env['ELECTRON_DISABLE_SECURITY_WARNINGS'] = 'true'
import dotenv from 'dotenv'
dotenv.config({ quiet: true } as any)

import { AppLogger } from './logger'
AppLogger.initialize()

// Force UTF-8 encoding in Windows console to avoid mojibake like ƒÄÖ´©Å / Ô£ô
if (process.platform === 'win32') {
  try {
    const { execSync } = require('child_process')
    execSync('chcp 65001>nul', { stdio: 'ignore' })
  } catch {}
}

import { app, shell, BrowserWindow, ipcMain, Tray, Menu, nativeImage, screen } from 'electron'
import { join } from 'path'
import { existsSync } from 'fs'
import { registerGlobalShortcuts, unregisterAllShortcuts } from './hotkey'
import { registerIpcHandlers } from './ipc-handlers'
import { HoldToTalkManager } from './hold-to-talk'

import { ContextManager } from './context/context-manager'
import { VesperMcpServer } from './mcp/vesper-mcp-server'
import { UpdateManager, registerUpdateUiCallbacks } from './update-manager'

export function getAppIcon(): Electron.NativeImage | undefined {
  try {
    const resPath = typeof process !== 'undefined' && process.resourcesPath ? process.resourcesPath : ''
    const iconCandidates = [
      join(process.cwd(), 'resources', 'icon.ico'),
      join(__dirname, '../../resources/icon.ico'),
      ...(resPath ? [join(resPath, 'resources', 'icon.ico'), join(resPath, 'icon.ico')] : []),
      join(process.cwd(), 'resources', 'icon.png'),
      join(__dirname, '../../resources/icon.png')
    ]
    const found = iconCandidates.find((p) => existsSync(p))
    if (found) {
      return nativeImage.createFromPath(found)
    }
  } catch {}
  return undefined
}

// Enforce single-instance lock so clicking app in Windows search / desktop focuses existing dashboard
const gotTheLock = typeof app?.requestSingleInstanceLock === 'function' ? app.requestSingleInstanceLock() : true
if (!gotTheLock && typeof app?.quit === 'function') {
  app.quit()
} else if (typeof app?.on === 'function') {
  app.on('second-instance', () => {
    showDashboard()
  })
}

let dashboardWindow: BrowserWindow | null = null
let capsuleWindow: BrowserWindow | null = null
let holdToTalkManager: HoldToTalkManager | null = null
let tray: Tray | null = null
let isQuitting = false

export function getHoldToTalkManager(): HoldToTalkManager | null {
  return holdToTalkManager
}

export function getDashboardWindow(): BrowserWindow | null {
  return dashboardWindow
}

export function getCapsuleWindow(): BrowserWindow | null {
  return capsuleWindow
}

registerUpdateUiCallbacks(() => showDashboard(), () => getAppIcon())

export function showDashboard(): void {
  if (!dashboardWindow || dashboardWindow.isDestroyed()) {
    createDashboardWindow()
    return
  }
  if (dashboardWindow.isMinimized()) dashboardWindow.restore()
  dashboardWindow.show()
  dashboardWindow.focus()
}

export function hideDashboard(): void {
  if (dashboardWindow && !dashboardWindow.isDestroyed()) {
    dashboardWindow.hide()
  }
}

function createDashboardWindow(): void {
  dashboardWindow = new BrowserWindow({
    width: 1040,
    height: 680,
    minWidth: 840,
    minHeight: 560,
    show: false,
    frame: false,
    transparent: false,
    backgroundColor: '#ffffff',
    title: 'VESPER Flow',
    icon: getAppIcon(),
    skipTaskbar: false,
    hasShadow: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  dashboardWindow.center()

  dashboardWindow.on('ready-to-show', () => {
    const isStartupHidden = process.argv.includes('--hidden') || app.getLoginItemSettings().wasOpenedAtLogin
    if (!isStartupHidden) {
      dashboardWindow?.show()
      dashboardWindow?.focus()
    } else {
      console.log('[VESPER] Started in background via Windows startup. Hotkey & tray ready.')
    }
  })

  dashboardWindow.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault()
      dashboardWindow?.hide()
    }
  })

  // Explicitly grant microphone media permission
  const ses = dashboardWindow.webContents.session
  ses.setPermissionRequestHandler((_webContents, permission, callback) => {
    if (permission === 'media') return callback(true)
    callback(false)
  })
  ses.setPermissionCheckHandler((_webContents, permission) => {
    return permission === 'media'
  })

  dashboardWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  AppLogger.attachWindow(dashboardWindow, 'Dashboard')

  const fallbackFile = join(__dirname, '../renderer/index.html')
  if (process.env['ELECTRON_RENDERER_URL']) {
    dashboardWindow.loadURL(`${process.env['ELECTRON_RENDERER_URL']}#dashboard`).catch((err) => {
      console.warn(`[VESPER] Dev server URL failed (${process.env['ELECTRON_RENDERER_URL']}):`, err?.message || err)
      if (existsSync(fallbackFile)) {
        console.log('[VESPER] Falling back to prebuilt renderer index.html')
        dashboardWindow?.loadFile(fallbackFile, { hash: 'dashboard' })
      }
    })
  } else {
    dashboardWindow.loadFile(fallbackFile, { hash: 'dashboard' })
  }
}

function createCapsuleWindow(): void {
  const primaryDisplay = screen.getPrimaryDisplay()
  const { bounds } = primaryDisplay
  const capsuleWidth = 260
  const capsuleHeight = 52

  capsuleWindow = new BrowserWindow({
    width: capsuleWidth,
    height: capsuleHeight,
    show: false,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: true,
    skipTaskbar: true,
    hasShadow: false,
    focusable: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  // Position at top center of primary display directly below camera notch
  const centerX = bounds.x + Math.round((bounds.width - capsuleWidth) / 2)
  const topY = bounds.y + 12
  capsuleWindow.setPosition(centerX, topY)

  capsuleWindow.setAlwaysOnTop(true, 'screen-saver')
  capsuleWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })

  capsuleWindow.on('ready-to-show', () => {
    capsuleWindow?.setAlwaysOnTop(true, 'screen-saver')
    // Keep hidden initially until user presses Right Alt or triggers recording
  })

  AppLogger.attachWindow(capsuleWindow, 'Capsule')

  const ses = capsuleWindow.webContents.session
  ses.setPermissionRequestHandler((_webContents, permission, callback) => {
    if (permission === 'media') return callback(true)
    callback(false)
  })
  ses.setPermissionCheckHandler((_webContents, permission) => {
    return permission === 'media'
  })

  capsuleWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  const fallbackCapsuleFile = join(__dirname, '../renderer/index.html')
  if (process.env['ELECTRON_RENDERER_URL']) {
    capsuleWindow.loadURL(`${process.env['ELECTRON_RENDERER_URL']}#capsule`).catch((err) => {
      console.warn(`[VESPER] Dev server URL failed (${process.env['ELECTRON_RENDERER_URL']}):`, err?.message || err)
      if (existsSync(fallbackCapsuleFile)) {
        capsuleWindow?.loadFile(fallbackCapsuleFile, { hash: 'capsule' })
      }
    })
  } else {
    capsuleWindow.loadFile(fallbackCapsuleFile, { hash: 'capsule' })
  }
}

function toggleHUD(): void {
  if (capsuleWindow && !capsuleWindow.isDestroyed()) {
    const primaryDisplay = screen.getPrimaryDisplay()
    const { bounds } = primaryDisplay
    const currentBounds = capsuleWindow.getBounds()
    const centerX = bounds.x + Math.round((bounds.width - currentBounds.width) / 2)
    capsuleWindow.setPosition(centerX, bounds.y + 12)
    capsuleWindow.setAlwaysOnTop(true, 'screen-saver')
    capsuleWindow.showInactive()
    capsuleWindow.moveTop()
    capsuleWindow.webContents.send('vesper:hotkey-triggered')
  }
}

function createTray(): void {
  try {
    const fallbackIcon = nativeImage.createFromBuffer(
      Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAAHBJREFUOE+1k9ENwCAIQ91/007hCprtHw0xUUu15uMCT48DkHJEkk5EPNq+1n1E7gDk5Zwb1jrvfZwzA3C910RkDdBaA6VUpJSklJ35hHvvE5b3z8A5F2utMMbknJExRj8g/1G+i8zM1Vo7/5vIB2HlTzHkPjUfAAAAAElFTkSuQmCC',
        'base64'
      )
    )
    const icon = getAppIcon() || fallbackIcon

    tray = new Tray(icon)
    tray.setToolTip('VESPER Flow: Voice Dictation & Hub')

    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Open Flow Hub',
        click: () => showDashboard()
      },
      {
        label: 'Status: Ready (Hold Right Alt to Speak)',
        enabled: false
      },
      {
        label: 'Toggle Capsule (Ctrl+Shift+Space)',
        click: () => toggleHUD()
      },
      { type: 'separator' },
      {
        label: 'Quit VESPER',
        click: () => {
          isQuitting = true
          app.quit()
        }
      }
    ])

    tray.setContextMenu(contextMenu)
    tray.on('double-click', () => showDashboard())
    tray.on('click', () => showDashboard())
  } catch (err) {
    console.warn('[VESPER] Tray init warning:', err)
  }
}

// Silence internal Chromium network upload stream verbose errors
app.commandLine.appendSwitch('log-level', '3')

app.whenReady().then(() => {
  // 0. Initialize Central Context Engine & Local MCP Server
  ContextManager.getInstance().initialize().catch((err) => {
    console.warn('[VESPER ContextManager] Background init warning:', err)
  })
  try {
    VesperMcpServer.getInstance().startHttpServer(32123)
  } catch (err) {
    console.warn('[VESPER MCP] Startup warning:', err)
  }

  // Configure Windows auto-start on boot
  try {
    const login = app.getLoginItemSettings()
    if (app.isPackaged && !login.openAtLogin) {
      app.setLoginItemSettings({
        openAtLogin: true,
        path: process.execPath,
        args: ['--hidden']
      })
      console.log('[VESPER] Windows auto-start at login successfully registered.')
    }
  } catch (err) {
    console.warn('[VESPER] Login item registration error:', err)
  }

  // 1. Create Dashboard Window (Primary UI when user launches application)
  createDashboardWindow()

  // 2. Create Floating Voice Capsule Window
  try {
    createCapsuleWindow()
  } catch (err) {
    console.warn('[VESPER] Capsule window creation warning:', err)
  }

  // 3. Create System Tray
  createTray()

  // 4. Register IPC Bridges (Always register so all remote IPC methods function)
  registerIpcHandlers(capsuleWindow || (dashboardWindow as any))

  // 5. Register Global Hold-to-Talk Listener attached to Capsule
  if (capsuleWindow) {
    let initialKey = 'ANY ALT'
    try {
      const settingsFile = join(app.getPath('userData'), 'vesper-settings.json')
      if (existsSync(settingsFile)) {
        const raw = require('fs').readFileSync(settingsFile, 'utf-8')
        const parsed = JSON.parse(raw)
        if (parsed.holdKey) initialKey = parsed.holdKey
      }
    } catch {}
    holdToTalkManager = new HoldToTalkManager(capsuleWindow, initialKey)
  }


  registerGlobalShortcuts('CommandOrControl+Shift+Space', toggleHUD)

  ipcMain.on('vesper:set-hold-key', (_, key: string) => {
    holdToTalkManager?.setTargetKey(key)
  })

  // Mandatory App Update Enforcer IPC bridges
  ipcMain.handle('vesper:get-update-status', () => {
    return UpdateManager.getInstance().getState()
  })

  ipcMain.handle('vesper:check-for-updates', async () => {
    return await UpdateManager.getInstance().checkForUpdates()
  })

  // Start background update monitor
  UpdateManager.getInstance().startPeriodicCheck()

  // Second instance handler (when user searches VESPER in Windows and clicks it)
  app.on('second-instance', () => {
    showDashboard()
  })

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) {
      createDashboardWindow()
      createCapsuleWindow()
    } else {
      showDashboard()
    }
  })
})

app.on('will-quit', () => {
  unregisterAllShortcuts()
  holdToTalkManager?.destroy()
  UpdateManager.getInstance().destroy()
  ContextManager.getInstance().destroy()
  VesperMcpServer.getInstance().stop()
  if (tray && !tray.isDestroyed()) {
    tray.destroy()
  }
})

app.on('window-all-closed', () => {
  // On Windows, keep app alive in background/tray for 24/7 Alt hotkey dictation
  // Quit only if user explicitly called quitApp
  if (isQuitting) {
    app.quit()
  }
})

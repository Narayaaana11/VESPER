import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

export interface UIAElementInfo {
  name: string
  controlType: string
  automationId: string
  bounds: {
    x: number
    y: number
    width: number
    height: number
  }
  isEnabled: boolean
  className?: string
}

export class WindowsUIAutomationService {
  /**
   * Retrieves accessible controls from the foreground active window using Windows UI Automation
   */
  public static async getForegroundWindowControls(limit = 25): Promise<UIAElementInfo[]> {
    if (process.platform !== 'win32') {
      return []
    }

    const psScript = `
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes

$foreground = [System.Windows.Automation.AutomationElement]::FocusedElement
if ($null -eq $foreground) {
    $foreground = [System.Windows.Automation.AutomationElement]::RootElement
}

$condition = [System.Windows.Automation.Condition]::TrueCondition
$elements = $foreground.FindAll([System.Windows.Automation.TreeScope]::Descendants, $condition)

$output = @()
$count = 0

foreach ($el in $elements) {
    if ($count -ge ${limit}) { break }
    try {
        $name = $el.Current.Name
        $type = $el.Current.ControlType.ProgrammaticName.Replace("ControlType.", "")
        $autoId = $el.Current.AutomationId
        $rect = $el.Current.BoundingRectangle
        $enabled = $el.Current.IsEnabled
        $className = $el.Current.ClassName

        if (-not [string]::IsNullOrWhiteSpace($name) -or -not [string]::IsNullOrWhiteSpace($autoId)) {
            $output += [PSCustomObject]@{
                name = $name
                controlType = $type
                automationId = $autoId
                bounds = [PSCustomObject]@{
                    x = [math]::Round($rect.X)
                    y = [math]::Round($rect.Y)
                    width = [math]::Round($rect.Width)
                    height = [math]::Round($rect.Height)
                }
                isEnabled = $enabled
                className = $className
            }
            $count++
        }
    } catch {}
}

$output | ConvertTo-Json -Compress
`

    try {
      const b64 = Buffer.from(psScript, 'utf16le').toString('base64')
      const { stdout } = await execAsync(`powershell -NoProfile -NonInteractive -EncodedCommand ${b64}`, {
        timeout: 4000
      })

      const raw = stdout.trim()
      if (!raw) return []

      const parsed = JSON.parse(raw)
      const list = Array.isArray(parsed) ? parsed : [parsed]

      return list.map((item: any) => ({
        name: item.name || '',
        controlType: item.controlType || 'Unknown',
        automationId: item.automationId || '',
        bounds: {
          x: Number(item.bounds?.x) || 0,
          y: Number(item.bounds?.y) || 0,
          width: Number(item.bounds?.width) || 0,
          height: Number(item.bounds?.height) || 0
        },
        isEnabled: Boolean(item.isEnabled),
        className: item.className || ''
      }))
    } catch (err) {
      console.warn('[VESPER WindowsUIAutomation] Query notice:', err)
      return []
    }
  }

  /**
   * Finds a control matching a target query (e.g. "Save", "Close Tab", "Search")
   */
  public static async findControl(query: string): Promise<UIAElementInfo | null> {
    const controls = await this.getForegroundWindowControls(30)
    const qLower = query.toLowerCase().trim()

    // 1. Exact Name or AutomationId match
    const exact = controls.find(
      (c) => c.name.toLowerCase() === qLower || c.automationId.toLowerCase() === qLower
    )
    if (exact) return exact

    // 2. Partial Substring match
    const partial = controls.find(
      (c) => c.name.toLowerCase().includes(qLower) || c.automationId.toLowerCase().includes(qLower)
    )
    if (partial) return partial

    // 3. Control Type match (e.g. "button", "input", "tab")
    const typeMatch = controls.find((c) => c.controlType.toLowerCase().includes(qLower))
    if (typeMatch) return typeMatch

    return null
  }

  /**
   * Invokes / activates a control matching target query using Windows UI Automation InvokePattern
   */
  public static async invokeControl(query: string): Promise<{ success: boolean; message: string }> {
    if (process.platform !== 'win32') {
      return { success: false, message: 'UI Automation invocation is supported only on Windows' }
    }

    const cleanQ = query.replace(/"/g, '`"').trim()
    if (!cleanQ) {
      return { success: false, message: 'No control query specified' }
    }

    const psScript = `
$ProgressPreference = 'SilentlyContinue'
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes

$target = [System.Windows.Automation.AutomationElement]::FocusedElement
if ($null -eq $target) {
    $target = [System.Windows.Automation.AutomationElement]::RootElement
}

$condition = [System.Windows.Automation.Condition]::TrueCondition
$elements = $target.FindAll([System.Windows.Automation.TreeScope]::Descendants, $condition)

$q = "${cleanQ}".ToLower()
$found = $null

foreach ($el in $elements) {
    try {
        $n = $el.Current.Name.ToLower()
        $id = $el.Current.AutomationId.ToLower()
        if ($n -eq $q -or $id -eq $q -or $n.Contains($q)) {
            $found = $el
            break
        }
    } catch {}
}

if ($null -ne $found) {
    try {
        $invoke = $found.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern)
        $invoke.Invoke()
        "ok"
    } catch {
        "pattern_not_supported"
    }
} else {
    "not_found"
}
`

    try {
      const b64 = Buffer.from(psScript, 'utf16le').toString('base64')
      const { stdout } = await execAsync(`powershell -NoProfile -NonInteractive -EncodedCommand ${b64}`, {
        timeout: 4000
      })

      const res = stdout.trim()
      if (res.includes('ok')) {
        return { success: true, message: `Successfully invoked control matching '${query}'` }
      } else if (res.includes('pattern_not_supported')) {
        return { success: false, message: `Control '${query}' found but does not support InvokePattern` }
      } else {
        return { success: false, message: `Could not find control matching '${query}'` }
      }
    } catch (err: any) {
      return { success: false, message: err?.message || 'Invocation failed' }
    }
  }
}

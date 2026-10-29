import { describe, it, expect, vi } from 'vitest'
import { WindowsUIAutomationService, UIAElementInfo } from '../../src/main/windows-uia-service'

describe('Windows UI Automation Service (UIA Native Control Tree)', () => {
  const mockControls: UIAElementInfo[] = [
    {
      name: 'Save Changes',
      controlType: 'Button',
      automationId: 'btn_save_changes',
      bounds: { x: 120, y: 340, width: 90, height: 32 },
      isEnabled: true,
      className: 'WindowsForms10.BUTTON'
    },
    {
      name: 'Search Files',
      controlType: 'Edit',
      automationId: 'txt_search_box',
      bounds: { x: 400, y: 50, width: 250, height: 28 },
      isEnabled: true,
      className: 'Edit'
    },
    {
      name: 'Terminal Output',
      controlType: 'Document',
      automationId: 'term_viewport',
      bounds: { x: 0, y: 600, width: 1200, height: 300 },
      isEnabled: true,
      className: 'ConsoleWindowClass'
    },
    {
      name: 'Close Tab',
      controlType: 'Button',
      automationId: 'btn_close_tab',
      bounds: { x: 800, y: 20, width: 24, height: 24 },
      isEnabled: false,
      className: 'TabCloseButton'
    }
  ]

  it('findControl performs exact match on control Name', async () => {
    vi.spyOn(WindowsUIAutomationService, 'getForegroundWindowControls').mockResolvedValueOnce(mockControls)

    const element = await WindowsUIAutomationService.findControl('Save Changes')
    expect(element).not.toBeNull()
    expect(element?.name).toBe('Save Changes')
    expect(element?.controlType).toBe('Button')
    expect(element?.bounds.x).toBe(120)
  })

  it('findControl performs exact match on AutomationId', async () => {
    vi.spyOn(WindowsUIAutomationService, 'getForegroundWindowControls').mockResolvedValueOnce(mockControls)

    const element = await WindowsUIAutomationService.findControl('txt_search_box')
    expect(element).not.toBeNull()
    expect(element?.name).toBe('Search Files')
    expect(element?.controlType).toBe('Edit')
  })

  it('findControl falls back to partial substring match', async () => {
    vi.spyOn(WindowsUIAutomationService, 'getForegroundWindowControls').mockResolvedValueOnce(mockControls)

    const element = await WindowsUIAutomationService.findControl('Search')
    expect(element).not.toBeNull()
    expect(element?.automationId).toBe('txt_search_box')
  })

  it('findControl matches controlType if name does not match', async () => {
    vi.spyOn(WindowsUIAutomationService, 'getForegroundWindowControls').mockResolvedValueOnce(mockControls)

    const element = await WindowsUIAutomationService.findControl('Document')
    expect(element).not.toBeNull()
    expect(element?.name).toBe('Terminal Output')
  })

  it('returns null when no control matches the query', async () => {
    vi.spyOn(WindowsUIAutomationService, 'getForegroundWindowControls').mockResolvedValueOnce(mockControls)

    const element = await WindowsUIAutomationService.findControl('NonExistentButtonXYZ')
    expect(element).toBeNull()
  })

  it('handles empty results and non-win32 platforms gracefully', async () => {
    vi.spyOn(WindowsUIAutomationService, 'getForegroundWindowControls').mockResolvedValueOnce([])

    const element = await WindowsUIAutomationService.findControl('Save')
    expect(element).toBeNull()
  })
  it('invokeControl returns failure message when query is empty', async () => {
    const res = await WindowsUIAutomationService.invokeControl('   ')
    expect(res.success).toBe(false)
    expect(res.message).toBe('No control query specified')
  })

  it('invokeControl gracefully handles non-existent elements', async () => {
    const res = await WindowsUIAutomationService.invokeControl('NonExistentButtonABC123')
    expect(res.success).toBe(false)
    expect(res.message).toContain("Could not find control matching 'NonExistentButtonABC123'")
  })
});
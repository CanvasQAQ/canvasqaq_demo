import { BrowserWindow, ipcMain } from 'electron'
import type { TerminalService } from '../terminal/terminal-service'

export function registerTerminalIpc(terminalService: TerminalService): void {
  ipcMain.handle('terminal:presets', () => terminalService.listPresets())
  ipcMain.handle('terminal:settings:get', () => terminalService.getSettings())
  ipcMain.handle('terminal:settings:update', (_event, patch: unknown) => terminalService.updateSettings(patch as Record<string, unknown>))
  ipcMain.handle('terminal:tasks:list', () => terminalService.listTasks())
  ipcMain.handle('terminal:start-preset', (_event, presetId: string, options?: { cwd?: string }) =>
    terminalService.startPreset(presetId, options)
  )
  ipcMain.handle('terminal:start-command', (_event, command: string, options?: { cwd?: string }) =>
    terminalService.startCommand(command, options)
  )
  ipcMain.handle('terminal:stop', (_event, taskId: string) => terminalService.stop(taskId))
  ipcMain.handle('terminal:write-input', (_event, taskId: string, text: string) => terminalService.writeInput(taskId, text))
  ipcMain.handle('terminal:output:read', (_event, taskId: string) => terminalService.readOutput(taskId))
  ipcMain.handle('terminal:tasks:clear', () => terminalService.clearTasks())
  ipcMain.handle('terminal:task:delete', (_event, taskId: string) => terminalService.deleteTask(taskId))

  terminalService.onEvent((terminalEvent) => {
    for (const window of BrowserWindow.getAllWindows()) {
      window.webContents.send('terminal:event', terminalEvent)
    }
  })
}

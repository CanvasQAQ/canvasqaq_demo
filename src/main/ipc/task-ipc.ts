import { BrowserWindow, dialog, ipcMain } from 'electron'
import type { TaskRunner } from '../tasks/task-runner'

export function registerTaskIpc(taskRunner: TaskRunner): void {
  ipcMain.handle('tools:list', () => taskRunner.listTools())
  ipcMain.handle('jobs:history', () => taskRunner.listHistory())
  ipcMain.handle('tasks:cancel', (_event, jobId: string) => taskRunner.cancel(jobId))
  ipcMain.handle('dialog:select-path', async (_event, options: { kind: 'file' | 'directory' }) => {
    const result = await dialog.showOpenDialog({
      properties: [options.kind === 'directory' ? 'openDirectory' : 'openFile']
    })

    return result.canceled ? null : result.filePaths[0]
  })
  ipcMain.handle('tasks:start', async (event, toolId: string, params: Record<string, unknown>) => {
    const senderWindow = BrowserWindow.fromWebContents(event.sender)
    return taskRunner.start(toolId, params, (taskEvent) => {
      senderWindow?.webContents.send('tasks:event', taskEvent)
    })
  })
}

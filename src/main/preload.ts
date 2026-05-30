import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('scriptGui', {
  listTools: () => ipcRenderer.invoke('tools:list'),
  listHistory: () => ipcRenderer.invoke('jobs:history'),
  startTask: (toolId: string, params: Record<string, unknown>) => ipcRenderer.invoke('tasks:start', toolId, params),
  cancelTask: (jobId: string) => ipcRenderer.invoke('tasks:cancel', jobId),
  selectPath: (options: { kind: 'file' | 'directory' }) => ipcRenderer.invoke('dialog:select-path', options),
  onTaskEvent: (handler: (event: unknown) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, taskEvent: unknown) => handler(taskEvent)
    ipcRenderer.on('tasks:event', listener)
    return () => ipcRenderer.off('tasks:event', listener)
  }
})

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
  },
  terminal: {
    listPresets: () => ipcRenderer.invoke('terminal:presets'),
    getSettings: () => ipcRenderer.invoke('terminal:settings:get'),
    updateSettings: (patch: Record<string, unknown>) => ipcRenderer.invoke('terminal:settings:update', patch),
    listTasks: () => ipcRenderer.invoke('terminal:tasks:list'),
    startPreset: (presetId: string, options?: { cwd?: string }) => ipcRenderer.invoke('terminal:start-preset', presetId, options),
    startCommand: (command: string, options?: { cwd?: string }) => ipcRenderer.invoke('terminal:start-command', command, options),
    stop: (taskId: string) => ipcRenderer.invoke('terminal:stop', taskId),
    writeInput: (taskId: string, text: string) => ipcRenderer.invoke('terminal:write-input', taskId, text),
    readOutput: (taskId: string) => ipcRenderer.invoke('terminal:output:read', taskId),
    clearTasks: () => ipcRenderer.invoke('terminal:tasks:clear'),
    deleteTask: (taskId: string) => ipcRenderer.invoke('terminal:task:delete', taskId),
    onEvent: (handler: (event: unknown) => void) => {
      const listener = (_event: Electron.IpcRendererEvent, terminalEvent: unknown) => handler(terminalEvent)
      ipcRenderer.on('terminal:event', listener)
      return () => ipcRenderer.off('terminal:event', listener)
    }
  }
})

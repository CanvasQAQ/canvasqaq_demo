import type { JobRecord, PythonToolDefinition, TaskEvent } from '../types/task'

interface SelectPathOptions {
  kind: 'file' | 'directory'
}

interface ScriptGuiBridge {
  listTools: () => Promise<PythonToolDefinition[]>
  listHistory: () => Promise<JobRecord[]>
  startTask: (toolId: string, params: Record<string, unknown>) => Promise<JobRecord>
  cancelTask: (jobId: string) => Promise<JobRecord>
  selectPath: (options: SelectPathOptions) => Promise<string | null>
  onTaskEvent: (handler: (event: TaskEvent) => void) => () => void
}

declare global {
  interface Window {
    scriptGui: ScriptGuiBridge
  }
}

export const taskApi = {
  listTools: () => window.scriptGui.listTools(),
  listHistory: () => window.scriptGui.listHistory(),
  start: (toolId: string, params: Record<string, unknown>) => window.scriptGui.startTask(toolId, params),
  cancel: (jobId: string) => window.scriptGui.cancelTask(jobId),
  selectPath: (options: SelectPathOptions) => window.scriptGui.selectPath(options),
  onEvent: (handler: (event: TaskEvent) => void) => window.scriptGui.onTaskEvent(handler)
}

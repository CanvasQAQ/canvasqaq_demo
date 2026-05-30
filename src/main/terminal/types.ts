export type TerminalTaskStatus = 'running' | 'succeeded' | 'failed' | 'stopped'
export type TerminalOutputStream = 'stdout' | 'stderr' | 'system'
export type TerminalTheme = 'light' | 'dark'
export type TerminalCommandSource = 'preset' | 'free'

export interface TerminalSettings {
  theme: TerminalTheme
  allowFreeCommand: boolean
  defaultCwd: string
}

export interface TerminalPresetCommand {
  id: string
  title: string
  description: string
  command: string
  args: string[]
  cwd?: string
}

export interface CreateTerminalTaskInput {
  title: string
  command: string
  args: string[]
  cwd: string
  source: TerminalCommandSource
  presetId?: string
}

export interface TerminalTaskRecord extends CreateTerminalTaskInput {
  id: string
  status: TerminalTaskStatus
  startedAt: string
  finishedAt?: string
  exitCode?: number | null
  signal?: NodeJS.Signals | null
  errorMessage?: string
  taskDir: string
  logPath: string
}

export type TerminalEvent =
  | { type: 'task-created'; task: TerminalTaskRecord }
  | { type: 'output'; taskId: string; stream: TerminalOutputStream; data: string }
  | { type: 'task-updated'; task: TerminalTaskRecord }
  | { type: 'error'; taskId?: string; userMessage: string; detail?: string }

import type { TerminalEvent, TerminalPresetCommand, TerminalSettings, TerminalTaskRecord } from '../types/terminal'

interface TerminalBridge {
  listPresets: () => Promise<TerminalPresetCommand[]>
  getSettings: () => Promise<TerminalSettings>
  updateSettings: (patch: Partial<TerminalSettings>) => Promise<TerminalSettings>
  listTasks: () => Promise<TerminalTaskRecord[]>
  startPreset: (presetId: string, options?: { cwd?: string }) => Promise<TerminalTaskRecord>
  startCommand: (command: string, options?: { cwd?: string }) => Promise<TerminalTaskRecord>
  stop: (taskId: string) => Promise<TerminalTaskRecord>
  writeInput: (taskId: string, text: string) => Promise<void>
  readOutput: (taskId: string) => Promise<string>
  clearTasks: () => Promise<void>
  deleteTask: (taskId: string) => Promise<void>
  onEvent: (handler: (event: TerminalEvent) => void) => () => void
}

interface ScriptGuiWithTerminal {
  terminal?: TerminalBridge
}

const listeners = new Set<(event: TerminalEvent) => void>()
const fallbackSettings: TerminalSettings = {
  theme: 'dark',
  allowFreeCommand: false,
  defaultCwd: '/Users/example/project'
}
const fallbackTasks: TerminalTaskRecord[] = []
const fallbackOutputs: Record<string, string> = {}

const browserFallbackBridge: TerminalBridge = {
  listPresets: async () => [
    {
      id: 'npm-test',
      title: '运行测试',
      description: '浏览器预览模式的测试命令。',
      command: 'npm',
      args: ['test']
    },
    {
      id: 'npm-build',
      title: '构建应用',
      description: '浏览器预览模式的构建命令。',
      command: 'npm',
      args: ['run', 'build']
    }
  ],
  getSettings: async () => ({ ...fallbackSettings }),
  updateSettings: async (patch) => {
    Object.assign(fallbackSettings, patch)
    return { ...fallbackSettings }
  },
  listTasks: async () => fallbackTasks,
  startPreset: async (presetId) => emitBrowserTask(presetId, 'preset'),
  startCommand: async (command) => emitBrowserTask(command, 'free'),
  stop: async (taskId) => {
    const task = browserTask(taskId, '停止的任务', 'stopped')
    emitFallback({ type: 'task-updated', task })
    return task
  },
  writeInput: async (taskId, text) => {
    emitBrowserOutput(taskId, `> ${text}\n`)
  },
  readOutput: async (taskId) => fallbackOutputs[taskId] ?? '',
  clearTasks: async () => {
    fallbackTasks.splice(0, fallbackTasks.length)
    for (const key of Object.keys(fallbackOutputs)) {
      delete fallbackOutputs[key]
    }
  },
  deleteTask: async (taskId) => {
    const index = fallbackTasks.findIndex((task) => task.id === taskId)
    if (index >= 0) {
      fallbackTasks.splice(index, 1)
    }
    delete fallbackOutputs[taskId]
  },
  onEvent: (handler) => {
    listeners.add(handler)
    return () => listeners.delete(handler)
  }
}

function bridge(): TerminalBridge {
  return ((window as unknown as { scriptGui?: ScriptGuiWithTerminal }).scriptGui?.terminal ?? browserFallbackBridge)
}

function emitFallback(event: TerminalEvent) {
  for (const listener of listeners) {
    listener(event)
  }
}

function browserTask(id: string, title: string, status: TerminalTaskRecord['status']): TerminalTaskRecord {
  return {
    id,
    title,
    command: title,
    args: [],
    cwd: fallbackSettings.defaultCwd,
    source: 'preset',
    status,
    startedAt: new Date().toISOString(),
    taskDir: '',
    logPath: ''
  }
}

async function emitBrowserTask(label: string, source: TerminalTaskRecord['source']) {
  const id = `browser-terminal-${Date.now()}`
  const task: TerminalTaskRecord = {
    ...browserTask(id, label, 'running'),
    source,
    presetId: source === 'preset' ? label : undefined
  }
  fallbackTasks.unshift(task)
  window.setTimeout(() => emitFallback({ type: 'task-created', task }), 0)
  window.setTimeout(() => emitBrowserOutput(id, `$ ${label}\n`), 80)
  window.setTimeout(() => emitBrowserOutput(id, '\x1b[32m✓ browser preview output\x1b[0m\n'), 180)
  window.setTimeout(() => emitFallback({ type: 'task-updated', task: { ...task, status: 'succeeded', exitCode: 0 } }), 300)
  return task
}

function emitBrowserOutput(taskId: string, data: string) {
  fallbackOutputs[taskId] = `${fallbackOutputs[taskId] ?? ''}${data}`
  emitFallback({ type: 'output', taskId, stream: 'stdout', data })
}

export const terminalApi = {
  listPresets: () => bridge().listPresets(),
  getSettings: () => bridge().getSettings(),
  updateSettings: (patch: Partial<TerminalSettings>) => bridge().updateSettings(patch),
  listTasks: () => bridge().listTasks(),
  startPreset: (presetId: string, options?: { cwd?: string }) => bridge().startPreset(presetId, options),
  startCommand: (command: string, options?: { cwd?: string }) => bridge().startCommand(command, options),
  stop: (taskId: string) => bridge().stop(taskId),
  writeInput: (taskId: string, text: string) => bridge().writeInput(taskId, text),
  readOutput: (taskId: string) => bridge().readOutput(taskId),
  clearTasks: () => bridge().clearTasks(),
  deleteTask: (taskId: string) => bridge().deleteTask(taskId),
  onEvent: (handler: (event: TerminalEvent) => void) => bridge().onEvent(handler)
}

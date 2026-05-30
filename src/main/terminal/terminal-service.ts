import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import type { TerminalProcessHandle, TerminalRunner } from './terminal-runner'
import type { TerminalStore } from './terminal-store'
import type {
  CreateTerminalTaskInput,
  TerminalEvent,
  TerminalPresetCommand,
  TerminalSettings,
  TerminalTaskRecord
} from './types'

export interface TerminalServiceOptions {
  store: TerminalStore
  runner: TerminalRunner
  presets: TerminalPresetCommand[]
}

interface ActiveTerminalTask {
  handle: TerminalProcessHandle
  completion: Promise<TerminalTaskRecord>
}

export class TerminalService {
  private readonly presets: TerminalPresetCommand[]
  private readonly listeners = new Set<(event: TerminalEvent) => void>()
  private readonly activeTasks = new Map<string, ActiveTerminalTask>()
  private readonly outputWrites = new Map<string, Promise<void>>()

  constructor(private readonly options: TerminalServiceOptions) {
    this.presets = options.presets
  }

  onEvent(listener: (event: TerminalEvent) => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  listPresets(): TerminalPresetCommand[] {
    return this.presets
  }

  getSettings(): Promise<TerminalSettings> {
    return this.options.store.getSettings()
  }

  updateSettings(patch: Partial<TerminalSettings>): Promise<TerminalSettings> {
    return this.options.store.updateSettings(patch)
  }

  listTasks(): Promise<TerminalTaskRecord[]> {
    return this.options.store.listTasks()
  }

  async startPreset(presetId: string, options: { cwd?: string } = {}): Promise<TerminalTaskRecord> {
    const preset = this.presets.find((item) => item.id === presetId)
    if (!preset) {
      throw new Error(`未知预设命令：${presetId}`)
    }

    const cwd = options.cwd ?? preset.cwd ?? (await this.getSettings()).defaultCwd
    const task = await this.options.store.createTask({
      title: preset.title,
      command: preset.command,
      args: preset.args,
      cwd,
      source: 'preset',
      presetId
    })

    const runnableTask =
      presetId === 'chart-reader-sample'
        ? await this.options.store.updateTask({ ...task, args: [...task.args, '--job-dir', join(task.taskDir, 'python-job')] })
        : task

    if (presetId === 'chart-reader-sample') {
      await mkdir(join(task.taskDir, 'python-job'), { recursive: true })
    }

    return this.runTask(runnableTask)
  }

  async startCommand(commandText: string, options: { cwd?: string } = {}): Promise<TerminalTaskRecord> {
    const settings = await this.getSettings()
    if (!settings.allowFreeCommand) {
      throw new Error('自由命令输入已关闭')
    }

    const [command, ...args] = tokenizeCommand(commandText)
    if (!command) {
      throw new Error('请输入要执行的命令')
    }

    const taskInput: CreateTerminalTaskInput = {
      title: commandText,
      command,
      args,
      cwd: options.cwd ?? settings.defaultCwd,
      source: 'free'
    }
    const task = await this.options.store.createTask(taskInput)
    return this.runTask(task)
  }

  async stop(taskId: string): Promise<TerminalTaskRecord> {
    const active = this.activeTasks.get(taskId)
    if (!active) {
      throw new Error('任务未在运行')
    }

    active.handle.stop()
    return active.completion
  }

  async writeInput(taskId: string, text: string): Promise<void> {
    const active = this.activeTasks.get(taskId)
    if (!active) {
      throw new Error('任务未在运行')
    }

    active.handle.writeInput(text.endsWith('\n') ? text : `${text}\n`)
  }

  async readOutput(taskId: string): Promise<string> {
    return this.options.store.readOutput(taskId)
  }

  async clearTasks(): Promise<void> {
    if (this.activeTasks.size > 0) {
      throw new Error('仍有任务在运行，请先停止后再清空列表')
    }

    await this.options.store.clearTasks()
  }

  async deleteTask(taskId: string): Promise<void> {
    if (this.activeTasks.has(taskId)) {
      throw new Error('任务仍在运行，请先停止后再删除')
    }

    await this.options.store.deleteTask(taskId)
  }

  async waitForTask(taskId: string): Promise<TerminalTaskRecord> {
    const active = this.activeTasks.get(taskId)
    if (active) {
      return active.completion
    }

    const task = (await this.options.store.listTasks()).find((item) => item.id === taskId)
    if (!task) {
      throw new Error(`未知终端任务：${taskId}`)
    }
    return task
  }

  private runTask(task: TerminalTaskRecord): TerminalTaskRecord {
    this.emit({ type: 'task-created', task })
    const handle = this.options.runner.start(task, (event) => this.handleRunnerEvent(event))
    const completion = handle.result.then(async (result) => {
      await this.outputWrites.get(task.id)
      const updated = await this.options.store.updateTask(result)
      this.activeTasks.delete(task.id)
      this.emit({ type: 'task-updated', task: updated })
      return updated
    })

    this.activeTasks.set(task.id, { handle, completion })
    return task
  }

  private handleRunnerEvent(event: TerminalEvent): void {
    if (event.type === 'output') {
      const previous = this.outputWrites.get(event.taskId) ?? Promise.resolve()
      const next = previous.then(() => this.options.store.appendOutput(event.taskId, event.stream, event.data))
      this.outputWrites.set(event.taskId, next)
    }

    this.emit(event)
  }

  private emit(event: TerminalEvent): void {
    for (const listener of this.listeners) {
      listener(event)
    }
  }
}

function tokenizeCommand(commandText: string): string[] {
  const tokens: string[] = []
  const pattern = /"([^"]*)"|'([^']*)'|[^\s]+/g
  let match: RegExpExecArray | null

  while ((match = pattern.exec(commandText))) {
    tokens.push(match[1] ?? match[2] ?? match[0])
  }

  return tokens
}

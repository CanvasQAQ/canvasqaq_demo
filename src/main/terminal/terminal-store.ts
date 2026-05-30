import { randomUUID } from 'node:crypto'
import { appendFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { CreateTerminalTaskInput, TerminalOutputStream, TerminalSettings, TerminalTaskRecord } from './types'

export class TerminalStore {
  private readonly settingsPath: string
  private readonly tasksPath: string
  private readonly tasksDir: string

  constructor(private readonly rootDir: string) {
    this.settingsPath = join(rootDir, 'settings.json')
    this.tasksPath = join(rootDir, 'tasks.json')
    this.tasksDir = join(rootDir, 'tasks')
  }

  async getSettings(): Promise<TerminalSettings> {
    await this.ensureRoot()

    try {
      const saved = JSON.parse(await readFile(this.settingsPath, 'utf8')) as Partial<TerminalSettings>
      return { ...defaultSettings(), ...saved }
    } catch {
      return defaultSettings()
    }
  }

  async updateSettings(patch: Partial<TerminalSettings>): Promise<TerminalSettings> {
    const settings = { ...(await this.getSettings()), ...patch }
    await this.ensureRoot()
    await writeFile(this.settingsPath, JSON.stringify(settings, null, 2), 'utf8')
    return settings
  }

  async createTask(input: CreateTerminalTaskInput): Promise<TerminalTaskRecord> {
    await this.ensureRoot()
    const id = `${new Date().toISOString().replace(/[:.]/g, '-')}-${randomUUID()}`
    const taskDir = join(this.tasksDir, id)
    await mkdir(taskDir, { recursive: true })

    const task: TerminalTaskRecord = {
      ...input,
      id,
      status: 'running',
      startedAt: new Date().toISOString(),
      taskDir,
      logPath: join(taskDir, 'output.log')
    }

    await writeFile(task.logPath, '', 'utf8')
    await this.writeTaskMetadata(task)
    await this.saveTasks([task, ...(await this.listTasks())])
    return task
  }

  async updateTask(task: TerminalTaskRecord): Promise<TerminalTaskRecord> {
    const tasks = await this.listTasks()
    const next = tasks.map((item) => (item.id === task.id ? task : item))
    if (!next.some((item) => item.id === task.id)) {
      next.unshift(task)
    }
    await this.writeTaskMetadata(task)
    await this.saveTasks(next)
    return task
  }

  async listTasks(): Promise<TerminalTaskRecord[]> {
    await this.ensureRoot()

    try {
      return JSON.parse(await readFile(this.tasksPath, 'utf8')) as TerminalTaskRecord[]
    } catch {
      return []
    }
  }

  async appendOutput(taskId: string, stream: TerminalOutputStream, data: string): Promise<void> {
    const task = (await this.listTasks()).find((item) => item.id === taskId)
    if (!task) {
      throw new Error(`Unknown terminal task: ${taskId}`)
    }

    const prefix = stream === 'stderr' ? '[stderr] ' : stream === 'system' ? '[system] ' : ''
    await appendFile(task.logPath, prefix + data, 'utf8')
  }

  async readOutput(taskId: string): Promise<string> {
    const task = (await this.listTasks()).find((item) => item.id === taskId)
    if (!task) {
      throw new Error(`Unknown terminal task: ${taskId}`)
    }

    try {
      return await readFile(task.logPath, 'utf8')
    } catch {
      return ''
    }
  }

  async clearTasks(): Promise<void> {
    await this.ensureRoot()
    await writeFile(this.tasksPath, '[]', 'utf8')
    await rm(this.tasksDir, { recursive: true, force: true })
    await mkdir(this.tasksDir, { recursive: true })
  }

  async deleteTask(taskId: string): Promise<void> {
    const tasks = await this.listTasks()
    const task = tasks.find((item) => item.id === taskId)
    if (!task) {
      throw new Error(`Unknown terminal task: ${taskId}`)
    }

    await this.saveTasks(tasks.filter((item) => item.id !== taskId))
    await rm(task.taskDir, { recursive: true, force: true })
  }

  private async ensureRoot(): Promise<void> {
    await mkdir(this.tasksDir, { recursive: true })
  }

  private async saveTasks(tasks: TerminalTaskRecord[]): Promise<void> {
    await this.ensureRoot()
    await writeFile(this.tasksPath, JSON.stringify(tasks, null, 2), 'utf8')
  }

  private async writeTaskMetadata(task: TerminalTaskRecord): Promise<void> {
    await writeFile(join(task.taskDir, 'task.json'), JSON.stringify(task, null, 2), 'utf8')
  }
}

function defaultSettings(): TerminalSettings {
  return {
    theme: 'dark',
    allowFreeCommand: false,
    defaultCwd: process.cwd()
  }
}

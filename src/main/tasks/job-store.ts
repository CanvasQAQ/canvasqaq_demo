import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { JobRecord, PythonToolDefinition } from './types'

export class JobStore {
  private readonly historyPath: string

  constructor(private readonly rootDir: string) {
    this.historyPath = join(rootDir, 'history.json')
  }

  async createJob(tool: PythonToolDefinition, params: Record<string, unknown>): Promise<JobRecord> {
    await mkdir(this.rootDir, { recursive: true })

    const jobId = `job-${new Date().toISOString().replace(/[:.]/g, '-')}`
    const jobDir = join(this.rootDir, jobId)
    const paramsPath = join(jobDir, 'params.json')

    await mkdir(join(jobDir, 'artifacts'), { recursive: true })
    await writeFile(paramsPath, JSON.stringify(params, null, 2), 'utf8')

    const job: JobRecord = {
      id: jobId,
      toolId: tool.id,
      toolName: tool.name,
      status: 'queued',
      paramsPath,
      jobDir,
      startedAt: new Date().toISOString()
    }

    await this.updateJob(job)

    return job
  }

  async updateJob(job: JobRecord): Promise<void> {
    const history = await this.listHistory()
    const index = history.findIndex((item) => item.id === job.id)

    if (index >= 0) {
      history[index] = job
    } else {
      history.unshift(job)
    }

    await mkdir(this.rootDir, { recursive: true })
    await writeFile(this.historyPath, JSON.stringify(history, null, 2), 'utf8')
  }

  async listHistory(): Promise<JobRecord[]> {
    try {
      const raw = await readFile(this.historyPath, 'utf8')
      return JSON.parse(raw) as JobRecord[]
    } catch {
      return []
    }
  }
}

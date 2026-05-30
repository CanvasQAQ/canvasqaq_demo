import type { JobRecord, TaskEvent } from './types'
import { JobStore } from './job-store'
import { PythonProcessRunner, type PythonProcessHandle } from './python-process-runner'
import { ToolRegistry } from './tool-registry'

export interface TaskRunnerOptions {
  registry: ToolRegistry
  store: JobStore
  pythonCommand?: string
}

interface ActiveJob {
  job: JobRecord
  handle: PythonProcessHandle
  completion: Promise<JobRecord>
}

export class TaskRunner {
  private readonly processRunner: PythonProcessRunner
  private readonly activeJobs = new Map<string, ActiveJob>()

  constructor(private readonly options: TaskRunnerOptions) {
    this.processRunner = new PythonProcessRunner(options.pythonCommand ?? 'python3')
  }

  listTools() {
    return this.options.registry.list()
  }

  listHistory(): Promise<JobRecord[]> {
    return this.options.store.listHistory()
  }

  async start(toolId: string, params: Record<string, unknown>, onEvent: (event: TaskEvent) => void): Promise<JobRecord> {
    const tool = this.options.registry.get(toolId)
    const createdJob = await this.options.store.createJob(tool, params)
    const runningJob: JobRecord = { ...createdJob, status: 'running' }
    await this.options.store.updateJob(runningJob)

    const handle = this.processRunner.start({
      script: tool.script,
      paramsPath: runningJob.paramsPath,
      jobDir: runningJob.jobDir,
      timeoutMs: tool.timeoutMs,
      onEvent
    })

    const completion = handle.result.then(async (result) => {
      const status = result.cancelled
        ? 'cancelled'
        : result.timedOut
          ? 'timed_out'
          : result.exitCode === 0
            ? 'succeeded'
            : 'failed'
      const updated: JobRecord = {
        ...runningJob,
        status,
        exitCode: result.exitCode,
        finishedAt: new Date().toISOString(),
        errorMessage: status === 'failed' ? '任务执行失败，请查看日志。' : undefined
      }

      await this.options.store.updateJob(updated)
      this.activeJobs.delete(runningJob.id)
      return updated
    })

    this.activeJobs.set(runningJob.id, { job: runningJob, handle, completion })

    return runningJob
  }

  async cancel(jobId: string): Promise<JobRecord> {
    const active = this.activeJobs.get(jobId)

    if (!active) {
      throw new Error(`No running job found: ${jobId}`)
    }

    active.handle.cancel()
    return active.completion
  }

  async waitForJob(jobId: string): Promise<JobRecord> {
    const active = this.activeJobs.get(jobId)

    if (!active) {
      const history = await this.options.store.listHistory()
      const job = history.find((item) => item.id === jobId)
      if (!job) {
        throw new Error(`Unknown job: ${jobId}`)
      }
      return job
    }

    return active.completion
  }
}

import { spawn, type ChildProcess } from 'node:child_process'
import { appendFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { parseTaskEventLine } from './jsonl'
import type { TaskEvent } from './types'

export interface PythonRunOptions {
  script: string
  paramsPath: string
  jobDir: string
  timeoutMs: number
  onEvent: (event: TaskEvent) => void
}

export interface PythonRunResult {
  exitCode: number | null
  signal: NodeJS.Signals | null
  timedOut: boolean
  cancelled: boolean
}

export interface PythonProcessHandle {
  result: Promise<PythonRunResult>
  cancel: () => void
}

export class PythonProcessRunner {
  constructor(private readonly pythonCommand = 'python3') {}

  start(options: PythonRunOptions): PythonProcessHandle {
    const child = spawn(this.pythonCommand, [options.script, '--params', options.paramsPath, '--job-dir', options.jobDir], {
      cwd: options.jobDir,
      stdio: ['ignore', 'pipe', 'pipe']
    })

    let timedOut = false
    let cancelled = false
    let stdoutBuffer = ''
    let stderrBuffer = ''
    let outputQueue = Promise.resolve()

    const timeout = setTimeout(() => {
      timedOut = true
      terminate(child)
    }, options.timeoutMs)

    const recordEvent = async (event: TaskEvent) => {
      await appendFile(join(options.jobDir, 'events.jsonl'), JSON.stringify(event) + '\n', 'utf8')
      options.onEvent(event)
    }

    const recordStdout = async (chunk: Buffer) => {
      const text = chunk.toString('utf8')
      await appendFile(join(options.jobDir, 'stdout.log'), text, 'utf8')
      stdoutBuffer += text
      const lines = stdoutBuffer.split(/\r?\n/)
      stdoutBuffer = lines.pop() ?? ''

      for (const line of lines) {
        if (!line.trim()) continue
        await recordEvent(parseTaskEventLine(line))
      }
    }

    child.stdout.on('data', (chunk: Buffer) => {
      outputQueue = outputQueue.then(() => recordStdout(chunk))
    })

    child.stderr.on('data', (chunk: Buffer) => {
      const text = chunk.toString('utf8')
      stderrBuffer += text
      outputQueue = outputQueue.then(() => appendFile(join(options.jobDir, 'stderr.log'), text, 'utf8'))
    })

    const result = new Promise<PythonRunResult>((resolve) => {
      child.on('close', async (exitCode, signal) => {
        clearTimeout(timeout)
        await outputQueue

        if (stdoutBuffer.trim()) {
          await recordEvent(parseTaskEventLine(stdoutBuffer))
        }

        if (!cancelled && exitCode && exitCode !== 0 && stderrBuffer.trim()) {
          await recordEvent({
            type: 'error',
            userMessage: '任务执行失败，请查看技术详情。',
            detail: stderrBuffer.trim()
          })
        }

        const runResult = { exitCode, signal, timedOut, cancelled }
        await writeFile(join(options.jobDir, 'exit.json'), JSON.stringify(runResult, null, 2), 'utf8')
        resolve(runResult)
      })
    })

    return {
      result,
      cancel: () => {
        cancelled = true
        terminate(child)
      }
    }
  }
}

function terminate(child: ChildProcess): void {
  if (!child.killed) {
    child.kill('SIGTERM')
  }
}

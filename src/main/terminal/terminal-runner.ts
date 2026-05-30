import { spawn, type ChildProcess } from 'node:child_process'
import type { TerminalEvent, TerminalTaskRecord } from './types'

export interface TerminalProcessHandle {
  result: Promise<TerminalTaskRecord>
  stop: () => void
  writeInput: (text: string) => void
}

export class TerminalRunner {
  start(task: TerminalTaskRecord, onEvent: (event: TerminalEvent) => void): TerminalProcessHandle {
    let stopped = false
    let child: ChildProcess

    try {
      child = spawn(task.command, task.args, {
        cwd: task.cwd,
        stdio: ['pipe', 'pipe', 'pipe'],
        shell: false
      })
    } catch (error) {
      const failed = failTask(task, error)
      return {
        result: Promise.resolve(failed),
        stop: () => undefined,
        writeInput: () => undefined
      }
    }

    child.stdout?.on('data', (chunk: Buffer) => {
      onEvent({ type: 'output', taskId: task.id, stream: 'stdout', data: chunk.toString('utf8') })
    })

    child.stderr?.on('data', (chunk: Buffer) => {
      onEvent({ type: 'output', taskId: task.id, stream: 'stderr', data: chunk.toString('utf8') })
    })

    child.on('error', (error) => {
      onEvent({
        type: 'error',
        taskId: task.id,
        userMessage: '命令启动失败，请检查命令或权限。',
        detail: error instanceof Error ? error.message : String(error)
      })
    })

    const result = new Promise<TerminalTaskRecord>((resolve) => {
      child.on('close', (exitCode, signal) => {
        const status = stopped ? 'stopped' : exitCode === 0 ? 'succeeded' : 'failed'
        resolve({
          ...task,
          status,
          exitCode,
          signal,
          finishedAt: new Date().toISOString(),
          errorMessage: status === 'failed' ? '命令执行失败，请查看输出。' : undefined
        })
      })
    })

    return {
      result,
      stop: () => {
        stopped = true
        if (!child.killed) {
          child.kill('SIGTERM')
        }
      },
      writeInput: (text) => {
        child.stdin?.write(text)
      }
    }
  }
}

function failTask(task: TerminalTaskRecord, error: unknown): TerminalTaskRecord {
  return {
    ...task,
    status: 'failed',
    finishedAt: new Date().toISOString(),
    exitCode: null,
    errorMessage: error instanceof Error ? error.message : String(error)
  }
}

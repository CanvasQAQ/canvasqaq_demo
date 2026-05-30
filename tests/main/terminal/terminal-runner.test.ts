import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { TerminalRunner } from '../../../src/main/terminal/terminal-runner'
import type { TerminalEvent, TerminalTaskRecord } from '../../../src/main/terminal/types'

function task(root: string, command: string, args: string[]): TerminalTaskRecord {
  return {
    id: `task-${Date.now()}-${Math.random()}`,
    title: 'Task',
    command,
    args,
    cwd: root,
    source: 'free',
    status: 'running',
    startedAt: new Date().toISOString(),
    taskDir: root,
    logPath: join(root, 'output.log')
  }
}

describe('TerminalRunner', () => {
  it('streams stdout and resolves succeeded tasks', async () => {
    const root = await mkdtemp(join(tmpdir(), 'terminal-runner-'))
    const events: TerminalEvent[] = []
    const runner = new TerminalRunner()
    const handle = runner.start(task(root, 'node', ['-e', 'console.log("hello")']), (event) => events.push(event))

    const result = await handle.result

    expect(result.status).toBe('succeeded')
    expect(events).toContainEqual({ type: 'output', taskId: result.id, stream: 'stdout', data: 'hello\n' })
  })

  it('writes stdin to running processes', async () => {
    const root = await mkdtemp(join(tmpdir(), 'terminal-runner-'))
    const events: TerminalEvent[] = []
    const runner = new TerminalRunner()
    const script = 'process.stdin.once("data", d => { console.log("got:" + d.toString().trim()); process.exit(0) })'
    const handle = runner.start(task(root, 'node', ['-e', script]), (event) => events.push(event))

    handle.writeInput('yes\n')
    const result = await handle.result

    expect(result.status).toBe('succeeded')
    expect(events.some((event) => event.type === 'output' && event.data.includes('got:yes'))).toBe(true)
  })

  it('stops running processes', async () => {
    const root = await mkdtemp(join(tmpdir(), 'terminal-runner-'))
    const runner = new TerminalRunner()
    const handle = runner.start(task(root, 'node', ['-e', 'setTimeout(() => {}, 10000)']), () => undefined)

    handle.stop()
    const result = await handle.result

    expect(result.status).toBe('stopped')
  })
})

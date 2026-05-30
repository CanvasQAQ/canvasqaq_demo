import { mkdtemp, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { TerminalRunner } from '../../../src/main/terminal/terminal-runner'
import { TerminalService } from '../../../src/main/terminal/terminal-service'
import { TerminalStore } from '../../../src/main/terminal/terminal-store'
import type { TerminalEvent, TerminalPresetCommand } from '../../../src/main/terminal/types'

async function createService(presets: TerminalPresetCommand[]) {
  const root = await mkdtemp(join(tmpdir(), 'terminal-service-'))
  const events: TerminalEvent[] = []
  const service = new TerminalService({
    store: new TerminalStore(root),
    runner: new TerminalRunner(),
    presets
  })
  service.onEvent((event) => events.push(event))
  return { root, events, service }
}

describe('TerminalService', () => {
  it('rejects free commands when free command input is disabled', async () => {
    const { service } = await createService([])

    await expect(service.startCommand('node -e "console.log(1)"')).rejects.toThrow('自由命令输入已关闭')
  })

  it('runs presets when free command input is disabled', async () => {
    const preset: TerminalPresetCommand = {
      id: 'echo',
      title: 'Echo',
      description: 'Echo preset',
      command: 'node',
      args: ['-e', 'console.log("preset-ok")']
    }
    const { events, service } = await createService([preset])

    const task = await service.startPreset('echo')
    const finished = await service.waitForTask(task.id)

    expect(finished.status).toBe('succeeded')
    expect(events.some((event) => event.type === 'output' && event.data.includes('preset-ok'))).toBe(true)
    expect(await readFile(task.logPath, 'utf8')).toContain('preset-ok')
  })

  it('fails stdin writes for non-running tasks', async () => {
    const preset: TerminalPresetCommand = {
      id: 'echo',
      title: 'Echo',
      description: 'Echo preset',
      command: 'node',
      args: ['-e', 'console.log("done")']
    }
    const { service } = await createService([preset])

    const task = await service.startPreset('echo')
    await service.waitForTask(task.id)

    await expect(service.writeInput(task.id, 'yes')).rejects.toThrow('任务未在运行')
  })

  it('allows free commands after settings enable them', async () => {
    const { service } = await createService([])
    await service.updateSettings({ allowFreeCommand: true })

    const task = await service.startCommand('node -e "console.log(42)"')
    const finished = await service.waitForTask(task.id)

    expect(finished.status).toBe('succeeded')
  })

  it('reads historical output and clears completed history', async () => {
    const preset: TerminalPresetCommand = {
      id: 'echo',
      title: 'Echo',
      description: 'Echo preset',
      command: 'node',
      args: ['-e', 'console.log("history-output")']
    }
    const { service } = await createService([preset])

    const task = await service.startPreset('echo')
    await service.waitForTask(task.id)

    expect(await service.readOutput(task.id)).toContain('history-output')
    await service.clearTasks()
    expect(await service.listTasks()).toEqual([])
  })

  it('deletes a completed task from history', async () => {
    const preset: TerminalPresetCommand = {
      id: 'echo',
      title: 'Echo',
      description: 'Echo preset',
      command: 'node',
      args: ['-e', 'console.log("delete-me")']
    }
    const { service } = await createService([preset])

    const task = await service.startPreset('echo')
    await service.waitForTask(task.id)
    await service.deleteTask(task.id)

    expect(await service.listTasks()).toEqual([])
  })
})

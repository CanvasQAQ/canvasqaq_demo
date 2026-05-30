import { mkdtemp, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { TerminalStore } from '../../../src/main/terminal/terminal-store'

describe('TerminalStore', () => {
  it('persists settings and defaults free commands to disabled', async () => {
    const root = await mkdtemp(join(tmpdir(), 'terminal-store-'))
    const store = new TerminalStore(root)

    expect(await store.getSettings()).toEqual({
      theme: 'dark',
      allowFreeCommand: false,
      defaultCwd: process.cwd()
    })

    await store.updateSettings({ theme: 'light', allowFreeCommand: true, defaultCwd: root })

    const reloaded = new TerminalStore(root)
    expect(await reloaded.getSettings()).toEqual({
      theme: 'light',
      allowFreeCommand: true,
      defaultCwd: root
    })
  })

  it('creates task directories with metadata and appendable logs', async () => {
    const root = await mkdtemp(join(tmpdir(), 'terminal-store-'))
    const store = new TerminalStore(root)

    const task = await store.createTask({
      title: 'Echo',
      command: 'node',
      args: ['-e', 'console.log("hi")'],
      cwd: root,
      source: 'preset',
      presetId: 'echo'
    })

    await store.appendOutput(task.id, 'stdout', 'hello\n')
    await store.updateTask({
      ...task,
      status: 'succeeded',
      exitCode: 0,
      finishedAt: '2026-05-30T00:00:00.000Z'
    })

    const history = await store.listTasks()
    expect(history).toHaveLength(1)
    expect(history[0].status).toBe('succeeded')
    expect(await readFile(task.logPath, 'utf8')).toBe('hello\n')
    expect(await store.readOutput(task.id)).toBe('hello\n')
  })

  it('clears task history and output logs', async () => {
    const root = await mkdtemp(join(tmpdir(), 'terminal-store-'))
    const store = new TerminalStore(root)
    const task = await store.createTask({
      title: 'Echo',
      command: 'node',
      args: ['-e', 'console.log("hi")'],
      cwd: root,
      source: 'preset',
      presetId: 'echo'
    })

    await store.appendOutput(task.id, 'stdout', 'hello\n')
    await store.clearTasks()

    expect(await store.listTasks()).toEqual([])
    await expect(store.readOutput(task.id)).rejects.toThrow('Unknown terminal task')
  })

  it('deletes one task and keeps the other tasks', async () => {
    const root = await mkdtemp(join(tmpdir(), 'terminal-store-'))
    const store = new TerminalStore(root)
    const first = await store.createTask({
      title: 'First',
      command: 'node',
      args: ['-e', 'console.log("first")'],
      cwd: root,
      source: 'preset',
      presetId: 'first'
    })
    const second = await store.createTask({
      title: 'Second',
      command: 'node',
      args: ['-e', 'console.log("second")'],
      cwd: root,
      source: 'preset',
      presetId: 'second'
    })

    await store.appendOutput(first.id, 'stdout', 'first\n')
    await store.appendOutput(second.id, 'stdout', 'second\n')
    await store.deleteTask(first.id)

    expect((await store.listTasks()).map((task) => task.id)).toEqual([second.id])
    await expect(store.readOutput(first.id)).rejects.toThrow('Unknown terminal task')
    expect(await store.readOutput(second.id)).toBe('second\n')
  })
})

import { setActivePinia, createPinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { terminalApi } from '../../src/renderer/api/terminal-api'
import { useTerminalStore } from '../../src/renderer/stores/terminal-store'
import type { TerminalTaskRecord } from '../../src/renderer/types/terminal'

const runningTask: TerminalTaskRecord = {
  id: 'task-1',
  title: 'Run tests',
  command: 'npm',
  args: ['test'],
  cwd: '/tmp',
  source: 'preset',
  presetId: 'npm-test',
  status: 'running',
  startedAt: '2026-05-30T00:00:00.000Z',
  taskDir: '/tmp/task-1',
  logPath: '/tmp/task-1/output.log'
}

describe('useTerminalStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
  })

  it('loads presets, tasks, and settings', async () => {
    vi.spyOn(terminalApi, 'listPresets').mockResolvedValue([
      { id: 'npm-test', title: 'Run tests', description: 'Run tests', command: 'npm', args: ['test'] }
    ])
    vi.spyOn(terminalApi, 'listTasks').mockResolvedValue([runningTask])
    vi.spyOn(terminalApi, 'readOutput').mockResolvedValue('historical output\n')
    vi.spyOn(terminalApi, 'getSettings').mockResolvedValue({
      theme: 'dark',
      allowFreeCommand: false,
      defaultCwd: '/tmp'
    })
    vi.spyOn(terminalApi, 'onEvent').mockReturnValue(() => undefined)

    const store = useTerminalStore()
    await store.load()

    expect(store.presets).toHaveLength(1)
    expect(store.tasks).toHaveLength(1)
    expect(store.settings?.allowFreeCommand).toBe(false)
    expect(store.selectedTask?.id).toBe('task-1')
    expect(store.selectedOutput).toBe('historical output\n')
  })

  it('handles task and output events', async () => {
    let handler: Parameters<typeof terminalApi.onEvent>[0] | null = null
    vi.spyOn(terminalApi, 'listPresets').mockResolvedValue([])
    vi.spyOn(terminalApi, 'listTasks').mockResolvedValue([])
    vi.spyOn(terminalApi, 'getSettings').mockResolvedValue({
      theme: 'dark',
      allowFreeCommand: false,
      defaultCwd: '/tmp'
    })
    vi.spyOn(terminalApi, 'onEvent').mockImplementation((nextHandler) => {
      handler = nextHandler
      return () => undefined
    })

    const store = useTerminalStore()
    await store.load()

    handler?.({ type: 'task-created', task: runningTask })
    handler?.({ type: 'output', taskId: 'task-1', stream: 'stdout', data: 'hello\n' })
    handler?.({ type: 'task-updated', task: { ...runningTask, status: 'succeeded', exitCode: 0 } })

    expect(store.selectedTask?.status).toBe('succeeded')
    expect(store.selectedOutput).toBe('hello\n')
  })

  it('clears tasks and output buffers', async () => {
    vi.spyOn(terminalApi, 'listPresets').mockResolvedValue([])
    vi.spyOn(terminalApi, 'listTasks').mockResolvedValue([runningTask])
    vi.spyOn(terminalApi, 'readOutput').mockResolvedValue('old output\n')
    vi.spyOn(terminalApi, 'getSettings').mockResolvedValue({
      theme: 'dark',
      allowFreeCommand: false,
      defaultCwd: '/tmp'
    })
    vi.spyOn(terminalApi, 'onEvent').mockReturnValue(() => undefined)
    vi.spyOn(terminalApi, 'clearTasks').mockResolvedValue()

    const store = useTerminalStore()
    await store.load()
    await store.clearTasks()

    expect(store.tasks).toEqual([])
    expect(store.selectedTask).toBeNull()
    expect(store.selectedOutput).toBe('')
  })

  it('deletes one task and selects the next available task', async () => {
    const secondTask: TerminalTaskRecord = { ...runningTask, id: 'task-2', title: 'Second' }
    vi.spyOn(terminalApi, 'listPresets').mockResolvedValue([])
    vi.spyOn(terminalApi, 'listTasks').mockResolvedValue([runningTask, secondTask])
    vi.spyOn(terminalApi, 'readOutput').mockResolvedValue('old output\n')
    vi.spyOn(terminalApi, 'getSettings').mockResolvedValue({
      theme: 'dark',
      allowFreeCommand: false,
      defaultCwd: '/tmp'
    })
    vi.spyOn(terminalApi, 'onEvent').mockReturnValue(() => undefined)
    vi.spyOn(terminalApi, 'deleteTask').mockResolvedValue()

    const store = useTerminalStore()
    await store.load()
    await store.deleteTask('task-1')

    expect(store.tasks.map((task) => task.id)).toEqual(['task-2'])
    expect(store.selectedTask?.id).toBe('task-2')
  })
})

import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { describe, expect, it } from 'vitest'
import { JobStore } from '@main/tasks/job-store'
import { TaskRunner } from '@main/tasks/task-runner'
import { ToolRegistry } from '@main/tasks/tool-registry'

describe('TaskRunner', () => {
  it('starts a registered tool and saves successful history', async () => {
    const root = await mkdtemp(join(tmpdir(), 'script-gui-task-runner-'))
    const inputDir = join(root, 'input')
    await mkdir(inputDir)
    await writeFile(join(inputDir, 'sample.txt'), 'hello', 'utf8')

    const registry = new ToolRegistry()
    registry.register({
      id: 'demo',
      name: 'Demo',
      description: 'Demo tool',
      script: join(process.cwd(), 'tools/python/folder_analyzer/run.py'),
      timeoutMs: 5000
    })

    const runner = new TaskRunner({
      registry,
      store: new JobStore(root),
      pythonCommand: 'python3'
    })

    const events = []
    const runningJob = await runner.start('demo', { inputDir, includeHidden: false }, (event) => events.push(event))
    const completedJob = await runner.waitForJob(runningJob.id)
    const history = await runner.listHistory()

    expect(runningJob.status).toBe('running')
    expect(completedJob.status).toBe('succeeded')
    expect(events.some((event) => event.type === 'done')).toBe(true)
    expect(history[0].id).toBe(runningJob.id)
  })

  it('cancels a running registered tool', async () => {
    const root = await mkdtemp(join(tmpdir(), 'script-gui-task-runner-cancel-'))
    const script = join(root, 'slow.py')
    await writeFile(script, ['import time', 'time.sleep(10)'].join('\n'), 'utf8')

    const registry = new ToolRegistry()
    registry.register({
      id: 'slow',
      name: 'Slow',
      description: 'Slow tool',
      script,
      timeoutMs: 30000
    })

    const runner = new TaskRunner({
      registry,
      store: new JobStore(root),
      pythonCommand: 'python3'
    })

    const runningJob = await runner.start('slow', {}, () => {})
    const cancelledJob = await runner.cancel(runningJob.id)

    expect(cancelledJob.status).toBe('cancelled')
  })
})

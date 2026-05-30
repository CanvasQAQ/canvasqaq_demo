import { mkdtemp, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { describe, expect, it } from 'vitest'
import { PythonProcessRunner } from '@main/tasks/python-process-runner'

describe('PythonProcessRunner', () => {
  it('runs a Python script and emits parsed events', async () => {
    const root = await mkdtemp(join(tmpdir(), 'script-gui-python-'))
    const script = join(root, 'tool.py')
    const paramsPath = join(root, 'params.json')
    await writeFile(paramsPath, '{"name":"Ada"}', 'utf8')
    await writeFile(
      script,
      [
        'import json',
        'print(json.dumps({"type":"progress","percent":50,"message":"Halfway"}), flush=True)',
        'print(json.dumps({"type":"done","message":"Hello"}), flush=True)'
      ].join('\n'),
      'utf8'
    )

    const runner = new PythonProcessRunner('python3')
    const events = []
    const handle = runner.start({
      script,
      paramsPath,
      jobDir: root,
      timeoutMs: 5000,
      onEvent: (event) => events.push(event)
    })
    const result = await handle.result

    expect(result.exitCode).toBe(0)
    expect(events).toContainEqual({ type: 'progress', percent: 50, message: 'Halfway' })
    expect(events).toContainEqual({ type: 'done', message: 'Hello' })
  })

  it('can cancel a running Python script', async () => {
    const root = await mkdtemp(join(tmpdir(), 'script-gui-python-cancel-'))
    const script = join(root, 'slow.py')
    const paramsPath = join(root, 'params.json')
    await writeFile(paramsPath, '{}', 'utf8')
    await writeFile(
      script,
      ['import time', 'print("started", flush=True)', 'time.sleep(10)'].join('\n'),
      'utf8'
    )

    const runner = new PythonProcessRunner('python3')
    const handle = runner.start({
      script,
      paramsPath,
      jobDir: root,
      timeoutMs: 30000,
      onEvent: () => {}
    })

    handle.cancel()
    const result = await handle.result

    expect(result.cancelled).toBe(true)
  })
})

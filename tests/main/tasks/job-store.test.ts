import { mkdtemp, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { describe, expect, it } from 'vitest'
import { JobStore } from '@main/tasks/job-store'

describe('JobStore', () => {
  it('creates a job workspace and writes params.json', async () => {
    const root = await mkdtemp(join(tmpdir(), 'script-gui-jobs-'))
    const store = new JobStore(root)

    const job = await store.createJob(
      { id: 'folder-analyzer', name: 'Folder Analyzer', description: 'Demo', script: 'tool.py', timeoutMs: 1000 },
      { inputDir: '/tmp/data' }
    )

    const params = JSON.parse(await readFile(job.paramsPath, 'utf8'))

    expect(job.id).toMatch(/^job-/)
    expect(job.status).toBe('queued')
    expect(job.toolId).toBe('folder-analyzer')
    expect(params).toEqual({ inputDir: '/tmp/data' })
  })

  it('updates history records', async () => {
    const root = await mkdtemp(join(tmpdir(), 'script-gui-jobs-'))
    const store = new JobStore(root)
    const job = await store.createJob(
      { id: 'folder-analyzer', name: 'Folder Analyzer', description: 'Demo', script: 'tool.py', timeoutMs: 1000 },
      {}
    )

    await store.updateJob({ ...job, status: 'succeeded', exitCode: 0 })
    const history = await store.listHistory()

    expect(history).toHaveLength(1)
    expect(history[0]).toMatchObject({ id: job.id, status: 'succeeded', exitCode: 0 })
  })
})

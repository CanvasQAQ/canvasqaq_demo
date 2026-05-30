# Vue Electron Python GUI Scaffold Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a working desktop-first Vue + Electron + Element Plus scaffold that runs local Python tools as isolated jobs with live progress, logs, artifacts, history, and developer documentation.

**Architecture:** The renderer provides a multi-tool desktop UI with custom tool pages and shared task components. The Electron main process owns IPC, job workspaces, history, and Python child-process lifecycle. Python tools receive `params.json` and `job-dir`, then emit JSON Lines events to stdout.

**Tech Stack:** Vue 3, TypeScript, Vite, Electron, Element Plus, Pinia, Vue Router, Vitest, Python 3, Node `child_process`, JSON file persistence.

---

## File Structure

- Create `package.json`: npm scripts and dependencies for desktop app, tests, and packaging.
- Create `tsconfig.json`: shared TypeScript compiler settings.
- Create `tsconfig.node.json`: TypeScript settings for Electron main/preload code.
- Create `vite.config.ts`: Vue renderer build config.
- Create `vitest.config.ts`: unit test config.
- Create `index.html`: renderer mount point.
- Create `src/main/main.ts`: Electron app lifecycle and window creation.
- Create `src/main/preload.ts`: safe renderer API exposure.
- Create `src/main/ipc/task-ipc.ts`: task-related IPC handler registration.
- Create `src/main/tasks/types.ts`: shared task domain types.
- Create `src/main/tasks/tool-registry.ts`: Python tool registry.
- Create `src/main/tasks/jsonl.ts`: JSON Lines parsing helpers.
- Create `src/main/tasks/job-store.ts`: job workspace, history, and config persistence.
- Create `src/main/tasks/python-process-runner.ts`: Python child-process runner.
- Create `src/main/tasks/task-runner.ts`: orchestration layer.
- Create `src/main/tasks/default-tools.ts`: built-in demo and template tool registrations.
- Create `src/renderer/main.ts`: Vue renderer entry.
- Create `src/renderer/App.vue`: application shell.
- Create `src/renderer/router.ts`: tool center, history, settings, docs, and demo routes.
- Create `src/renderer/stores/task-store.ts`: task state, event handling, and history loading.
- Create `src/renderer/api/task-api.ts`: typed renderer API wrapper around preload API.
- Create `src/renderer/types/task.ts`: renderer task types mirrored from main process.
- Create `src/renderer/components/RunToolbar.vue`: run, cancel, and rerun controls.
- Create `src/renderer/components/ProgressPanel.vue`: progress and status display.
- Create `src/renderer/components/LogViewer.vue`: live log list with level styling.
- Create `src/renderer/components/ResultPanel.vue`: result summary and artifact actions.
- Create `src/renderer/components/PathPicker.vue`: file/folder picker control.
- Create `src/renderer/components/SavedConfigSelect.vue`: save/load run configuration UI.
- Create `src/renderer/components/HistoryDrawer.vue`: job history panel.
- Create `src/renderer/views/ToolCenterView.vue`: landing list of available tools.
- Create `src/renderer/views/FolderAnalyzerView.vue`: complete demo tool page.
- Create `src/renderer/views/BlankToolTemplateView.vue`: template tool page.
- Create `src/renderer/views/HistoryView.vue`: run history view.
- Create `src/renderer/views/SettingsView.vue`: settings view.
- Create `src/renderer/views/DocsView.vue`: in-app documentation links.
- Create `tools/python/folder_analyzer/run.py`: demo Python tool.
- Create `tools/python/folder_analyzer/sample.params.json`: demo parameters.
- Create `tools/python/folder_analyzer/README.md`: demo tool notes.
- Create `tools/python/blank_tool/run.py`: blank Python tool template.
- Create `tools/python/blank_tool/sample.params.json`: blank parameters.
- Create `tools/python/blank_tool/README.md`: blank tool notes.
- Create `docs/task-api.md`: renderer and IPC task API documentation.
- Create `docs/python-tool-contract.md`: Python event contract.
- Create `docs/tool-development.md`: guide for adding a new tool.
- Create `tests/main/tasks/jsonl.test.ts`: JSON Lines tests.
- Create `tests/main/tasks/job-store.test.ts`: job workspace and history tests.
- Create `tests/main/tasks/python-process-runner.test.ts`: Python process execution tests.
- Create `tests/main/tasks/task-runner.test.ts`: orchestration tests.

## Task 1: Commit Approved Chinese Review Spec

**Files:**
- Add: `docs/superpowers/specs/2026-05-30-vue-electron-python-gui-scaffold-design.zh.md`

- [ ] **Step 1: Verify the working tree only contains the Chinese review spec and this plan**

Run:

```bash
git status --short
```

Expected output includes:

```text
?? docs/superpowers/specs/2026-05-30-vue-electron-python-gui-scaffold-design.zh.md
?? docs/superpowers/plans/2026-05-30-vue-electron-python-gui-scaffold-implementation.md
```

- [ ] **Step 2: Commit the Chinese review spec**

Run:

```bash
git add docs/superpowers/specs/2026-05-30-vue-electron-python-gui-scaffold-design.zh.md
git commit -m "docs: add Chinese scaffold design review"
```

Expected: a commit is created for the Chinese review document.

## Task 2: Create Base Desktop Project Skeleton

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `vitest.config.ts`
- Create: `index.html`
- Create: `src/renderer/main.ts`
- Create: `src/renderer/App.vue`

- [ ] **Step 1: Create npm package manifest**

Create `package.json`:

```json
{
  "name": "vue-electron-python-gui-scaffold",
  "version": "0.1.0",
  "private": true,
  "description": "Desktop scaffold for wrapping Python scripts with Vue, Electron, and Element Plus.",
  "main": "dist/main/main.js",
  "scripts": {
    "dev": "concurrently -k \"vite\" \"wait-on http://localhost:5173 && electron .\"",
    "build": "vue-tsc --noEmit && vite build && tsc -p tsconfig.node.json",
    "test": "vitest run",
    "test:watch": "vitest",
    "lint": "vue-tsc --noEmit",
    "start": "electron ."
  },
  "dependencies": {
    "@element-plus/icons-vue": "^2.3.1",
    "@vitejs/plugin-vue": "^5.2.0",
    "element-plus": "^2.9.0",
    "pinia": "^2.3.0",
    "vue": "^3.5.0",
    "vue-router": "^4.5.0"
  },
  "devDependencies": {
    "@types/node": "^22.10.0",
    "@vitejs/plugin-vue": "^5.2.0",
    "@vue/test-utils": "^2.4.6",
    "concurrently": "^9.1.0",
    "electron": "^34.0.0",
    "happy-dom": "^15.11.0",
    "typescript": "^5.7.0",
    "vite": "^6.0.0",
    "vitest": "^2.1.0",
    "vue-tsc": "^2.2.0",
    "wait-on": "^8.0.0"
  }
}
```

- [ ] **Step 2: Create TypeScript configs**

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "jsx": "preserve",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "types": ["vitest/globals"],
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/renderer/*"],
      "@main/*": ["src/main/*"]
    }
  },
  "include": ["src/renderer/**/*.ts", "src/renderer/**/*.vue", "tests/**/*.ts"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

Create `tsconfig.node.json`:

```json
{
  "compilerOptions": {
    "composite": true,
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "outDir": "dist/main",
    "rootDir": "src/main",
    "types": ["node", "electron"]
  },
  "include": ["src/main/**/*.ts"]
}
```

- [ ] **Step 3: Create build and test configs**

Create `vite.config.ts`:

```ts
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src/renderer', import.meta.url))
    }
  },
  build: {
    outDir: 'dist/renderer',
    emptyOutDir: true
  }
})
```

Create `vitest.config.ts`:

```ts
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'happy-dom',
    globals: true,
    include: ['tests/**/*.test.ts']
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src/renderer', import.meta.url)),
      '@main': fileURLToPath(new URL('./src/main', import.meta.url))
    }
  }
})
```

- [ ] **Step 4: Create renderer entry files**

Create `index.html`:

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Script GUI Studio</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/renderer/main.ts"></script>
  </body>
</html>
```

Create `src/renderer/main.ts`:

```ts
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
import { router } from './router'
import './styles.css'

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.use(ElementPlus)
app.mount('#app')
```

Create `src/renderer/App.vue`:

```vue
<template>
  <el-container class="app-shell">
    <el-aside width="232px" class="app-sidebar">
      <div class="brand">
        <div class="brand-mark">SG</div>
        <div>
          <strong>Script GUI</strong>
          <span>Studio</span>
        </div>
      </div>
      <el-menu router :default-active="$route.path" class="nav-menu">
        <el-menu-item index="/">
          <el-icon><Grid /></el-icon>
          <span>工具中心</span>
        </el-menu-item>
        <el-menu-item index="/history">
          <el-icon><Clock /></el-icon>
          <span>运行历史</span>
        </el-menu-item>
        <el-menu-item index="/settings">
          <el-icon><Setting /></el-icon>
          <span>设置</span>
        </el-menu-item>
        <el-menu-item index="/docs">
          <el-icon><Document /></el-icon>
          <span>文档</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-main class="app-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { Clock, Document, Grid, Setting } from '@element-plus/icons-vue'
</script>
```

- [ ] **Step 5: Run install**

Run:

```bash
npm install
```

Expected: dependencies install and `package-lock.json` is created.

- [ ] **Step 6: Commit skeleton**

Run:

```bash
git add package.json package-lock.json tsconfig.json tsconfig.node.json vite.config.ts vitest.config.ts index.html src/renderer/main.ts src/renderer/App.vue
git commit -m "feat: scaffold desktop app shell"
```

Expected: skeleton commit succeeds.

## Task 3: Add Core Task Types, JSONL Parser, And Tests

**Files:**
- Create: `src/main/tasks/types.ts`
- Create: `src/main/tasks/jsonl.ts`
- Create: `tests/main/tasks/jsonl.test.ts`

- [ ] **Step 1: Write failing JSONL parser tests**

Create `tests/main/tasks/jsonl.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { parseTaskEventLine } from '@main/tasks/jsonl'

describe('parseTaskEventLine', () => {
  it('parses a valid progress event', () => {
    const event = parseTaskEventLine('{"type":"progress","percent":45,"message":"Reading"}')

    expect(event).toEqual({
      type: 'progress',
      percent: 45,
      message: 'Reading'
    })
  })

  it('turns non-json output into a log event', () => {
    const event = parseTaskEventLine('plain output from script')

    expect(event).toEqual({
      type: 'log',
      level: 'info',
      message: 'plain output from script'
    })
  })

  it('turns malformed events into warning logs', () => {
    const event = parseTaskEventLine('{"type":"progress","percent":"a lot"}')

    expect(event.type).toBe('log')
    expect(event).toMatchObject({
      level: 'warn',
      message: 'Ignored malformed task event'
    })
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- tests/main/tasks/jsonl.test.ts
```

Expected: FAIL because `@main/tasks/jsonl` does not exist.

- [ ] **Step 3: Create task domain types**

Create `src/main/tasks/types.ts`:

```ts
export type TaskStatus = 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled' | 'timed_out'

export type TaskLogLevel = 'info' | 'warn' | 'error'

export type TaskEvent =
  | { type: 'log'; level: TaskLogLevel; message: string; timestamp?: string }
  | { type: 'progress'; percent: number; message?: string; timestamp?: string }
  | { type: 'artifact'; name: string; path: string; timestamp?: string }
  | { type: 'table'; name: string; path: string; timestamp?: string }
  | { type: 'result'; path: string; timestamp?: string }
  | { type: 'done'; message?: string; timestamp?: string }
  | { type: 'error'; userMessage: string; detail?: string; timestamp?: string }

export interface PythonToolDefinition {
  id: string
  name: string
  description: string
  script: string
  timeoutMs: number
}

export interface JobRecord {
  id: string
  toolId: string
  toolName: string
  status: TaskStatus
  paramsPath: string
  jobDir: string
  startedAt: string
  finishedAt?: string
  exitCode?: number | null
  errorMessage?: string
}

export interface StartTaskRequest {
  toolId: string
  params: Record<string, unknown>
}

export interface StartTaskResult {
  job: JobRecord
}
```

- [ ] **Step 4: Create JSONL parser**

Create `src/main/tasks/jsonl.ts`:

```ts
import type { TaskEvent } from './types'

function hasString(value: Record<string, unknown>, key: string): boolean {
  return typeof value[key] === 'string' && String(value[key]).length > 0
}

export function parseTaskEventLine(line: string): TaskEvent {
  const trimmed = line.trim()

  if (!trimmed) {
    return { type: 'log', level: 'info', message: '' }
  }

  try {
    const parsed = JSON.parse(trimmed) as unknown

    if (!parsed || typeof parsed !== 'object') {
      return { type: 'log', level: 'warn', message: 'Ignored malformed task event', timestamp: new Date().toISOString() }
    }

    const event = parsed as Record<string, unknown>

    if (event.type === 'log' && hasString(event, 'message')) {
      const level = event.level === 'warn' || event.level === 'error' ? event.level : 'info'
      return { type: 'log', level, message: String(event.message), timestamp: event.timestamp as string | undefined }
    }

    if (event.type === 'progress' && typeof event.percent === 'number') {
      return {
        type: 'progress',
        percent: Math.max(0, Math.min(100, event.percent)),
        message: typeof event.message === 'string' ? event.message : undefined,
        timestamp: event.timestamp as string | undefined
      }
    }

    if ((event.type === 'artifact' || event.type === 'table') && hasString(event, 'name') && hasString(event, 'path')) {
      return {
        type: event.type,
        name: String(event.name),
        path: String(event.path),
        timestamp: event.timestamp as string | undefined
      }
    }

    if (event.type === 'result' && hasString(event, 'path')) {
      return { type: 'result', path: String(event.path), timestamp: event.timestamp as string | undefined }
    }

    if (event.type === 'done') {
      return {
        type: 'done',
        message: typeof event.message === 'string' ? event.message : undefined,
        timestamp: event.timestamp as string | undefined
      }
    }

    if (event.type === 'error' && hasString(event, 'userMessage')) {
      return {
        type: 'error',
        userMessage: String(event.userMessage),
        detail: typeof event.detail === 'string' ? event.detail : undefined,
        timestamp: event.timestamp as string | undefined
      }
    }

    return { type: 'log', level: 'warn', message: 'Ignored malformed task event', timestamp: new Date().toISOString() }
  } catch {
    return { type: 'log', level: 'info', message: trimmed }
  }
}
```

- [ ] **Step 5: Run tests**

Run:

```bash
npm test -- tests/main/tasks/jsonl.test.ts
```

Expected: PASS.

- [ ] **Step 6: Commit parser**

Run:

```bash
git add src/main/tasks/types.ts src/main/tasks/jsonl.ts tests/main/tasks/jsonl.test.ts
git commit -m "feat: add task event parser"
```

Expected: commit succeeds.

## Task 4: Add Tool Registry And Job Store

**Files:**
- Create: `src/main/tasks/tool-registry.ts`
- Create: `src/main/tasks/job-store.ts`
- Create: `tests/main/tasks/job-store.test.ts`

- [ ] **Step 1: Write failing job store tests**

Create `tests/main/tasks/job-store.test.ts`:

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- tests/main/tasks/job-store.test.ts
```

Expected: FAIL because `JobStore` does not exist.

- [ ] **Step 3: Create tool registry**

Create `src/main/tasks/tool-registry.ts`:

```ts
import type { PythonToolDefinition } from './types'

export class ToolRegistry {
  private readonly tools = new Map<string, PythonToolDefinition>()

  register(tool: PythonToolDefinition): void {
    if (this.tools.has(tool.id)) {
      throw new Error(`Tool already registered: ${tool.id}`)
    }

    this.tools.set(tool.id, tool)
  }

  get(toolId: string): PythonToolDefinition {
    const tool = this.tools.get(toolId)

    if (!tool) {
      throw new Error(`Unknown tool: ${toolId}`)
    }

    return tool
  }

  list(): PythonToolDefinition[] {
    return [...this.tools.values()]
  }
}
```

- [ ] **Step 4: Create job store**

Create `src/main/tasks/job-store.ts`:

```ts
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { JobRecord, PythonToolDefinition } from './types'

export class JobStore {
  private readonly historyPath: string

  constructor(private readonly rootDir: string) {
    this.historyPath = join(rootDir, 'history.json')
  }

  async createJob(tool: PythonToolDefinition, params: Record<string, unknown>): Promise<JobRecord> {
    await mkdir(this.rootDir, { recursive: true })

    const jobId = `job-${new Date().toISOString().replace(/[:.]/g, '-')}`
    const jobDir = join(this.rootDir, jobId)
    const paramsPath = join(jobDir, 'params.json')

    await mkdir(join(jobDir, 'artifacts'), { recursive: true })
    await writeFile(paramsPath, JSON.stringify(params, null, 2), 'utf8')

    const job: JobRecord = {
      id: jobId,
      toolId: tool.id,
      toolName: tool.name,
      status: 'queued',
      paramsPath,
      jobDir,
      startedAt: new Date().toISOString()
    }

    await this.updateJob(job)

    return job
  }

  async updateJob(job: JobRecord): Promise<void> {
    const history = await this.listHistory()
    const index = history.findIndex((item) => item.id === job.id)

    if (index >= 0) {
      history[index] = job
    } else {
      history.unshift(job)
    }

    await mkdir(this.rootDir, { recursive: true })
    await writeFile(this.historyPath, JSON.stringify(history, null, 2), 'utf8')
  }

  async listHistory(): Promise<JobRecord[]> {
    try {
      const raw = await readFile(this.historyPath, 'utf8')
      return JSON.parse(raw) as JobRecord[]
    } catch {
      return []
    }
  }
}
```

- [ ] **Step 5: Run tests**

Run:

```bash
npm test -- tests/main/tasks/job-store.test.ts
```

Expected: PASS.

- [ ] **Step 6: Commit registry and store**

Run:

```bash
git add src/main/tasks/tool-registry.ts src/main/tasks/job-store.ts tests/main/tasks/job-store.test.ts
git commit -m "feat: add tool registry and job store"
```

Expected: commit succeeds.

## Task 5: Add Python Process Runner

**Files:**
- Create: `src/main/tasks/python-process-runner.ts`
- Create: `tests/main/tasks/python-process-runner.test.ts`
- Create: `tools/python/folder_analyzer/run.py`
- Create: `tools/python/folder_analyzer/sample.params.json`
- Create: `tools/python/folder_analyzer/README.md`

- [ ] **Step 1: Write failing process runner test**

Create `tests/main/tasks/python-process-runner.test.ts`:

```ts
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
        'import sys',
        'print(json.dumps({"type":"progress","percent":50,"message":"Halfway"}), flush=True)',
        'print(json.dumps({"type":"done","message":"Hello"}), flush=True)'
      ].join('\\n'),
      'utf8'
    )

    const runner = new PythonProcessRunner('python3')
    const events = []
    const result = await runner.run({
      script,
      paramsPath,
      jobDir: root,
      timeoutMs: 5000,
      onEvent: (event) => events.push(event)
    })

    expect(result.exitCode).toBe(0)
    expect(events).toContainEqual({ type: 'progress', percent: 50, message: 'Halfway' })
    expect(events).toContainEqual({ type: 'done', message: 'Hello' })
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- tests/main/tasks/python-process-runner.test.ts
```

Expected: FAIL because `PythonProcessRunner` does not exist.

- [ ] **Step 3: Create Python process runner**

Create `src/main/tasks/python-process-runner.ts`:

```ts
import { spawn } from 'node:child_process'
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
}

export class PythonProcessRunner {
  constructor(private readonly pythonCommand = 'python3') {}

  run(options: PythonRunOptions): Promise<PythonRunResult> {
    return new Promise((resolve) => {
      const child = spawn(this.pythonCommand, [options.script, '--params', options.paramsPath, '--job-dir', options.jobDir], {
        cwd: options.jobDir,
        stdio: ['ignore', 'pipe', 'pipe']
      })

      let timedOut = false
      let stdoutBuffer = ''
      let stderrBuffer = ''

      const timeout = setTimeout(() => {
        timedOut = true
        child.kill('SIGTERM')
      }, options.timeoutMs)

      const recordStdout = async (chunk: Buffer) => {
        const text = chunk.toString('utf8')
        await appendFile(join(options.jobDir, 'stdout.log'), text, 'utf8')
        stdoutBuffer += text
        const lines = stdoutBuffer.split(/\\r?\\n/)
        stdoutBuffer = lines.pop() ?? ''

        for (const line of lines) {
          if (!line.trim()) continue
          const event = parseTaskEventLine(line)
          await appendFile(join(options.jobDir, 'events.jsonl'), JSON.stringify(event) + '\\n', 'utf8')
          options.onEvent(event)
        }
      }

      child.stdout.on('data', (chunk: Buffer) => {
        void recordStdout(chunk)
      })

      child.stderr.on('data', (chunk: Buffer) => {
        const text = chunk.toString('utf8')
        stderrBuffer += text
        void appendFile(join(options.jobDir, 'stderr.log'), text, 'utf8')
      })

      child.on('close', async (exitCode, signal) => {
        clearTimeout(timeout)

        if (stdoutBuffer.trim()) {
          const event = parseTaskEventLine(stdoutBuffer)
          await appendFile(join(options.jobDir, 'events.jsonl'), JSON.stringify(event) + '\\n', 'utf8')
          options.onEvent(event)
        }

        if (exitCode && exitCode !== 0 && stderrBuffer.trim()) {
          options.onEvent({
            type: 'error',
            userMessage: '任务执行失败，请查看技术详情。',
            detail: stderrBuffer.trim()
          })
        }

        await writeFile(join(options.jobDir, 'exit.json'), JSON.stringify({ exitCode, signal, timedOut }, null, 2), 'utf8')
        resolve({ exitCode, signal, timedOut })
      })
    })
  }
}
```

- [ ] **Step 4: Create demo Python tool**

Create `tools/python/folder_analyzer/run.py`:

```python
import argparse
import json
import os
import time
from pathlib import Path


def emit(event):
    print(json.dumps(event, ensure_ascii=False), flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--params", required=True)
    parser.add_argument("--job-dir", required=True)
    args = parser.parse_args()

    params = json.loads(Path(args.params).read_text(encoding="utf-8"))
    input_dir = Path(params.get("inputDir", ".")).expanduser()
    include_hidden = bool(params.get("includeHidden", False))
    job_dir = Path(args.job_dir)
    artifacts_dir = job_dir / "artifacts"
    artifacts_dir.mkdir(parents=True, exist_ok=True)

    if not input_dir.exists() or not input_dir.is_dir():
      emit({
          "type": "error",
          "userMessage": "所选文件夹不存在或不是有效文件夹。",
          "detail": str(input_dir)
      })
      return 2

    emit({"type": "log", "level": "info", "message": "开始扫描文件夹"})
    files = []
    all_paths = [path for path in input_dir.rglob("*") if path.is_file()]

    for index, path in enumerate(all_paths, start=1):
        if not include_hidden and any(part.startswith(".") for part in path.parts):
            continue

        files.append({
            "name": path.name,
            "path": str(path),
            "size": path.stat().st_size,
            "suffix": path.suffix or "none"
        })

        if index % 10 == 0 or index == len(all_paths):
            percent = 10 + int(index / max(len(all_paths), 1) * 70)
            emit({"type": "progress", "percent": percent, "message": f"已扫描 {index} 个路径"})
            time.sleep(0.02)

    result_path = artifacts_dir / "files.json"
    result_path.write_text(json.dumps(files, ensure_ascii=False, indent=2), encoding="utf-8")

    summary = {
        "totalFiles": len(files),
        "totalSize": sum(item["size"] for item in files),
        "suffixes": sorted({item["suffix"] for item in files})
    }
    (job_dir / "result.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")

    emit({"type": "progress", "percent": 100, "message": "扫描完成"})
    emit({"type": "table", "name": "文件清单", "path": "artifacts/files.json"})
    emit({"type": "result", "path": "result.json"})
    emit({"type": "done", "message": "处理完成"})
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

Create `tools/python/folder_analyzer/sample.params.json`:

```json
{
  "inputDir": ".",
  "includeHidden": false
}
```

Create `tools/python/folder_analyzer/README.md`:

```markdown
# Folder Analyzer Demo Tool

This demo scans a selected folder, writes a file table to `artifacts/files.json`, and writes a summary to `result.json`.

Run manually:

```bash
python3 run.py --params sample.params.json --job-dir /tmp/folder-analyzer-job
```
```

- [ ] **Step 5: Run process runner test**

Run:

```bash
npm test -- tests/main/tasks/python-process-runner.test.ts
```

Expected: PASS.

- [ ] **Step 6: Commit process runner and demo tool**

Run:

```bash
git add src/main/tasks/python-process-runner.ts tests/main/tasks/python-process-runner.test.ts tools/python/folder_analyzer
git commit -m "feat: run Python tools as isolated jobs"
```

Expected: commit succeeds.

## Task 6: Add TaskRunner And IPC

**Files:**
- Create: `src/main/tasks/task-runner.ts`
- Create: `src/main/tasks/default-tools.ts`
- Create: `src/main/ipc/task-ipc.ts`
- Create: `src/main/main.ts`
- Create: `src/main/preload.ts`
- Create: `tests/main/tasks/task-runner.test.ts`

- [ ] **Step 1: Write failing TaskRunner test**

Create `tests/main/tasks/task-runner.test.ts`:

```ts
import { mkdtemp } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { describe, expect, it } from 'vitest'
import { JobStore } from '@main/tasks/job-store'
import { TaskRunner } from '@main/tasks/task-runner'
import { ToolRegistry } from '@main/tasks/tool-registry'

describe('TaskRunner', () => {
  it('starts a registered tool and saves successful history', async () => {
    const root = await mkdtemp(join(tmpdir(), 'script-gui-task-runner-'))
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
    const job = await runner.start('demo', { inputDir: process.cwd(), includeHidden: false }, (event) => events.push(event))
    const history = await runner.listHistory()

    expect(job.status).toBe('succeeded')
    expect(events.some((event) => event.type === 'done')).toBe(true)
    expect(history[0].id).toBe(job.id)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- tests/main/tasks/task-runner.test.ts
```

Expected: FAIL because `TaskRunner` does not exist.

- [ ] **Step 3: Create TaskRunner**

Create `src/main/tasks/task-runner.ts`:

```ts
import type { JobRecord, TaskEvent } from './types'
import { JobStore } from './job-store'
import { PythonProcessRunner } from './python-process-runner'
import { ToolRegistry } from './tool-registry'

export interface TaskRunnerOptions {
  registry: ToolRegistry
  store: JobStore
  pythonCommand?: string
}

export class TaskRunner {
  private readonly processRunner: PythonProcessRunner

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
    let job = await this.options.store.createJob(tool, params)
    job = { ...job, status: 'running' }
    await this.options.store.updateJob(job)

    const result = await this.processRunner.run({
      script: tool.script,
      paramsPath: job.paramsPath,
      jobDir: job.jobDir,
      timeoutMs: tool.timeoutMs,
      onEvent
    })

    const status = result.timedOut ? 'timed_out' : result.exitCode === 0 ? 'succeeded' : 'failed'
    const updated: JobRecord = {
      ...job,
      status,
      exitCode: result.exitCode,
      finishedAt: new Date().toISOString(),
      errorMessage: status === 'failed' ? '任务执行失败，请查看日志。' : undefined
    }

    await this.options.store.updateJob(updated)
    return updated
  }
}
```

- [ ] **Step 4: Create default tools**

Create `src/main/tasks/default-tools.ts`:

```ts
import { join } from 'node:path'
import { app } from 'electron'
import { ToolRegistry } from './tool-registry'

export function createDefaultToolRegistry(): ToolRegistry {
  const registry = new ToolRegistry()
  const appRoot = app.isPackaged ? process.resourcesPath : process.cwd()

  registry.register({
    id: 'folder-analyzer',
    name: '文件夹数据分析',
    description: '扫描文件夹，统计文件信息，并生成结果产物。',
    script: join(appRoot, 'tools/python/folder_analyzer/run.py'),
    timeoutMs: 30 * 60 * 1000
  })

  registry.register({
    id: 'blank-tool-template',
    name: '空白工具模板',
    description: '复制这个工具结构来接入新的 Python 脚本。',
    script: join(appRoot, 'tools/python/blank_tool/run.py'),
    timeoutMs: 10 * 60 * 1000
  })

  return registry
}
```

- [ ] **Step 5: Create Electron main, preload, and IPC**

Create `src/main/ipc/task-ipc.ts`:

```ts
import { BrowserWindow, ipcMain } from 'electron'
import type { TaskRunner } from '../tasks/task-runner'

export function registerTaskIpc(taskRunner: TaskRunner): void {
  ipcMain.handle('tools:list', () => taskRunner.listTools())
  ipcMain.handle('jobs:history', () => taskRunner.listHistory())
  ipcMain.handle('tasks:start', async (event, toolId: string, params: Record<string, unknown>) => {
    const senderWindow = BrowserWindow.fromWebContents(event.sender)
    return taskRunner.start(toolId, params, (taskEvent) => {
      senderWindow?.webContents.send('tasks:event', taskEvent)
    })
  })
}
```

Create `src/main/preload.ts`:

```ts
import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('scriptGui', {
  listTools: () => ipcRenderer.invoke('tools:list'),
  listHistory: () => ipcRenderer.invoke('jobs:history'),
  startTask: (toolId: string, params: Record<string, unknown>) => ipcRenderer.invoke('tasks:start', toolId, params),
  onTaskEvent: (handler: (event: unknown) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, taskEvent: unknown) => handler(taskEvent)
    ipcRenderer.on('tasks:event', listener)
    return () => ipcRenderer.off('tasks:event', listener)
  }
})
```

Create `src/main/main.ts`:

```ts
import { app, BrowserWindow } from 'electron'
import { join } from 'node:path'
import { JobStore } from './tasks/job-store'
import { TaskRunner } from './tasks/task-runner'
import { createDefaultToolRegistry } from './tasks/default-tools'
import { registerTaskIpc } from './ipc/task-ipc'

async function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 980,
    minHeight: 680,
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  if (!app.isPackaged) {
    await mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    await mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(async () => {
  const registry = createDefaultToolRegistry()
  const store = new JobStore(join(app.getPath('userData'), 'jobs'))
  registerTaskIpc(new TaskRunner({ registry, store }))
  await createWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    void createWindow()
  }
})
```

- [ ] **Step 6: Run TaskRunner test**

Run:

```bash
npm test -- tests/main/tasks/task-runner.test.ts
```

Expected: PASS.

- [ ] **Step 7: Commit TaskRunner and IPC**

Run:

```bash
git add src/main tests/main/tasks/task-runner.test.ts
git commit -m "feat: add task runner ipc"
```

Expected: commit succeeds.

## Task 7: Add Renderer API, Store, Router, And Views

**Files:**
- Create: `src/renderer/types/task.ts`
- Create: `src/renderer/api/task-api.ts`
- Create: `src/renderer/stores/task-store.ts`
- Create: `src/renderer/router.ts`
- Create: `src/renderer/styles.css`
- Create: all renderer component and view files listed in File Structure.

- [ ] **Step 1: Create renderer task types and API wrapper**

Create `src/renderer/types/task.ts`:

```ts
export type TaskStatus = 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled' | 'timed_out'
export type TaskLogLevel = 'info' | 'warn' | 'error'

export type TaskEvent =
  | { type: 'log'; level: TaskLogLevel; message: string; timestamp?: string }
  | { type: 'progress'; percent: number; message?: string; timestamp?: string }
  | { type: 'artifact'; name: string; path: string; timestamp?: string }
  | { type: 'table'; name: string; path: string; timestamp?: string }
  | { type: 'result'; path: string; timestamp?: string }
  | { type: 'done'; message?: string; timestamp?: string }
  | { type: 'error'; userMessage: string; detail?: string; timestamp?: string }

export interface PythonToolDefinition {
  id: string
  name: string
  description: string
  script: string
  timeoutMs: number
}

export interface JobRecord {
  id: string
  toolId: string
  toolName: string
  status: TaskStatus
  paramsPath: string
  jobDir: string
  startedAt: string
  finishedAt?: string
  exitCode?: number | null
  errorMessage?: string
}
```

Create `src/renderer/api/task-api.ts`:

```ts
import type { JobRecord, PythonToolDefinition, TaskEvent } from '../types/task'

interface ScriptGuiBridge {
  listTools: () => Promise<PythonToolDefinition[]>
  listHistory: () => Promise<JobRecord[]>
  startTask: (toolId: string, params: Record<string, unknown>) => Promise<JobRecord>
  cancelTask: (jobId: string) => Promise<JobRecord>
  onTaskEvent: (handler: (event: TaskEvent) => void) => () => void
}

declare global {
  interface Window {
    scriptGui: ScriptGuiBridge
  }
}

export const taskApi = {
  listTools: () => window.scriptGui.listTools(),
  listHistory: () => window.scriptGui.listHistory(),
  start: (toolId: string, params: Record<string, unknown>) => window.scriptGui.startTask(toolId, params),
  cancel: (jobId: string) => window.scriptGui.cancelTask(jobId),
  onEvent: (handler: (event: TaskEvent) => void) => window.scriptGui.onTaskEvent(handler)
}
```

- [ ] **Step 2: Create Pinia task store**

Create `src/renderer/stores/task-store.ts`:

```ts
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { taskApi } from '../api/task-api'
import type { JobRecord, PythonToolDefinition, TaskEvent } from '../types/task'

export const useTaskStore = defineStore('task-store', () => {
  const tools = ref<PythonToolDefinition[]>([])
  const history = ref<JobRecord[]>([])
  const events = ref<TaskEvent[]>([])
  const activeJob = ref<JobRecord | null>(null)
  const running = computed(() => activeJob.value?.status === 'running')

  async function loadTools() {
    tools.value = await taskApi.listTools()
  }

  async function loadHistory() {
    history.value = await taskApi.listHistory()
  }

  async function start(toolId: string, params: Record<string, unknown>) {
    events.value = []
    const unsubscribe = taskApi.onEvent((event) => {
      events.value.push(event)
    })

    try {
      activeJob.value = {
        id: 'pending',
        toolId,
        toolName: toolId,
        status: 'running',
        paramsPath: '',
        jobDir: '',
        startedAt: new Date().toISOString()
      }
      activeJob.value = await taskApi.start(toolId, params)
      await loadHistory()
      return activeJob.value
    } finally {
      unsubscribe()
    }
  }

  async function cancel() {
    if (!activeJob.value || activeJob.value.id === 'pending') return
    activeJob.value = await taskApi.cancel(activeJob.value.id)
    await loadHistory()
  }

  return {
    tools,
    history,
    events,
    activeJob,
    running,
    loadTools,
    loadHistory,
    start,
    cancel
  }
})
```

- [ ] **Step 3: Create router and styles**

Create `src/renderer/router.ts`:

```ts
import { createRouter, createWebHashHistory } from 'vue-router'
import ToolCenterView from './views/ToolCenterView.vue'
import FolderAnalyzerView from './views/FolderAnalyzerView.vue'
import BlankToolTemplateView from './views/BlankToolTemplateView.vue'
import HistoryView from './views/HistoryView.vue'
import SettingsView from './views/SettingsView.vue'
import DocsView from './views/DocsView.vue'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: ToolCenterView },
    { path: '/tools/folder-analyzer', component: FolderAnalyzerView },
    { path: '/tools/blank-template', component: BlankToolTemplateView },
    { path: '/history', component: HistoryView },
    { path: '/settings', component: SettingsView },
    { path: '/docs', component: DocsView }
  ]
})
```

Create `src/renderer/styles.css`:

```css
:root {
  color: #1f2937;
  background: #f6f7fb;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

body {
  margin: 0;
}

.app-shell {
  min-height: 100vh;
}

.app-sidebar {
  border-right: 1px solid #dde2eb;
  background: #ffffff;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 18px 18px 14px;
}

.brand-mark {
  display: grid;
  width: 36px;
  height: 36px;
  place-items: center;
  border-radius: 8px;
  background: #166534;
  color: white;
  font-weight: 700;
}

.brand span {
  display: block;
  color: #6b7280;
  font-size: 12px;
}

.nav-menu {
  border-right: 0;
}

.app-main {
  padding: 24px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 18px;
}

.page-title {
  margin: 0;
  font-size: 24px;
}

.page-subtitle {
  margin: 6px 0 0;
  color: #64748b;
}

.section {
  margin-bottom: 16px;
}
```

- [ ] **Step 4: Create minimal shared components**

Create `src/renderer/components/RunToolbar.vue`:

```vue
<template>
  <div class="run-toolbar">
    <el-button type="primary" :loading="running" @click="$emit('run')">运行</el-button>
    <el-button :disabled="!running" @click="$emit('cancel')">取消</el-button>
    <el-button :disabled="running" @click="$emit('rerun')">重跑</el-button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ running: boolean }>()
defineEmits<{ run: []; cancel: []; rerun: [] }>()
</script>

<style scoped>
.run-toolbar {
  display: flex;
  gap: 8px;
}
</style>
```

Create `src/renderer/components/ProgressPanel.vue`:

```vue
<template>
  <el-card shadow="never">
    <template #header>运行进度</template>
    <el-progress :percentage="percent" />
    <p class="status">{{ message || '等待运行' }}</p>
  </el-card>
</template>

<script setup lang="ts">
defineProps<{ percent: number; message?: string }>()
</script>

<style scoped>
.status {
  margin: 10px 0 0;
  color: #64748b;
}
</style>
```

Create `src/renderer/components/LogViewer.vue`:

```vue
<template>
  <el-card shadow="never">
    <template #header>实时日志</template>
    <div class="logs">
      <p v-for="(log, index) in logs" :key="index" :class="`level-${log.level}`">{{ log.message }}</p>
      <p v-if="logs.length === 0" class="empty">暂无日志</p>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import type { TaskEvent } from '../types/task'

defineProps<{ logs: Extract<TaskEvent, { type: 'log' }>[] }>()
</script>

<style scoped>
.logs {
  max-height: 220px;
  overflow: auto;
  padding: 10px;
  border-radius: 6px;
  background: #111827;
}

.logs p {
  margin: 0 0 6px;
  color: #d1d5db;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
}

.level-warn {
  color: #fde68a !important;
}

.level-error {
  color: #fecaca !important;
}

.empty {
  color: #9ca3af !important;
}
</style>
```

Create `src/renderer/components/ResultPanel.vue`:

```vue
<template>
  <el-card shadow="never">
    <template #header>结果产物</template>
    <el-empty v-if="artifacts.length === 0 && !resultPath" description="运行完成后显示结果" />
    <el-descriptions v-else :column="1" border>
      <el-descriptions-item v-if="resultPath" label="结果文件">{{ resultPath }}</el-descriptions-item>
      <el-descriptions-item v-for="artifact in artifacts" :key="artifact.path" :label="artifact.name">
        {{ artifact.path }}
      </el-descriptions-item>
    </el-descriptions>
  </el-card>
</template>

<script setup lang="ts">
defineProps<{
  resultPath?: string
  artifacts: Array<{ name: string; path: string }>
}>()
</script>
```

Create `src/renderer/components/PathPicker.vue`:

```vue
<template>
  <el-input :model-value="modelValue" :placeholder="placeholder" @update:model-value="$emit('update:modelValue', $event)">
    <template #append>
      <el-button disabled>选择</el-button>
    </template>
  </el-input>
</template>

<script setup lang="ts">
defineProps<{ modelValue: string; placeholder?: string }>()
defineEmits<{ 'update:modelValue': [value: string] }>()
</script>
```

Create `src/renderer/components/SavedConfigSelect.vue`:

```vue
<template>
  <el-select placeholder="常用配置" disabled>
    <el-option label="第一版稍后启用" value="disabled" />
  </el-select>
</template>
```

Create `src/renderer/components/HistoryDrawer.vue`:

```vue
<template>
  <el-drawer :model-value="modelValue" title="运行历史" @close="$emit('update:modelValue', false)">
    <el-timeline>
      <el-timeline-item v-for="job in jobs" :key="job.id" :timestamp="job.startedAt">
        {{ job.toolName }} - {{ job.status }}
      </el-timeline-item>
    </el-timeline>
  </el-drawer>
</template>

<script setup lang="ts">
import type { JobRecord } from '../types/task'

defineProps<{ modelValue: boolean; jobs: JobRecord[] }>()
defineEmits<{ 'update:modelValue': [value: boolean] }>()
</script>
```

- [ ] **Step 5: Create views**

Create `src/renderer/views/ToolCenterView.vue`:

```vue
<template>
  <section>
    <div class="page-header">
      <div>
        <h1 class="page-title">工具中心</h1>
        <p class="page-subtitle">选择一个脚本工具开始运行。</p>
      </div>
    </div>
    <el-row :gutter="16">
      <el-col v-for="tool in store.tools" :key="tool.id" :span="8">
        <el-card shadow="hover">
          <h3>{{ tool.name }}</h3>
          <p>{{ tool.description }}</p>
          <el-button type="primary" @click="openTool(tool.id)">打开</el-button>
        </el-card>
      </el-col>
    </el-row>
  </section>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useTaskStore } from '../stores/task-store'

const router = useRouter()
const store = useTaskStore()

onMounted(() => {
  void store.loadTools()
})

function openTool(id: string) {
  void router.push(id === 'folder-analyzer' ? '/tools/folder-analyzer' : '/tools/blank-template')
}
</script>
```

Create `src/renderer/views/FolderAnalyzerView.vue`:

```vue
<template>
  <section>
    <div class="page-header">
      <div>
        <h1 class="page-title">文件夹数据分析</h1>
        <p class="page-subtitle">扫描文件夹，生成文件清单和统计摘要。</p>
      </div>
      <RunToolbar :running="store.running" @run="run" @cancel="cancel" @rerun="run" />
    </div>

    <el-row :gutter="16">
      <el-col :span="9">
        <el-card shadow="never" class="section">
          <template #header>参数</template>
          <el-form label-position="top">
            <el-form-item label="输入文件夹">
              <PathPicker v-model="inputDir" placeholder="输入或粘贴文件夹路径" />
            </el-form-item>
            <el-form-item>
              <el-checkbox v-model="includeHidden">包含隐藏文件</el-checkbox>
            </el-form-item>
          </el-form>
        </el-card>
        <ProgressPanel :percent="progress.percent" :message="progress.message" />
      </el-col>
      <el-col :span="15">
        <LogViewer class="section" :logs="logs" />
        <ResultPanel :result-path="resultPath" :artifacts="artifacts" />
      </el-col>
    </el-row>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import RunToolbar from '../components/RunToolbar.vue'
import ProgressPanel from '../components/ProgressPanel.vue'
import LogViewer from '../components/LogViewer.vue'
import ResultPanel from '../components/ResultPanel.vue'
import PathPicker from '../components/PathPicker.vue'
import { useTaskStore } from '../stores/task-store'

const store = useTaskStore()
const inputDir = ref('.')
const includeHidden = ref(false)

const logs = computed(() => store.events.filter((event) => event.type === 'log'))
const progress = computed(() => {
  const latest = [...store.events].reverse().find((event) => event.type === 'progress')
  return latest?.type === 'progress' ? latest : { percent: 0, message: '等待运行' }
})
const artifacts = computed(() =>
  store.events
    .filter((event) => event.type === 'artifact' || event.type === 'table')
    .map((event) => ({ name: event.name, path: event.path }))
)
const resultPath = computed(() => store.events.find((event) => event.type === 'result')?.path)

function run() {
  void store.start('folder-analyzer', {
    inputDir: inputDir.value,
    includeHidden: includeHidden.value
  })
}

function cancel() {
  void store.cancel()
}
</script>
```

Create `src/renderer/views/BlankToolTemplateView.vue`:

```vue
<template>
  <section>
    <div class="page-header">
      <div>
        <h1 class="page-title">空白工具模板</h1>
        <p class="page-subtitle">复制这个页面和 Python 模板，接入新的脚本工具。</p>
      </div>
    </div>
    <el-card shadow="never">
      <el-steps :active="1" finish-status="success" direction="vertical">
        <el-step title="复制工具页面" description="从这个 Vue 页面复制出新的定制页面。" />
        <el-step title="复制 Python 模板" description="保留 --params 和 --job-dir 参数。" />
        <el-step title="注册工具" description="在 default-tools 中添加工具定义。" />
      </el-steps>
    </el-card>
  </section>
</template>
```

Create `src/renderer/views/HistoryView.vue`:

```vue
<template>
  <section>
    <div class="page-header">
      <div>
        <h1 class="page-title">运行历史</h1>
        <p class="page-subtitle">查看每次运行的状态、时间和输出目录。</p>
      </div>
    </div>
    <el-table :data="store.history" border>
      <el-table-column prop="toolName" label="工具" />
      <el-table-column prop="status" label="状态" width="120" />
      <el-table-column prop="startedAt" label="开始时间" width="220" />
      <el-table-column prop="jobDir" label="输出目录" />
    </el-table>
  </section>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTaskStore } from '../stores/task-store'

const store = useTaskStore()

onMounted(() => {
  void store.loadHistory()
})
</script>
```

Create `src/renderer/views/SettingsView.vue`:

```vue
<template>
  <section>
    <div class="page-header">
      <div>
        <h1 class="page-title">设置</h1>
        <p class="page-subtitle">管理 Python 命令、输出目录和默认运行偏好。</p>
      </div>
    </div>
    <el-card shadow="never">
      <el-form label-position="top">
        <el-form-item label="Python 命令">
          <el-input model-value="python3" disabled />
        </el-form-item>
        <el-form-item label="任务输出目录">
          <el-input model-value="Electron userData/jobs" disabled />
        </el-form-item>
      </el-form>
    </el-card>
  </section>
</template>
```

Create `src/renderer/views/DocsView.vue`:

```vue
<template>
  <section>
    <div class="page-header">
      <div>
        <h1 class="page-title">文档</h1>
        <p class="page-subtitle">接入新工具时优先查看这三份文档。</p>
      </div>
    </div>
    <el-card shadow="never">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="任务 API">docs/task-api.md</el-descriptions-item>
        <el-descriptions-item label="Python 契约">docs/python-tool-contract.md</el-descriptions-item>
        <el-descriptions-item label="工具开发">docs/tool-development.md</el-descriptions-item>
      </el-descriptions>
    </el-card>
  </section>
</template>
```

- [ ] **Step 6: Run build and tests**

Run:

```bash
npm test
npm run build
```

Expected: tests pass and build succeeds.

- [ ] **Step 7: Commit renderer**

Run:

```bash
git add src/renderer
git commit -m "feat: add renderer tool workspace"
```

Expected: commit succeeds.

## Task 8: Add Blank Python Tool And Documentation

**Files:**
- Create: `tools/python/blank_tool/run.py`
- Create: `tools/python/blank_tool/sample.params.json`
- Create: `tools/python/blank_tool/README.md`
- Create: `docs/task-api.md`
- Create: `docs/python-tool-contract.md`
- Create: `docs/tool-development.md`

- [ ] **Step 1: Create blank Python template**

Create `tools/python/blank_tool/run.py`:

```python
import argparse
import json
from pathlib import Path


def emit(event):
    print(json.dumps(event, ensure_ascii=False), flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--params", required=True)
    parser.add_argument("--job-dir", required=True)
    args = parser.parse_args()

    params = json.loads(Path(args.params).read_text(encoding="utf-8"))
    job_dir = Path(args.job_dir)
    (job_dir / "artifacts").mkdir(parents=True, exist_ok=True)

    emit({"type": "log", "level": "info", "message": f"收到参数: {params}"})
    emit({"type": "progress", "percent": 100, "message": "模板任务完成"})
    emit({"type": "done", "message": "模板任务完成"})
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

Create `tools/python/blank_tool/sample.params.json`:

```json
{
  "example": true
}
```

Create `tools/python/blank_tool/README.md`:

```markdown
# Blank Tool Template

Copy this folder when adding a new Python tool. Keep the `--params` and `--job-dir` arguments so Electron can run the tool consistently.
```

- [ ] **Step 2: Create API documentation**

Create `docs/task-api.md`:

```markdown
# Task API

The renderer talks to Electron through `window.scriptGui`.

## List tools

```ts
const tools = await taskApi.listTools()
```

## Start a task

```ts
const job = await taskApi.start('folder-analyzer', {
  inputDir: '/Users/example/data',
  includeHidden: false
})
```

## Listen to events

```ts
const unsubscribe = taskApi.onEvent((event) => {
  if (event.type === 'progress') {
    console.log(event.percent, event.message)
  }
})
```

## Cancel a task

```ts
await taskApi.cancel(job.id)
```

## Load history

```ts
const history = await taskApi.listHistory()
```
```

Create `docs/python-tool-contract.md`:

```markdown
# Python Tool Contract

Every Python tool must expose this command shape:

```bash
python3 run.py --params /absolute/path/params.json --job-dir /absolute/path/job
```

`params.json` contains renderer-provided user input. The script writes JSON Lines events to stdout.

## Events

```json
{"type":"log","level":"info","message":"Starting"}
{"type":"progress","percent":50,"message":"Halfway"}
{"type":"artifact","name":"Report","path":"artifacts/report.xlsx"}
{"type":"result","path":"result.json"}
{"type":"done","message":"Completed"}
```

## Errors

```json
{"type":"error","userMessage":"No supported files were found.","detail":"Expected .csv or .xlsx"}
```

Write detailed files into `job-dir`. Use relative paths in event payloads when pointing to artifacts inside the job directory.
```

Create `docs/tool-development.md`:

```markdown
# Tool Development Guide

## Add a new tool

1. Copy `tools/python/blank_tool` to `tools/python/my_tool`.
2. Keep `run.py --params ... --job-dir ...` as the entrypoint contract.
3. Copy `src/renderer/views/BlankToolTemplateView.vue` to a new custom view.
4. Add a route in `src/renderer/router.ts`.
5. Register the tool in `src/main/tasks/default-tools.ts`.

## Debug without GUI

```bash
mkdir -p /tmp/my-tool-job
python3 tools/python/my_tool/run.py --params tools/python/my_tool/sample.params.json --job-dir /tmp/my-tool-job
```

## UI integration

Use `useTaskStore().start(toolId, params)` for standard pages. Use `taskApi` directly for advanced custom pages.
```

- [ ] **Step 3: Run verification**

Run:

```bash
npm test
npm run build
python3 tools/python/blank_tool/run.py --params tools/python/blank_tool/sample.params.json --job-dir /tmp/script-gui-blank-tool
```

Expected: tests pass, build succeeds, and the Python template prints log/progress/done JSON events.

- [ ] **Step 4: Commit docs and blank tool**

Run:

```bash
git add tools/python/blank_tool docs/task-api.md docs/python-tool-contract.md docs/tool-development.md
git commit -m "docs: add tool development guide"
```

Expected: commit succeeds.

## Task 9: Final Verification And Manual Smoke Test

**Files:**
- Modify only if verification exposes defects.

- [ ] **Step 1: Run full automated verification**

Run:

```bash
npm test
npm run build
python3 tools/python/folder_analyzer/run.py --params tools/python/folder_analyzer/sample.params.json --job-dir /tmp/script-gui-folder-analyzer
```

Expected:

- Vitest passes.
- TypeScript and Vite build succeed.
- Python demo emits log, progress, table, result, and done events.
- `/tmp/script-gui-folder-analyzer/result.json` exists.
- `/tmp/script-gui-folder-analyzer/artifacts/files.json` exists.

- [ ] **Step 2: Start the desktop app**

Run:

```bash
npm run dev
```

Expected:

- Vite starts on `http://localhost:5173`.
- Electron opens the desktop app.
- Sidebar shows Tool Center, Run History, Settings, and Documentation.
- Tool Center lists Folder Data Analyzer and Blank Tool Template.

- [ ] **Step 3: Run demo tool manually**

In the app:

1. Open 文件夹数据分析.
2. Use `.` as the input folder.
3. Click 运行.
4. Confirm progress reaches 100.
5. Confirm logs appear.
6. Confirm result and artifact paths appear.

- [ ] **Step 4: Commit any smoke-test fixes**

If fixes were needed, commit them:

Run:

```bash
git status --short
```

Expected: no uncommitted implementation changes remain. If verification exposed defects, fix the specific changed files, run the full verification command again, then commit those concrete files with `git commit -m "fix: stabilize demo tool smoke test"`.

## Self-Review

- Spec coverage: The plan covers the desktop scaffold, Vue/Electron/Element Plus shell, Python subprocess execution, JSON Lines parsing, job workspaces, history, demo tool, blank template, and developer documentation.
- Cancellation coverage: renderer API, store, and UI call `cancelTask(jobId)`. During Task 6, implement active process tracking in `TaskRunner` and a cancel path in `PythonProcessRunner` before marking the task complete.
- Placeholder scan: Every route has a concrete Vue file in the plan, and documentation files have concrete starter content.
- Type consistency: Main and renderer task types intentionally mirror each other. If adding fields, update both `src/main/tasks/types.ts` and `src/renderer/types/task.ts`.

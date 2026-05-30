# Terminal App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a standalone terminal app page with multi-task command execution, real-time xterm.js output, simple stdin, stop support, preset commands, optional free-command input, and light/dark themes.

**Architecture:** The Electron main process owns terminal tasks, settings, history, command execution, stdout/stderr streaming, and stdin writes. The renderer owns the terminal page, task selection, compact/expanded dock layout, and xterm.js rendering. The runner boundary uses `spawn` for v1 while keeping a clean path for future PTY support.

**Tech Stack:** Vue 3, TypeScript, Pinia, Element Plus, Electron IPC/preload, Node `child_process.spawn`, Vitest, xterm.js.

---

## File Structure

- Modify `package.json` and `package-lock.json`: add `@xterm/xterm`.
- Create `src/main/terminal/types.ts`: shared main-process terminal types.
- Create `src/main/terminal/default-presets.ts`: built-in preset command definitions.
- Create `src/main/terminal/terminal-store.ts`: settings, task metadata, log files, generated task directories.
- Create `src/main/terminal/terminal-runner.ts`: spawn command tasks, stream output, stop tasks, write stdin.
- Create `src/main/terminal/terminal-service.ts`: orchestrate presets, settings checks, runner, and store.
- Create `src/main/ipc/terminal-ipc.ts`: terminal IPC handlers and event forwarding.
- Modify `src/main/main.ts`: instantiate terminal service and register terminal IPC.
- Modify `src/main/preload.ts`: expose terminal APIs to renderer.
- Create `src/renderer/types/terminal.ts`: renderer-facing terminal types.
- Create `src/renderer/api/terminal-api.ts`: typed terminal bridge with browser fallback.
- Create `src/renderer/stores/terminal-store.ts`: Pinia state and event handling.
- Create `src/renderer/views/TerminalAppView.vue`: terminal app route.
- Create `src/renderer/components/terminal/TerminalCommandBar.vue`: preset/free command controls and theme toggle.
- Create `src/renderer/components/terminal/TerminalDock.vue`: compact/expanded layout.
- Create `src/renderer/components/terminal/TerminalTaskList.vue`: task list.
- Create `src/renderer/components/terminal/TerminalPane.vue`: xterm.js output renderer.
- Modify `src/renderer/router.ts`: add `/terminal`.
- Modify `src/renderer/App.vue`: add sidebar terminal entry.
- Modify `src/renderer/views/ToolCenterView.vue`: add terminal app card.
- Modify `src/renderer/styles.css`: terminal page layout and theme support.
- Create `tests/main/terminal/terminal-store.test.ts`: task/settings persistence behavior.
- Create `tests/main/terminal/terminal-runner.test.ts`: output, stdin, and stop behavior.
- Create `tests/main/terminal/terminal-service.test.ts`: preset/free-command permission behavior.
- Create `tests/renderer/terminal-store.test.ts`: renderer store event behavior.

## Task 1: Add xterm.js Dependency

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`

- [ ] **Step 1: Install xterm.js**

Run:

```bash
npm install @xterm/xterm
```

Expected: `package.json` contains `@xterm/xterm`, and `package-lock.json` is updated.

- [ ] **Step 2: Verify dependency tree**

Run:

```bash
npm test
```

Expected: existing tests pass.

## Task 2: Terminal Types, Presets, and Store

**Files:**
- Create: `src/main/terminal/types.ts`
- Create: `src/main/terminal/default-presets.ts`
- Create: `src/main/terminal/terminal-store.ts`
- Test: `tests/main/terminal/terminal-store.test.ts`

- [ ] **Step 1: Write failing store tests**

Create `tests/main/terminal/terminal-store.test.ts`:

```ts
import { mkdtemp, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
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
    await store.updateTask({ ...task, status: 'succeeded', exitCode: 0, finishedAt: '2026-05-30T00:00:00.000Z' })

    const history = await store.listTasks()
    expect(history).toHaveLength(1)
    expect(history[0].status).toBe('succeeded')
    expect(await readFile(task.logPath, 'utf8')).toBe('hello\n')
  })
})
```

- [ ] **Step 2: Run tests and verify failure**

Run:

```bash
npm test -- tests/main/terminal/terminal-store.test.ts
```

Expected: fails because terminal store files do not exist.

- [ ] **Step 3: Implement types**

Create `src/main/terminal/types.ts` with:

```ts
export type TerminalTaskStatus = 'running' | 'succeeded' | 'failed' | 'stopped'
export type TerminalOutputStream = 'stdout' | 'stderr' | 'system'
export type TerminalTheme = 'light' | 'dark'
export type TerminalCommandSource = 'preset' | 'free'

export interface TerminalSettings {
  theme: TerminalTheme
  allowFreeCommand: boolean
  defaultCwd: string
}

export interface TerminalPresetCommand {
  id: string
  title: string
  description: string
  command: string
  args: string[]
  cwd?: string
}

export interface CreateTerminalTaskInput {
  title: string
  command: string
  args: string[]
  cwd: string
  source: TerminalCommandSource
  presetId?: string
}

export interface TerminalTaskRecord extends CreateTerminalTaskInput {
  id: string
  status: TerminalTaskStatus
  startedAt: string
  finishedAt?: string
  exitCode?: number | null
  signal?: NodeJS.Signals | null
  errorMessage?: string
  taskDir: string
  logPath: string
}

export type TerminalEvent =
  | { type: 'task-created'; task: TerminalTaskRecord }
  | { type: 'output'; taskId: string; stream: TerminalOutputStream; data: string }
  | { type: 'task-updated'; task: TerminalTaskRecord }
  | { type: 'error'; taskId?: string; userMessage: string; detail?: string }
```

- [ ] **Step 4: Implement presets**

Create `src/main/terminal/default-presets.ts` with repository-safe presets:

```ts
import { app } from 'electron'
import { join } from 'node:path'
import type { TerminalPresetCommand } from './types'

export function createDefaultTerminalPresets(): TerminalPresetCommand[] {
  const appRoot = app.isPackaged ? process.resourcesPath : process.cwd()

  return [
    {
      id: 'npm-test',
      title: '运行测试',
      description: '执行 npm test，检查当前项目测试。',
      command: 'npm',
      args: ['test'],
      cwd: appRoot
    },
    {
      id: 'npm-build',
      title: '构建应用',
      description: '执行 npm run build，验证前端和主进程构建。',
      command: 'npm',
      args: ['run', 'build'],
      cwd: appRoot
    },
    {
      id: 'chart-reader-sample',
      title: '运行图表示例',
      description: '运行科研图表示例 Python 脚本。',
      command: 'python3',
      args: [
        join(appRoot, 'tools/python/chart_reader/run.py'),
        '--params',
        join(appRoot, 'tools/python/chart_reader/sample.params.json')
      ],
      cwd: appRoot
    }
  ]
}
```

The chart reader task needs a generated `--job-dir`; Task 4 will inject it before running.

- [ ] **Step 5: Implement store**

Create `src/main/terminal/terminal-store.ts` with JSON persistence for `settings.json`, `tasks.json`, per-task directories, and `output.log`.

- [ ] **Step 6: Run store tests**

Run:

```bash
npm test -- tests/main/terminal/terminal-store.test.ts
```

Expected: tests pass.

## Task 3: Terminal Runner

**Files:**
- Create: `src/main/terminal/terminal-runner.ts`
- Test: `tests/main/terminal/terminal-runner.test.ts`

- [ ] **Step 1: Write failing runner tests**

Create `tests/main/terminal/terminal-runner.test.ts`:

```ts
import { mkdtemp } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { describe, expect, it } from 'vitest'
import { TerminalRunner } from '../../../src/main/terminal/terminal-runner'
import type { TerminalEvent, TerminalTaskRecord } from '../../../src/main/terminal/types'

function task(root: string, command: string, args: string[]): TerminalTaskRecord {
  return {
    id: `task-${Date.now()}`,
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

    const script = 'process.stdin.once("data", d => { console.log("got:" + d.toString().trim()) })'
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
```

- [ ] **Step 2: Run tests and verify failure**

Run:

```bash
npm test -- tests/main/terminal/terminal-runner.test.ts
```

Expected: fails because `terminal-runner.ts` does not exist.

- [ ] **Step 3: Implement runner**

Create `src/main/terminal/terminal-runner.ts` with:

- `TerminalRunner.start(task, onEvent)`
- returns `{ result, stop, writeInput }`
- uses `spawn(task.command, task.args, { cwd: task.cwd, stdio: ['pipe', 'pipe', 'pipe'], shell: false })`
- emits stdout/stderr output events
- resolves status `succeeded`, `failed`, or `stopped`
- writes line-oriented stdin through `writeInput`

- [ ] **Step 4: Run runner tests**

Run:

```bash
npm test -- tests/main/terminal/terminal-runner.test.ts
```

Expected: tests pass.

## Task 4: Terminal Service Permissions and Orchestration

**Files:**
- Create: `src/main/terminal/terminal-service.ts`
- Test: `tests/main/terminal/terminal-service.test.ts`

- [ ] **Step 1: Write failing service tests**

Create `tests/main/terminal/terminal-service.test.ts` to verify:

- free commands are rejected when disabled
- presets can run when free commands are disabled
- stdin to missing/stopped tasks fails with a clear error

- [ ] **Step 2: Run tests and verify failure**

Run:

```bash
npm test -- tests/main/terminal/terminal-service.test.ts
```

Expected: fails because service does not exist.

- [ ] **Step 3: Implement service**

Create `src/main/terminal/terminal-service.ts`:

- constructor receives `store`, `runner`, and `presets`
- `listPresets()`
- `getSettings()`
- `updateSettings(patch)`
- `listTasks()`
- `startPreset(presetId, options?)`
- `startCommand(commandText, options?)`
- `stop(taskId)`
- `writeInput(taskId, text)`

For `chart-reader-sample`, append `--job-dir <taskDir>` after task creation and before runner start.

- [ ] **Step 4: Run service tests**

Run:

```bash
npm test -- tests/main/terminal/terminal-service.test.ts
```

Expected: tests pass.

## Task 5: IPC and Preload Bridge

**Files:**
- Create: `src/main/ipc/terminal-ipc.ts`
- Modify: `src/main/main.ts`
- Modify: `src/main/preload.ts`

- [ ] **Step 1: Register terminal IPC**

Create IPC handlers:

- `terminal:presets`
- `terminal:settings:get`
- `terminal:settings:update`
- `terminal:tasks:list`
- `terminal:start-preset`
- `terminal:start-command`
- `terminal:stop`
- `terminal:write-input`

Forward terminal events as `terminal:event`.

- [ ] **Step 2: Wire main process**

In `src/main/main.ts`, instantiate:

- `TerminalStore(join(app.getPath('userData'), 'terminal'))`
- `TerminalRunner`
- `TerminalService`
- `createDefaultTerminalPresets()`

Then call `registerTerminalIpc(terminalService)`.

- [ ] **Step 3: Expose preload APIs**

Add `terminal` namespace under `window.scriptGui` with methods matching the IPC handlers and `onEvent`.

- [ ] **Step 4: Build main process**

Run:

```bash
npm run build:main
```

Expected: TypeScript succeeds.

## Task 6: Renderer API and Store

**Files:**
- Create: `src/renderer/types/terminal.ts`
- Create: `src/renderer/api/terminal-api.ts`
- Create: `src/renderer/stores/terminal-store.ts`
- Test: `tests/renderer/terminal-store.test.ts`

- [ ] **Step 1: Add renderer types**

Mirror terminal task, event, preset, and settings types for the renderer.

- [ ] **Step 2: Add terminal API wrapper**

Create `terminalApi` with bridge methods and browser fallback demo data.

- [ ] **Step 3: Write renderer store test**

Verify that:

- `load()` loads presets, tasks, and settings
- `task-created` selects the new task
- output chunks append per task
- `task-updated` replaces task metadata

- [ ] **Step 4: Implement Pinia store**

Create `useTerminalStore()` with:

- `presets`
- `tasks`
- `settings`
- `selectedTaskId`
- `outputsByTaskId`
- `expanded`
- `selectedTask`
- `selectedOutput`
- actions for load, startPreset, startCommand, stopSelected, sendInput, updateSettings, selectTask, toggleExpanded

- [ ] **Step 5: Run renderer store test**

Run:

```bash
npm test -- tests/renderer/terminal-store.test.ts
```

Expected: tests pass.

## Task 7: Terminal UI

**Files:**
- Create: `src/renderer/views/TerminalAppView.vue`
- Create: `src/renderer/components/terminal/TerminalCommandBar.vue`
- Create: `src/renderer/components/terminal/TerminalDock.vue`
- Create: `src/renderer/components/terminal/TerminalTaskList.vue`
- Create: `src/renderer/components/terminal/TerminalPane.vue`
- Modify: `src/renderer/router.ts`
- Modify: `src/renderer/App.vue`
- Modify: `src/renderer/views/ToolCenterView.vue`
- Modify: `src/renderer/styles.css`

- [ ] **Step 1: Create terminal route and navigation**

Add `/terminal` route and sidebar menu item using an Element Plus icon.

- [ ] **Step 2: Implement TerminalAppView**

Load terminal store on mount and render a work area with `TerminalDock`.

- [ ] **Step 3: Implement command bar**

Render preset buttons, theme toggle, free-command toggle, and free command input only when allowed.

- [ ] **Step 4: Implement dock and task list**

Support compact and expanded states, left task list, selected task output, stop button, and line input.

- [ ] **Step 5: Implement xterm pane**

Use `@xterm/xterm` and import `@xterm/xterm/css/xterm.css`. Recreate or clear/write the terminal when selected task or theme changes. Use dark and light theme maps.

- [ ] **Step 6: Add responsive styling**

Ensure compact mode leaves useful page context visible and expanded mode gives output most of the space.

- [ ] **Step 7: Run frontend typecheck**

Run:

```bash
npm run lint
```

Expected: typecheck succeeds.

## Task 8: Verification

**Files:**
- All modified files

- [ ] **Step 1: Run tests**

Run:

```bash
npm test
```

Expected: all tests pass.

- [ ] **Step 2: Run build**

Run:

```bash
npm run build
```

Expected: build succeeds.

- [ ] **Step 3: Start app for manual verification**

Run:

```bash
npm run dev
```

Expected: Electron app opens with terminal route.

- [ ] **Step 4: Manually verify terminal behavior**

Check:

- preset `npm test` streams output
- preset `npm run build` streams output
- stopping a long-running command updates task status
- stdin writes a line to a running task
- disabling free command hides the input
- light/dark themes switch terminal appearance
- compact/expanded modes work
- task switching restores each task's output

- [ ] **Step 5: Final git status**

Run:

```bash
git status --short
```

Expected: only intentional terminal app files are changed.

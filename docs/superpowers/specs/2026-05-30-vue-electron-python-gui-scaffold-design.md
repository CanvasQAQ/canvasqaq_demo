# Vue Electron Python GUI Scaffold Design

## Summary

Build a desktop-first scaffold for turning existing Python-based scripts into polished GUI tools. The app uses Vue 3, Electron, TypeScript, and Element Plus. It targets macOS, Windows, and Linux desktop packaging.

The primary user is a non-technical colleague who should be able to choose files or folders, adjust safe options, run a task, watch progress, inspect results, and recover from friendly error messages. The primary developer is the script author, who should be able to copy a demo tool page, connect an existing Python script, and quickly customize the interface.

## Goals

- Wrap local Python scripts with product-quality desktop GUI pages.
- Support both short tasks and long-running data-processing tasks.
- Keep each tool page customizable instead of relying only on generated forms.
- Preserve existing Python investments and keep scripts runnable from the command line.
- Provide strong default UX for running, canceling, logging, progress, history, results, and exports.
- Document all task APIs and Python integration contracts so complex tools can start quickly.

## Non-Goals For The First Version

- Flask or another always-on local Python web service.
- Browser web deployment or mobile support.
- Plugin marketplace, multi-user permissions, cloud task queues, or complex DAG orchestration.
- Persistent Python worker pools.
- Auto-update flows.

## Recommended Architecture

Use a platform kernel with custom product pages:

- The app shell is a multi-tool desktop platform.
- Each tool is a dedicated Vue page that can look and behave like a small standalone product.
- Shared components and APIs cover common task controls, but custom pages can bypass those components and call lower-level APIs directly.
- Electron owns local orchestration, permissions, file dialogs, job workspaces, history, and process lifecycle.
- Python owns the tool-specific business logic, data processing, and shell command orchestration.

This avoids a local Flask service in the first version. Each task run is isolated in its own Python child process, which gives cleaner state, better cancellation, and simpler packaging.

## Project Structure

```text
apps/desktop/
  Electron + Vue + Element Plus desktop app

src/renderer/
  Vue pages, router, stores, shared UI components, tool pages

src/main/
  Electron main process, IPC handlers, TaskRunner, PythonProcessRunner,
  file dialogs, job workspace management, history, settings

tools/python/
  Python tool directories. Each tool has a run.py entrypoint, README,
  sample params, and optional requirements file.

docs/
  Task API documentation, Python tool contract, tool development guide,
  and example walkthroughs.
```

## Runtime Flow

Each execution creates a Job:

```text
User clicks Run
  -> renderer calls taskApi.start(toolId, params)
  -> main process creates a job workspace
  -> main process writes params.json
  -> main process starts the Python child process
  -> Python emits JSON Lines events to stdout
  -> main process parses events and forwards them to the renderer
  -> renderer displays progress, logs, results, and errors
  -> main process stores history after completion or failure
```

Example job workspace:

```text
userData/jobs/2026-05-30-001/
  params.json
  events.jsonl
  stdout.log
  stderr.log
  result.json
  artifacts/
```

## Task Runner Responsibilities

The Electron main process provides a `TaskRunner` with these responsibilities:

- Register available tools and their Python entrypoints.
- Start a task with typed parameters.
- Create one job directory per task run.
- Stream stdout and stderr.
- Parse JSON Lines task events.
- Forward events to the renderer through IPC.
- Cancel a running task.
- Enforce optional timeout limits.
- Save task history and job metadata.
- Convert technical failures into user-friendly error summaries.
- Preserve detailed logs for debugging.

If a Python script starts shell subprocesses, that Python script should manage them so cancellation can clean up the whole task as reliably as possible.

## Python Tool Contract

Each Python tool follows this shape:

```text
tools/python/folder_analyzer/
  run.py
  README.md
  sample.params.json
  requirements.txt
```

The entrypoint accepts explicit paths:

```text
python run.py --params /path/to/params.json --job-dir /path/to/job
```

`params.json` is written by Electron and contains user-selected inputs:

```json
{
  "inputDir": "/Users/example/data",
  "mode": "summary",
  "includeHidden": false
}
```

Python writes JSON Lines events to stdout:

```json
{"type":"log","level":"info","message":"Starting folder scan"}
{"type":"progress","percent":20,"message":"Reading files"}
{"type":"table","name":"Scan result","path":"artifacts/files.json"}
{"type":"artifact","name":"Report","path":"artifacts/report.xlsx"}
{"type":"done","message":"Completed"}
```

Structured failures use the same event stream:

```json
{
  "type": "error",
  "userMessage": "No supported data files were found in the selected folder.",
  "detail": "Expected .csv or .xlsx files in inputDir"
}
```

## Renderer Experience

The desktop UI uses a multi-tool layout:

```text
Sidebar
  Tool Center
  Run History
  Settings
  Documentation

Main Area
  Current tool's custom product page
```

Each tool page is encouraged to use a three-part layout:

- Header: tool name, short description, recent run status.
- Parameters: file picker, folder picker, text inputs, numeric inputs, switches, selects, and saved configurations.
- Run area: run and cancel controls, progress, live logs, result summary, tables, charts, artifacts, exports, and output-folder actions.

Shared components should include:

- `RunToolbar`
- `ProgressPanel`
- `LogViewer`
- `ResultPanel`
- `HistoryDrawer`
- `PathPicker`
- `SavedConfigSelect`

Custom tool pages can use these components or call `useTaskRunner()` directly.

## Error Handling

Errors should be shown in two layers:

- User message: a plain explanation and likely next action.
- Technical details: stack trace, stderr, command, job directory, and raw logs.

Example:

```text
User message:
No supported data files were found in the selected folder.

Technical details:
FileNotFoundError in tools/python/folder_analyzer/run.py.
See stderr.log for the full traceback.
```

## API Documentation Scope

The scaffold should include documentation for:

- Adding a new tool page.
- Registering a Python tool in Electron.
- Starting a task from Vue.
- Listening to task events.
- Canceling a task.
- Reading task history.
- Saving and loading run configurations.
- Writing Python scripts that comply with the event contract.
- Debugging a Python tool from the command line without the GUI.

Example frontend API:

```ts
const job = await taskApi.start('folder-analyzer', params)
taskApi.onEvent(job.id, event => {
  // update progress, logs, results, and errors
})
await taskApi.cancel(job.id)
const history = await taskApi.listHistory()
```

Example tool registration:

```ts
registerPythonTool({
  id: 'folder-analyzer',
  name: 'Folder Data Analyzer',
  script: 'tools/python/folder_analyzer/run.py',
  timeoutMs: 30 * 60 * 1000
})
```

## MVP Scope

The first version should include:

- Vue 3, Electron, TypeScript, Vite, and Element Plus scaffold.
- Electron desktop packaging direction for macOS, Windows, and Linux.
- Sidebar navigation for Tool Center, Run History, Settings, and Documentation.
- One complete demo tool for folder scanning and simulated processing.
- One blank custom tool template.
- Electron `TaskRunner`.
- Python child-process runner.
- JSON Lines event parsing.
- Run, cancel, timeout, and retry support.
- Live logs, progress, result artifacts, and output directory actions.
- Job workspaces under Electron user data.
- Task history.
- Saved run configurations.
- Documentation for task APIs, Python tool contract, and new tool development.

## Acceptance Criteria

- A new Python script can be connected by copying the demo tool and replacing the Python entrypoint.
- A non-technical user can select an input folder, set options, run a task, cancel it, and view results without seeing code.
- Long tasks stream progress and logs to the UI.
- Failed tasks show friendly error messages and retain detailed logs.
- Completed tasks expose result summaries and artifacts.
- Run history makes previous results traceable.
- Python tools remain runnable from the command line for debugging.


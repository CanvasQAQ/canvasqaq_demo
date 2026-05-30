# Terminal App Design

## Overview

Build a standalone terminal application page inside Script GUI Studio. The page is not a global panel across all tools. It gives users a VS Code-like terminal viewing experience for command tasks while keeping execution safer and simpler than a full PTY shell.

The first version uses an A+ approach:

- `xterm.js` for terminal-like rendering, ANSI colors, monospace output, scrolling, selection, and light/dark themes.
- Electron main-process `spawn` for command execution, real-time stdout/stderr streaming, stopping, and simple stdin writes.
- One command run creates one terminal task. Tasks do not share shell state.

This design intentionally avoids a full interactive shell session in v1. It does not promise support for `vim`, `top`, full-screen TUI programs, cursor-addressing interfaces, or commands that require a real TTY. The code should leave a clean runner boundary so a future PTY runner can be added without rewriting the renderer.

## User Experience

The terminal app appears as a normal route/page in the desktop app. It has a primary workspace area and a terminal dock at the bottom.

In compact mode:

- The dock sits at the bottom of the page and does not dominate the rest of the interface.
- The left side of the dock shows terminal tasks.
- The right side shows the selected task's output.
- The top command bar exposes preset commands and, when enabled, free command input.
- The bottom input sends one line to the running task's stdin.

In expanded mode:

- The terminal dock grows to become the main review surface.
- The task list remains visible.
- The selected task output receives most of the space for reviewing long logs.
- Users can collapse back to compact mode.

Each command execution becomes a task card with:

- title
- command label
- status: `running`, `succeeded`, `failed`, `stopped`
- start time
- optional end time
- exit code when available

## Command Modes

The page supports two command sources:

1. Preset commands.
2. Free command input.

Free command input is controlled by terminal settings. When disabled, the free command input is fully hidden from the UI. The main process must also enforce this setting and reject free command start requests. This avoids relying only on renderer-side visibility.

Preset commands are always represented by stable IDs. The renderer sends a preset ID to the main process, and the main process resolves it to a configured command. This keeps preset execution auditable and gives us a safe path for non-technical users.

## Lightweight Stdin

Running tasks may need simple user input, such as:

- `y` / `n`
- a numeric choice
- a short path
- a confirmation phrase

The selected running task exposes a "send input" field. Submitting writes the input to the child process stdin and appends a newline by default.

This is not a full interactive terminal. The input field is line-oriented and intended for occasional prompts from programs we cannot fully control.

## Architecture

Renderer additions:

- `TerminalAppView.vue`: route-level terminal app page.
- `TerminalDock.vue`: compact/expanded terminal container.
- `TerminalTaskList.vue`: task list and status display.
- `TerminalPane.vue`: `xterm.js` renderer for task output.
- `TerminalCommandBar.vue`: preset commands, optional free command input, run and stop controls.
- `TerminalThemeSettings.vue`: light/dark theme and free command toggle.
- `terminal-api.ts`: renderer wrapper around preload terminal APIs.
- `terminal-store.ts`: Pinia state for tasks, selected task, output chunks, and settings.
- `terminal.ts`: renderer-facing terminal types.

Main-process additions:

- `terminal-types.ts`: terminal task, event, settings, and preset command types.
- `terminal-store.ts`: task metadata, settings, and log-file persistence.
- `terminal-runner.ts`: starts child processes, streams output, stops processes, writes stdin.
- `terminal-ipc.ts`: IPC handlers and event forwarding.

Preload additions:

- Expose `window.scriptGui.terminal` APIs for listing presets, reading settings, updating settings, starting tasks, stopping tasks, writing stdin, listing history, and subscribing to events.

## Data Flow

Starting a preset command:

1. User clicks a preset command.
2. Renderer calls `terminal.startPreset(presetId, options)`.
3. Main process resolves the preset command.
4. Terminal store creates a task and log file.
5. Terminal runner starts the process with `spawn`.
6. stdout/stderr chunks are written to the log file and sent to the renderer as events.
7. Renderer appends output to `xterm.js` and updates task status.
8. When the process exits, main process updates task metadata and sends a final status event.

Starting a free command:

1. Renderer checks current settings. If disabled, no free command UI is shown.
2. If enabled, renderer calls `terminal.startCommand(command, options)`.
3. Main process checks settings again. If disabled, it rejects the request.
4. The task then follows the same lifecycle as a preset command.

Writing stdin:

1. User submits text in the input field.
2. Renderer calls `terminal.writeInput(taskId, text)`.
3. Main process writes `text + "\n"` to the child process stdin when the task is running.
4. If the task is not running, the request fails with a user-readable error.

## Output Handling

The main process writes full output to a task log file. The renderer keeps a bounded in-memory buffer and renders output through `xterm.js`.

The renderer should be able to handle large output without freezing the app:

- Batch rapid chunks before writing to the terminal instance.
- Keep metadata and task list updates lightweight.
- Let `xterm.js` manage scrollback.
- Preserve the full log file in the task workspace for later review.

The first version should support ANSI color sequences from command output. It should not attempt to perfectly emulate TTY cursor addressing or full-screen terminal apps.

## Settings

Terminal settings include:

- `theme`: `light` or `dark`
- `allowFreeCommand`: boolean
- default working directory

Settings persist locally through the main-process terminal store.

When `allowFreeCommand` is false:

- Free command input is hidden.
- The main process rejects free command starts.
- Preset command execution remains available.

## Error Handling

User-facing errors should appear in both the task status and terminal output when relevant:

- command not found
- invalid working directory
- permission denied
- task already stopped
- stdin write attempted for a non-running task
- free command disabled

Technical details should be logged to the task log or metadata file.

## Preset Commands

The demo should include a small set of preset commands that work in this repository:

- Run tests: `npm test`
- Build app: `npm run build`
- Run chart reader Python sample: `python3 tools/python/chart_reader/run.py --params tools/python/chart_reader/sample.params.json --job-dir <generated job dir>`

Preset commands should be defined in the main process, not hard-coded only in the renderer.

## Acceptance Criteria

- The app has a terminal route reachable from the sidebar and tool center.
- Users can start preset command tasks.
- Users can optionally start free command tasks when settings allow it.
- Disabling free command hides the input and makes the main process reject free command requests.
- Each command run creates one task in the left task list.
- Selecting a task shows its output in an `xterm.js` terminal pane.
- stdout and stderr appear in real time.
- ANSI colors render in the terminal pane.
- Users can stop a running task.
- Users can send one line of stdin to a running task.
- Compact and expanded terminal dock modes work.
- Light and dark terminal themes work.
- Full output is written to a log file.
- Tests cover the main-process runner, store, IPC permission behavior, and basic renderer store behavior.

## Out of Scope for v1

- Full PTY support.
- Persistent shell sessions.
- Shared `cd` state across commands.
- Full-screen TUI support.
- Split panes.
- Remote terminals.
- Cloud command execution.
- User permissions or team policy management.

# Tool Development Guide

## Add A New Tool

1. Copy `tools/python/blank_tool` to `tools/python/my_tool`.
2. Keep the `run.py --params ... --job-dir ...` entrypoint contract.
3. Copy `src/renderer/views/BlankToolTemplateView.vue` to a new custom Vue view.
4. Add a route in `src/renderer/router.ts`.
5. Register the tool in `src/main/tasks/default-tools.ts`.
6. Add tool-specific docs or examples beside the Python script.

## Register The Tool

```ts
registry.register({
  id: 'my-tool',
  name: 'My Tool',
  description: 'Short user-facing description.',
  script: join(appRoot, 'tools/python/my_tool/run.py'),
  timeoutMs: 30 * 60 * 1000
})
```

## Start From A Vue Page

```ts
await store.start('my-tool', {
  inputDir: '/Users/example/data',
  mode: 'summary'
})
```

Use shared components such as `RunToolbar`, `ProgressPanel`, `LogViewer`, `ResultPanel`, and `PathPicker` for standard pages. Use `taskApi` directly when a page needs custom behavior.

For chart pages, emit a `chart` event from Python:

```json
{"type":"chart","title":"Monthly Sales","labels":["Jan","Feb"],"values":[120,180]}
```

Then render it with `SimpleBarChart` or a custom chart component.

## Debug Without GUI

```bash
mkdir -p /tmp/my-tool-job
python3 tools/python/my_tool/run.py --params tools/python/my_tool/sample.params.json --job-dir /tmp/my-tool-job
```

Inspect:

- `/tmp/my-tool-job/stdout.log`
- `/tmp/my-tool-job/stderr.log`
- `/tmp/my-tool-job/result.json`
- `/tmp/my-tool-job/artifacts/`

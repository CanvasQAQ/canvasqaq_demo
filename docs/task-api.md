# Task API

The renderer talks to Electron through `window.scriptGui`, wrapped by `src/renderer/api/task-api.ts`.

## List Tools

```ts
const tools = await taskApi.listTools()
```

Each tool has `id`, `name`, `description`, `script`, and `timeoutMs`.

## Start A Task

```ts
const job = await taskApi.start('folder-analyzer', {
  inputDir: '/Users/example/data',
  includeHidden: false
})
```

`start()` returns as soon as Electron creates the job and launches Python. The job status is usually `running`.

## Listen To Events

```ts
const unsubscribe = taskApi.onEvent((event) => {
  if (event.type === 'progress') {
    console.log(event.percent, event.message)
  }
})
```

Events include `log`, `progress`, `artifact`, `table`, `chart`, `result`, `done`, and `error`.

Chart events can be rendered directly by Vue pages:

```ts
if (event.type === 'chart') {
  console.log(event.title, event.labels, event.values)
}
```

## Cancel A Task

```ts
const cancelledJob = await taskApi.cancel(job.id)
```

Cancellation terminates the active Python child process and stores the job as `cancelled`.

## Load History

```ts
const history = await taskApi.listHistory()
```

History records are saved under Electron `userData/jobs/history.json`.

## Select A Path

```ts
const inputDir = await taskApi.selectPath({ kind: 'directory' })
const inputFile = await taskApi.selectPath({ kind: 'file' })
```

Use this for safe native file and folder selection.

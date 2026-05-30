# 任务 API

前端通过 `src/renderer/api/task-api.ts` 调用 Electron 暴露的 `window.scriptGui`。普通工具页面推荐使用 `useTaskStore()`；复杂页面可以直接使用 `taskApi`。

## 列出工具

```ts
const tools = await taskApi.listTools()
```

每个工具包含：

```ts
{
  id: string
  name: string
  description: string
  script: string
  timeoutMs: number
}
```

## 启动任务

```ts
const job = await taskApi.start('chart-reader', {
  inputFile: 'tools/python/chart_reader/test_data/cell_viability_assay.csv'
})
```

`start()` 会在 Electron 创建 job 并启动 Python 后返回。任务事件通过 `onEvent()` 持续推送。

## 监听任务事件

```ts
const unsubscribe = taskApi.onEvent((event) => {
  if (event.type === 'progress') {
    console.log(event.percent, event.message)
  }
})
```

不用监听时调用：

```ts
unsubscribe()
```

## 取消任务

```ts
const cancelledJob = await taskApi.cancel(job.id)
```

取消会终止当前 Python 子进程，并把 job 状态记录为 `cancelled`。

## 读取历史记录

```ts
const history = await taskApi.listHistory()
```

历史记录保存在 Electron `userData/jobs/history.json`。

## 选择文件或文件夹

```ts
const inputDir = await taskApi.selectPath({ kind: 'directory' })
const inputFile = await taskApi.selectPath({ kind: 'file' })
```

在 Electron 中会打开原生选择窗口。浏览器预览模式下这个 API 返回 `null`。

## 常见事件类型

```ts
event.type === 'log'
event.type === 'progress'
event.type === 'artifact'
event.type === 'table'
event.type === 'chart'
event.type === 'boxplot'
event.type === 'line-chart'
event.type === 'pie-chart'
event.type === 'pivot-table'
event.type === 'result'
event.type === 'done'
event.type === 'error'
```

科研图表示例：

```ts
if (event.type === 'boxplot') {
  console.log(event.title, event.groups)
}

if (event.type === 'line-chart') {
  console.log(event.xLabels, event.series)
}

if (event.type === 'pie-chart') {
  console.log(event.slices)
}

if (event.type === 'pivot-table') {
  console.log(event.rows, event.columns, event.values)
}
```


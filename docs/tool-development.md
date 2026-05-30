# 新增工具开发指南

这份文档说明如何把一个新的 Python 脚本接入 GUI。

## 推荐流程

1. 复制 Python 模板。
2. 让 Python 脚本先能在命令行独立跑通。
3. 复制一个 Vue 工具页面。
4. 注册工具和路由。
5. 在页面中调用任务 API。
6. 运行测试和构建。

## 复制 Python 模板

```bash
cp -R tools/python/blank_tool tools/python/my_tool
```

保留入口形式：

```bash
python3 run.py --params sample.params.json --job-dir /tmp/my-tool-job
```

## 注册工具

修改：

```text
src/main/tasks/default-tools.ts
```

示例：

```ts
registry.register({
  id: 'my-tool',
  name: '我的工具',
  description: '给使用者看的简短说明。',
  script: join(appRoot, 'tools/python/my_tool/run.py'),
  timeoutMs: 30 * 60 * 1000
})
```

## 添加前端页面

可以复制：

```text
src/renderer/views/BlankToolTemplateView.vue
```

或参考：

```text
src/renderer/views/FolderAnalyzerView.vue
src/renderer/views/ChartReaderView.vue
```

然后在路由中注册：

```text
src/renderer/router.ts
```

并在工具中心跳转逻辑中添加工具 ID 到路由的映射：

```text
src/renderer/views/ToolCenterView.vue
```

## 从 Vue 页面启动任务

标准页面可以使用 `useTaskStore()`：

```ts
await store.start('my-tool', {
  inputDir: '/Users/example/data',
  mode: 'summary'
})
```

复杂页面可以直接使用 `taskApi`。

## 常用组件

- `RunToolbar`：运行、取消、重跑
- `ProgressPanel`：进度条和状态文字
- `LogViewer`：实时日志
- `ResultPanel`：结果文件和产物
- `PathPicker`：文件/文件夹选择
- `ResearchChartsPanel`：科研图表面板

## 科研图表示例

参考：

```text
tools/python/chart_reader/
src/renderer/views/ChartReaderView.vue
src/renderer/components/ResearchChartsPanel.vue
```

Python 输出这些事件：

- `boxplot`
- `line-chart`
- `pie-chart`
- `pivot-table`

前端通过任务事件直接渲染。

## 验证

```bash
npm test
npm run build
```

再手动运行 Python：

```bash
mkdir -p /tmp/my-tool-job
python3 tools/python/my_tool/run.py \
  --params tools/python/my_tool/sample.params.json \
  --job-dir /tmp/my-tool-job
```

如果三者都通过，再回到 Electron 页面做一次完整点击验证。


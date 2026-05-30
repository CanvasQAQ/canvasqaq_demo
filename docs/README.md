# 项目文档索引

这里的文档面向项目维护者和脚本开发者，主要说明如何运行、调试、扩展示例工具，以及 Python 和 Electron/Vue 之间如何通信。

## 建议阅读顺序

1. [运行与调试](run-and-debug.md)
2. [Python 工具契约](python-tool-contract.md)
3. [任务 API](task-api.md)
4. [新增工具开发指南](tool-development.md)
5. [打包与分发](packaging.md)

## 当前示例工具

### 文件夹数据分析

位置：

```text
tools/python/folder_analyzer/
src/renderer/views/FolderAnalyzerView.vue
```

用途：展示如何选择文件夹、启动 Python、读取日志、展示结果产物。

### 科研数据图表示例

位置：

```text
tools/python/chart_reader/
src/renderer/views/ChartReaderView.vue
src/renderer/components/ResearchChartsPanel.vue
```

用途：展示 Python 如何读取 CSV 并输出科研图表事件，前端如何渲染箱线图、折线图、扇形图和 pivot 表。

### 空白工具模板

位置：

```text
tools/python/blank_tool/
src/renderer/views/BlankToolTemplateView.vue
```

用途：新增工具时优先复制这个模板。

## 设计原则

- Python 脚本必须能脱离 GUI 独立运行，方便调试。
- Electron 主进程只负责任务编排、进程管理、文件选择和历史记录。
- Vue 页面可以高度定制，不强制所有工具都用同一种表单。
- 每次任务运行都有独立 job 目录，保留参数、日志、结果和产物。
- 给非技术用户看的错误提示要友好，详细 traceback 和 stderr 留给开发者。

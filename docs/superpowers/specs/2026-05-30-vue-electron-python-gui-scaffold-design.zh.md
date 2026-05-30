# Vue Electron Python GUI 脚手架设计说明

## 概要

这个项目要做一个桌面端优先的脚手架，用来把已有的 Python 脚本包装成更像产品的 GUI 工具。技术栈采用 Vue 3、Electron、TypeScript 和 Element Plus，目标支持 macOS、Windows、Linux 桌面应用打包。

主要使用者是不懂代码的同事。他们应该能通过界面选择文件或文件夹、调整参数、运行任务、查看进度、看到结果，并在出错时得到能理解的提示。主要开发者是脚本作者，也就是你自己。你应该能复制一个示例工具页，接上已有 Python 脚本，然后按具体脚本需求快速定制界面。

## 目标

- 把本地 Python 脚本包装成具有产品体验的桌面 GUI 页面。
- 同时支持短任务和长时间运行的数据处理任务。
- 每个工具页面允许高度定制，不依赖单一的配置表单生成模式。
- 保留已有 Python 脚本资产，并让脚本脱离 GUI 后仍可在命令行调试。
- 默认提供运行、取消、日志、进度、历史、结果展示、导出等基础体验。
- 完整记录任务 API 和 Python 接入契约，方便后续复杂工具快速启动。

## 第一版不做什么

- 不引入 Flask 或其他常驻 Python 本地服务。
- 不做 Web 端部署和移动端适配。
- 不做插件市场、多用户权限、云端任务队列或复杂任务编排。
- 不做常驻 Python worker 池。
- 不做自动更新流程。

## 推荐架构

采用“平台内核 + 定制工具页”的结构：

- 应用整体是一个多工具桌面平台。
- 每个工具是一个独立 Vue 页面，可以做得像一个小型独立产品。
- 公共组件和 API 覆盖通用任务能力，但复杂页面可以绕过公共组件，直接调用底层任务 API。
- Electron 负责本地编排、权限边界、文件选择、任务目录、历史记录和进程生命周期。
- Python 负责每个工具的业务逻辑、数据处理和 shell 命令调度。

第一版不采用本地 Flask 服务。每次任务运行都启动一个独立 Python 子进程，这样状态更干净，取消任务更容易，打包和排错也更简单。

## 项目结构

```text
apps/desktop/
  Electron + Vue + Element Plus 桌面应用

src/renderer/
  Vue 页面、路由、状态管理、公共 UI 组件、工具页面

src/main/
  Electron 主进程、IPC、TaskRunner、PythonProcessRunner、
  文件选择、任务目录管理、历史记录、设置

tools/python/
  Python 工具目录。每个工具包含 run.py 入口、README、
  示例参数，以及可选 requirements 文件。

docs/
  任务 API、Python 工具契约、工具开发指南和示例说明。
```

## 任务运行流程

每次执行都会创建一个独立 Job：

```text
用户点击运行
  -> 前端调用 taskApi.start(toolId, params)
  -> 主进程创建 job 工作目录
  -> 主进程写入 params.json
  -> 主进程启动 Python 子进程
  -> Python 通过 stdout 输出 JSON Lines 事件
  -> 主进程解析事件并转发给前端
  -> 前端展示进度、日志、结果和错误
  -> 任务结束或失败后，主进程保存历史记录
```

示例 job 工作目录：

```text
userData/jobs/2026-05-30-001/
  params.json
  events.jsonl
  stdout.log
  stderr.log
  result.json
  artifacts/
```

## TaskRunner 职责

Electron 主进程提供统一的 `TaskRunner`，负责：

- 注册可用工具和对应的 Python 入口。
- 使用结构化参数启动任务。
- 为每次运行创建独立 job 目录。
- 实时读取 stdout 和 stderr。
- 解析 JSON Lines 任务事件。
- 通过 IPC 把事件转发给前端。
- 取消正在运行的任务。
- 执行可选的超时限制。
- 保存任务历史和 job 元数据。
- 把技术错误转换成用户能理解的错误摘要。
- 保留详细日志，方便开发者排查。

如果 Python 脚本内部又启动 shell 子命令，Python 侧应尽量管理这些子命令，确保取消任务时能可靠清理整个任务链路。

## Python 工具契约

每个 Python 工具建议采用固定结构：

```text
tools/python/folder_analyzer/
  run.py
  README.md
  sample.params.json
  requirements.txt
```

工具入口接收显式参数路径：

```text
python run.py --params /path/to/params.json --job-dir /path/to/job
```

`params.json` 由 Electron 写入，保存用户在界面上选择的输入：

```json
{
  "inputDir": "/Users/example/data",
  "mode": "summary",
  "includeHidden": false
}
```

Python 通过 stdout 输出 JSON Lines 事件：

```json
{"type":"log","level":"info","message":"开始扫描文件夹"}
{"type":"progress","percent":20,"message":"正在读取文件"}
{"type":"table","name":"扫描结果","path":"artifacts/files.json"}
{"type":"artifact","name":"结果报表","path":"artifacts/report.xlsx"}
{"type":"done","message":"处理完成"}
```

失败也通过结构化事件表达：

```json
{
  "type": "error",
  "userMessage": "所选文件夹中没有找到可处理的数据文件。",
  "detail": "Expected .csv or .xlsx files in inputDir"
}
```

## 前端体验

桌面应用使用多工具布局：

```text
侧边栏
  工具中心
  运行历史
  设置
  文档入口

主区域
  当前工具的定制产品页面
```

每个工具页面建议采用三段式：

- 顶部：工具名称、简短说明、最近运行状态。
- 参数区：文件选择、文件夹选择、文本输入、数字输入、开关、下拉框、保存的运行配置。
- 运行区：运行和取消按钮、进度、实时日志、结果摘要、表格、图表、产物文件、导出和打开输出目录。

建议提供这些公共组件：

- `RunToolbar`
- `ProgressPanel`
- `LogViewer`
- `ResultPanel`
- `HistoryDrawer`
- `PathPicker`
- `SavedConfigSelect`

普通工具页可以直接组合这些组件；复杂工具页可以只调用 `useTaskRunner()`，完全自定义界面。

## 错误处理

错误提示分成两层：

- 用户提示：用普通语言说明发生了什么，以及下一步怎么做。
- 技术详情：堆栈、stderr、执行命令、job 目录、原始日志。

示例：

```text
用户提示：
所选文件夹中没有找到可处理的数据文件。

技术详情：
FileNotFoundError in tools/python/folder_analyzer/run.py.
See stderr.log for the full traceback.
```

## 文档范围

脚手架需要包含以下文档：

- 如何新增一个工具页面。
- 如何在 Electron 中注册 Python 工具。
- 如何从 Vue 启动任务。
- 如何监听任务事件。
- 如何取消任务。
- 如何读取任务历史。
- 如何保存和加载运行配置。
- Python 脚本如何遵守事件契约。
- 如何脱离 GUI，在命令行调试 Python 工具。

前端 API 示例：

```ts
const job = await taskApi.start('folder-analyzer', params)
taskApi.onEvent(job.id, event => {
  // 更新进度、日志、结果和错误
})
await taskApi.cancel(job.id)
const history = await taskApi.listHistory()
```

工具注册示例：

```ts
registerPythonTool({
  id: 'folder-analyzer',
  name: '文件夹数据分析',
  script: 'tools/python/folder_analyzer/run.py',
  timeoutMs: 30 * 60 * 1000
})
```

## MVP 范围

第一版应包含：

- Vue 3、Electron、TypeScript、Vite、Element Plus 脚手架。
- macOS、Windows、Linux 桌面打包方向。
- 工具中心、运行历史、设置、文档入口侧边栏。
- 一个完整示例工具：文件夹扫描和模拟处理。
- 一个空白自定义工具模板。
- Electron `TaskRunner`。
- Python 子进程执行器。
- JSON Lines 事件解析。
- 运行、取消、超时、重跑能力。
- 实时日志、进度、结果产物、打开输出目录。
- Electron userData 下的 job 工作目录。
- 任务历史。
- 运行配置保存。
- 任务 API、Python 工具契约、新工具开发文档。

## 验收标准

- 新 Python 脚本可以通过复制 demo 工具并替换 Python 入口接入。
- 非技术用户可以选择输入文件夹、设置参数、运行任务、取消任务、查看结果，不需要看到代码。
- 长任务可以实时输出进度和日志。
- 失败任务能展示友好的错误提示，并保留详细日志。
- 完成任务后能看到结果摘要和产物文件。
- 运行历史能追踪之前的结果。
- Python 工具可以脱离 GUI 在命令行运行，方便调试。


# Script GUI Studio

一个基于 **Vue 3 + Electron + Element Plus + Python** 的桌面端脚手架，用来把已有 Python 脚本包装成给非技术同事使用的 GUI 工具。

项目当前的核心思路是：Electron/Vue 负责界面、文件选择、任务进度、日志、历史记录和结果展示；Python 负责真实的数据处理、文件读取和 shell 调度。每次运行工具时，Electron 会启动一个独立 Python 子进程，Python 通过 JSON Lines 输出进度、日志、图表和结果事件。

## 当前能力

- 多工具桌面应用壳：工具中心、运行历史、设置、文档入口
- Python 子进程任务执行：运行、取消、超时、日志、历史记录
- 文件/文件夹选择
- 任务事件协议：日志、进度、产物、结果、错误、表格、图表
- 示例工具：
  - 文件夹数据分析：扫描文件夹并生成文件清单
  - 科研数据图表示例：读取实验 CSV，绘制箱线图、折线图、扇形图、pivot 表
  - 空白工具模板：复制后接入新的 Python 脚本

## 环境要求

- Node.js 20+，推荐 22+
- npm
- Python 3.9+
- macOS / Windows / Linux 桌面环境

## 安装依赖

```bash
npm install
```

如果安装时遇到网络问题，通常是 npm registry 访问失败。可以先确认本机网络、代理或 npm registry 设置。

## 启动桌面应用

```bash
npm run dev
```

这个命令会同时启动：

- Vite 前端开发服务：`http://127.0.0.1:5173`
- Electron 桌面窗口

正常情况下你主要使用 Electron 窗口。浏览器页面也能预览大部分界面，项目内置了浏览器 fallback 数据，方便不启动 Electron 时检查页面布局。

## 只预览前端页面

```bash
npx vite --host 127.0.0.1
```

然后打开：

```text
http://127.0.0.1:5173
```

浏览器预览模式不会真正调用 Python，只会使用模拟任务事件。要验证真实 Python 任务，请使用 `npm run dev` 打开 Electron，或直接运行 Python 示例命令。

## 构建

```bash
npm run build
```

构建会执行：

- Vue/TypeScript 类型检查
- Vite 前端构建
- Electron 主进程 TypeScript 构建

## 生成可运行包 / 安装包

项目使用 `electron-builder` 生成最终产物，输出目录为 `release/`。

生成当前平台的免安装目录包：

```bash
npm run pack:dir
```

生成 Linux x64 AppImage：

```bash
npm run dist:linux
```

生成 macOS 安装包：

```bash
npm run dist:mac
```

macOS 会生成：

- `.dmg`：最常见的 macOS 分发格式，用户打开后拖到 Applications。
- `.zip`：压缩后的 `.app`，适合内部传递或自动更新场景。

一次性尝试生成 macOS + Linux：

```bash
npm run dist:all
```

注意：跨平台打包会受当前操作系统限制。macOS 上生成 `.dmg` 最稳；Linux AppImage 通常建议在 Linux 环境或 CI 中生成。如果本机生成失败，可以把同样命令放到 Linux CI 里跑。

## 测试

```bash
npm test
```

当前测试覆盖：

- JSON Lines 任务事件解析
- Job 工作目录与历史记录
- Python 子进程执行与取消
- TaskRunner 编排逻辑

## 手动运行 Python 示例

文件夹分析：

```bash
mkdir -p /tmp/script-gui-folder-analyzer
python3 tools/python/folder_analyzer/run.py \
  --params tools/python/folder_analyzer/sample.params.json \
  --job-dir /tmp/script-gui-folder-analyzer
```

科研图表示例：

```bash
mkdir -p /tmp/script-gui-chart-reader
python3 tools/python/chart_reader/run.py \
  --params tools/python/chart_reader/sample.params.json \
  --job-dir /tmp/script-gui-chart-reader
```

运行后查看：

```text
/tmp/script-gui-chart-reader/result.json
/tmp/script-gui-chart-reader/artifacts/
```

## 目录结构

```text
src/main/
  Electron 主进程、IPC、任务调度、Python 子进程执行、历史记录

src/renderer/
  Vue 前端页面、通用组件、任务 API 包装、状态管理

tools/python/
  Python 示例工具和空白模板

docs/
  项目文档、任务 API、Python 工具契约、新工具开发指南

tests/
  主进程和任务执行相关测试
```

## 常用文档

- [文档索引](docs/README.md)
- [运行与调试](docs/run-and-debug.md)
- [任务 API](docs/task-api.md)
- [Python 工具契约](docs/python-tool-contract.md)
- [新增工具开发指南](docs/tool-development.md)

## 推荐新增工具流程

1. 复制 `tools/python/blank_tool` 为新的 Python 工具目录。
2. 保留 `run.py --params ... --job-dir ...` 入口形式。
3. 复制一个 Vue 页面作为新工具页面。
4. 在 `src/renderer/router.ts` 添加路由。
5. 在 `src/main/tasks/default-tools.ts` 注册工具。
6. 使用 `npm test` 和 `npm run build` 验证。

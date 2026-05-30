# 运行与调试

## 安装依赖

```bash
npm install
```

## 启动 Electron 桌面应用

```bash
npm run dev
```

这个命令会启动 Vite，然后打开 Electron 窗口。真实 Python 工具运行应该优先在 Electron 中验证，因为浏览器环境没有 Electron 主进程和本地文件系统能力。

## 只启动前端预览

```bash
npx vite --host 127.0.0.1
```

浏览器预览使用 `src/renderer/api/task-api.ts` 里的 fallback 数据。它适合检查布局和前端交互，不适合验证真实 Python 执行。

## 构建检查

```bash
npm run build
```

构建成功说明前端、主进程 TypeScript 和 Vite 打包都能通过。

## 生成最终产物

最终可分发产物由 `electron-builder` 生成，输出到：

```text
release/
```

### 免安装目录包

```bash
npm run pack:dir
```

这个命令会生成一个未压缩的应用目录，适合本机快速检查打包后的文件结构。

### Linux AppImage

```bash
npm run dist:linux
```

默认生成 Linux x64 AppImage。目标产物类似：

```text
release/Script GUI Studio-0.1.0-x86_64.AppImage
```

Linux 用户通常可以：

```bash
chmod +x "Script GUI Studio-0.1.0-x86_64.AppImage"
./"Script GUI Studio-0.1.0-x86_64.AppImage"
```

### macOS DMG / ZIP

```bash
npm run dist:mac
```

目标产物通常包括：

```text
release/Script GUI Studio-0.1.0-arm64.dmg
release/Script GUI Studio-0.1.0-arm64-mac.zip
```

`.dmg` 是 macOS 上最常见的分发形式；用户打开后把 app 拖进 Applications。`.zip` 是压缩后的 `.app`，适合内部传递或后续自动更新。

当前配置跳过 macOS 签名，没有 Apple Developer ID 签名和 notarization。内部测试可以先用；如果要发给更多 macOS 用户，后续需要补正式签名和公证流程。

## 单元测试

```bash
npm test
```

如果只想跑某一组测试：

```bash
npm test -- tests/main/tasks/jsonl.test.ts
```

## 直接调试 Python 工具

建议每个 Python 工具都先能命令行跑通，再接 GUI。

```bash
mkdir -p /tmp/script-gui-chart-reader
python3 tools/python/chart_reader/run.py \
  --params tools/python/chart_reader/sample.params.json \
  --job-dir /tmp/script-gui-chart-reader
```

检查输出目录：

```text
/tmp/script-gui-chart-reader/result.json
/tmp/script-gui-chart-reader/artifacts/
```

如果 Python 脚本输出的 JSON Lines 事件格式错误，Electron 会把它当作普通日志或 warning 处理。

## 常见问题

### npm install 网络失败

确认 npm registry、代理和本机网络。依赖安装需要访问 npm registry。

### 浏览器页面能打开，但工具列表或任务不是真实数据

这是正常的。浏览器预览模式使用 fallback 数据，不会真正调用 Python。真实任务请用 Electron。

### Python 任务失败但界面只显示简单错误

查看 job 目录里的：

```text
stderr.log
stdout.log
events.jsonl
exit.json
```

这些文件保留了更完整的技术细节。

### 长任务需要取消

前端调用 `taskApi.cancel(job.id)`，Electron 会终止对应 Python 子进程。若 Python 自己又启动 shell 子命令，应在 Python 侧管理这些子命令，保证取消时一起清理。

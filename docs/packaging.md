# 打包与分发

项目使用 `electron-builder` 生成可运行包和安装包。

官方目标格式中，Linux 支持 AppImage、snap、deb、rpm 等；本项目当前只配置 AppImage。macOS 常见分发格式是 DMG，本项目同时生成 ZIP。

## 命令

```bash
npm run pack:dir
npm run dist:linux
npm run dist:linux:arm64
npm run dist:mac
npm run dist:all
```

## 输出目录

```text
release/
```

`release/` 是生成产物目录，不进入 git。

## Linux

当前目标：

```text
AppImage
```

推荐在 Linux x64 机器或 CI 中运行：

```bash
npm ci
npm run dist:linux
```

如果要生成 Linux ARM64 版本：

```bash
npm run dist:linux:arm64
```

运行 AppImage：

```bash
chmod +x "Script GUI Studio-0.1.0-x86_64.AppImage"
./"Script GUI Studio-0.1.0-x86_64.AppImage"
```

## macOS

当前目标：

```text
dmg
zip
```

推荐在 macOS 机器上运行：

```bash
npm ci
npm run dist:mac
```

`.dmg` 适合给普通用户安装，`.zip` 适合内部传递或后续自动更新。

## Python 工具资源

打包配置会把这些目录作为额外资源放进应用：

```text
tools/python/
docs/*.md
```

Electron 主进程在打包后会通过 `process.resourcesPath` 定位 Python 工具脚本。

## macOS 签名说明

当前配置：

```json
"identity": null
```

这表示跳过 macOS 签名，适合本机和内部 demo 阶段先产出可运行包。正式分发给更多 macOS 用户时，建议补：

- Apple Developer ID
- code signing
- notarization

否则用户可能看到 Gatekeeper 安全提示，或需要手动允许打开。

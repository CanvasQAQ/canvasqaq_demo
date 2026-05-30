import { app } from 'electron'
import { join } from 'node:path'
import { ToolRegistry } from './tool-registry'

export function createDefaultToolRegistry(): ToolRegistry {
  const registry = new ToolRegistry()
  const appRoot = app.isPackaged ? process.resourcesPath : process.cwd()

  registry.register({
    id: 'folder-analyzer',
    name: '文件夹数据分析',
    description: '扫描文件夹，统计文件信息，并生成结果产物。',
    script: join(appRoot, 'tools/python/folder_analyzer/run.py'),
    timeoutMs: 30 * 60 * 1000
  })

  registry.register({
    id: 'chart-reader',
    name: '科研图表示例',
    description: '读取实验 CSV，绘制箱线图、折线图、扇形图和 pivot 表。',
    script: join(appRoot, 'tools/python/chart_reader/run.py'),
    timeoutMs: 10 * 60 * 1000
  })

  registry.register({
    id: 'blank-tool-template',
    name: '空白工具模板',
    description: '复制这个工具结构来接入新的 Python 脚本。',
    script: join(appRoot, 'tools/python/blank_tool/run.py'),
    timeoutMs: 10 * 60 * 1000
  })

  return registry
}

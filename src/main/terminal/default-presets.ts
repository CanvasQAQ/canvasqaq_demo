import { app } from 'electron'
import { join } from 'node:path'
import type { TerminalPresetCommand } from './types'

export function createDefaultTerminalPresets(): TerminalPresetCommand[] {
  const appRoot = app.isPackaged ? process.resourcesPath : process.cwd()

  return [
    {
      id: 'npm-test',
      title: '运行测试',
      description: '执行 npm test，检查当前项目测试。',
      command: 'npm',
      args: ['test'],
      cwd: appRoot
    },
    {
      id: 'npm-build',
      title: '构建应用',
      description: '执行 npm run build，验证前端和主进程构建。',
      command: 'npm',
      args: ['run', 'build'],
      cwd: appRoot
    },
    {
      id: 'chart-reader-sample',
      title: '运行图表示例',
      description: '运行科研图表示例 Python 脚本。',
      command: 'python3',
      args: [
        join(appRoot, 'tools/python/chart_reader/run.py'),
        '--params',
        join(appRoot, 'tools/python/chart_reader/sample.params.json')
      ],
      cwd: appRoot
    },
    {
      id: 'terminal-rich-output-demo',
      title: 'Rich 输出测试',
      description: '测试 ANSI 色彩、进度条、表格、stderr 和大量实时输出。',
      command: 'node',
      args: [join(appRoot, 'scripts/terminal-rich-output-demo.js')],
      cwd: appRoot
    },
    {
      id: 'terminal-stdin-demo',
      title: '等待输入测试',
      description: '测试运行中向程序发送 y、编号、标签等简单输入。',
      command: 'node',
      args: [join(appRoot, 'scripts/terminal-stdin-demo.js')],
      cwd: appRoot
    }
  ]
}

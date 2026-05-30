import type { JobRecord, PythonToolDefinition, TaskEvent } from '../types/task'

interface SelectPathOptions {
  kind: 'file' | 'directory'
}

interface ScriptGuiBridge {
  listTools: () => Promise<PythonToolDefinition[]>
  listHistory: () => Promise<JobRecord[]>
  startTask: (toolId: string, params: Record<string, unknown>) => Promise<JobRecord>
  cancelTask: (jobId: string) => Promise<JobRecord>
  selectPath: (options: SelectPathOptions) => Promise<string | null>
  onTaskEvent: (handler: (event: TaskEvent) => void) => () => void
}

declare global {
  interface Window {
    scriptGui?: ScriptGuiBridge
  }
}

const listeners = new Set<(event: TaskEvent) => void>()
const browserFallbackBridge: ScriptGuiBridge = {
  listTools: async () => [
    {
      id: 'folder-analyzer',
      name: '文件夹数据分析',
      description: '扫描文件夹，统计文件信息，并生成结果产物。',
      script: 'tools/python/folder_analyzer/run.py',
      timeoutMs: 30 * 60 * 1000
    },
    {
      id: 'chart-reader',
      name: 'CSV 图表示例',
      description: '读取测试 CSV 文件，并在前端绘制柱状图。',
      script: 'tools/python/chart_reader/run.py',
      timeoutMs: 10 * 60 * 1000
    },
    {
      id: 'blank-tool-template',
      name: '空白工具模板',
      description: '复制这个工具结构来接入新的 Python 脚本。',
      script: 'tools/python/blank_tool/run.py',
      timeoutMs: 10 * 60 * 1000
    }
  ],
  listHistory: async () => [],
  startTask: async (toolId, _params) => {
    const job: JobRecord = {
      id: `browser-job-${Date.now()}`,
      toolId,
      toolName: toolId,
      status: 'running',
      paramsPath: '',
      jobDir: '',
      startedAt: new Date().toISOString()
    }

    window.setTimeout(() => emitFallback({ type: 'log', level: 'info', message: '浏览器预览模式：模拟任务启动' }), 100)
    window.setTimeout(() => emitFallback({ type: 'progress', percent: 45, message: '正在模拟处理数据' }), 350)
    if (toolId === 'chart-reader') {
      window.setTimeout(
        () =>
          emitFallback({
            type: 'chart',
            title: '月度销售额',
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            values: [120, 180, 150, 220, 260, 210]
          }),
        600
      )
      window.setTimeout(() => emitFallback({ type: 'artifact', name: '图表数据', path: 'artifacts/chart-data.json' }), 650)
    } else {
      window.setTimeout(() => emitFallback({ type: 'table', name: '文件清单', path: 'artifacts/files.json' }), 650)
    }
    window.setTimeout(() => emitFallback({ type: 'result', path: 'result.json' }), 700)
    window.setTimeout(() => emitFallback({ type: 'progress', percent: 100, message: '模拟任务完成' }), 750)
    window.setTimeout(() => emitFallback({ type: 'done', message: '处理完成' }), 800)

    return job
  },
  cancelTask: async (jobId) => ({
    id: jobId,
    toolId: 'browser-preview',
    toolName: 'Browser Preview',
    status: 'cancelled',
    paramsPath: '',
    jobDir: '',
    startedAt: new Date().toISOString(),
    finishedAt: new Date().toISOString()
  }),
  selectPath: async () => null,
  onTaskEvent: (handler) => {
    listeners.add(handler)
    return () => listeners.delete(handler)
  }
}

function bridge(): ScriptGuiBridge {
  return window.scriptGui ?? browserFallbackBridge
}

function emitFallback(event: TaskEvent) {
  for (const listener of listeners) {
    listener(event)
  }
}

export const taskApi = {
  listTools: () => bridge().listTools(),
  listHistory: () => bridge().listHistory(),
  start: (toolId: string, params: Record<string, unknown>) => bridge().startTask(toolId, params),
  cancel: (jobId: string) => bridge().cancelTask(jobId),
  selectPath: (options: SelectPathOptions) => bridge().selectPath(options),
  onEvent: (handler: (event: TaskEvent) => void) => bridge().onTaskEvent(handler)
}

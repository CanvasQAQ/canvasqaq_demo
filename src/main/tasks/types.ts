export type TaskStatus = 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled' | 'timed_out'

export type TaskLogLevel = 'info' | 'warn' | 'error'

export type TaskEvent =
  | { type: 'log'; level: TaskLogLevel; message: string; timestamp?: string }
  | { type: 'progress'; percent: number; message?: string; timestamp?: string }
  | { type: 'artifact'; name: string; path: string; timestamp?: string }
  | { type: 'table'; name: string; path: string; timestamp?: string }
  | { type: 'chart'; title: string; labels: string[]; values: number[]; timestamp?: string }
  | { type: 'boxplot'; title: string; groups: BoxPlotGroup[]; timestamp?: string }
  | { type: 'line-chart'; title: string; xLabels: string[]; series: LineChartSeries[]; timestamp?: string }
  | { type: 'pie-chart'; title: string; slices: PieChartSlice[]; timestamp?: string }
  | { type: 'pivot-table'; title: string; rows: string[]; columns: string[]; values: number[][]; timestamp?: string }
  | { type: 'result'; path: string; timestamp?: string }
  | { type: 'done'; message?: string; timestamp?: string }
  | { type: 'error'; userMessage: string; detail?: string; timestamp?: string }

export interface BoxPlotGroup {
  label: string
  min: number
  q1: number
  median: number
  q3: number
  max: number
}

export interface LineChartSeries {
  name: string
  values: number[]
}

export interface PieChartSlice {
  label: string
  value: number
}

export interface PythonToolDefinition {
  id: string
  name: string
  description: string
  script: string
  timeoutMs: number
}

export interface JobRecord {
  id: string
  toolId: string
  toolName: string
  status: TaskStatus
  paramsPath: string
  jobDir: string
  startedAt: string
  finishedAt?: string
  exitCode?: number | null
  errorMessage?: string
}

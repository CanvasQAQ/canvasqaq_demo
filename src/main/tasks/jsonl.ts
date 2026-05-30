import type { TaskEvent } from './types'

function hasText(value: Record<string, unknown>, key: string): boolean {
  return typeof value[key] === 'string' && String(value[key]).length > 0
}

function malformedEvent(): TaskEvent {
  return {
    type: 'log',
    level: 'warn',
    message: 'Ignored malformed task event',
    timestamp: new Date().toISOString()
  }
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function isNumberArray(value: unknown): value is number[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'number')
}

function isNumberMatrix(value: unknown): value is number[][] {
  return Array.isArray(value) && value.every((row) => isNumberArray(row))
}

function hasNumber(value: Record<string, unknown>, key: string): boolean {
  return typeof value[key] === 'number'
}

export function parseTaskEventLine(line: string): TaskEvent {
  const trimmed = line.trim()

  if (!trimmed) {
    return { type: 'log', level: 'info', message: '' }
  }

  try {
    const parsed = JSON.parse(trimmed) as unknown

    if (!parsed || typeof parsed !== 'object') {
      return malformedEvent()
    }

    const event = parsed as Record<string, unknown>

    if (event.type === 'log' && hasText(event, 'message')) {
      const level = event.level === 'warn' || event.level === 'error' ? event.level : 'info'
      return {
        type: 'log',
        level,
        message: String(event.message),
        timestamp: typeof event.timestamp === 'string' ? event.timestamp : undefined
      }
    }

    if (event.type === 'progress' && typeof event.percent === 'number') {
      return {
        type: 'progress',
        percent: Math.max(0, Math.min(100, event.percent)),
        message: typeof event.message === 'string' ? event.message : undefined,
        timestamp: typeof event.timestamp === 'string' ? event.timestamp : undefined
      }
    }

    if ((event.type === 'artifact' || event.type === 'table') && hasText(event, 'name') && hasText(event, 'path')) {
      return {
        type: event.type,
        name: String(event.name),
        path: String(event.path),
        timestamp: typeof event.timestamp === 'string' ? event.timestamp : undefined
      }
    }

    if (event.type === 'chart' && hasText(event, 'title') && Array.isArray(event.labels) && Array.isArray(event.values)) {
      const labels = event.labels
      const values = event.values

      if (labels.every((item) => typeof item === 'string') && values.every((item) => typeof item === 'number')) {
        return {
          type: 'chart',
          title: String(event.title),
          labels,
          values,
          timestamp: typeof event.timestamp === 'string' ? event.timestamp : undefined
        }
      }
    }

    if (event.type === 'boxplot' && hasText(event, 'title') && Array.isArray(event.groups)) {
      const groups = event.groups as unknown[]

      if (
        groups.every((item) => {
          if (!item || typeof item !== 'object') return false
          const group = item as Record<string, unknown>
          return (
            hasText(group, 'label') &&
            hasNumber(group, 'min') &&
            hasNumber(group, 'q1') &&
            hasNumber(group, 'median') &&
            hasNumber(group, 'q3') &&
            hasNumber(group, 'max')
          )
        })
      ) {
        return {
          type: 'boxplot',
          title: String(event.title),
          groups: groups.map((item) => {
            const group = item as Record<string, unknown>
            return {
              label: String(group.label),
              min: Number(group.min),
              q1: Number(group.q1),
              median: Number(group.median),
              q3: Number(group.q3),
              max: Number(group.max)
            }
          }),
          timestamp: typeof event.timestamp === 'string' ? event.timestamp : undefined
        }
      }
    }

    if (event.type === 'line-chart' && hasText(event, 'title') && isStringArray(event.xLabels) && Array.isArray(event.series)) {
      const series = event.series as unknown[]

      if (
        series.every((item) => {
          if (!item || typeof item !== 'object') return false
          const line = item as Record<string, unknown>
          return hasText(line, 'name') && isNumberArray(line.values)
        })
      ) {
        return {
          type: 'line-chart',
          title: String(event.title),
          xLabels: event.xLabels,
          series: series.map((item) => {
            const line = item as Record<string, unknown>
            return { name: String(line.name), values: line.values as number[] }
          }),
          timestamp: typeof event.timestamp === 'string' ? event.timestamp : undefined
        }
      }
    }

    if (event.type === 'pie-chart' && hasText(event, 'title') && Array.isArray(event.slices)) {
      const slices = event.slices as unknown[]

      if (
        slices.every((item) => {
          if (!item || typeof item !== 'object') return false
          const slice = item as Record<string, unknown>
          return hasText(slice, 'label') && hasNumber(slice, 'value')
        })
      ) {
        return {
          type: 'pie-chart',
          title: String(event.title),
          slices: slices.map((item) => {
            const slice = item as Record<string, unknown>
            return { label: String(slice.label), value: Number(slice.value) }
          }),
          timestamp: typeof event.timestamp === 'string' ? event.timestamp : undefined
        }
      }
    }

    if (
      event.type === 'pivot-table' &&
      hasText(event, 'title') &&
      isStringArray(event.rows) &&
      isStringArray(event.columns) &&
      isNumberMatrix(event.values)
    ) {
      return {
        type: 'pivot-table',
        title: String(event.title),
        rows: event.rows,
        columns: event.columns,
        values: event.values,
        timestamp: typeof event.timestamp === 'string' ? event.timestamp : undefined
      }
    }

    if (event.type === 'result' && hasText(event, 'path')) {
      return {
        type: 'result',
        path: String(event.path),
        timestamp: typeof event.timestamp === 'string' ? event.timestamp : undefined
      }
    }

    if (event.type === 'done') {
      return {
        type: 'done',
        message: typeof event.message === 'string' ? event.message : undefined,
        timestamp: typeof event.timestamp === 'string' ? event.timestamp : undefined
      }
    }

    if (event.type === 'error' && hasText(event, 'userMessage')) {
      return {
        type: 'error',
        userMessage: String(event.userMessage),
        detail: typeof event.detail === 'string' ? event.detail : undefined,
        timestamp: typeof event.timestamp === 'string' ? event.timestamp : undefined
      }
    }

    return malformedEvent()
  } catch {
    return { type: 'log', level: 'info', message: trimmed }
  }
}

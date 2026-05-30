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

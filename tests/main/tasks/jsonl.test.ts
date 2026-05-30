import { describe, expect, it } from 'vitest'
import { parseTaskEventLine } from '@main/tasks/jsonl'

describe('parseTaskEventLine', () => {
  it('parses a valid progress event', () => {
    const event = parseTaskEventLine('{"type":"progress","percent":45,"message":"Reading"}')

    expect(event).toEqual({
      type: 'progress',
      percent: 45,
      message: 'Reading'
    })
  })

  it('turns non-json output into a log event', () => {
    const event = parseTaskEventLine('plain output from script')

    expect(event).toEqual({
      type: 'log',
      level: 'info',
      message: 'plain output from script'
    })
  })

  it('turns malformed events into warning logs', () => {
    const event = parseTaskEventLine('{"type":"progress","percent":"a lot"}')

    expect(event.type).toBe('log')
    expect(event).toMatchObject({
      level: 'warn',
      message: 'Ignored malformed task event'
    })
  })

  it('parses a chart event with labels and values', () => {
    const event = parseTaskEventLine(
      '{"type":"chart","title":"Monthly Sales","labels":["Jan","Feb"],"values":[120,180]}'
    )

    expect(event).toEqual({
      type: 'chart',
      title: 'Monthly Sales',
      labels: ['Jan', 'Feb'],
      values: [120, 180]
    })
  })
})

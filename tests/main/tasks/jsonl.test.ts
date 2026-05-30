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

  it('parses research chart events', () => {
    expect(
      parseTaskEventLine(
        '{"type":"boxplot","title":"Distribution","groups":[{"label":"Control","min":1,"q1":2,"median":3,"q3":4,"max":5}]}'
      )
    ).toEqual({
      type: 'boxplot',
      title: 'Distribution',
      groups: [{ label: 'Control', min: 1, q1: 2, median: 3, q3: 4, max: 5 }]
    })

    expect(
      parseTaskEventLine(
        '{"type":"line-chart","title":"Trend","xLabels":["T0","T1"],"series":[{"name":"Control","values":[1,2]}]}'
      )
    ).toEqual({
      type: 'line-chart',
      title: 'Trend',
      xLabels: ['T0', 'T1'],
      series: [{ name: 'Control', values: [1, 2] }]
    })

    expect(
      parseTaskEventLine('{"type":"pie-chart","title":"Cohort","slices":[{"label":"A","value":3},{"label":"B","value":2}]}')
    ).toEqual({
      type: 'pie-chart',
      title: 'Cohort',
      slices: [
        { label: 'A', value: 3 },
        { label: 'B', value: 2 }
      ]
    })

    expect(
      parseTaskEventLine(
        '{"type":"pivot-table","title":"Mean by Group","rows":["Control"],"columns":["T0"],"values":[[98.2]]}'
      )
    ).toEqual({
      type: 'pivot-table',
      title: 'Mean by Group',
      rows: ['Control'],
      columns: ['T0'],
      values: [[98.2]]
    })
  })
})

import { describe, expect, it } from 'vitest'
import { createTerminalWritePlan } from '../../src/renderer/components/terminal/output-diff'

describe('createTerminalWritePlan', () => {
  it('writes only the appended output tail', () => {
    expect(createTerminalWritePlan('hello\n', 'hello\nworld\n')).toEqual({
      reset: false,
      data: 'world\n'
    })
  })

  it('resets when output switches to unrelated history', () => {
    expect(createTerminalWritePlan('old task\n', 'new task\n')).toEqual({
      reset: true,
      data: 'new task\n'
    })
  })
})

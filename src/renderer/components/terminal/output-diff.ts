export interface TerminalWritePlan {
  reset: boolean
  data: string
}

export function createTerminalWritePlan(previousOutput: string, nextOutput: string): TerminalWritePlan {
  if (!previousOutput) {
    return { reset: true, data: nextOutput }
  }

  if (nextOutput.startsWith(previousOutput)) {
    return { reset: false, data: nextOutput.slice(previousOutput.length) }
  }

  return { reset: true, data: nextOutput }
}

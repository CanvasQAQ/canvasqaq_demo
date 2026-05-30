import type { PythonToolDefinition } from './types'

export class ToolRegistry {
  private readonly tools = new Map<string, PythonToolDefinition>()

  register(tool: PythonToolDefinition): void {
    if (this.tools.has(tool.id)) {
      throw new Error(`Tool already registered: ${tool.id}`)
    }

    this.tools.set(tool.id, tool)
  }

  get(toolId: string): PythonToolDefinition {
    const tool = this.tools.get(toolId)

    if (!tool) {
      throw new Error(`Unknown tool: ${toolId}`)
    }

    return tool
  }

  list(): PythonToolDefinition[] {
    return [...this.tools.values()]
  }
}

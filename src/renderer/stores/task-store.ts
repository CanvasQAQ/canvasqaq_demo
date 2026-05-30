import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { taskApi } from '../api/task-api'
import type { JobRecord, PythonToolDefinition, TaskEvent } from '../types/task'

export const useTaskStore = defineStore('task-store', () => {
  const tools = ref<PythonToolDefinition[]>([])
  const history = ref<JobRecord[]>([])
  const events = ref<TaskEvent[]>([])
  const activeJob = ref<JobRecord | null>(null)
  const running = computed(() => activeJob.value?.status === 'running')
  let unsubscribeEvents: (() => void) | null = null

  async function loadTools() {
    tools.value = await taskApi.listTools()
  }

  async function loadHistory() {
    history.value = await taskApi.listHistory()
  }

  async function start(toolId: string, params: Record<string, unknown>) {
    unsubscribeEvents?.()
    events.value = []
    unsubscribeEvents = taskApi.onEvent((event) => {
      events.value.push(event)

      if (event.type === 'done' && activeJob.value) {
        activeJob.value = { ...activeJob.value, status: 'succeeded' }
        window.setTimeout(() => void loadHistory(), 150)
      }

      if (event.type === 'error' && activeJob.value) {
        activeJob.value = { ...activeJob.value, status: 'failed', errorMessage: event.userMessage }
        window.setTimeout(() => void loadHistory(), 150)
      }
    })

    activeJob.value = await taskApi.start(toolId, params)
    return activeJob.value
  }

  async function cancel() {
    if (!activeJob.value || activeJob.value.status !== 'running') return
    activeJob.value = await taskApi.cancel(activeJob.value.id)
    await loadHistory()
  }

  return {
    tools,
    history,
    events,
    activeJob,
    running,
    loadTools,
    loadHistory,
    start,
    cancel
  }
})

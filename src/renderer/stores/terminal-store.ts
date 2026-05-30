import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { terminalApi } from '../api/terminal-api'
import type { TerminalEvent, TerminalPresetCommand, TerminalSettings, TerminalTaskRecord } from '../types/terminal'

export const useTerminalStore = defineStore('terminal-store', () => {
  const presets = ref<TerminalPresetCommand[]>([])
  const tasks = ref<TerminalTaskRecord[]>([])
  const settings = ref<TerminalSettings | null>(null)
  const selectedTaskId = ref<string | null>(null)
  const outputsByTaskId = ref<Record<string, string>>({})
  const expanded = ref(false)
  let unsubscribeEvents: (() => void) | null = null

  const selectedTask = computed(() => tasks.value.find((task) => task.id === selectedTaskId.value) ?? tasks.value[0] ?? null)
  const selectedOutput = computed(() => (selectedTask.value ? outputsByTaskId.value[selectedTask.value.id] ?? '' : ''))
  const runningSelected = computed(() => selectedTask.value?.status === 'running')

  async function load() {
    unsubscribeEvents?.()
    const [loadedPresets, loadedTasks, loadedSettings] = await Promise.all([
      terminalApi.listPresets(),
      terminalApi.listTasks(),
      terminalApi.getSettings()
    ])
    presets.value = loadedPresets
    tasks.value = loadedTasks
    settings.value = loadedSettings
    selectedTaskId.value = loadedTasks[0]?.id ?? null
    if (selectedTaskId.value) {
      await loadTaskOutput(selectedTaskId.value)
    }
    unsubscribeEvents = terminalApi.onEvent(handleEvent)
  }

  async function startPreset(presetId: string) {
    return terminalApi.startPreset(presetId)
  }

  async function startCommand(command: string) {
    return terminalApi.startCommand(command)
  }

  async function stopSelected() {
    if (!selectedTask.value) return
    await terminalApi.stop(selectedTask.value.id)
  }

  async function sendInput(text: string) {
    if (!selectedTask.value) return
    await terminalApi.writeInput(selectedTask.value.id, text)
  }

  async function updateSettings(patch: Partial<TerminalSettings>) {
    settings.value = await terminalApi.updateSettings(patch)
  }

  async function selectTask(taskId: string) {
    selectedTaskId.value = taskId
    await loadTaskOutput(taskId)
  }

  async function clearTasks() {
    await terminalApi.clearTasks()
    tasks.value = []
    outputsByTaskId.value = {}
    selectedTaskId.value = null
  }

  async function deleteTask(taskId: string) {
    await terminalApi.deleteTask(taskId)
    tasks.value = tasks.value.filter((task) => task.id !== taskId)
    const { [taskId]: _removed, ...remainingOutputs } = outputsByTaskId.value
    outputsByTaskId.value = remainingOutputs

    if (selectedTaskId.value === taskId) {
      selectedTaskId.value = tasks.value[0]?.id ?? null
      if (selectedTaskId.value) {
        await loadTaskOutput(selectedTaskId.value)
      }
    }
  }

  function toggleExpanded() {
    expanded.value = !expanded.value
  }

  function handleEvent(event: TerminalEvent) {
    if (event.type === 'task-created') {
      upsertTask(event.task)
      selectedTaskId.value = event.task.id
      outputsByTaskId.value[event.task.id] = outputsByTaskId.value[event.task.id] ?? ''
    }

    if (event.type === 'output') {
      outputsByTaskId.value[event.taskId] = `${outputsByTaskId.value[event.taskId] ?? ''}${event.data}`
    }

    if (event.type === 'task-updated') {
      upsertTask(event.task)
    }

    if (event.type === 'error' && event.taskId) {
      outputsByTaskId.value[event.taskId] = `${outputsByTaskId.value[event.taskId] ?? ''}\r\n${event.userMessage}\r\n`
    }
  }

  function upsertTask(task: TerminalTaskRecord) {
    const existing = tasks.value.findIndex((item) => item.id === task.id)
    if (existing >= 0) {
      tasks.value.splice(existing, 1, task)
    } else {
      tasks.value.unshift(task)
    }
  }

  async function loadTaskOutput(taskId: string) {
    if (outputsByTaskId.value[taskId] !== undefined) return
    outputsByTaskId.value[taskId] = await terminalApi.readOutput(taskId)
  }

  return {
    presets,
    tasks,
    settings,
    selectedTaskId,
    outputsByTaskId,
    expanded,
    selectedTask,
    selectedOutput,
    runningSelected,
    load,
    startPreset,
    startCommand,
    stopSelected,
    sendInput,
    updateSettings,
    selectTask,
    clearTasks,
    deleteTask,
    toggleExpanded
  }
})

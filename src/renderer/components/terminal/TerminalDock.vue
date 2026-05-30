<template>
  <section class="terminal-dock" :class="{ expanded, light: theme === 'light' }">
    <header class="terminal-dock-header">
      <div>
        <strong>终端</strong>
        <span>{{ tasks.length }} 个任务</span>
      </div>
      <div class="terminal-dock-actions">
        <el-button size="small" :disabled="tasks.length === 0 || runningSelected" @click="$emit('clear-tasks')">清空列表</el-button>
        <el-button size="small" :disabled="!runningSelected" @click="$emit('stop-selected')">停止</el-button>
        <el-button size="small" @click="$emit('toggle-expanded')">{{ expanded ? '收起' : '展开' }}</el-button>
      </div>
    </header>

    <div class="terminal-dock-body">
      <TerminalTaskList
        :tasks="tasks"
        :selected-task-id="selectedTask?.id ?? null"
        @select="$emit('select-task', $event)"
        @delete="$emit('delete-task', $event)"
      />
      <div class="terminal-output-wrap">
        <TerminalPane :output="output" :theme="theme" />
        <div class="terminal-input-row">
          <el-input
            v-model="stdinText"
            :disabled="!runningSelected"
            placeholder="发送输入到当前任务，例如 y、1、路径"
            @keyup.enter="sendInput"
          />
          <el-button :disabled="!runningSelected || !stdinText.trim()" @click="sendInput">发送</el-button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { TerminalTaskRecord, TerminalTheme } from '../../types/terminal'
import TerminalPane from './TerminalPane.vue'
import TerminalTaskList from './TerminalTaskList.vue'

defineProps<{
  tasks: TerminalTaskRecord[]
  selectedTask: TerminalTaskRecord | null
  output: string
  expanded: boolean
  runningSelected: boolean
  theme: TerminalTheme
}>()

const emit = defineEmits<{
  'select-task': [taskId: string]
  'toggle-expanded': []
  'stop-selected': []
  'send-input': [text: string]
  'clear-tasks': []
  'delete-task': [taskId: string]
}>()

const stdinText = ref('')

function sendInput() {
  const text = stdinText.value.trim()
  if (!text) return
  emit('send-input', text)
  stdinText.value = ''
}
</script>

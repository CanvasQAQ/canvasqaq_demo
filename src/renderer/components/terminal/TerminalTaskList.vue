<template>
  <aside class="terminal-task-list">
    <div
      v-for="task in tasks"
      :key="task.id"
      class="terminal-task-item"
      :class="{ active: task.id === selectedTaskId }"
      @click="$emit('select', task.id)"
    >
      <span class="terminal-task-topline">
        <strong>{{ task.title }}</strong>
        <span class="terminal-task-actions">
          <el-tag size="small" :type="statusType(task.status)">{{ statusLabel(task.status) }}</el-tag>
          <el-button
            size="small"
            text
            :disabled="task.status === 'running'"
            @click.stop="$emit('delete', task.id)"
          >
            删除
          </el-button>
        </span>
      </span>
      <span class="terminal-task-command">{{ commandLabel(task) }}</span>
      <span class="terminal-task-time">{{ formatTime(task.startedAt) }}</span>
    </div>
    <div v-if="tasks.length === 0" class="terminal-empty-state">还没有终端任务</div>
  </aside>
</template>

<script setup lang="ts">
import type { TerminalTaskRecord, TerminalTaskStatus } from '../../types/terminal'

defineProps<{
  tasks: TerminalTaskRecord[]
  selectedTaskId: string | null
}>()

defineEmits<{
  select: [taskId: string]
  delete: [taskId: string]
}>()

function commandLabel(task: TerminalTaskRecord) {
  return [task.command, ...task.args].join(' ')
}

function statusLabel(status: TerminalTaskStatus) {
  return {
    running: '运行中',
    succeeded: '完成',
    failed: '失败',
    stopped: '已停止'
  }[status]
}

function statusType(status: TerminalTaskStatus) {
  return {
    running: 'primary',
    succeeded: 'success',
    failed: 'danger',
    stopped: 'info'
  }[status] as 'primary' | 'success' | 'danger' | 'info'
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).format(new Date(value))
}
</script>

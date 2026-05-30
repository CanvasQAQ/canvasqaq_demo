<template>
  <el-card shadow="never">
    <template #header>实时日志</template>
    <div class="logs">
      <p v-for="(log, index) in logs" :key="index" :class="`level-${log.level}`">{{ log.message }}</p>
      <p v-if="logs.length === 0" class="empty">暂无日志</p>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import type { TaskEvent } from '../types/task'

defineProps<{ logs: Extract<TaskEvent, { type: 'log' }>[] }>()
</script>

<style scoped>
.logs {
  max-height: 220px;
  overflow: auto;
  padding: 10px;
  border-radius: 6px;
  background: #111827;
}

.logs p {
  margin: 0 0 6px;
  color: #d1d5db;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
}

.level-warn {
  color: #fde68a !important;
}

.level-error {
  color: #fecaca !important;
}

.empty {
  color: #9ca3af !important;
}
</style>

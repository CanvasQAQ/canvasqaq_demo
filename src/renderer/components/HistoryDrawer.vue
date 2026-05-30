<template>
  <el-drawer :model-value="modelValue" title="运行历史" @close="$emit('update:modelValue', false)">
    <el-timeline>
      <el-timeline-item v-for="job in jobs" :key="job.id" :timestamp="job.startedAt">
        {{ job.toolName }} - {{ job.status }}
      </el-timeline-item>
    </el-timeline>
  </el-drawer>
</template>

<script setup lang="ts">
import type { JobRecord } from '../types/task'

defineProps<{ modelValue: boolean; jobs: JobRecord[] }>()
defineEmits<{ 'update:modelValue': [value: boolean] }>()
</script>

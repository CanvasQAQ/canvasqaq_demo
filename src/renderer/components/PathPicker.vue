<template>
  <el-input :model-value="modelValue" :placeholder="placeholder" @update:model-value="$emit('update:modelValue', $event)">
    <template #append>
      <el-button @click="selectPath">选择</el-button>
    </template>
  </el-input>
</template>

<script setup lang="ts">
import { taskApi } from '../api/task-api'

const props = withDefaults(defineProps<{ modelValue: string; placeholder?: string; kind?: 'file' | 'directory' }>(), {
  kind: 'directory'
})
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

async function selectPath() {
  const selected = await taskApi.selectPath({ kind: props.kind })
  if (selected) {
    emit('update:modelValue', selected)
  }
}
</script>

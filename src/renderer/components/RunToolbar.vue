<template>
  <div class="run-toolbar">
    <el-button type="primary" :loading="running" @click="$emit('run')">运行</el-button>
    <el-button :disabled="!running" @click="$emit('cancel')">取消</el-button>
    <el-button :disabled="running" @click="$emit('rerun')">重跑</el-button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ running: boolean }>()
defineEmits<{ run: []; cancel: []; rerun: [] }>()
</script>

<style scoped>
.run-toolbar {
  display: flex;
  gap: 8px;
}
</style>

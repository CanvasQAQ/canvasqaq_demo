<template>
  <el-card shadow="never">
    <template #header>运行进度</template>
    <el-progress :percentage="percent" />
    <p class="status">{{ message || '等待运行' }}</p>
  </el-card>
</template>

<script setup lang="ts">
defineProps<{ percent: number; message?: string }>()
</script>

<style scoped>
.status {
  margin: 10px 0 0;
  color: #64748b;
}
</style>

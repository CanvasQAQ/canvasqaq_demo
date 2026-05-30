<template>
  <el-card shadow="never">
    <template #header>结果产物</template>
    <el-empty v-if="artifacts.length === 0 && !resultPath" description="运行完成后显示结果" />
    <el-descriptions v-else :column="1" border>
      <el-descriptions-item v-if="resultPath" label="结果文件">{{ resultPath }}</el-descriptions-item>
      <el-descriptions-item v-for="artifact in artifacts" :key="artifact.path" :label="artifact.name">
        {{ artifact.path }}
      </el-descriptions-item>
    </el-descriptions>
  </el-card>
</template>

<script setup lang="ts">
defineProps<{
  resultPath?: string
  artifacts: Array<{ name: string; path: string }>
}>()
</script>

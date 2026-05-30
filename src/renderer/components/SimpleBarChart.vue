<template>
  <el-card shadow="never">
    <template #header>{{ title || '图表预览' }}</template>
    <el-empty v-if="labels.length === 0" description="运行后显示图表" />
    <div v-else class="chart">
      <div v-for="bar in bars" :key="bar.label" class="bar-row">
        <span class="bar-label">{{ bar.label }}</span>
        <div class="bar-track">
          <div class="bar-fill" :style="{ width: `${bar.percent}%` }" />
        </div>
        <span class="bar-value">{{ bar.value }}</span>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  title?: string
  labels: string[]
  values: number[]
}>()

const bars = computed(() => {
  const maxValue = Math.max(...props.values, 1)
  return props.labels.map((label, index) => {
    const value = props.values[index] ?? 0
    return {
      label,
      value,
      percent: Math.max(4, Math.round((value / maxValue) * 100))
    }
  })
})
</script>

<style scoped>
.chart {
  display: grid;
  gap: 12px;
}

.bar-row {
  display: grid;
  grid-template-columns: 44px minmax(120px, 1fr) 56px;
  align-items: center;
  gap: 10px;
}

.bar-label {
  color: #475569;
  font-weight: 600;
}

.bar-track {
  height: 18px;
  overflow: hidden;
  border-radius: 4px;
  background: #e5e7eb;
}

.bar-fill {
  height: 100%;
  border-radius: 4px;
  background: #2563eb;
}

.bar-value {
  text-align: right;
  color: #334155;
  font-variant-numeric: tabular-nums;
}
</style>

<template>
  <div class="research-grid">
    <el-card shadow="never" class="chart-card">
      <template #header>{{ boxplot?.title || '箱线图' }}</template>
      <el-empty v-if="!boxplot" description="运行后显示箱线图" />
      <svg v-else class="chart-svg" viewBox="0 0 420 220" role="img">
        <line x1="42" y1="24" x2="42" y2="178" class="axis" />
        <line x1="42" y1="178" x2="392" y2="178" class="axis" />
        <g v-for="(group, index) in boxplot.groups" :key="group.label">
          <line :x1="x(index)" :x2="x(index)" :y1="scale(group.min)" :y2="scale(group.max)" class="whisker" />
          <line :x1="x(index) - 18" :x2="x(index) + 18" :y1="scale(group.min)" :y2="scale(group.min)" class="whisker" />
          <line :x1="x(index) - 18" :x2="x(index) + 18" :y1="scale(group.max)" :y2="scale(group.max)" class="whisker" />
          <rect :x="x(index) - 24" :y="scale(group.q3)" width="48" :height="Math.max(2, scale(group.q1) - scale(group.q3))" class="box" />
          <line :x1="x(index) - 24" :x2="x(index) + 24" :y1="scale(group.median)" :y2="scale(group.median)" class="median" />
          <text :x="x(index)" y="202" class="axis-label">{{ group.label }}</text>
        </g>
      </svg>
    </el-card>

    <el-card shadow="never" class="chart-card">
      <template #header>{{ lineChart?.title || '折线图' }}</template>
      <el-empty v-if="!lineChart" description="运行后显示折线图" />
      <svg v-else class="chart-svg" viewBox="0 0 420 220" role="img">
        <line x1="42" y1="24" x2="42" y2="178" class="axis" />
        <line x1="42" y1="178" x2="392" y2="178" class="axis" />
        <g v-for="(series, seriesIndex) in lineChart.series" :key="series.name">
          <polyline :points="linePoints(series.values)" :class="`line line-${seriesIndex}`" />
          <circle
            v-for="(value, index) in series.values"
            :key="`${series.name}-${index}`"
            :cx="lineX(index)"
            :cy="scale(value)"
            r="4"
            :class="`dot dot-${seriesIndex}`"
          />
          <text x="306" :y="32 + seriesIndex * 18" :class="`legend legend-${seriesIndex}`">{{ series.name }}</text>
        </g>
        <text v-for="(label, index) in lineChart.xLabels" :key="label" :x="lineX(index)" y="202" class="axis-label">
          {{ label }}
        </text>
      </svg>
    </el-card>

    <el-card shadow="never" class="chart-card">
      <template #header>{{ pieChart?.title || '扇形图' }}</template>
      <el-empty v-if="!pieChart" description="运行后显示扇形图" />
      <div v-else class="pie-layout">
        <div class="pie" :style="{ background: pieGradient }" />
        <div class="legend-list">
          <div v-for="(slice, index) in pieChart.slices" :key="slice.label" class="legend-row">
            <span class="swatch" :class="`swatch-${index}`" />
            <span>{{ slice.label }}</span>
            <strong>{{ slice.value }}</strong>
          </div>
        </div>
      </div>
    </el-card>

    <el-card shadow="never" class="chart-card wide">
      <template #header>{{ pivotTable?.title || 'Pivot 表' }}</template>
      <el-empty v-if="!pivotTable" description="运行后显示 pivot 表" />
      <el-table v-else :data="pivotRows" border size="small">
        <el-table-column prop="group" label="Group" fixed />
        <el-table-column v-for="column in pivotTable.columns" :key="column" :prop="column" :label="column" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TaskEvent } from '../types/task'

const props = defineProps<{
  boxplot?: Extract<TaskEvent, { type: 'boxplot' }>
  lineChart?: Extract<TaskEvent, { type: 'line-chart' }>
  pieChart?: Extract<TaskEvent, { type: 'pie-chart' }>
  pivotTable?: Extract<TaskEvent, { type: 'pivot-table' }>
}>()

const allValues = computed(() => {
  const values: number[] = []
  props.boxplot?.groups.forEach((group) => values.push(group.min, group.max))
  props.lineChart?.series.forEach((series) => values.push(...series.values))
  return values.length > 0 ? values : [0, 100]
})

const minValue = computed(() => Math.min(...allValues.value))
const maxValue = computed(() => Math.max(...allValues.value))

function scale(value: number) {
  const range = Math.max(1, maxValue.value - minValue.value)
  return 178 - ((value - minValue.value) / range) * 150
}

function x(index: number) {
  return 92 + index * 118
}

function lineX(index: number) {
  const count = Math.max(1, (props.lineChart?.xLabels.length ?? 1) - 1)
  return 62 + (index / count) * 250
}

function linePoints(values: number[]) {
  return values.map((value, index) => `${lineX(index)},${scale(value)}`).join(' ')
}

const pieGradient = computed(() => {
  const slices = props.pieChart?.slices ?? []
  const total = slices.reduce((sum, slice) => sum + slice.value, 0)
  let cursor = 0
  const colors = ['#2563eb', '#059669', '#dc2626', '#7c3aed', '#d97706']

  return `conic-gradient(${slices
    .map((slice, index) => {
      const start = cursor
      cursor += total > 0 ? (slice.value / total) * 100 : 0
      return `${colors[index % colors.length]} ${start}% ${cursor}%`
    })
    .join(', ')})`
})

const pivotRows = computed(() => {
  if (!props.pivotTable) return []
  return props.pivotTable.rows.map((row, rowIndex) => {
    const record: Record<string, string | number> = { group: row }
    props.pivotTable?.columns.forEach((column, columnIndex) => {
      record[column] = props.pivotTable?.values[rowIndex]?.[columnIndex] ?? ''
    })
    return record
  })
})
</script>

<style scoped>
.research-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(280px, 1fr));
  gap: 16px;
}

.chart-card {
  min-width: 0;
}

.wide {
  grid-column: 1 / -1;
}

.chart-svg {
  width: 100%;
  min-height: 220px;
}

.axis,
.whisker {
  stroke: #64748b;
  stroke-width: 1.5;
}

.box {
  fill: #dbeafe;
  stroke: #2563eb;
  stroke-width: 1.5;
}

.median {
  stroke: #dc2626;
  stroke-width: 2;
}

.line {
  fill: none;
  stroke-width: 2.5;
}

.line-0,
.dot-0,
.legend-0 {
  stroke: #2563eb;
  fill: #2563eb;
}

.line-1,
.dot-1,
.legend-1 {
  stroke: #059669;
  fill: #059669;
}

.line-2,
.dot-2,
.legend-2 {
  stroke: #dc2626;
  fill: #dc2626;
}

.axis-label {
  fill: #475569;
  font-size: 12px;
  text-anchor: middle;
}

.legend {
  font-size: 12px;
}

.pie-layout {
  display: grid;
  grid-template-columns: 150px 1fr;
  align-items: center;
  gap: 18px;
}

.pie {
  width: 140px;
  aspect-ratio: 1;
  border-radius: 50%;
  border: 1px solid #cbd5e1;
}

.legend-list {
  display: grid;
  gap: 8px;
}

.legend-row {
  display: grid;
  grid-template-columns: 14px 1fr auto;
  align-items: center;
  gap: 8px;
}

.swatch {
  width: 12px;
  height: 12px;
  border-radius: 3px;
}

.swatch-0 {
  background: #2563eb;
}

.swatch-1 {
  background: #059669;
}

.swatch-2 {
  background: #dc2626;
}

@media (max-width: 1180px) {
  .research-grid {
    grid-template-columns: 1fr;
  }
}
</style>

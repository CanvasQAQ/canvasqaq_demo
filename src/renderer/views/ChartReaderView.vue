<template>
  <section>
    <div class="page-header">
      <div>
        <h1 class="page-title">科研数据图表示例</h1>
        <p class="page-subtitle">Python 读取科研实验 CSV，前端绘制箱线图、折线图、扇形图和 pivot 表。</p>
      </div>
      <RunToolbar :running="store.running" @run="run" @cancel="cancel" @rerun="run" />
    </div>

    <div class="chart-reader-layout">
      <div>
        <el-card shadow="never" class="section">
          <template #header>参数</template>
          <el-form label-position="top">
            <el-form-item label="输入 CSV 文件">
              <PathPicker v-model="inputFile" kind="file" placeholder="输入或选择科研 CSV 文件路径" />
            </el-form-item>
          </el-form>
        </el-card>
        <ProgressPanel :percent="progress.percent" :message="progress.message" />
      </div>
      <div>
        <ResearchChartsPanel
          class="section"
          :boxplot="boxplot"
          :line-chart="lineChart"
          :pie-chart="pieChart"
          :pivot-table="pivotTable"
        />
        <LogViewer class="section" :logs="logs" />
        <ResultPanel :result-path="resultPath" :artifacts="artifacts" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import LogViewer from '../components/LogViewer.vue'
import PathPicker from '../components/PathPicker.vue'
import ProgressPanel from '../components/ProgressPanel.vue'
import ResearchChartsPanel from '../components/ResearchChartsPanel.vue'
import ResultPanel from '../components/ResultPanel.vue'
import RunToolbar from '../components/RunToolbar.vue'
import { useTaskStore } from '../stores/task-store'

const store = useTaskStore()
const inputFile = ref('tools/python/chart_reader/test_data/cell_viability_assay.csv')

const logs = computed(() => store.events.filter((event) => event.type === 'log'))
const boxplot = computed(() => store.events.find((event) => event.type === 'boxplot'))
const lineChart = computed(() => store.events.find((event) => event.type === 'line-chart'))
const pieChart = computed(() => store.events.find((event) => event.type === 'pie-chart'))
const pivotTable = computed(() => store.events.find((event) => event.type === 'pivot-table'))
const progress = computed(() => {
  const latest = [...store.events].reverse().find((event) => event.type === 'progress')
  return latest?.type === 'progress' ? latest : { percent: 0, message: '等待运行' }
})
const artifacts = computed(() =>
  store.events
    .filter((event) => event.type === 'artifact' || event.type === 'table')
    .map((event) => ({ name: event.name, path: event.path }))
)
const resultPath = computed(() => store.events.find((event) => event.type === 'result')?.path)

function run() {
  void store.start('chart-reader', {
    inputFile: inputFile.value
  })
}

function cancel() {
  void store.cancel()
}
</script>

<style scoped>
.chart-reader-layout {
  display: grid;
  grid-template-columns: minmax(260px, 360px) minmax(320px, 1fr);
  gap: 16px;
}

@media (max-width: 980px) {
  .chart-reader-layout {
    grid-template-columns: 1fr;
  }
}
</style>

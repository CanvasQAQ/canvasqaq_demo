<template>
  <section>
    <div class="page-header">
      <div>
        <h1 class="page-title">文件夹数据分析</h1>
        <p class="page-subtitle">扫描文件夹，生成文件清单和统计摘要。</p>
      </div>
      <RunToolbar :running="store.running" @run="run" @cancel="cancel" @rerun="run" />
    </div>

    <div class="analyzer-layout">
      <div>
        <el-card shadow="never" class="section">
          <template #header>参数</template>
          <el-form label-position="top">
            <el-form-item label="输入文件夹">
              <PathPicker v-model="inputDir" placeholder="输入或粘贴文件夹路径" />
            </el-form-item>
            <el-form-item>
              <el-checkbox v-model="includeHidden">包含隐藏文件</el-checkbox>
            </el-form-item>
          </el-form>
        </el-card>
        <ProgressPanel :percent="progress.percent" :message="progress.message" />
      </div>
      <div>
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
import ResultPanel from '../components/ResultPanel.vue'
import RunToolbar from '../components/RunToolbar.vue'
import { useTaskStore } from '../stores/task-store'

const store = useTaskStore()
const inputDir = ref('.')
const includeHidden = ref(false)

const logs = computed(() => store.events.filter((event) => event.type === 'log'))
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
  void store.start('folder-analyzer', {
    inputDir: inputDir.value,
    includeHidden: includeHidden.value
  })
}

function cancel() {
  void store.cancel()
}
</script>

<style scoped>
.analyzer-layout {
  display: grid;
  grid-template-columns: minmax(260px, 360px) minmax(300px, 1fr);
  gap: 16px;
}

@media (max-width: 980px) {
  .analyzer-layout {
    grid-template-columns: 1fr;
  }
}
</style>

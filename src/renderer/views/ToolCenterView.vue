<template>
  <section>
    <div class="page-header">
      <div>
        <h1 class="page-title">工具中心</h1>
        <p class="page-subtitle">选择一个脚本工具开始运行。</p>
      </div>
    </div>
    <div class="tool-grid">
      <el-card shadow="hover" class="tool-card terminal-tool-card">
        <h3>终端</h3>
        <p>运行预设命令，实时查看输出，并在需要时发送简单输入。</p>
        <el-button type="primary" @click="router.push('/terminal')">打开</el-button>
      </el-card>
      <el-card v-for="tool in store.tools" :key="tool.id" shadow="hover" class="tool-card">
        <h3>{{ tool.name }}</h3>
        <p>{{ tool.description }}</p>
        <el-button type="primary" @click="openTool(tool.id)">打开</el-button>
      </el-card>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useTaskStore } from '../stores/task-store'

const router = useRouter()
const store = useTaskStore()

onMounted(() => {
  void store.loadTools()
})

function openTool(id: string) {
  const routes: Record<string, string> = {
    'folder-analyzer': '/tools/folder-analyzer',
    'chart-reader': '/tools/chart-reader',
    'blank-tool-template': '/tools/blank-template'
  }

  void router.push(routes[id] ?? '/tools/blank-template')
}
</script>

<style scoped>
.tool-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
  max-width: 880px;
}

.tool-card {
  min-height: 160px;
}

.tool-card h3 {
  margin: 0 0 10px;
  font-size: 18px;
  line-height: 1.35;
}

.tool-card p {
  min-height: 48px;
  margin: 0 0 18px;
  color: #64748b;
  line-height: 1.6;
}

.terminal-tool-card {
  border-color: #bfdbfe;
}
</style>

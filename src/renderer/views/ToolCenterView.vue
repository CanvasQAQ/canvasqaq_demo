<template>
  <section>
    <div class="page-header">
      <div>
        <h1 class="page-title">工具中心</h1>
        <p class="page-subtitle">选择一个脚本工具开始运行。</p>
      </div>
    </div>
    <el-row :gutter="16">
      <el-col v-for="tool in store.tools" :key="tool.id" :span="8">
        <el-card shadow="hover">
          <h3>{{ tool.name }}</h3>
          <p>{{ tool.description }}</p>
          <el-button type="primary" @click="openTool(tool.id)">打开</el-button>
        </el-card>
      </el-col>
    </el-row>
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
  void router.push(id === 'folder-analyzer' ? '/tools/folder-analyzer' : '/tools/blank-template')
}
</script>

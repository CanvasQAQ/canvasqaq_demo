<template>
  <section>
    <div class="page-header">
      <div>
        <h1 class="page-title">运行历史</h1>
        <p class="page-subtitle">查看每次运行的状态、时间和输出目录。</p>
      </div>
    </div>
    <el-table :data="store.history" border>
      <el-table-column prop="toolName" label="工具" />
      <el-table-column prop="status" label="状态" width="120" />
      <el-table-column prop="startedAt" label="开始时间" width="220" />
      <el-table-column prop="jobDir" label="输出目录" />
    </el-table>
  </section>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTaskStore } from '../stores/task-store'

const store = useTaskStore()

onMounted(() => {
  void store.loadHistory()
})
</script>

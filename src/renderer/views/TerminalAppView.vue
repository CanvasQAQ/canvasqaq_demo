<template>
  <section class="terminal-app-page" :class="{ 'terminal-expanded-mode': store.expanded }">
    <div class="page-header">
      <div>
        <h1 class="page-title">终端</h1>
        <p class="page-subtitle">运行预设命令，实时查看输出，并在需要时发送简单输入。</p>
      </div>
    </div>

    <TerminalCommandBar
      :presets="store.presets"
      :settings="store.settings"
      @run-preset="runPreset"
      @run-command="runCommand"
      @update-settings="updateSettings"
    />

    <div class="terminal-context-panel" :class="{ compressed: store.expanded }">
      <div>
        <span class="context-label">当前目录</span>
        <strong>{{ store.settings?.defaultCwd ?? '加载中...' }}</strong>
      </div>
      <div>
        <span class="context-label">运行模型</span>
        <strong>每次命令生成一个任务</strong>
      </div>
      <div>
        <span class="context-label">自由命令</span>
        <strong>{{ store.settings?.allowFreeCommand ? '已开启' : '已隐藏' }}</strong>
      </div>
    </div>

    <TerminalDock
      :tasks="store.tasks"
      :selected-task="store.selectedTask"
      :output="store.selectedOutput"
      :expanded="store.expanded"
      :running-selected="store.runningSelected"
      :theme="store.settings?.theme ?? 'dark'"
      @select-task="store.selectTask"
      @toggle-expanded="store.toggleExpanded"
      @stop-selected="stopSelected"
      @send-input="sendInput"
      @clear-tasks="clearTasks"
      @delete-task="deleteTask"
    />
  </section>
</template>

<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus'
import { onMounted } from 'vue'
import TerminalCommandBar from '../components/terminal/TerminalCommandBar.vue'
import TerminalDock from '../components/terminal/TerminalDock.vue'
import { useTerminalStore } from '../stores/terminal-store'
import type { TerminalSettings } from '../types/terminal'

const store = useTerminalStore()

onMounted(() => {
  void store.load()
})

async function runPreset(presetId: string) {
  try {
    await store.startPreset(presetId)
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '预设命令启动失败')
  }
}

async function runCommand(command: string) {
  try {
    await store.startCommand(command)
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '命令启动失败')
  }
}

async function updateSettings(patch: Partial<TerminalSettings>) {
  try {
    await store.updateSettings(patch)
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '设置保存失败')
  }
}

async function stopSelected() {
  try {
    await store.stopSelected()
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '停止任务失败')
  }
}

async function sendInput(text: string) {
  try {
    await store.sendInput(text)
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '发送输入失败')
  }
}

async function clearTasks() {
  try {
    await ElMessageBox.confirm('清空后会删除终端任务列表和对应输出日志。', '清空终端列表', {
      confirmButtonText: '清空',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await store.clearTasks()
    ElMessage.success('终端列表已清空')
  } catch (error) {
    if (error === 'cancel' || error === 'close') return
    ElMessage.error(error instanceof Error ? error.message : '清空列表失败')
  }
}

async function deleteTask(taskId: string) {
  try {
    await ElMessageBox.confirm('删除后会清理这个任务的历史输出日志。', '删除终端任务', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await store.deleteTask(taskId)
    ElMessage.success('任务已删除')
  } catch (error) {
    if (error === 'cancel' || error === 'close') return
    ElMessage.error(error instanceof Error ? error.message : '删除任务失败')
  }
}
</script>

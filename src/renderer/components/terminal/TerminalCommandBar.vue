<template>
  <div class="terminal-command-bar">
    <div class="preset-strip">
      <el-button v-for="preset in presets" :key="preset.id" type="primary" plain @click="$emit('run-preset', preset.id)">
        {{ preset.title }}
      </el-button>
    </div>
    <div class="terminal-settings-strip">
      <el-button-group>
        <el-button size="small" :type="settings?.theme === 'dark' ? 'primary' : 'default'" @click="$emit('update-settings', { theme: 'dark' })">
          暗色
        </el-button>
        <el-button size="small" :type="settings?.theme === 'light' ? 'primary' : 'default'" @click="$emit('update-settings', { theme: 'light' })">
          亮色
        </el-button>
      </el-button-group>
      <el-button size="small" @click="$emit('update-settings', { allowFreeCommand: !(settings?.allowFreeCommand ?? false) })">
        {{ settings?.allowFreeCommand ? '关闭自由命令' : '开启自由命令' }}
      </el-button>
    </div>
    <el-input
      v-if="settings?.allowFreeCommand"
      v-model="command"
      class="free-command-input"
      placeholder="输入命令，例如 npm run build"
      clearable
      @keyup.enter="runCommand"
    >
      <template #append>
        <el-button @click="runCommand">运行</el-button>
      </template>
    </el-input>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { TerminalPresetCommand, TerminalSettings } from '../../types/terminal'

defineProps<{
  presets: TerminalPresetCommand[]
  settings: TerminalSettings | null
}>()

const emit = defineEmits<{
  'run-preset': [presetId: string]
  'run-command': [command: string]
  'update-settings': [patch: Partial<TerminalSettings>]
}>()

const command = ref('')

function runCommand() {
  const nextCommand = command.value.trim()
  if (!nextCommand) return
  emit('run-command', nextCommand)
  command.value = ''
}
</script>

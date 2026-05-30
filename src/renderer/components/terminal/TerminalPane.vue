<template>
  <div ref="terminalHost" class="terminal-pane" />
</template>

<script setup lang="ts">
import { Terminal } from '@xterm/xterm'
import '@xterm/xterm/css/xterm.css'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { TerminalTheme } from '../../types/terminal'

const props = defineProps<{
  output: string
  theme: TerminalTheme
}>()

const terminalHost = ref<HTMLElement | null>(null)
let terminal: Terminal | null = null

onMounted(() => {
  terminal = new Terminal({
    convertEol: true,
    cursorBlink: false,
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
    fontSize: 13,
    lineHeight: 1.35,
    scrollback: 10000,
    theme: themeConfig(props.theme)
  })

  terminal.open(terminalHost.value!)
  writeOutput(props.output)
})

onBeforeUnmount(() => {
  terminal?.dispose()
  terminal = null
})

watch(
  () => props.output,
  (output) => writeOutput(output)
)

watch(
  () => props.theme,
  (theme) => {
    if (terminal) {
      terminal.options.theme = themeConfig(theme)
    }
  }
)

function writeOutput(output: string) {
  if (!terminal) return
  terminal.clear()
  terminal.write(output || '\x1b[90m等待任务输出...\x1b[0m')
}

function themeConfig(theme: TerminalTheme) {
  if (theme === 'light') {
    return {
      background: '#f8fafc',
      foreground: '#111827',
      cursor: '#2563eb',
      selectionBackground: '#bfdbfe'
    }
  }

  return {
    background: '#0b1020',
    foreground: '#e5e7eb',
    cursor: '#93c5fd',
    selectionBackground: '#334155'
  }
}
</script>

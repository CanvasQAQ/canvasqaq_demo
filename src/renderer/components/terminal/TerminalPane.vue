<template>
  <div ref="terminalHost" class="terminal-pane" />
</template>

<script setup lang="ts">
import { FitAddon } from '@xterm/addon-fit'
import { Terminal } from '@xterm/xterm'
import '@xterm/xterm/css/xterm.css'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { TerminalTheme } from '../../types/terminal'
import { createTerminalWritePlan } from './output-diff'

const props = defineProps<{
  output: string
  theme: TerminalTheme
}>()

const terminalHost = ref<HTMLElement | null>(null)
let terminal: Terminal | null = null
let fitAddon: FitAddon | null = null
let resizeObserver: ResizeObserver | null = null
let writtenOutput = ''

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

  fitAddon = new FitAddon()
  terminal.loadAddon(fitAddon)
  terminal.open(terminalHost.value!)
  fitTerminal()
  resizeObserver = new ResizeObserver(() => fitTerminal())
  resizeObserver.observe(terminalHost.value!)
  writeOutput(props.output)
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
  fitAddon = null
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
  const fallback = output || '\x1b[90m等待任务输出...\x1b[0m'
  const plan = createTerminalWritePlan(writtenOutput, fallback)

  if (plan.reset) {
    terminal.reset()
    fitTerminal()
  }

  if (plan.data) {
    terminal.write(plan.data)
  }
  writtenOutput = fallback
}

function fitTerminal() {
  try {
    fitAddon?.fit()
  } catch {
    // xterm can throw before layout has a measurable size; the next resize tick will fit it.
  }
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
    background: '#111827',
    foreground: '#e5e7eb',
    cursor: '#93c5fd',
    selectionBackground: '#334155'
  }
}
</script>

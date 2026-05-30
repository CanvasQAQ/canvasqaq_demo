import { createRouter, createWebHashHistory } from 'vue-router'
import BlankToolTemplateView from './views/BlankToolTemplateView.vue'
import ChartReaderView from './views/ChartReaderView.vue'
import DocsView from './views/DocsView.vue'
import FolderAnalyzerView from './views/FolderAnalyzerView.vue'
import HistoryView from './views/HistoryView.vue'
import SettingsView from './views/SettingsView.vue'
import TerminalAppView from './views/TerminalAppView.vue'
import ToolCenterView from './views/ToolCenterView.vue'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: ToolCenterView },
    { path: '/tools/folder-analyzer', component: FolderAnalyzerView },
    { path: '/tools/chart-reader', component: ChartReaderView },
    { path: '/tools/blank-template', component: BlankToolTemplateView },
    { path: '/terminal', component: TerminalAppView },
    { path: '/history', component: HistoryView },
    { path: '/settings', component: SettingsView },
    { path: '/docs', component: DocsView }
  ]
})

import { app, BrowserWindow } from 'electron'
import { join } from 'node:path'
import { registerTaskIpc } from './ipc/task-ipc'
import { createDefaultToolRegistry } from './tasks/default-tools'
import { JobStore } from './tasks/job-store'
import { TaskRunner } from './tasks/task-runner'

async function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 980,
    minHeight: 680,
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  if (!app.isPackaged) {
    await mainWindow.loadURL('http://127.0.0.1:5173')
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    await mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(async () => {
  const registry = createDefaultToolRegistry()
  const store = new JobStore(join(app.getPath('userData'), 'jobs'))
  registerTaskIpc(new TaskRunner({ registry, store }))
  await createWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    void createWindow()
  }
})

const { app, BrowserWindow, ipcMain, Menu } = require('electron')
const { join } = require('path')
const { readFileSync, writeFileSync, existsSync, mkdirSync } = require('fs')

const DATA_DIR = join(app.getPath('userData'), 'xiaole-sign-data')
const NOTES_FILE = join(DATA_DIR, 'notes.json')
const SETTINGS_FILE = join(DATA_DIR, 'settings.json')

function ensureDataDir() {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true })
  }
}

function handleFileIO() {
  ipcMain.handle('read-notes', () => {
    ensureDataDir()
    if (!existsSync(NOTES_FILE)) {
      writeFileSync(NOTES_FILE, JSON.stringify([], null, 2), 'utf-8')
      return []
    }
    return JSON.parse(readFileSync(NOTES_FILE, 'utf-8'))
  })

  ipcMain.handle('write-notes', (_event, notes) => {
    ensureDataDir()
    writeFileSync(NOTES_FILE, notes, 'utf-8')
    return true
  })

  ipcMain.handle('read-settings', () => {
    ensureDataDir()
    if (!existsSync(SETTINGS_FILE)) {
      const defaults = {
        notifications: true,
        language: '简体中文',
        theme: 'light',
        fontSize: 'standard',
        autoSync: true,
        backupFrequency: '每天'
      }
      writeFileSync(SETTINGS_FILE, JSON.stringify(defaults, null, 2), 'utf-8')
      return defaults
    }
    return JSON.parse(readFileSync(SETTINGS_FILE, 'utf-8'))
  })

  ipcMain.handle('write-settings', (_event, settings) => {
    ensureDataDir()
    writeFileSync(SETTINGS_FILE, settings, 'utf-8')
    return true
  })
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 380,
    height: 780,
    resizable: true,
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    show: false
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173')
  } else {
    mainWindow.loadFile(join(__dirname, '../dist-renderer/index.html'))
  }
}

app.whenReady().then(() => {
  // 移除默认菜单栏（File, Edit, View, Window, Help）
  Menu.setApplicationMenu(null)

  handleFileIO()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

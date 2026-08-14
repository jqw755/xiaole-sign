const { app, BrowserWindow, ipcMain, Menu, Tray, nativeImage, dialog, Notification, shell } = require('electron')
const { join } = require('path')
const { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync } = require('fs')

// 配置文件固定放在 userData 根目录（不随数据目录迁移），用于记录自定义数据目录
const CONFIG_FILE = join(app.getPath('userData'), 'xiaole-config.json')

let DATA_DIR = join(app.getPath('userData'), 'xiaole-sign-data')
let NOTES_FILE = join(DATA_DIR, 'notes.json')
let SETTINGS_FILE = join(DATA_DIR, 'settings.json')
let CATEGORIES_FILE = join(DATA_DIR, 'categories.json')

// 启动时读取配置文件，应用自定义数据目录
function loadDataDirConfig() {
  try {
    if (existsSync(CONFIG_FILE)) {
      const cfg = JSON.parse(readFileSync(CONFIG_FILE, 'utf-8'))
      if (cfg.dataDir && typeof cfg.dataDir === 'string' && cfg.dataDir.trim()) {
        DATA_DIR = cfg.dataDir.trim()
      }
    }
  } catch (_) {}
  NOTES_FILE = join(DATA_DIR, 'notes.json')
  SETTINGS_FILE = join(DATA_DIR, 'settings.json')
  CATEGORIES_FILE = join(DATA_DIR, 'categories.json')
}

let mainWindow = null
let tray = null
const floatWindows = new Map()

const DEFAULT_SETTINGS = {
  notifications: true,
  language: '简体中文',
  theme: 'light',
  fontSize: 'standard',
  minimizeToTray: true,
  openAtLogin: false,
  sortBy: 'recent',
  windowAlwaysOnTop: false
}

const DEFAULT_CATEGORIES = [
  { id: 'work', name: '工作', color: '#FFF3CD' },
  { id: 'life', name: '生活', color: '#FFD6E0' },
  { id: 'code', name: '代码', color: '#D4EDDA' },
  { id: 'reading', name: '书摘', color: '#FFF8E1' },
  { id: 'inspiration', name: '灵感', color: '#D0EBFF' }
]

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
      writeFileSync(SETTINGS_FILE, JSON.stringify(DEFAULT_SETTINGS, null, 2), 'utf-8')
      return DEFAULT_SETTINGS
    }
    return { ...DEFAULT_SETTINGS, ...JSON.parse(readFileSync(SETTINGS_FILE, 'utf-8')) }
  })

  ipcMain.handle('write-settings', (_event, settings) => {
    ensureDataDir()
    writeFileSync(SETTINGS_FILE, settings, 'utf-8')
    return true
  })

  ipcMain.handle('read-categories', () => {
    ensureDataDir()
    if (!existsSync(CATEGORIES_FILE)) {
      writeFileSync(CATEGORIES_FILE, JSON.stringify(DEFAULT_CATEGORIES, null, 2), 'utf-8')
      return DEFAULT_CATEGORIES
    }
    return JSON.parse(readFileSync(CATEGORIES_FILE, 'utf-8'))
  })

  ipcMain.handle('write-categories', (_event, categories) => {
    ensureDataDir()
    writeFileSync(CATEGORIES_FILE, categories, 'utf-8')
    return true
  })

  ipcMain.handle('set-main-always-on-top', (_e, flag) => {
    if (mainWindow) mainWindow.setAlwaysOnTop(!!flag)
    return true
  })

  ipcMain.handle('get-data-dir', () => DATA_DIR)

  // 修改数据目录：保存配置、创建目录、迁移现有数据文件
  ipcMain.handle('set-data-dir', async (_e, dir) => {
    if (!dir || typeof dir !== 'string') return { ok: false, message: '路径无效' }
    const target = dir.trim()
    if (!target) return { ok: false, message: '路径为空' }
    try {
      mkdirSync(target, { recursive: true })
      // 迁移旧数据目录中的数据文件到新目录（仅当新目录中不存在时）
      const files = ['notes.json', 'settings.json', 'categories.json']
      for (const f of files) {
        const src = join(DATA_DIR, f)
        const dst = join(target, f)
        if (existsSync(src) && !existsSync(dst)) {
          copyFileSync(src, dst)
        }
      }
      writeFileSync(CONFIG_FILE, JSON.stringify({ dataDir: target }, null, 2), 'utf-8')
      // 生效到内存中的路径，后续读写自动指向新目录
      DATA_DIR = target
      NOTES_FILE = join(DATA_DIR, 'notes.json')
      SETTINGS_FILE = join(DATA_DIR, 'settings.json')
      CATEGORIES_FILE = join(DATA_DIR, 'categories.json')
      return { ok: true }
    } catch (e) {
      return { ok: false, message: e.message || '修改失败' }
    }
  })

  // 在系统文件管理器中打开数据目录
  ipcMain.handle('open-data-dir', async () => {
    ensureDataDir()
    const err = await shell.openPath(DATA_DIR)
    return err ? false : true
  })

  // 数据导出
  ipcMain.handle('export-notes', async () => {
    const { canceled, filePath } = await dialog.showSaveDialog({
      title: '导出便签数据',
      defaultPath: `xiaole-notes-backup-${new Date().toISOString().slice(0, 10)}.json`,
      filters: [{ name: 'JSON', extensions: ['json'] }]
    })
    if (canceled || !filePath) return false
    ensureDataDir()
    const data = existsSync(NOTES_FILE) ? readFileSync(NOTES_FILE, 'utf-8') : '[]'
    writeFileSync(filePath, data, 'utf-8')
    return true
  })

  // 数据导入（合并）
  ipcMain.handle('import-notes', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog({
      title: '导入便签数据',
      filters: [{ name: 'JSON', extensions: ['json'] }],
      properties: ['openFile']
    })
    if (canceled || !filePaths.length) return null
    try {
      const imported = JSON.parse(readFileSync(filePaths[0], 'utf-8'))
      if (!Array.isArray(imported)) return null
      ensureDataDir()
      const existing = existsSync(NOTES_FILE) ? JSON.parse(readFileSync(NOTES_FILE, 'utf-8')) : []
      const existingIds = new Set(existing.map((n) => n.id))
      const merged = [...existing]
      for (const n of imported) {
        if (!existingIds.has(n.id)) merged.push(n)
      }
      writeFileSync(NOTES_FILE, JSON.stringify(merged, null, 2), 'utf-8')
      return merged
    } catch (e) {
      return null
    }
  })

  // 选择图片，返回 base64 data URL
  ipcMain.handle('pick-image', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog({
      title: '选择图片',
      filters: [{ name: '图片', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'] }],
      properties: ['openFile']
    })
    if (canceled || !filePaths.length) return null
    const filePath = filePaths[0]
    const buf = readFileSync(filePath)
    // 限制 2MB
    if (buf.length > 2 * 1024 * 1024) return { error: 'too-large' }
    const ext = filePath.split('.').pop().toLowerCase()
    const mimeMap = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp' }
    const mime = mimeMap[ext] || 'image/png'
    return { dataUrl: 'data:' + mime + ';base64,' + buf.toString('base64') }
  })

  // 打开独立便签浮窗
  ipcMain.handle('open-note-window', (_e, id) => {
    if (!id) return false
    if (floatWindows.has(id)) {
      const w = floatWindows.get(id)
      if (w.isMinimized()) w.restore()
      w.show()
      w.focus()
      return true
    }
    const win = new BrowserWindow({
      width: 300,
      height: 360,
      frame: false,
      alwaysOnTop: true,
      resizable: true,
      icon: join(__dirname, 'tray-icon.png'),
      webPreferences: {
        preload: join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false
      }
    })
    floatWindows.set(id, win)
    win.on('closed', () => floatWindows.delete(id))
    if (process.env.NODE_ENV === 'development') {
      win.loadURL('http://localhost:5173/#/float/' + encodeURIComponent(id))
    } else {
      win.loadFile(join(__dirname, '../dist-renderer/index.html'), { hash: '/float/' + encodeURIComponent(id) })
    }
    return true
  })

  // 浮窗置顶切换
  ipcMain.handle('set-float-always-on-top', (e, flag) => {
    const win = BrowserWindow.fromWebContents(e.sender)
    if (win) win.setAlwaysOnTop(!!flag)
    return true
  })

  // 关闭当前浮窗
  ipcMain.handle('close-float-window', (e) => {
    const win = BrowserWindow.fromWebContents(e.sender)
    if (win) win.close()
    return true
  })
}

// 提醒检查
const firedReminders = new Set()
function startReminderChecker() {
  setInterval(() => {
    let settings = DEFAULT_SETTINGS
    try {
      if (existsSync(SETTINGS_FILE)) {
        settings = { ...DEFAULT_SETTINGS, ...JSON.parse(readFileSync(SETTINGS_FILE, 'utf-8')) }
      }
    } catch (_) {}
    if (!settings.notifications) return
    if (!existsSync(NOTES_FILE)) return
    let notes = []
    try {
      notes = JSON.parse(readFileSync(NOTES_FILE, 'utf-8'))
    } catch (_) { return }
    const now = Date.now()
    for (const note of notes) {
      if (!note.reminder) continue
      const t = new Date(note.reminder).getTime()
      if (isNaN(t)) continue
      if (t <= now && !firedReminders.has(note.id)) {
        // 仅触发 1 小时内的提醒，避免启动时刷屏
        if (now - t < 60 * 60 * 1000) {
          firedReminders.add(note.id)
          const notif = new Notification({
            title: note.title || '便签提醒',
            body: note.content ? note.content.replace(/<[^>]*>/g, '').slice(0, 80) : '该处理便签了',
            silent: false
          })
          notif.on('click', () => showMainWindow())
          notif.show()
        } else {
          // 过期超过 1 小时的直接标记已触发
          firedReminders.add(note.id)
        }
      }
    }
  }, 30 * 1000)
}

function createTray() {
  const icon = nativeImage.createFromPath(join(__dirname, 'tray-icon.png'))
  tray = new Tray(icon.isEmpty() ? nativeImage.createEmpty() : icon)
  tray.setToolTip('小乐签')

  function buildMenu() {
    const contextMenu = Menu.buildFromTemplate([
      {
        label: '新建便签',
        click: () => openNewNote()
      },
      {
        label: '显示主窗口',
        click: () => showMainWindow()
      },
      {
        label: '退出',
        click: () => {
          app.isQuitting = true
          app.quit()
        }
      }
    ])
    tray.setContextMenu(contextMenu)
  }
  buildMenu()

  tray.on('click', () => {
    if (mainWindow && mainWindow.isVisible()) {
      mainWindow.hide()
    } else {
      showMainWindow()
    }
  })
}

function showMainWindow() {
  if (!mainWindow) {
    createWindow()
  } else {
    if (mainWindow.isMinimized()) mainWindow.restore()
    mainWindow.show()
    mainWindow.focus()
  }
}

// 托盘「新建便签」：显示主窗口并通知渲染进程跳转到编辑页
function openNewNote() {
  if (!mainWindow) {
    createWindow()
    mainWindow.once('ready-to-show', () => {
      mainWindow.show()
      mainWindow.webContents.send('new-note')
    })
    return
  }
  if (mainWindow.isMinimized()) mainWindow.restore()
  mainWindow.show()
  mainWindow.focus()
  mainWindow.webContents.send('new-note')
}

function applyOpenAtLogin(openAtLogin) {
  app.setLoginItemSettings({
    openAtLogin: !!openAtLogin,
    args: ['--hidden']
  })
}

// 是否启用「最小化到托盘」
function shouldMinimizeToTray() {
  try {
    if (existsSync(SETTINGS_FILE)) {
      const settings = { ...DEFAULT_SETTINGS, ...JSON.parse(readFileSync(SETTINGS_FILE, 'utf-8')) }
      return !!settings.minimizeToTray
    }
  } catch (_) {}
  return !!DEFAULT_SETTINGS.minimizeToTray
}

function createWindow(hidden) {
  mainWindow = new BrowserWindow({
    width: 380,
    height: 780,
    resizable: true,
    icon: join(__dirname, 'tray-icon.png'),
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    show: false
  })

  mainWindow.on('ready-to-show', () => {
    // 应用窗口置顶设置
    let settings = DEFAULT_SETTINGS
    try {
      if (existsSync(SETTINGS_FILE)) {
        settings = { ...DEFAULT_SETTINGS, ...JSON.parse(readFileSync(SETTINGS_FILE, 'utf-8')) }
      }
    } catch (_) {}
    if (settings.windowAlwaysOnTop) mainWindow.setAlwaysOnTop(true)
    if (!hidden) mainWindow.show()
  })

  // 最小化到托盘：点击最小化按钮时隐藏窗口而非缩到任务栏
  mainWindow.on('minimize', (e) => {
    if (!app.isQuitting && shouldMinimizeToTray()) {
      e.preventDefault()
      mainWindow.hide()
    }
  })

  // 关闭时最小化到托盘（若启用）
  mainWindow.on('close', (e) => {
    if (!app.isQuitting && shouldMinimizeToTray()) {
      e.preventDefault()
      mainWindow.hide()
    }
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173')
  } else {
    mainWindow.loadFile(join(__dirname, '../dist-renderer/index.html'))
  }
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null)

  loadDataDirConfig()

  // Windows 上必须设置 AppUserModelID，否则系统通知不会显示
  app.setAppUserModelId('com.xiaole.sign')

  handleFileIO()
  createTray()
  createWindow(!!process.argv.includes('--hidden'))
  startReminderChecker()

  // 同步开机自启设置
  try {
    const settings = { ...DEFAULT_SETTINGS, ...JSON.parse(readFileSync(SETTINGS_FILE, 'utf-8')) }
    applyOpenAtLogin(settings.openAtLogin)
  } catch (_) {}

  // 开机自启设置变更 IPC
  ipcMain.handle('set-open-at-login', (_e, openAtLogin) => {
    applyOpenAtLogin(openAtLogin)
    return true
  })

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.isQuitting = true
    app.quit()
  }
})

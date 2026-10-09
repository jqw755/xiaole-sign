const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  readNotes: () => ipcRenderer.invoke('read-notes'),
  writeNotes: (notes) => ipcRenderer.invoke('write-notes', notes),
  readSettings: () => ipcRenderer.invoke('read-settings'),
  writeSettings: (settings) => ipcRenderer.invoke('write-settings', settings),
  setOpenAtLogin: (openAtLogin) => ipcRenderer.invoke('set-open-at-login', openAtLogin),
  exportNotes: () => ipcRenderer.invoke('export-notes'),
  importNotes: () => ipcRenderer.invoke('import-notes'),
  pickImage: () => ipcRenderer.invoke('pick-image'),
  openNoteWindow: (id) => ipcRenderer.invoke('open-note-window', id),
  setFloatAlwaysOnTop: (flag) => ipcRenderer.invoke('set-float-always-on-top', flag),
  closeFloatWindow: () => ipcRenderer.invoke('close-float-window'),
  readCategories: () => ipcRenderer.invoke('read-categories'),
  writeCategories: (categories) => ipcRenderer.invoke('write-categories', categories),
  setMainAlwaysOnTop: (flag) => ipcRenderer.invoke('set-main-always-on-top', flag),
  getDataDir: () => ipcRenderer.invoke('get-data-dir'),
  getImagesDir: () => ipcRenderer.invoke('get-images-dir'),
  cleanupOrphanImages: (names, dryRun) => ipcRenderer.invoke('cleanup-orphan-images', names, dryRun),
  setDataDir: (dir) => ipcRenderer.invoke('set-data-dir', dir),
  openDataDir: () => ipcRenderer.invoke('open-data-dir'),
  onNewNote: (callback) => ipcRenderer.on('new-note', () => callback())
})

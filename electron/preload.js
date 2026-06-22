const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  readNotes: () => ipcRenderer.invoke('read-notes'),
  writeNotes: (notes) => ipcRenderer.invoke('write-notes', notes),
  readSettings: () => ipcRenderer.invoke('read-settings'),
  writeSettings: (settings) => ipcRenderer.invoke('write-settings', settings)
})

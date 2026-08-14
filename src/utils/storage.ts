const api = window.electronAPI

export async function loadNotesFromFile(): Promise<any[]> {
  if (api) {
    return await api.readNotes()
  }
  const stored = localStorage.getItem('xiaole-notes')
  return stored ? JSON.parse(stored) : []
}

export async function saveNotesToFile(notes: any[]): Promise<void> {
  const data = JSON.stringify(notes, null, 2)
  if (api) {
    await api.writeNotes(data)
  } else {
    localStorage.setItem('xiaole-notes', data)
  }
}

export async function loadSettingsFromFile(): Promise<any> {
  if (api) {
    return await api.readSettings()
  }
  const stored = localStorage.getItem('xiaole-settings')
  return stored ? JSON.parse(stored) : null
}

export async function saveSettingsToFile(settings: any): Promise<void> {
  const data = JSON.stringify(settings, null, 2)
  if (api) {
    await api.writeSettings(data)
  } else {
    localStorage.setItem('xiaole-settings', data)
  }
}

export async function setOpenAtLogin(openAtLogin: boolean): Promise<void> {
  if (api && api.setOpenAtLogin) {
    await api.setOpenAtLogin(openAtLogin)
  }
}

export async function setMainAlwaysOnTop(flag: boolean): Promise<boolean> {
  if (api && api.setMainAlwaysOnTop) {
    return await api.setMainAlwaysOnTop(flag)
  }
  return false
}

export async function getDataDir(): Promise<string> {
  if (api && api.getDataDir) {
    return await api.getDataDir()
  }
  return ''
}

export async function setDataDir(dir: string): Promise<{ ok: boolean; message?: string }> {
  if (api && api.setDataDir) {
    return await api.setDataDir(dir)
  }
  return { ok: false, message: '当前环境不支持修改数据目录' }
}

export async function openDataDir(): Promise<boolean> {
  if (api && api.openDataDir) {
    return await api.openDataDir()
  }
  return false
}

export async function loadCategoriesFromFile(): Promise<any[] | null> {
  if (api) {
    return await api.readCategories()
  }
  const stored = localStorage.getItem('xiaole-categories')
  return stored ? JSON.parse(stored) : null
}

export async function saveCategoriesToFile(categories: any[]): Promise<void> {
  const data = JSON.stringify(categories, null, 2)
  if (api) {
    await api.writeCategories(data)
  } else {
    localStorage.setItem('xiaole-categories', data)
  }
}

export async function exportNotes(): Promise<boolean> {
  if (api && api.exportNotes) {
    return await api.exportNotes()
  }
  return false
}

export async function importNotes(): Promise<any[] | null> {
  if (api && api.importNotes) {
    return await api.importNotes()
  }
  return null
}

export async function pickImage(): Promise<{ dataUrl: string } | { error: string } | null> {
  if (api && api.pickImage) {
    return await api.pickImage()
  }
  return null
}

export async function openNoteWindow(id: string): Promise<boolean> {
  if (api && api.openNoteWindow) {
    return await api.openNoteWindow(id)
  }
  return false
}

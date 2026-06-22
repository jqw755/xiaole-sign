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

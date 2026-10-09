const api = window.electronAPI

// 统一判断主进程写入结果：{ok:false} 视为失败，交给调用方决定提示与否
function assertWriteOk(res: unknown) {
  if (res && typeof res === 'object' && (res as { ok?: boolean }).ok === false) {
    throw new Error((res as { message?: string }).message || '写入失败')
  }
}

export async function loadNotesFromFile(): Promise<any[] | null> {
  try {
    if (api) {
      const data = await api.readNotes()
      return Array.isArray(data) ? data : []
    }
    const stored = localStorage.getItem('xiaole-notes')
    const data = stored ? JSON.parse(stored) : []
    return Array.isArray(data) ? data : []
  } catch (e) {
    console.error('[storage] 读取便签失败', e)
    return null
  }
}

export async function saveNotesToFile(notes: any[]): Promise<void> {
  const data = JSON.stringify(notes, null, 2)
  if (api) {
    assertWriteOk(await api.writeNotes(data))
  } else {
    localStorage.setItem('xiaole-notes', data)
  }
}

export async function loadSettingsFromFile(): Promise<any> {
  try {
    if (api) {
      return await api.readSettings()
    }
    const stored = localStorage.getItem('xiaole-settings')
    return stored ? JSON.parse(stored) : null
  } catch (e) {
    console.error('[storage] 读取设置失败', e)
    return null
  }
}

export async function saveSettingsToFile(settings: any): Promise<void> {
  const data = JSON.stringify(settings, null, 2)
  if (api) {
    assertWriteOk(await api.writeSettings(data))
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

// 图片存放目录（数据目录下的 images 子目录），导出备份时需要提示用户一并带走
export async function getImagesDir(): Promise<string> {
  if (api && api.getImagesDir) {
    return await api.getImagesDir()
  }
  return ''
}

export interface CleanupImagesResult {
  ok: boolean
  count: number
  bytes: number
  failed: number
  message?: string
}

// 清理未被任何便签引用的图片文件；dryRun=true 时只统计不删除。
// names 传当前便签正文里引用到的文件名（含回收站便签），少传会导致误删，多传只是少清理。
export async function cleanupOrphanImages(names: string[], dryRun = false): Promise<CleanupImagesResult> {
  if (api && api.cleanupOrphanImages) {
    const res = await api.cleanupOrphanImages(names, dryRun)
    return {
      ok: !!res?.ok,
      count: res?.count ?? 0,
      bytes: res?.bytes ?? 0,
      failed: res?.failed ?? 0,
      message: res?.message
    }
  }
  return { ok: false, count: 0, bytes: 0, failed: 0 }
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
  try {
    if (api) {
      const data = await api.readCategories()
      return Array.isArray(data) ? data : null
    }
    const stored = localStorage.getItem('xiaole-categories')
    const data = stored ? JSON.parse(stored) : null
    return Array.isArray(data) ? data : null
  } catch (e) {
    console.error('[storage] 读取分类失败', e)
    return null
  }
}

export async function saveCategoriesToFile(categories: any[]): Promise<void> {
  const data = JSON.stringify(categories, null, 2)
  if (api) {
    assertWriteOk(await api.writeCategories(data))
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

// 选图：主进程会把图片复制到数据目录的 images 子目录，这里只拿到可直接渲染的协议地址
export async function pickImage(): Promise<{ url: string } | { error: string } | null> {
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

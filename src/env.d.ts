/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

// 主进程写入类接口统一返回 { ok, message }，失败时 ok=false（注意：对象恒为真值，不能直接当布尔用）
interface ElectronWriteResult {
  ok: boolean
  message?: string
}

// 清理未引用图片的结果：dryRun 时 count/bytes 为"待删除"的统计值
interface ElectronCleanupResult {
  ok: boolean
  count?: number
  bytes?: number
  failed?: number
  skipped?: number
  message?: string
}

interface ElectronAPI {
  readNotes: () => Promise<any[]>
  writeNotes: (notes: string) => Promise<ElectronWriteResult>
  readSettings: () => Promise<any>
  writeSettings: (settings: string) => Promise<ElectronWriteResult>
  setOpenAtLogin: (openAtLogin: boolean) => Promise<boolean>
  exportNotes: () => Promise<boolean>
  importNotes: () => Promise<any[] | null>
  pickImage: () => Promise<{ url: string } | { error: string } | null>
  openNoteWindow: (id: string) => Promise<boolean>
  setFloatAlwaysOnTop: (flag: boolean) => Promise<boolean>
  closeFloatWindow: () => Promise<boolean>
  readCategories: () => Promise<any[] | null>
  writeCategories: (categories: string) => Promise<ElectronWriteResult>
  setMainAlwaysOnTop: (flag: boolean) => Promise<boolean>
  getDataDir: () => Promise<string>
  getImagesDir: () => Promise<string>
  cleanupOrphanImages: (names: string[], dryRun?: boolean) => Promise<ElectronCleanupResult>
  setDataDir: (dir: string) => Promise<{ ok: boolean; message?: string }>
  openDataDir: () => Promise<boolean>
  onNewNote: (callback: () => void) => void
}

interface Window {
  electronAPI?: ElectronAPI
}

/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

interface ElectronAPI {
  readNotes: () => Promise<any[]>
  writeNotes: (notes: string) => Promise<boolean>
  readSettings: () => Promise<any>
  writeSettings: (settings: string) => Promise<boolean>
  setOpenAtLogin: (openAtLogin: boolean) => Promise<boolean>
  exportNotes: () => Promise<boolean>
  importNotes: () => Promise<any[] | null>
  pickImage: () => Promise<{ dataUrl: string } | { error: string } | null>
  openNoteWindow: (id: string) => Promise<boolean>
  setFloatAlwaysOnTop: (flag: boolean) => Promise<boolean>
  closeFloatWindow: () => Promise<boolean>
  readCategories: () => Promise<any[] | null>
  writeCategories: (categories: string) => Promise<boolean>
  setMainAlwaysOnTop: (flag: boolean) => Promise<boolean>
  getDataDir: () => Promise<string>
  setDataDir: (dir: string) => Promise<{ ok: boolean; message?: string }>
  openDataDir: () => Promise<boolean>
  onNewNote: (callback: () => void) => void
}

interface Window {
  electronAPI?: ElectronAPI
}

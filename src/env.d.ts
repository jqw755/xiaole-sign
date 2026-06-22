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
}

interface Window {
  electronAPI?: ElectronAPI
}

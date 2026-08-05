export interface TodoItem {
  id: string
  text: string
  checked: boolean
}

export interface Note {
  id: string
  title: string
  content: string
  categoryId: string
  categoryName: string
  color: string
  pinned: boolean
  createdAt: string
  updatedAt: string
  todoList?: TodoItem[]
  reminder?: string
  deletedAt?: string
}

export interface Category {
  id: string
  name: string
  color: string
}

export interface Settings {
  notifications: boolean
  language: string
  theme: 'light' | 'dark'
  fontSize: 'small' | 'standard' | 'large'
  autoSync: boolean
  backupFrequency: '每天' | '每周' | '每月'
  minimizeToTray: boolean
  openAtLogin: boolean
  sortBy: 'recent' | 'created' | 'title'
  windowAlwaysOnTop: boolean
}

export const NOTE_COLORS: Record<string, string> = {
  default: '#FFFDE7',
  blue: '#E3F2FD',
  pink: '#FCE4EC',
  green: '#E8F5E9',
  yellow: '#FFF8E1',
  purple: '#F3E5F5',
  orange: '#FFF3E0',
  teal: '#E0F2F1'
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'work', name: '工作', color: '#FFF3CD' },
  { id: 'life', name: '生活', color: '#FFD6E0' },
  { id: 'code', name: '代码', color: '#D4EDDA' },
  { id: 'reading', name: '书摘', color: '#FFF8E1' },
  { id: 'inspiration', name: '灵感', color: '#D0EBFF' }
]

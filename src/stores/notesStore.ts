import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Note, Category } from '@/types'
import { DEFAULT_CATEGORIES } from '@/types'
import { loadNotesFromFile, saveNotesToFile, loadCategoriesFromFile, saveCategoriesToFile } from '@/utils/storage'

export const useNotesStore = defineStore('notes', () => {
  const notes = ref<Note[]>([])
  const categories = ref<Category[]>(DEFAULT_CATEGORIES)

  async function loadNotes() {
    const data = await loadNotesFromFile()
    if (data && data.length > 0) {
      notes.value = data
    }
  }

  async function loadCategories() {
    const data = await loadCategoriesFromFile()
    if (data && Array.isArray(data)) {
      categories.value = data
    }
  }

  async function saveNotes() {
    await saveNotesToFile(notes.value)
  }

  async function saveCategories() {
    await saveCategoriesToFile(categories.value)
  }

  const activeNotes = computed(() => notes.value.filter((n) => !n.deletedAt))

  const pinnedNotes = computed(() =>
    activeNotes.value
      .filter((n) => n.pinned)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  )

  const recentNotes = computed(() =>
    activeNotes.value
      .filter((n) => !n.pinned)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  )

  const trashedNotes = computed(() =>
    notes.value
      .filter((n) => n.deletedAt)
      .sort((a, b) => new Date(b.deletedAt!).getTime() - new Date(a.deletedAt!).getTime())
  )

  function getNoteById(id: string): Note | undefined {
    return notes.value.find((n) => n.id === id)
  }

  async function addNote(note: Note) {
    notes.value.unshift(note)
    await saveNotes()
  }

  async function updateNote(id: string, updates: Partial<Note>) {
    const idx = notes.value.findIndex((n) => n.id === id)
    if (idx !== -1) {
      notes.value[idx] = { ...notes.value[idx], ...updates, updatedAt: new Date().toISOString() }
      await saveNotes()
    }
  }

  // 软删除：移入回收站
  async function deleteNote(id: string) {
    const note = notes.value.find((n) => n.id === id)
    if (note) {
      note.deletedAt = new Date().toISOString()
      await saveNotes()
    }
  }

  // 从回收站恢复
  async function restoreNote(id: string) {
    const note = notes.value.find((n) => n.id === id)
    if (note) {
      note.deletedAt = undefined
      note.updatedAt = new Date().toISOString()
      await saveNotes()
    }
  }

  // 彻底删除
  async function permanentDelete(id: string) {
    notes.value = notes.value.filter((n) => n.id !== id)
    await saveNotes()
  }

  // 清空回收站
  async function emptyTrash() {
    notes.value = notes.value.filter((n) => !n.deletedAt)
    await saveNotes()
  }

  async function togglePin(id: string) {
    const note = notes.value.find((n) => n.id === id)
    if (note) {
      note.pinned = !note.pinned
      note.updatedAt = new Date().toISOString()
      await saveNotes()
    }
  }

  function getNotesByCategory(categoryId: string): Note[] {
    return activeNotes.value
      .filter((n) => n.categoryId === categoryId)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  }

  async function addCategory(cat: Category) {
    categories.value.push(cat)
    await saveCategories()
  }

  async function updateCategory(id: string, updates: Partial<Category>) {
    const idx = categories.value.findIndex((c) => c.id === id)
    if (idx !== -1) {
      categories.value[idx] = { ...categories.value[idx], ...updates }
      notes.value.forEach((n) => {
        if (n.categoryId === id && updates.name) {
          n.categoryName = updates.name
        }
      })
      await saveNotes()
      await saveCategories()
    }
  }

  async function deleteCategory(id: string) {
    categories.value = categories.value.filter((c) => c.id !== id)
    notes.value.forEach((n) => {
      if (n.categoryId === id) {
        n.categoryId = ''
        n.categoryName = ''
      }
    })
    await saveNotes()
    await saveCategories()
  }

  return {
    notes,
    categories,
    activeNotes,
    pinnedNotes,
    recentNotes,
    trashedNotes,
    loadNotes,
    saveNotes,
    loadCategories,
    saveCategories,
    getNoteById,
    addNote,
    updateNote,
    deleteNote,
    restoreNote,
    permanentDelete,
    emptyTrash,
    togglePin,
    getNotesByCategory,
    addCategory,
    updateCategory,
    deleteCategory
  }
})

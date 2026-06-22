import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Note, Category } from '@/types'
import { DEFAULT_CATEGORIES } from '@/types'
import { loadNotesFromFile, saveNotesToFile } from '@/utils/storage'

export const useNotesStore = defineStore('notes', () => {
  const notes = ref<Note[]>([])
  const categories = ref<Category[]>(DEFAULT_CATEGORIES)

  const pinnedNotes = computed(() =>
    notes.value
      .filter((n) => n.pinned)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  )

  const recentNotes = computed(() =>
    notes.value
      .filter((n) => !n.pinned)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  )

  async function loadNotes() {
    const data = await loadNotesFromFile()
    if (data && data.length > 0) {
      notes.value = data
    }
  }

  async function saveNotes() {
    await saveNotesToFile(notes.value)
  }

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

  async function deleteNote(id: string) {
    notes.value = notes.value.filter((n) => n.id !== id)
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
    return notes.value
      .filter((n) => n.categoryId === categoryId)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  }

  async function addCategory(cat: Category) {
    categories.value.push(cat)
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
  }

  return {
    notes,
    categories,
    pinnedNotes,
    recentNotes,
    loadNotes,
    saveNotes,
    getNoteById,
    addNote,
    updateNote,
    deleteNote,
    togglePin,
    getNotesByCategory,
    addCategory,
    updateCategory,
    deleteCategory
  }
})

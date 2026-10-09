import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Note, Category, TodoItem } from '@/types'
import { DEFAULT_CATEGORIES } from '@/types'
import { loadNotesFromFile, saveNotesToFile, loadCategoriesFromFile, saveCategoriesToFile } from '@/utils/storage'

// 外部导入 / 手工编辑过的数据文件可能缺字段，这里补齐，避免渲染时抛错导致整页白屏
function normalizeTodoList(raw: any): TodoItem[] | undefined {
  if (!Array.isArray(raw)) return undefined
  // 缺 id 时按序号派生，不用随机值：随机值每次启动都会变，会让待办项的 key 漂移
  return raw.map((item: any, i: number) => ({
    id: typeof item?.id === 'string' && item.id ? item.id : `todo_recovered_${i}`,
    text: typeof item?.text === 'string' ? item.text : '',
    checked: !!item?.checked
  }))
}

// 缺时间的脏数据统一用固定值兜底，避免这类便签每次启动都被当成「刚刚更新」顶到列表最前
const RECOVERED_TIME = '1970-01-01T00:00:00.000Z'

function normalizeNote(raw: any, index: number): Note {
  // 缺 id 时按序号派生：同一次启动内稳定，且下次保存会把这个 id 写进文件，之后一直稳定
  const id = typeof raw?.id === 'string' && raw.id ? raw.id : `note_recovered_${index}`
  const createdAt =
    typeof raw?.createdAt === 'string' && raw.createdAt
      ? raw.createdAt
      : typeof raw?.updatedAt === 'string' && raw.updatedAt
        ? raw.updatedAt
        : RECOVERED_TIME
  const updatedAt = typeof raw?.updatedAt === 'string' && raw.updatedAt ? raw.updatedAt : createdAt
  return {
    id,
    title: typeof raw?.title === 'string' ? raw.title : '',
    content: typeof raw?.content === 'string' ? raw.content : '',
    categoryId: typeof raw?.categoryId === 'string' ? raw.categoryId : '',
    categoryName: typeof raw?.categoryName === 'string' ? raw.categoryName : '',
    color: typeof raw?.color === 'string' ? raw.color : 'default',
    pinned: !!raw?.pinned,
    createdAt,
    updatedAt,
    todoList: normalizeTodoList(raw?.todoList),
    reminder: typeof raw?.reminder === 'string' ? raw.reminder : undefined,
    deletedAt: typeof raw?.deletedAt === 'string' ? raw.deletedAt : undefined
  }
}

export const useNotesStore = defineStore('notes', () => {
  const notes = ref<Note[]>([])
  const categories = ref<Category[]>(DEFAULT_CATEGORIES)
  // 是否已成功从磁盘加载过便签：破坏性操作（清理未引用图片）前必须确认，
  // 否则"读取失败导致便签为空"会被误判成"没有便签引用任何图片"，把图片全删掉。
  const loaded = ref(false)

  // 加载失败（读文件出错）返回 false，调用方据此提示用户，避免静默变成"空数据"
  async function loadNotes(): Promise<boolean> {
    const data = await loadNotesFromFile()
    if (data === null) return false
    notes.value = data.map(normalizeNote)
    loaded.value = true
    return true
  }

  async function loadCategories(): Promise<boolean> {
    const data = await loadCategoriesFromFile()
    if (data === null) return false
    categories.value = data as Category[]
    return true
  }

  // 写入结果：成功 true，失败 false（失败时调用方负责提示，绝不静默当作成功）
  async function saveNotes(): Promise<boolean> {
    try {
      await saveNotesToFile(notes.value)
      return true
    } catch (e) {
      console.error('[notes] 保存便签失败', e)
      return false
    }
  }

  async function saveCategories(): Promise<boolean> {
    try {
      await saveCategoriesToFile(categories.value)
      return true
    } catch (e) {
      console.error('[notes] 保存分类失败', e)
      return false
    }
  }

  // 先改内存再写盘，写盘失败则回滚，保证内存与磁盘一致；
  // 否则失败后内存里会留下未落盘的"幽灵便签"，下次保存成功就会被一起写进去，变成重复便签。
  async function commitNotes(next: Note[]): Promise<boolean> {
    const prev = notes.value
    notes.value = next
    if (await saveNotes()) return true
    notes.value = prev
    return false
  }

  async function commitCategories(next: Category[]): Promise<boolean> {
    const prev = categories.value
    categories.value = next
    if (await saveCategories()) return true
    categories.value = prev
    return false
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

  // 收集所有便签正文中引用到的图片文件名。
  // 回收站里的便签也要算（恢复后图片还得能显示），少算会导致清理时误删。
  function getReferencedImageNames(): string[] {
    const names = new Set<string>()
    const re = /xiaole-img:\/\/[^/]+\/([^"'\s>)]+)/g
    for (const note of notes.value) {
      const content = note.content || ''
      let m: RegExpExecArray | null
      while ((m = re.exec(content)) !== null) {
        try {
          names.add(decodeURIComponent(m[1]))
        } catch (_) {
          names.add(m[1])
        }
      }
    }
    return [...names]
  }

  async function addNote(note: Note): Promise<boolean> {
    return await commitNotes([note, ...notes.value])
  }

  // 找不到便签时返回 false，让调用方知道"什么都没写进去"，而不是误以为保存成功
  async function updateNote(id: string, updates: Partial<Note>): Promise<boolean> {
    if (!notes.value.some((n) => n.id === id)) return false
    const updatedAt = new Date().toISOString()
    return await commitNotes(
      notes.value.map((n) => (n.id === id ? { ...n, ...updates, updatedAt } : n))
    )
  }

  // 软删除：移入回收站
  async function deleteNote(id: string): Promise<boolean> {
    if (!notes.value.some((n) => n.id === id)) return false
    const deletedAt = new Date().toISOString()
    return await commitNotes(notes.value.map((n) => (n.id === id ? { ...n, deletedAt } : n)))
  }

  // 从回收站恢复
  async function restoreNote(id: string): Promise<boolean> {
    if (!notes.value.some((n) => n.id === id)) return false
    const updatedAt = new Date().toISOString()
    return await commitNotes(
      notes.value.map((n) => (n.id === id ? { ...n, deletedAt: undefined, updatedAt } : n))
    )
  }

  // 彻底删除
  async function permanentDelete(id: string): Promise<boolean> {
    return await commitNotes(notes.value.filter((n) => n.id !== id))
  }

  // 清空回收站
  async function emptyTrash(): Promise<boolean> {
    return await commitNotes(notes.value.filter((n) => !n.deletedAt))
  }

  async function togglePin(id: string): Promise<boolean> {
    if (!notes.value.some((n) => n.id === id)) return false
    const updatedAt = new Date().toISOString()
    return await commitNotes(
      notes.value.map((n) => (n.id === id ? { ...n, pinned: !n.pinned, updatedAt } : n))
    )
  }

  function getNotesByCategory(categoryId: string): Note[] {
    return activeNotes.value
      .filter((n) => n.categoryId === categoryId)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  }

  async function addCategory(cat: Category): Promise<boolean> {
    return await commitCategories([...categories.value, cat])
  }

  async function updateCategory(id: string, updates: Partial<Category>): Promise<boolean> {
    if (!categories.value.some((c) => c.id === id)) return false
    const nextCats = categories.value.map((c) => (c.id === id ? { ...c, ...updates } : c))
    const name = updates.name
    const nextNotes = name
      ? notes.value.map((n) => (n.categoryId === id ? { ...n, categoryName: name } : n))
      : notes.value
    if (!(await commitNotes(nextNotes))) return false
    return await commitCategories(nextCats)
  }

  async function deleteCategory(id: string): Promise<boolean> {
    const nextNotes = notes.value.map((n) =>
      n.categoryId === id ? { ...n, categoryId: '', categoryName: '' } : n
    )
    if (!(await commitNotes(nextNotes))) return false
    return await commitCategories(categories.value.filter((c) => c.id !== id))
  }

  return {
    notes,
    categories,
    loaded,
    activeNotes,
    pinnedNotes,
    recentNotes,
    trashedNotes,
    loadNotes,
    saveNotes,
    loadCategories,
    saveCategories,
    getNoteById,
    getReferencedImageNames,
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

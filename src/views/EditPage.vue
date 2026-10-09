<template>
  <div class="edit-page">
    <!-- 顶栏 -->
    <div class="edit-header">
      <button class="back-btn" @click="goBack">
        <AppIcon name="顶栏返回箭头" :size="20" color="#333" />
      </button>
      <span class="edit-title">{{ t('title_edit') }}</span>
      <div class="header-right">
        <button v-if="!isNew" class="copy-btn" @click="duplicateNote" title="复制便签">
          <AppIcon name="复制便签" :size="16" />
        </button>
        <button v-if="!isNew" class="delete-btn" @click="deleteCurrent">
          <AppIcon name="删除" :size="18" color="#999" />
        </button>
        <button class="save-btn" @click="saveNote">{{ t('save') }}</button>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="edit-body">
      <input
        v-model="noteTitle"
        class="title-input"
        :placeholder="t('title_placeholder')"
      />
      <div class="date-display">
        <span>{{ formattedDate }}</span>
        <span v-if="lastSavedAt" class="saved-hint">{{ t('saved_hint') }} {{ lastSavedAt }}</span>
      </div>
      <div class="pinned-row">
        <label>{{ t('label_pinned') }}</label>
        <ToggleSwitch v-model="notePinned" />
      </div>
      <div class="category-row">
        <label>{{ t('label_category') }}</label>
        <select v-model="noteCategoryId" class="category-select">
          <option value="">{{ t('uncategorized') }}</option>
          <option v-for="cat in notesStore.categories" :key="cat.id" :value="cat.id">
            {{ cat.name }}
          </option>
        </select>
      </div>
      <div class="color-row">
        <label>{{ t('label_color') }}</label>
        <div class="color-palette">
          <button
            v-for="(color, key) in NOTE_COLORS"
            :key="key"
            class="color-dot"
            :class="{ active: noteColor === key }"
            :style="{ backgroundColor: color }"
            @click="noteColor = key"
          ></button>
        </div>
      </div>
      <div class="mode-row">
        <label>{{ t('label_mode') }}</label>
        <div class="mode-switch">
          <button
            class="mode-btn"
            :class="{ active: noteMode === 'note' }"
            @click="noteMode = 'note'"
          >{{ t('mode_note') }}</button>
          <button
            class="mode-btn"
            :class="{ active: noteMode === 'todo' }"
            @click="noteMode = 'todo'"
          >{{ t('mode_todo') }}</button>
        </div>
      </div>
      <div class="reminder-row">
        <label>{{ t('label_reminder') }}</label>
        <input
          type="datetime-local"
          class="reminder-input"
          v-model="noteReminder"
        />
        <button v-if="noteReminder" class="reminder-clear" @click="noteReminder = ''">✕</button>
      </div>
      <!-- 待办清单 -->
      <div v-if="noteMode === 'todo'" class="todo-editor">
        <div v-for="item in noteTodoList" :key="item.id" class="todo-item">
          <input
            type="checkbox"
            class="todo-checkbox"
            :checked="item.checked"
            @change="toggleTodo(item.id)"
          />
          <input
            type="text"
            class="todo-text"
            :class="{ done: item.checked }"
            :value="item.text"
            @input="updateTodoText(item.id, ($event.target as HTMLInputElement).value)"
          />
          <button class="todo-del" @click="deleteTodo(item.id)">✕</button>
        </div>
        <div class="todo-add">
          <input
            v-model="newTodoText"
            type="text"
            class="todo-add-input"
            :placeholder="t('todo_add_placeholder')"
            @keyup.enter="addTodo"
          />
          <button class="todo-add-btn" @click="addTodo">+</button>
        </div>
      </div>
      <!-- 富文本笔记 -->
      <div
        v-else
        ref="editorRef"
        class="rich-editor"
        contenteditable="true"
        @input="onInput"
        @paste="onPaste"
      ></div>
    </div>

    <!-- 工具栏 -->
    <div class="editor-toolbar">
      <button class="tool-btn" :class="{ active: isActive('bold') }" @click="execCmd('bold')" title="加粗"><b>B</b></button>
      <button class="tool-btn" :class="{ active: isActive('italic') }" @click="execCmd('italic')" title="斜体"><i>I</i></button>
      <button class="tool-btn" :class="{ active: isActive('underline') }" @click="execCmd('underline')" title="下划线"><u>U</u></button>
      <button class="tool-btn" :class="{ active: isActive('strikeThrough') }" @click="execCmd('strikeThrough')" title="删除线"><s>S</s></button>
      <div class="tool-separator"></div>
      <button class="tool-btn" :class="{ active: isActive('formatBlock') }" @click="toggleHeading" title="标题">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <text x="1" y="7" font-size="8" font-weight="bold" fill="currentColor">H</text>
          <text x="9" y="6" font-size="6" fill="currentColor">1</text>
        </svg>
      </button>
      <button class="tool-btn" :class="{ active: isActive('insertUnorderedList') }" @click="execCmd('insertUnorderedList')" title="列表">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect x="1" y="3" width="2" height="2" rx="0.5" fill="currentColor"/>
          <rect x="5" y="3.5" width="10" height="1" rx="0.5" fill="currentColor"/>
          <rect x="1" y="7" width="2" height="2" rx="0.5" fill="currentColor"/>
          <rect x="5" y="7.5" width="10" height="1" rx="0.5" fill="currentColor"/>
          <rect x="1" y="11" width="2" height="2" rx="0.5" fill="currentColor"/>
          <rect x="5" y="11.5" width="10" height="1" rx="0.5" fill="currentColor"/>
        </svg>
      </button>
      <button class="tool-btn" :class="{ active: isActive('insertOrderedList') }" @click="execCmd('insertOrderedList')" title="数字列表">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <text x="0" y="6" font-size="7" fill="currentColor">1.</text>
          <rect x="10" y="3.5" width="5" height="1" rx="0.5" fill="currentColor"/>
          <text x="0" y="10" font-size="7" fill="currentColor">2.</text>
          <rect x="10" y="7.5" width="5" height="1" rx="0.5" fill="currentColor"/>
          <text x="0" y="14" font-size="7" fill="currentColor">3.</text>
          <rect x="10" y="11.5" width="5" height="1" rx="0.5" fill="currentColor"/>
        </svg>
      </button>
      <div class="tool-separator"></div>
      <div class="color-picker-wrapper">
        <button class="tool-btn" title="文字颜色">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2" y="2" width="12" height="12" rx="2" :fill="textColor"/>
          </svg>
        </button>
        <input
          type="color"
          class="color-picker-input"
          @input="changeColor"
          value="#333333"
        />
      </div>
      <button class="tool-btn" @click="execCmd('removeFormat')" title="清除格式">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M9 21H15M12 3L7 18M17 18L16 15M12 3L10 9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M3 3L21 21" stroke="#e74c3c" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
      <button class="tool-btn" @click="execCmd('createLink')" title="链接">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M10 13C10.5 14 11.5 15 13 15C14.5 15 15.5 14 16 13M14 11C13.5 10 12.5 9 11 9C9.5 9 8.5 10 8 11M15 7L19 3M9 17L5 21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      <button class="tool-btn" @click="insertImage" title="图片">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" stroke-width="2"/>
          <circle cx="8.5" cy="9.5" r="1.5" fill="currentColor"/>
          <path d="M21 16L16 11L5 20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRoute, useRouter, onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'
import { useNotesStore } from '@/stores/notesStore'
import { useI18n } from '@/locales'
import { pickImage } from '@/utils/storage'
import type { Note, TodoItem } from '@/types'
import { NOTE_COLORS } from '@/types'
import ToggleSwitch from '@/components/common/ToggleSwitch.vue'
import AppIcon from '@/components/common/AppIcon.vue'

const route = useRoute()
const router = useRouter()
const notesStore = useNotesStore()
const { t } = useI18n()

const isNew = computed(() => route.params.id === 'new')
const noteId = computed(() => route.params.id as string)

const noteTitle = ref('')
const noteContent = ref('')
const textColor = ref('#333333')
const editorRef = ref<HTMLDivElement | null>(null)
const notePinned = ref(false)
const noteCategoryId = ref('')
const noteColor = ref('default')
const noteMode = ref<'note' | 'todo'>('note')
const noteTodoList = ref<TodoItem[]>([])
const newTodoText = ref('')
const noteReminder = ref('')
const lastSavedAt = ref('')
const activeCommands = ref<Set<string>>(new Set())

const formattedDate = computed(() => {
  let d = new Date()
  if (!isNew.value) {
    const note = notesStore.getNoteById(noteId.value)
    if (note && note.updatedAt) d = new Date(note.updatedAt)
  }
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
})

// ISO -> datetime-local 输入框值（本地时区）
function toLocalInput(iso: string): string {
  const d = new Date(iso)
  if (isNaN(d.getTime())) return ''
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// 已保存状态的快照：用于判断当前编辑内容是否尚未保存
const savedSnapshot = ref('')

function snapshotState(): string {
  return JSON.stringify({
    title: noteTitle.value,
    content: noteContent.value,
    pinned: notePinned.value,
    categoryId: noteCategoryId.value,
    color: noteColor.value,
    mode: noteMode.value,
    todoList: noteTodoList.value.map((item) => ({ id: item.id, text: item.text, checked: item.checked })),
    reminder: noteReminder.value
  })
}

const isDirty = computed(() => snapshotState() !== savedSnapshot.value)

// 落盘成功后刷新快照，视为「已保存」
function markSaved() {
  savedSnapshot.value = snapshotState()
}

// 自身已经处理过数据落盘的跳转（如删除便签）不再弹未保存提示
const skipLeaveGuard = ref(false)

onMounted(async () => {
  if (!isNew.value) {
    const note = notesStore.getNoteById(noteId.value)
    if (note) {
      noteTitle.value = note.title
      noteContent.value = note.content
      notePinned.value = note.pinned
      noteCategoryId.value = note.categoryId || ''
      noteColor.value = note.color || 'default'
      if (note.todoList && note.todoList.length > 0) {
        noteMode.value = 'todo'
        noteTodoList.value = note.todoList.map((t) => ({ ...t }))
      }
      if (note.reminder) {
        noteReminder.value = toLocalInput(note.reminder)
      }
    }
  }
  window.addEventListener('keydown', onKeydown)
  document.addEventListener('selectionchange', updateActiveStates)
  // 等模板渲染后把内容填充进 contenteditable（不再用 v-html，避免光标重置）
  await nextTick()
  fillEditor()
  markSaved()
})

// 内容区在 todo/note 模式间切换时重建，切回 note 模式后重新填充内容
watch(noteMode, async (mode) => {
  if (mode === 'note') {
    await nextTick()
    fillEditor()
  }
})

function fillEditor() {
  if (editorRef.value && noteMode.value === 'note') {
    editorRef.value.innerHTML = noteContent.value
  }
}

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.removeEventListener('selectionchange', updateActiveStates)
})

function onKeydown(e: KeyboardEvent) {
  // Ctrl/Cmd + S 静默保存（不跳转），停留当前页
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
    e.preventDefault()
    void saveSilently()
  }
}

function isActive(cmd: string): boolean {
  return activeCommands.value.has(cmd)
}

function updateActiveStates() {
  const set = new Set<string>()
  if (!editorRef.value) return
  for (const cmd of ['bold', 'italic', 'underline', 'strikeThrough', 'insertUnorderedList', 'insertOrderedList']) {
    try {
      if (document.queryCommandState(cmd)) set.add(cmd)
    } catch (_) {}
  }
  const block = (document.queryCommandValue('formatBlock') as string) || ''
  if (block.toLowerCase().startsWith('h')) set.add('formatBlock')
  activeCommands.value = set
}

function toggleHeading() {
  const block = (document.queryCommandValue('formatBlock') as string) || ''
  if (block.toLowerCase().startsWith('h')) {
    execCmd('formatBlock', '<p>')
  } else {
    execCmd('formatBlock', '<h2>')
  }
}

function onInput() {
  if (editorRef.value) {
    noteContent.value = editorRef.value.innerHTML
  }
}

function onPaste(e: ClipboardEvent) {
  e.preventDefault()
  const text = e.clipboardData?.getData('text/plain') || ''
  document.execCommand('insertText', false, text)
  syncEditorContent()
}

function execCmd(command: string, value?: string) {
  document.execCommand(command, false, value || undefined)
  if (editorRef.value) {
    editorRef.value.focus()
  }
  updateActiveStates()
  syncEditorContent()
}

// 同步 contenteditable 的 innerHTML 到 noteContent（工具栏命令不会触发 @input）
function syncEditorContent() {
  if (editorRef.value) {
    noteContent.value = editorRef.value.innerHTML
  }
}

function changeColor(e: Event) {
  const input = e.target as HTMLInputElement
  textColor.value = input.value
  document.execCommand('foreColor', false, input.value)
  if (editorRef.value) {
    editorRef.value.focus()
  }
  syncEditorContent()
}

async function insertImage() {
  const result = await pickImage()
  if (!result) return
  if ('error' in result) {
    alert(result.error === 'too-large' ? '图片过大（限制 10MB）' : '图片插入失败')
    return
  }
  if (editorRef.value) {
    editorRef.value.focus()
    // 插入的是 xiaole-img:// 协议地址，图片实体在数据目录的 images 子目录里
    document.execCommand('insertImage', false, result.url)
    onInput()
  }
}

function addTodo() {
  const text = newTodoText.value.trim()
  if (!text) return
  noteTodoList.value.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    text,
    checked: false
  })
  newTodoText.value = ''
}

function toggleTodo(id: string) {
  const item = noteTodoList.value.find((t) => t.id === id)
  if (item) item.checked = !item.checked
}

function updateTodoText(id: string, text: string) {
  const item = noteTodoList.value.find((t) => t.id === id)
  if (item) item.text = text
}

function deleteTodo(id: string) {
  noteTodoList.value = noteTodoList.value.filter((t) => t.id !== id)
}

function formatSaveTime(d: Date): string {
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')}`
}

// 本次编辑会话中新创建的便签 id：首次保存后记录，之后同一会话内保存（含离开守卫）都更新该便签，避免重复创建
const createdNoteId = ref<string | null>(null)

function newNoteId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

// 收集当前编辑内容。笔记正文与待办清单都保存：切换模式只是切换视图，不丢另一种内容。
// deletedAt 显式置空：从回收站打开并保存 = 恢复该便签，
// 否则保存后它仍留在回收站里，列表看不到，会被当成「保存无效」。
function buildPayload(): Partial<Note> {
  const category = notesStore.categories.find((c) => c.id === noteCategoryId.value)
  return {
    title: noteTitle.value,
    content: noteContent.value,
    pinned: notePinned.value,
    categoryId: noteCategoryId.value,
    categoryName: category ? category.name : '',
    color: noteColor.value,
    todoList: noteTodoList.value.length ? noteTodoList.value.map((t) => ({ ...t })) : undefined,
    reminder: noteReminder.value ? new Date(noteReminder.value).toISOString() : undefined,
    deletedAt: undefined
  }
}

// 统一保存：新建则创建便签并返回新 id，已有则更新；不跳转。失败返回 null（调用方负责提示）
async function persistNote(): Promise<string | null> {
  const now = new Date().toISOString()
  const payload = buildPayload()
  const targetId = createdNoteId.value || (isNew.value ? null : noteId.value)
  const existing = targetId ? notesStore.getNoteById(targetId) : undefined

  if (targetId && existing) {
    const wasTrashed = !!existing.deletedAt
    if (!(await notesStore.updateNote(targetId, payload))) {
      alert(t('save_failed'))
      return null
    }
    if (wasTrashed) alert(t('restored_on_save'))
    lastSavedAt.value = formatSaveTime(new Date())
    markSaved()
    return targetId
  }

  // 新建；或原便签已不存在（被别处彻底删除 / 数据被外部改动），改为新建，避免"保存成功但没写进去"
  const note: Note = {
    id: newNoteId(),
    title: payload.title ?? '',
    content: payload.content ?? '',
    categoryId: payload.categoryId ?? '',
    categoryName: payload.categoryName ?? '',
    color: payload.color ?? 'default',
    pinned: payload.pinned ?? false,
    createdAt: now,
    updatedAt: now,
    todoList: payload.todoList,
    reminder: payload.reminder
  }
  createdNoteId.value = note.id
  if (!(await notesStore.addNote(note))) {
    createdNoteId.value = null
    alert(t('save_failed'))
    return null
  }
  lastSavedAt.value = formatSaveTime(new Date())
  markSaved()
  return note.id
}

// 保存按钮：保存成功后返回列表（失败则留在页面，避免看起来像保存成功）
async function saveNote() {
  const id = await persistNote()
  if (!id) return
  await router.push('/')
}

// Ctrl+S：静默保存不跳转；新建便签首次保存后定位到真实 id，后续编辑保存到同一便签
async function saveSilently() {
  const id = await persistNote()
  if (id && isNew.value) {
    await router.replace(`/edit/${id}`)
  }
}

async function duplicateNote() {
  // 复制会直接落盘，先保存当前修改；保存失败则中止，避免原便签的编辑内容被丢弃
  if (!(await persistNote())) return
  const now = new Date().toISOString()
  const payload = buildPayload()
  const copy: Note = {
    id: newNoteId(),
    title: noteTitle.value ? `${noteTitle.value}（副本）` : '无标题（副本）',
    content: payload.content ?? '',
    categoryId: payload.categoryId ?? '',
    categoryName: payload.categoryName ?? '',
    color: payload.color ?? 'default',
    pinned: false,
    createdAt: now,
    updatedAt: now,
    todoList: payload.todoList,
    reminder: payload.reminder
  }
  if (!(await notesStore.addNote(copy))) {
    alert(t('save_failed'))
    return
  }
  lastSavedAt.value = formatSaveTime(new Date())
  await router.push(`/edit/${copy.id}`)
}

// 有未保存修改时提示；确认则放弃修改（仅「保存」/Ctrl+S 会写入数据）
function confirmDiscardIfDirty(): boolean {
  if (skipLeaveGuard.value) return true
  if (!isDirty.value) return true
  return window.confirm(t('unsaved_confirm'))
}

// 离开编辑页（如返回列表）
onBeforeRouteLeave(() => confirmDiscardIfDirty())
// 在同一路由记录内切换便签（/edit/A → /edit/B，如复制便签、托盘新建）同样要提示
onBeforeRouteUpdate(() => confirmDiscardIfDirty())

function goBack() {
  router.push('/').catch(() => {})
}

async function deleteCurrent() {
  if (!confirm(t('delete_confirm_soft'))) return
  skipLeaveGuard.value = true
  if (!(await notesStore.deleteNote(noteId.value))) {
    skipLeaveGuard.value = false
    alert(t('delete_failed'))
    return
  }
  await router.push('/')
}
</script>

<style scoped>
.edit-page {
  min-height: 100vh;
  background: var(--bg-card);
  display: flex;
  flex-direction: column;
}

.edit-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-light);
}

.back-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
}

.edit-title {
  font-size: 17px;
  font-weight: 600;
  color: var(--text-primary);
}

.save-btn {
  padding: 6px 16px;
  background: var(--accent);
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.15s;
}

.save-btn:hover {
  background: var(--accent-hover);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.delete-btn {
  background: none;
  border: none;
  font-size: 16px;
  cursor: pointer;
  padding: 4px;
  opacity: 0.7;
}

.delete-btn:hover {
  opacity: 1;
}

.copy-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  opacity: 0.7;
  transition: opacity 0.15s;
}

.copy-btn:hover {
  opacity: 1;
  color: var(--accent);
}

.edit-body {
  flex: 1;
  padding: 16px;
  display: flex;
  flex-direction: column;
}

.title-input {
  font-size: var(--font-title);
  font-weight: 600;
  color: var(--text-primary);
  border: none;
  outline: none;
  padding: 0;
  margin-bottom: 14px;
  background: transparent;
}

.title-input::placeholder {
  color: var(--text-placeholder);
}

.date-display {
  font-size: 13px;
  color: var(--text-muted);
  margin-bottom: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.saved-hint {
  font-size: 11px;
  color: var(--text-placeholder);
}

.pinned-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  font-size: 14px;
  color: var(--text-secondary);
}

.category-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  font-size: 14px;
  color: var(--text-secondary);
}

.category-select {
  flex: 1;
  padding: 6px 8px;
  border: 1px solid var(--border-input);
  border-radius: 6px;
  font-size: 14px;
  color: var(--text-primary);
  background: var(--bg-input);
  outline: none;
  cursor: pointer;
}

.category-select:focus {
  border-color: var(--accent);
}

.color-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  font-size: 14px;
  color: var(--text-secondary);
}

.color-palette {
  display: flex;
  gap: 8px;
  flex: 1;
  flex-wrap: wrap;
}

.color-dot {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid rgba(0, 0, 0, 0.08);
  cursor: pointer;
  padding: 0;
  transition: transform 0.15s, border-color 0.15s;
}

.color-dot:hover {
  transform: scale(1.1);
}

.color-dot.active {
  border-color: var(--accent);
  transform: scale(1.1);
}

.mode-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  font-size: 14px;
  color: var(--text-secondary);
}

.mode-switch {
  display: flex;
  flex: 1;
  border: 1px solid var(--border-input);
  border-radius: 6px;
  overflow: hidden;
}

.mode-btn {
  flex: 1;
  padding: 6px 0;
  border: none;
  background: transparent;
  font-size: 14px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

.mode-btn.active {
  background: var(--accent);
  color: #fff;
}

.reminder-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  font-size: 14px;
  color: var(--text-secondary);
}

.reminder-input {
  flex: 1;
  padding: 6px 8px;
  border: 1px solid var(--border-input);
  border-radius: 6px;
  font-size: 13px;
  color: var(--text-primary);
  background: var(--bg-input);
  outline: none;
}

.reminder-input:focus {
  border-color: var(--accent);
}

.reminder-clear {
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 14px;
  padding: 2px 6px;
}

.todo-editor {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.todo-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
}

.todo-checkbox {
  width: 18px;
  height: 18px;
  cursor: pointer;
  accent-color: var(--accent);
}

.todo-text {
  flex: 1;
  border: none;
  outline: none;
  font-size: var(--font-base);
  color: var(--text-primary);
  background: transparent;
  padding: 4px 0;
}

.todo-text.done {
  text-decoration: line-through;
  color: var(--text-muted);
}

.todo-del {
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 14px;
  padding: 2px 6px;
  border-radius: 4px;
}

.todo-del:hover {
  color: #e74c3c;
}

.todo-add {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}

.todo-add-input {
  flex: 1;
  padding: 8px 10px;
  border: 1px dashed var(--border-input);
  border-radius: 6px;
  font-size: 14px;
  color: var(--text-primary);
  background: transparent;
  outline: none;
}

.todo-add-input:focus {
  border-color: var(--accent);
  border-style: solid;
}

.todo-add-btn {
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 6px;
  background: var(--accent);
  color: #fff;
  font-size: 18px;
  cursor: pointer;
}

.rich-editor {
  flex: 1;
  font-size: var(--font-base);
  line-height: 1.8;
  color: var(--text-primary);
  outline: none;
  min-height: 200px;
  padding: 0;
}

.rich-editor:empty::before {
  content: '开始写点什么...';
  color: var(--text-placeholder);
}

.rich-editor img {
  max-width: 100%;
  height: auto;
  border-radius: 6px;
  margin: 4px 0;
}

.editor-toolbar {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border-top: 1px solid var(--border-light);
  gap: 4px;
  background: var(--bg-toolbar);
}

.tool-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
}

.tool-btn:hover {
  background: var(--border-light);
}

.tool-btn.active {
  background: var(--accent);
  color: #fff;
}

.tool-btn.active svg {
  color: #fff;
}

.tool-btn.active b,
.tool-btn.active i,
.tool-btn.active u,
.tool-btn.active s {
  color: #fff;
}

.tool-separator {
  width: 1px;
  height: 20px;
  background: var(--border-input);
  margin: 0 4px;
}

.color-picker-wrapper {
  position: relative;
}

.color-picker-input {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.tool-btn b {
  font-size: 15px;
}

.tool-btn i {
  font-size: 15px;
}
</style>

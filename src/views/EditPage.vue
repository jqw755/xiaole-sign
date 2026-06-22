<template>
  <div class="edit-page">
    <!-- 顶栏 -->
    <div class="edit-header">
      <button class="back-btn" @click="goBack">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M15 18L9 12L15 6" stroke="#333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      <span class="edit-title">编辑便签</span>
      <button class="save-btn" @click="saveNote">保存</button>
    </div>

    <!-- 内容区 -->
    <div class="edit-body">
      <input
        v-model="noteTitle"
        class="title-input"
        placeholder="标题"
      />
      <div class="date-display">{{ formattedDate }}</div>
      <div class="pinned-row">
        <label>📌 置顶</label>
        <ToggleSwitch v-model="notePinned" />
      </div>
      <div
        ref="editorRef"
        class="rich-editor"
        contenteditable="true"
        @input="onInput"
        @paste="onPaste"
        v-html="noteContent"
      ></div>
    </div>

    <!-- 工具栏 -->
    <div class="editor-toolbar">
      <button class="tool-btn" @click="execCmd('bold')" title="加粗"><b>B</b></button>
      <button class="tool-btn" @click="execCmd('italic')" title="斜体"><i>I</i></button>
      <button class="tool-btn" @click="execCmd('insertUnorderedList')" title="列表">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect x="1" y="3" width="2" height="2" rx="0.5" fill="#333"/>
          <rect x="5" y="3.5" width="10" height="1" rx="0.5" fill="#333"/>
          <rect x="1" y="7" width="2" height="2" rx="0.5" fill="#333"/>
          <rect x="5" y="7.5" width="10" height="1" rx="0.5" fill="#333"/>
          <rect x="1" y="11" width="2" height="2" rx="0.5" fill="#333"/>
          <rect x="5" y="11.5" width="10" height="1" rx="0.5" fill="#333"/>
        </svg>
      </button>
      <button class="tool-btn" @click="execCmd('insertOrderedList')" title="数字列表">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <text x="0" y="6" font-size="7" fill="#333">1.</text>
          <rect x="10" y="3.5" width="5" height="1" rx="0.5" fill="#333"/>
          <text x="0" y="10" font-size="7" fill="#333">2.</text>
          <rect x="10" y="7.5" width="5" height="1" rx="0.5" fill="#333"/>
          <text x="0" y="14" font-size="7" fill="#333">3.</text>
          <rect x="10" y="11.5" width="5" height="1" rx="0.5" fill="#333"/>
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
          <path d="M9 21H15M12 3L7 18M17 18L16 15M12 3L10 9" stroke="#333" stroke-width="2" stroke-linecap="round"/>
          <path d="M3 3L21 21" stroke="#e74c3c" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
      <button class="tool-btn" @click="execCmd('createLink')" title="链接">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M10 13C10.5 14 11.5 15 13 15C14.5 15 15.5 14 16 13M14 11C13.5 10 12.5 9 11 9C9.5 9 8.5 10 8 11M15 7L19 3M9 17L5 21" stroke="#333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useNotesStore } from '@/stores/notesStore'
import type { Note } from '@/types'
import ToggleSwitch from '@/components/common/ToggleSwitch.vue'

const route = useRoute()
const router = useRouter()
const notesStore = useNotesStore()

const isNew = computed(() => route.params.id === 'new')
const noteId = computed(() => route.params.id as string)

const noteTitle = ref('')
const noteContent = ref('')
const textColor = ref('#333333')
const editorRef = ref<HTMLDivElement | null>(null)
const notePinned = ref(false)

const formattedDate = computed(() => {
  const now = new Date()
  return `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
})

onMounted(() => {
  if (!isNew.value) {
    const note = notesStore.getNoteById(noteId.value)
    if (note) {
      noteTitle.value = note.title
      noteContent.value = note.content
      notePinned.value = note.pinned
    }
  }
})

function onInput() {
  if (editorRef.value) {
    noteContent.value = editorRef.value.innerHTML
  }
}

function onPaste(e: ClipboardEvent) {
  e.preventDefault()
  const text = e.clipboardData?.getData('text/plain') || ''
  document.execCommand('insertText', false, text)
}

function execCmd(command: string, value?: string) {
  document.execCommand(command, false, value || undefined)
  if (editorRef.value) {
    editorRef.value.focus()
  }
}

function changeColor(e: Event) {
  const input = e.target as HTMLInputElement
  textColor.value = input.value
  document.execCommand('foreColor', false, input.value)
  if (editorRef.value) {
    editorRef.value.focus()
  }
}

async function saveNote() {
  const now = new Date().toISOString()
  if (isNew.value) {
    const note: Note = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      title: noteTitle.value,
      content: noteContent.value,
      categoryId: '',
      categoryName: '',
      color: 'default',
      pinned: notePinned.value,
      createdAt: now,
      updatedAt: now
    }
    await notesStore.addNote(note)
  } else {
    await notesStore.updateNote(noteId.value, {
      title: noteTitle.value,
      content: noteContent.value,
      pinned: notePinned.value
    })
  }
  router.push('/')
}

function goBack() {
  if (noteContent.value || noteTitle.value) {
    if (confirm('有未保存的内容，确定离开吗？')) {
      router.push('/')
    }
  } else {
    router.push('/')
  }
}
</script>

<style scoped>
.edit-page {
  min-height: 100vh;
  background: #fff;
  display: flex;
  flex-direction: column;
}

.edit-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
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
  color: #333;
}

.save-btn {
  padding: 6px 16px;
  background: #4A90D9;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.15s;
}

.save-btn:hover {
  background: #3a7bc8;
}

.edit-body {
  flex: 1;
  padding: 16px;
  display: flex;
  flex-direction: column;
}

.title-input {
  font-size: 22px;
  font-weight: 600;
  color: #333;
  border: none;
  outline: none;
  padding: 0;
  margin-bottom: 14px;
  background: transparent;
}

.title-input::placeholder {
  color: #ccc;
}

.date-display {
  font-size: 13px;
  color: #999;
  margin-bottom: 14px;
}

.pinned-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  font-size: 14px;
  color: #666;
}

.rich-editor {
  flex: 1;
  font-size: 15px;
  line-height: 1.8;
  color: #333;
  outline: none;
  min-height: 200px;
  padding: 0;
}

.rich-editor:empty::before {
  content: '开始写点什么...';
  color: #ccc;
}

.editor-toolbar {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border-top: 1px solid #f0f0f0;
  gap: 4px;
  background: #fafafa;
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
  background: #eee;
}

.tool-separator {
  width: 1px;
  height: 20px;
  background: #e0e0e0;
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

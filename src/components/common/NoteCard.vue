<template>
  <div class="note-card" :style="{ backgroundColor: noteColor }" @click="$emit('click', note)">
    <div class="card-header">
      <div class="card-tags">
        <span v-if="note.categoryName" class="category-tag">{{ note.categoryName }}</span>
        <span v-if="note.pinned" class="pinned-tag"><AppIcon name="置顶" :size="11" color="#FFA000" /> 置顶</span>
        <span v-if="reminderLabel" class="reminder-tag" :class="{ overdue: isOverdue }"><AppIcon name="提醒" :size="11" /> {{ reminderLabel }}</span>
      </div>
      <button
        class="pin-btn"
        :class="{ pinned: note.pinned }"
        :title="note.pinned ? '取消置顶' : '置顶'"
        @click.stop="$emit('pin', note)"
      >
        <AppIcon name="置顶" :size="14" :color="note.pinned ? '#FFA000' : undefined" />
      </button>
      <button
        v-if="allowFloat"
        class="pin-btn float-trigger"
        @click.stop="openFloat"
        title="作为浮窗打开"
      >
        <AppIcon name="浮窗打开" :size="14" />
      </button>
      <span class="card-time">{{ timeAgo }}</span>
    </div>
    <div class="card-title">{{ note.title || '无标题' }}</div>
    <div v-if="isTodo" class="card-todo">
      <div class="todo-progress">
        <span>{{ todoDone }}/{{ todoTotal }} 已完成</span>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: todoPercent + '%' }"></div>
        </div>
      </div>
      <div v-for="item in note.todoList!.slice(0, 3)" :key="item.id" class="todo-line" :class="{ done: item.checked }">
        <span class="todo-bullet">{{ item.checked ? '☑' : '☐' }}</span>
        <span>{{ item.text }}</span>
      </div>
      <div v-if="note.todoList!.length > 3" class="todo-more">还有 {{ note.todoList!.length - 3 }} 项...</div>
    </div>
    <div v-else class="card-preview" v-html="previewText"></div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Note } from '@/types'
import { NOTE_COLORS } from '@/types'
import { openNoteWindow } from '@/utils/storage'
import AppIcon from '@/components/common/AppIcon.vue'

const props = withDefaults(defineProps<{
  note: Note
  allowFloat?: boolean
}>(), {
  allowFloat: true
})

defineEmits<{
  click: [note: Note]
  pin: [note: Note]
}>()

const noteColor = computed(() => NOTE_COLORS[props.note.color] || NOTE_COLORS.default)

async function openFloat() {
  await openNoteWindow(props.note.id)
}

const isTodo = computed(() => Array.isArray(props.note.todoList) && props.note.todoList.length > 0)
const todoTotal = computed(() => props.note.todoList?.length || 0)
const todoDone = computed(() => props.note.todoList?.filter((t) => t.checked).length || 0)
const todoPercent = computed(() => (todoTotal.value === 0 ? 0 : Math.round((todoDone.value / todoTotal.value) * 100)))

const reminderLabel = computed(() => {
  if (!props.note.reminder) return ''
  const d = new Date(props.note.reminder)
  if (isNaN(d.getTime())) return ''
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
})

const isOverdue = computed(() => {
  if (!props.note.reminder) return false
  return new Date(props.note.reminder).getTime() < Date.now()
})

const previewText = computed(() => {
  // 字段兜底：外部导入的数据可能缺 content，避免渲染抛错整页失效
  const text = String(props.note.content || '').replace(/<[^>]*>/g, '').trim()
  return text.length > 80 ? text.slice(0, 80) + '...' : text
})

const timeAgo = computed(() => {
  const now = new Date().getTime()
  const updated = new Date(props.note.updatedAt || 0).getTime()
  if (isNaN(updated)) return ''
  const diff = now - updated
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}小时前`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}天前`
  if (days < 30) return `${Math.floor(days / 7)}周前`
  return new Date(props.note.updatedAt).toLocaleDateString('zh-CN')
})
</script>

<style scoped>
.note-card {
  padding: 14px 16px;
  border-radius: 12px;
  margin-bottom: 10px;
  cursor: pointer;
  transition: transform 0.15s, box-shadow 0.15s;
}

.note-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.card-tags {
  display: flex;
  gap: 6px;
  align-items: center;
}

.category-tag {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.7);
  color: var(--text-secondary);
}

.pinned-tag {
  font-size: 11px;
  color: var(--text-muted);
}

.reminder-tag {
  font-size: 11px;
  color: var(--accent);
}

.reminder-tag.overdue {
  color: #e74c3c;
}

.pin-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 2px;
  font-size: 14px;
  opacity: 0.5;
  transition: opacity 0.15s;
  line-height: 1;
}

.pin-btn:hover {
  opacity: 1;
}

.pin-btn.pinned {
  opacity: 1;
  color: #FFA000;
}

.float-trigger {
  margin-left: 2px;
}

.card-time {
  font-size: 11px;
  color: var(--text-muted);
  white-space: nowrap;
}

.card-title {
  font-size: var(--font-card-title);
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
  line-height: 1.4;
}

.card-preview {
  font-size: var(--font-card-preview);
  color: var(--text-secondary);
  line-height: 1.5;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.card-todo {
  font-size: var(--font-card-preview);
  color: var(--text-secondary);
}

.todo-progress {
  margin-bottom: 6px;
  font-size: 11px;
  color: var(--text-muted);
}

.progress-bar {
  margin-top: 3px;
  height: 4px;
  background: rgba(0, 0, 0, 0.08);
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--accent);
  transition: width 0.2s;
}

.todo-line {
  display: flex;
  align-items: center;
  gap: 6px;
  line-height: 1.5;
}

.todo-line.done {
  color: var(--text-muted);
  text-decoration: line-through;
}

.todo-bullet {
  font-size: 12px;
}

.todo-more {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 2px;
}
</style>

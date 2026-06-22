<template>
  <div class="note-card" :style="{ backgroundColor: noteColor }" @click="$emit('click', note)">
    <div class="card-header">
      <div class="card-tags">
        <span v-if="note.categoryName" class="category-tag">{{ note.categoryName }}</span>
        <span v-if="note.pinned" class="pinned-tag">📌 置顶</span>
      </div>
      <button
        class="pin-btn"
        :class="{ pinned: note.pinned }"
        @click.stop="$emit('pin', note)"
      >
        📌
      </button>
      <span class="card-time">{{ timeAgo }}</span>
    </div>
    <div class="card-title">{{ note.title || '无标题' }}</div>
    <div class="card-preview" v-html="previewText"></div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Note } from '@/types'
import { NOTE_COLORS } from '@/types'

const props = defineProps<{
  note: Note
}>()

defineEmits<{
  click: [note: Note]
  pin: [note: Note]
}>()

const noteColor = computed(() => NOTE_COLORS[props.note.color] || NOTE_COLORS.default)

const previewText = computed(() => {
  const text = props.note.content.replace(/<[^>]*>/g, '').trim()
  return text.length > 80 ? text.slice(0, 80) + '...' : text
})

const timeAgo = computed(() => {
  const now = new Date().getTime()
  const updated = new Date(props.note.updatedAt).getTime()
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
  color: #666;
}

.pinned-tag {
  font-size: 11px;
  color: #999;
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

.card-time {
  font-size: 11px;
  color: #999;
  white-space: nowrap;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
  line-height: 1.4;
}

.card-preview {
  font-size: 13px;
  color: #666;
  line-height: 1.5;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
</style>

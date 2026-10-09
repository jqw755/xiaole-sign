<template>
  <div class="page_container trash-page">
    <TopBar :title="t('title_trash')">
      <template #left>
        <button class="back-btn" @click="$router.back()">
          <AppIcon name="顶栏返回箭头" :size="20" color="currentColor" />
        </button>
      </template>
      <template #right>
        <button v-if="notesStore.trashedNotes.length > 0" class="empty-btn" @click="emptyAll">
          <AppIcon name="清空_清空" :size="14" color="#e74c3c" />
          {{ t('trash_empty_all') }}
        </button>
      </template>
    </TopBar>

    <div class="trash-list">
      <div
        v-for="note in notesStore.trashedNotes"
        :key="note.id"
        class="trash-item"
      >
        <div class="trash-main" @click="goEdit(note)">
          <div class="trash-title">{{ note.title || t('no_title') }}</div>
          <div class="trash-preview">{{ preview(note) }}</div>
          <div class="trash-time">{{ deletedTime(note) }}</div>
        </div>
        <div class="trash-actions">
          <button class="action-btn restore" @click.stop="restore(note)">{{ t('trash_restore') }}</button>
          <button class="action-btn delete" @click.stop="permDelete(note)">{{ t('trash_delete_forever') }}</button>
        </div>
      </div>
      <div v-if="notesStore.trashedNotes.length === 0" class="empty-state">
        {{ t('trash_empty') }}
      </div>
    </div>

    <BottomNav />
  </div>
</template>

<script setup lang="ts">
import { useNotesStore } from '@/stores/notesStore'
import { useI18n } from '@/locales'
import { useRouter } from 'vue-router'
import type { Note } from '@/types'
import TopBar from '@/components/common/TopBar.vue'
import BottomNav from '@/components/common/BottomNav.vue'
import AppIcon from '@/components/common/AppIcon.vue'

const notesStore = useNotesStore()
const router = useRouter()
const { t } = useI18n()

function preview(note: Note) {
  const text = (note.content || '').replace(/<[^>]*>/g, '').trim()
  return text.length > 60 ? text.slice(0, 60) + '...' : text
}

function deletedTime(note: Note) {
  if (!note.deletedAt) return ''
  return new Date(note.deletedAt).toLocaleString('zh-CN')
}

function goEdit(note: Note) {
  router.push(`/edit/${note.id}`).catch(() => {})
}

async function restore(note: Note) {
  if (!(await notesStore.restoreNote(note.id))) alert(t('op_failed'))
}

async function permDelete(note: Note) {
  if (!confirm(t('trash_confirm_delete'))) return
  if (!(await notesStore.permanentDelete(note.id))) alert(t('delete_failed'))
}

async function emptyAll() {
  if (!confirm(t('trash_confirm_empty'))) return
  if (!(await notesStore.emptyTrash())) alert(t('delete_failed'))
}
</script>

<style scoped>
.back-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  color: var(--text-primary);
  display: flex;
  align-items: center;
}

.empty-btn {
  background: none;
  border: none;
  color: #e74c3c;
  font-size: 13px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
}

.trash-list {
  padding: 12px 16px 80px;
}

.trash-item {
  background: var(--bg-card);
  border-radius: 10px;
  padding: 12px 14px;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.trash-main {
  flex: 1;
  cursor: pointer;
  min-width: 0;
}

.trash-title {
  font-size: var(--font-card-title);
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.trash-preview {
  font-size: var(--font-card-preview);
  color: var(--text-secondary);
  line-height: 1.4;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  margin-bottom: 4px;
}

.trash-time {
  font-size: 11px;
  color: var(--text-muted);
}

.trash-actions {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.action-btn {
  padding: 5px 10px;
  border: 1px solid var(--border-input);
  border-radius: 6px;
  background: transparent;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}

.action-btn.restore {
  color: var(--accent);
  border-color: var(--accent);
}

.action-btn.delete {
  color: #e74c3c;
  border-color: #e74c3c;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-placeholder);
  font-size: 14px;
}
</style>

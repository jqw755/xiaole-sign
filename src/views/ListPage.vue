<template>
  <div class="page_container list-page">
    <TopBar title="我的便签">
      <template #right>
        <button class="icon-btn" @click="showSearch = !showSearch">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="7" stroke="#666" stroke-width="2"/>
            <path d="M16.5 16.5L21 21" stroke="#666" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>
      </template>
    </TopBar>

    <!-- 搜索框 -->
    <div v-if="showSearch" class="search-bar">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="搜索便签..."
        class="search-input"
        autofocus
      />
    </div>

    <!-- 置顶内容 -->
    <div v-if="filteredPinned.length > 0" class="section">
      <div class="section-title">📌 置顶内容</div>
      <NoteCard
        v-for="note in filteredPinned"
        :key="note.id"
        :note="note"
        @click="goEdit(note)"
        @pin="handleTogglePin"
      />
    </div>

    <!-- 查看更多 -->
    <div
      v-if="notesStore.pinnedNotes.length > 2"
      class="show-more"
      @click="showAllPinned = !showAllPinned"
    >
      <span>{{ showAllPinned ? '收起' : `查看更多 (${notesStore.pinnedNotes.length})` }}</span>
      <svg
        width="16" height="16" viewBox="0 0 16 16" fill="none"
        :style="{ transform: showAllPinned ? 'rotate(180deg)' : '' }"
      >
        <path d="M4 6L8 10L12 6" stroke="#999" stroke-width="2" stroke-linecap="round"/>
      </svg>
    </div>

    <!-- 最近便签 -->
    <div class="section">
      <div class="section-title">🕐 最近便签</div>
      <NoteCard
        v-for="note in filteredRecent"
        :key="note.id"
        :note="note"
        @click="goEdit(note)"
        @pin="handleTogglePin"
      />
      <div v-if="filteredRecent.length === 0" class="empty-state">
        <p>还没有便签，点击右下角 + 新建</p>
      </div>
    </div>

    <!-- FAB 新建按钮 -->
    <button class="fab" @click="createNote">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M12 5V19M5 12H19" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
      </svg>
    </button>

    <BottomNav />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useNotesStore } from '@/stores/notesStore'
import TopBar from '@/components/common/TopBar.vue'
import BottomNav from '@/components/common/BottomNav.vue'
import NoteCard from '@/components/common/NoteCard.vue'
import type { Note } from '@/types'

const router = useRouter()
const notesStore = useNotesStore()

const showSearch = ref(false)
const searchQuery = ref('')
const showAllPinned = ref(false)

const filteredPinned = computed(() => {
  let list = showAllPinned.value
    ? notesStore.pinnedNotes
    : notesStore.pinnedNotes.slice(0, 2)
  if (!searchQuery.value) return list
  const q = searchQuery.value.toLowerCase()
  return list.filter(
    (n) =>
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q)
  )
})

const filteredRecent = computed(() => {
  if (!searchQuery.value) return notesStore.recentNotes
  const q = searchQuery.value.toLowerCase()
  return notesStore.recentNotes.filter(
    (n) =>
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q)
  )
})

function goEdit(note: Note) {
  router.push(`/edit/${note.id}`)
}

function handleTogglePin(note: Note) {
  notesStore.togglePin(note.id)
}

function createNote() {
  router.push('/edit/new')
}
</script>

<style scoped>
.search-bar {
  padding: 8px 16px;
  background: #fff;
}

.search-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.search-input:focus {
  border-color: #4A90D9;
}

.section {
  padding: 16px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #999;
  margin-bottom: 12px;
}

.show-more {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 4px 16px 16px;
  font-size: 13px;
  color: #999;
  cursor: pointer;
}

.show-more svg {
  transition: transform 0.2s;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #bbb;
  font-size: 14px;
}

.fab {
  position: fixed;
  bottom: 80px;
  right: 20px;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #4A90D9;
  border: none;
  color: #fff;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(74, 144, 217, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.15s, box-shadow 0.15s;
  z-index: 50;
}

.fab:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 16px rgba(74, 144, 217, 0.5);
}

.fab:active {
  transform: scale(0.95);
}

.icon-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
}
</style>

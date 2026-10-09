<template>
  <div class="page_container list-page">
    <TopBar :title="t('title_my_notes')">
      <template #right>
        <button class="icon-btn" title="搜索" @click="showSearch = !showSearch">
          <AppIcon name="顶栏搜索放大镜" :size="20" color="#666" />
        </button>
      </template>
    </TopBar>

    <!-- 搜索框 -->
    <div v-if="showSearch" class="search-bar">
      <input
        v-model="searchQuery"
        type="text"
        :placeholder="t('search_placeholder')"
        class="search-input"
        autofocus
      />
    </div>

    <!-- 置顶内容 -->
    <div v-if="filteredPinned.length > 0" class="section">
      <div class="section-title">
        <AppIcon name="置顶" :size="14" color="#FFA000" />
        {{ t('section_pinned') }}
      </div>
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
      :title="showAllPinned ? t('collapse') : t('show_more')"
      @click="showAllPinned = !showAllPinned"
    >
      <span>{{ showAllPinned ? t('collapse') : `${t('show_more')} (${notesStore.pinnedNotes.length})` }}</span>
      <AppIcon
        name="查看更多箭头"
        :size="16"
        color="#999"
        :style="{ transform: showAllPinned ? 'rotate(180deg)' : '' }"
      />
    </div>

    <!-- 最近便签 -->
    <div class="section">
      <div class="section-title">{{ t('section_recent') }}</div>
      <NoteCard
        v-for="note in filteredRecent"
        :key="note.id"
        :note="note"
        @click="goEdit(note)"
        @pin="handleTogglePin"
      />
      <div v-if="filteredRecent.length === 0 && !isSearching" class="empty-state">
        <p>{{ t('empty_no_notes') }}</p>
      </div>
      <div v-if="filteredRecent.length === 0 && isSearching" class="empty-state">
        <p>{{ t('search_empty') }}</p>
      </div>
    </div>

    <!-- FAB 新建按钮 -->
    <button class="fab" title="新建便签" @click="createNote">
      <AppIcon name="右下角 FAB 新建" :size="24" color="#fff" />
    </button>

    <BottomNav />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useNotesStore } from '@/stores/notesStore'
import { useI18n } from '@/locales'
import TopBar from '@/components/common/TopBar.vue'
import BottomNav from '@/components/common/BottomNav.vue'
import NoteCard from '@/components/common/NoteCard.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import type { Note } from '@/types'

const router = useRouter()
const notesStore = useNotesStore()
const { t } = useI18n()

const showSearch = ref(false)
const searchQuery = ref('')
const showAllPinned = ref(false)

const isSearching = computed(() => showSearch.value && !!searchQuery.value.trim())

// 固定按更新时间倒序（store 的 pinnedNotes / recentNotes 已按 updatedAt 倒序），最新在前
const filteredPinned = computed(() => {
  const list = showAllPinned.value
    ? notesStore.pinnedNotes
    : notesStore.pinnedNotes.slice(0, 2)
  return searchQuery.value ? matchQuery(list) : list
})

const filteredRecent = computed(() => {
  const list = notesStore.recentNotes
  return searchQuery.value ? matchQuery(list) : list
})

function matchQuery(list: Note[]): Note[] {
  const q = searchQuery.value.toLowerCase()
  // 字段做兜底：外部导入的数据可能缺 title/content，避免渲染抛错整页失效
  return list.filter(
    (n) => (n.title || '').toLowerCase().includes(q) || (n.content || '').toLowerCase().includes(q)
  )
}

function goEdit(note: Note) {
  router.push(`/edit/${note.id}`).catch(() => {})
}

async function handleTogglePin(note: Note) {
  if (!(await notesStore.togglePin(note.id))) alert(t('op_failed'))
}

function createNote() {
  router.push('/edit/new').catch(() => {})
}
</script>

<style scoped>
.search-bar {
  padding: 8px 16px;
  background: var(--bg-header);
}

.search-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid var(--border-input);
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  background: var(--bg-input);
  color: var(--text-primary);
  transition: border-color 0.2s;
}

.search-input:focus {
  border-color: var(--accent);
}

.section {
  padding: 16px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-muted);
  margin-bottom: 12px;
}

.show-more {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 4px 16px 16px;
  font-size: 13px;
  color: var(--text-muted);
  cursor: pointer;
}

.show-more svg {
  transition: transform 0.2s;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: var(--text-placeholder);
  font-size: 14px;
}

.fab {
  position: fixed;
  bottom: 80px;
  right: 20px;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--accent);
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
  background: var(--accent-hover);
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

<template>
  <div class="page_container category-page">
    <TopBar :title="t('title_category')">
      <template #left>
        <button class="back-btn" @click="$router.push('/')">
          <AppIcon name="顶栏返回箭头" :size="20" color="#333" />
        </button>
      </template>
      <template #right>
        <button class="icon-btn" @click="openAddDialog">
          <AppIcon name="新建分类「+」" :size="20" color="#4A90D9" />
        </button>
      </template>
    </TopBar>

    <!-- 分类列表 -->
    <div class="category-list">
      <div
        v-for="cat in notesStore.categories"
        :key="cat.id"
        class="category-item"
        @click="selectCategory(cat.id)"
      >
        <div class="cat-left">
          <div class="cat-color-dot" :style="{ backgroundColor: cat.color }"></div>
          <span class="cat-name">{{ cat.name }}</span>
          <span class="cat-count">{{ notesStore.getNotesByCategory(cat.id).length }} {{ t('cat_count_suffix') }}</span>
        </div>
        <div class="cat-actions">
          <button class="cat-action-btn" @click.stop="startEdit(cat)">
            <AppIcon name="编辑" :size="16" color="#999" />
          </button>
          <button class="cat-action-btn" @click.stop="confirmDelete(cat)">
            <AppIcon name="删除" :size="16" color="#999" />
          </button>
          <AppIcon name="置行右侧箭头" :size="14" color="#ccc" />
        </div>
      </div>
    </div>

    <!-- 分类下的便签 -->
    <div v-if="selectedCategoryId" class="notes-section">
      <div class="section-title">
        {{ currentCategoryName }} {{ t('cat_notes_under') }}
      </div>
      <NoteCard
        v-for="note in categoryNotes"
        :key="note.id"
        :note="note"
        @click="goEdit(note)"
      />
      <div v-if="categoryNotes.length === 0" class="empty-state">{{ t('cat_empty') }}</div>
    </div>

    <!-- Dialog -->
    <Teleport to="body">
      <div v-if="dialogVisible" class="dialog-overlay" @click.self="closeDialog">
        <div class="dialog">
          <h3>{{ editingCategory ? t('dialog_edit_cat') : t('dialog_new_cat') }}</h3>
          <input
            v-model="dialogName"
            class="dialog-input"
            :placeholder="t('cat_name_placeholder')"
            @keyup.enter="confirmAdd"
          />
          <div class="color-picker-row">
            <span class="color-label">{{ t('label_color').replace('🎨 ', '') }}</span>
            <input type="color" v-model="dialogColor" class="dialog-color" />
          </div>
          <div class="dialog-actions">
            <button class="dialog-btn cancel" @click="closeDialog">{{ t('cancel') }}</button>
            <button class="dialog-btn confirm" @click="confirmAdd">{{ t('confirm') }}</button>
          </div>
        </div>
      </div>
    </Teleport>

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
import type { Note, Category } from '@/types'

const router = useRouter()
const notesStore = useNotesStore()
const { t } = useI18n()

const dialogVisible = ref(false)
const editingCategory = ref<Category | null>(null)
const dialogName = ref('')
const dialogColor = ref('#FFF3CD')
const selectedCategoryId = ref('')

const currentCategoryName = computed(() => {
  const cat = notesStore.categories.find(c => c.id === selectedCategoryId.value)
  return cat ? cat.name : '未分类'
})

const categoryNotes = computed(() => {
  if (!selectedCategoryId.value) return []
  return notesStore.getNotesByCategory(selectedCategoryId.value)
})

function selectCategory(id: string) {
  selectedCategoryId.value = selectedCategoryId.value === id ? '' : id
}

function openAddDialog() {
  editingCategory.value = null
  dialogName.value = ''
  dialogColor.value = '#FFF3CD'
  dialogVisible.value = true
}

function startEdit(cat: Category) {
  editingCategory.value = cat
  dialogName.value = cat.name
  dialogColor.value = cat.color
  dialogVisible.value = true
}

async function confirmDelete(cat: Category) {
  if (!confirm(`确定删除分类「${cat.name}」？该分类下的便签将变为未分类。`)) return
  if (!(await notesStore.deleteCategory(cat.id))) {
    alert(t('op_failed'))
    return
  }
  if (selectedCategoryId.value === cat.id) {
    selectedCategoryId.value = ''
  }
}

function closeDialog() {
  dialogVisible.value = false
  editingCategory.value = null
  dialogName.value = ''
  dialogColor.value = '#FFF3CD'
}

async function confirmAdd() {
  if (!dialogName.value.trim()) return
  const ok = editingCategory.value
    ? await notesStore.updateCategory(editingCategory.value.id, {
        name: dialogName.value.trim(),
        color: dialogColor.value
      })
    : await notesStore.addCategory({
        id: 'cat_' + Date.now().toString(36),
        name: dialogName.value.trim(),
        color: dialogColor.value
      })
  // 失败时保留弹窗内容，方便重试，不假装成功
  if (!ok) {
    alert(t('op_failed'))
    return
  }
  closeDialog()
}

function goEdit(note: Note) {
  router.push(`/edit/${note.id}`).catch(() => {})
}
</script>

<style scoped>
.back-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
}

.category-list {
  background: var(--bg-group);
  margin: 8px 0;
}

.category-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  cursor: pointer;
  transition: background 0.15s;
}

.category-item:hover {
  background: var(--border-light);
}

.category-item + .category-item {
  border-top: 1px solid var(--border-light);
}

.cat-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.cat-color-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.cat-name {
  font-size: var(--font-card-title);
  color: var(--text-primary);
  font-weight: 500;
}

.cat-count {
  font-size: 12px;
  color: var(--text-muted);
  margin-left: 4px;
}

.cat-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.cat-action-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  padding: 4px;
  opacity: 0.6;
  transition: opacity 0.15s;
}

.cat-action-btn:hover {
  opacity: 1;
}

.notes-section {
  padding: 16px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-muted);
  margin-bottom: 12px;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: var(--text-placeholder);
  font-size: 14px;
}

.icon-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
}

/* Dialog */
.dialog-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog {
  background: var(--bg-card);
  border-radius: 16px;
  padding: 24px;
  width: 300px;
}

.dialog h3 {
  font-size: 18px;
  margin-bottom: 16px;
  color: var(--text-primary);
}

.dialog-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--border-input);
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  margin-bottom: 12px;
  background: var(--bg-input);
  color: var(--text-primary);
}

.dialog-input:focus {
  border-color: var(--accent);
}

.color-picker-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.color-label {
  font-size: 14px;
  color: var(--text-secondary);
}

.dialog-color {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  padding: 0;
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.dialog-btn {
  padding: 8px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}

.dialog-btn.cancel {
  background: var(--border-light);
  color: var(--text-secondary);
}

.dialog-btn.confirm {
  background: var(--accent);
  color: #fff;
}
</style>

<template>
  <div class="page_container category-page">
    <TopBar title="分类管理">
      <template #left>
        <button class="back-btn" @click="$router.push('/')">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M15 18L9 12L15 6" stroke="#333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </template>
      <template #right>
        <button class="icon-btn" @click="openAddDialog">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M12 5V19M5 12H19" stroke="#4A90D9" stroke-width="2" stroke-linecap="round"/>
          </svg>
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
          <span class="cat-count">{{ notesStore.getNotesByCategory(cat.id).length }} 条</span>
        </div>
        <div class="cat-actions">
          <button class="cat-action-btn" @click.stop="startEdit(cat)">✏️</button>
          <button class="cat-action-btn" @click.stop="confirmDelete(cat)">🗑</button>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M6 4L10 8L6 12" stroke="#ccc" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </div>
      </div>
    </div>

    <!-- 分类下的便签 -->
    <div v-if="selectedCategoryId" class="notes-section">
      <div class="section-title">
        {{ currentCategoryName }} 下的便签
      </div>
      <NoteCard
        v-for="note in categoryNotes"
        :key="note.id"
        :note="note"
        @click="goEdit(note)"
      />
      <div v-if="categoryNotes.length === 0" class="empty-state">该分类下还没有便签</div>
    </div>

    <!-- Dialog -->
    <Teleport to="body">
      <div v-if="dialogVisible" class="dialog-overlay" @click.self="closeDialog">
        <div class="dialog">
          <h3>{{ editingCategory ? '编辑分类' : '新建分类' }}</h3>
          <input
            v-model="dialogName"
            class="dialog-input"
            placeholder="分类名称"
            @keyup.enter="confirmAdd"
          />
          <div class="color-picker-row">
            <span class="color-label">颜色</span>
            <input type="color" v-model="dialogColor" class="dialog-color" />
          </div>
          <div class="dialog-actions">
            <button class="dialog-btn cancel" @click="closeDialog">取消</button>
            <button class="dialog-btn confirm" @click="confirmAdd">确定</button>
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
import TopBar from '@/components/common/TopBar.vue'
import BottomNav from '@/components/common/BottomNav.vue'
import NoteCard from '@/components/common/NoteCard.vue'
import type { Note, Category } from '@/types'

const router = useRouter()
const notesStore = useNotesStore()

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

function confirmDelete(cat: Category) {
  if (confirm(`确定删除分类「${cat.name}」？该分类下的便签将变为未分类。`)) {
    notesStore.deleteCategory(cat.id)
    if (selectedCategoryId.value === cat.id) {
      selectedCategoryId.value = ''
    }
  }
}

function closeDialog() {
  dialogVisible.value = false
  editingCategory.value = null
  dialogName.value = ''
  dialogColor.value = '#FFF3CD'
}

function confirmAdd() {
  if (!dialogName.value.trim()) return
  if (editingCategory.value) {
    notesStore.updateCategory(editingCategory.value.id, {
      name: dialogName.value.trim(),
      color: dialogColor.value
    })
  } else {
    notesStore.addCategory({
      id: 'cat_' + Date.now().toString(36),
      name: dialogName.value.trim(),
      color: dialogColor.value
    })
  }
  closeDialog()
}

function goEdit(note: Note) {
  router.push(`/edit/${note.id}`)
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
  background: #fff;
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
  background: #f9f9f9;
}

.category-item + .category-item {
  border-top: 1px solid #f0f0f0;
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
  font-size: 15px;
  color: #333;
  font-weight: 500;
}

.cat-count {
  font-size: 12px;
  color: #aaa;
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
  color: #999;
  margin-bottom: 12px;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #bbb;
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
  background: #fff;
  border-radius: 16px;
  padding: 24px;
  width: 300px;
}

.dialog h3 {
  font-size: 18px;
  margin-bottom: 16px;
  color: #333;
}

.dialog-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  margin-bottom: 12px;
}

.dialog-input:focus {
  border-color: #4A90D9;
}

.color-picker-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.color-label {
  font-size: 14px;
  color: #666;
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
  background: #f0f0f0;
  color: #666;
}

.dialog-btn.confirm {
  background: #4A90D9;
  color: #fff;
}
</style>

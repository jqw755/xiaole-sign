<template>
  <div class="float-page" :style="{ backgroundColor: bgColor }">
    <div class="float-header">
      <button class="float-btn" @click="togglePin" :title="alwaysOnTop ? '取消置顶' : '窗口置顶'">
        <AppIcon name="置顶" :size="14" :color="alwaysOnTop ? '#4A90D9' : '#888'" />
      </button>
      <span class="float-title">{{ note ? (note.title || '便签') : (loadFailed ? '数据读取失败' : '加载中...') }}</span>
      <button class="float-btn close" @click="close">✕</button>
    </div>
    <div class="float-body">
      <div v-if="note" class="float-content" v-html="note.content || '<span class=\'ph\'>（无内容）</span>'"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useNotesStore } from '@/stores/notesStore'
import { NOTE_COLORS } from '@/types'
import AppIcon from '@/components/common/AppIcon.vue'

const route = useRoute()
const notesStore = useNotesStore()
const noteId = computed(() => route.params.id as string)
const note = ref(notesStore.getNoteById(noteId.value))
const alwaysOnTop = ref(true)
const loadFailed = ref(false)
const bgColor = computed(() => (note.value ? NOTE_COLORS[note.value.color] || NOTE_COLORS.default : NOTE_COLORS.default))

onMounted(async () => {
  // 读取失败要如实提示，否则浮窗会一直停在"加载中..."
  if (!(await notesStore.loadNotes())) loadFailed.value = true
  note.value = notesStore.getNoteById(noteId.value)
})

async function togglePin() {
  alwaysOnTop.value = !alwaysOnTop.value
  const api = window.electronAPI
  if (api && api.setFloatAlwaysOnTop) await api.setFloatAlwaysOnTop(alwaysOnTop.value)
}

async function close() {
  const api = window.electronAPI
  if (api && api.closeFloatWindow) await api.closeFloatWindow()
}
</script>

<style scoped>
.float-page {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.float-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 8px;
  background: rgba(0, 0, 0, 0.05);
  -webkit-app-region: drag;
  height: 32px;
  flex-shrink: 0;
}

.float-btn {
  -webkit-app-region: no-drag;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  padding: 2px 6px;
  border-radius: 4px;
  color: #555;
}

.float-btn:hover {
  background: rgba(0, 0, 0, 0.08);
}

.float-btn.close:hover {
  background: #e74c3c;
  color: #fff;
}

.float-title {
  font-size: 13px;
  font-weight: 600;
  color: #444;
  flex: 1;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.float-body {
  flex: 1;
  overflow: auto;
  padding: 10px 12px;
}

.float-content {
  font-size: 14px;
  line-height: 1.6;
  color: #333;
  word-break: break-word;
}

.float-content :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 4px;
}

.float-content :deep(.ph) {
  color: #aaa;
}
</style>

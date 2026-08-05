<template>
  <div id="app-root">
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useNotesStore } from './stores/notesStore'
import { useSettingsStore } from './stores/settingsStore'

const router = useRouter()
const notesStore = useNotesStore()
const settingsStore = useSettingsStore()

function applyTheme() {
  document.documentElement.setAttribute('data-theme', settingsStore.settings.theme)
}

function applyFontSize() {
  document.documentElement.setAttribute('data-fontsize', settingsStore.settings.fontSize)
}

onMounted(async () => {
  await notesStore.loadNotes()
  await notesStore.loadCategories()
  await settingsStore.loadSettings()
  applyTheme()
  applyFontSize()

  // 托盘「新建便签」：跳转到编辑新便签页
  window.electronAPI?.onNewNote?.(() => {
    router.push('/edit/new')
  })
})

watch(() => settingsStore.settings.theme, applyTheme)
watch(() => settingsStore.settings.fontSize, applyFontSize)
</script>

<style>
@import './style/base.less';
@import './style/theme.less';

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC',
    'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  font-size: var(--font-base);
  background-color: var(--bg-page);
  color: var(--text-primary);
  -webkit-font-smoothing: antialiased;
}

#app-root {
  width: 100%;
  min-height: 100vh;
}

::-webkit-scrollbar {
  width: 4px;
}

::-webkit-scrollbar-thumb {
  background: var(--scrollbar);
  border-radius: 4px;
}
</style>

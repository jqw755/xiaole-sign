<template>
  <div id="app-root">
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useNotesStore } from './stores/notesStore'
import { useSettingsStore } from './stores/settingsStore'

const notesStore = useNotesStore()
const settingsStore = useSettingsStore()

onMounted(async () => {
  await notesStore.loadNotes()
  await settingsStore.loadSettings()
})
</script>

<style>
@import './style/base.less';

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC',
    'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  background-color: #f5f5f5;
  color: #333;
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
  background: #ddd;
  border-radius: 4px;
}
</style>

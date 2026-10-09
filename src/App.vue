<template>
  <div id="app-root">
    <!-- 用 fullPath 做 key：/edit/A → /edit/B 这类参数跳转会重建页面，避免沿用上一个便签的状态 -->
    <router-view :key="$route.fullPath" />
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
  // 初始化逐项容错：任一项失败都不能中断后面的主题 / 字体 / 托盘监听
  try {
    const loaded = await notesStore.loadNotes()
    if (!loaded) alert('便签数据读取失败，请检查数据目录')
    await notesStore.loadCategories()
    await settingsStore.loadSettings()
  } catch (e) {
    console.error('[app] 初始化数据失败', e)
  }
  applyTheme()
  applyFontSize()

  // 托盘「新建便签」：跳转到编辑新便签页
  window.electronAPI?.onNewNote?.(() => {
    // 已在新建页则忽略，避免重复导航被中止后看起来「点了没反应」
    if (router.currentRoute.value.path === '/edit/new') return
    router.push('/edit/new').catch(() => {})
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

<template>
  <div class="bottom-nav">
    <div
      class="nav-item"
      :class="{ active: activeRoute === 'list' }"
      title="便签"
      @click="$router.push('/')"
    >
      <AppIcon name="底部导航「便签」" :size="24" :color="activeRoute === 'list' ? '#4A90D9' : '#777'" />
      <span>{{ t('nav_notes') }}</span>
    </div>
    <div
      class="nav-item"
      :class="{ active: activeRoute === 'category' }"
      title="分类"
      @click="$router.push('/category')"
    >
      <AppIcon name="底部导航「分类」" :size="24" :color="activeRoute === 'category' ? '#4A90D9' : '#777'" />
      <span>{{ t('nav_category') }}</span>
    </div>
    <div
      class="nav-item"
      :class="{ active: activeRoute === 'settings' }"
      title="设置"
      @click="$router.push('/settings')"
    >
      <AppIcon name="底部导航「设置」" :size="24" :color="activeRoute === 'settings' ? '#4A90D9' : '#777'" />
      <span>{{ t('nav_settings') }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from '@/locales'
import AppIcon from '@/components/common/AppIcon.vue'

const route = useRoute()
const activeRoute = computed(() => route.name as string)
const { t } = useI18n()
</script>

<style scoped>
.bottom-nav {
  display: flex;
  align-items: center;
  justify-content: space-around;
  width: 100%;
  height: 60px;
  padding: 8px 0;
  background: var(--bg-header);
  border-top: 1px solid var(--border-light);
  position: fixed;
  bottom: 0;
  z-index: 999;
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  cursor: pointer;
  padding: 4px 16px;
  transition: color 0.2s;
}

.nav-item span {
  font-size: 11px;
  color: var(--text-muted);
}

.nav-item.active span {
  color: #4A90D9;
}
</style>

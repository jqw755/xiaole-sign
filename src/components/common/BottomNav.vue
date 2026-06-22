<template>
  <div class="bottom-nav">
    <div
      class="nav-item"
      :class="{ active: activeRoute === 'list' }"
      @click="$router.push('/')"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="7" height="7" rx="1.5" :stroke="activeRoute === 'list' ? '#4A90D9' : '#777'" stroke-width="2"/>
        <rect x="14" y="3" width="7" height="7" rx="1.5" :stroke="activeRoute === 'list' ? '#4A90D9' : '#777'" stroke-width="2"/>
        <rect x="3" y="14" width="7" height="7" rx="1.5" :stroke="activeRoute === 'list' ? '#4A90D9' : '#777'" stroke-width="2"/>
        <rect x="14" y="14" width="7" height="7" rx="1.5" :stroke="activeRoute === 'list' ? '#4A90D9' : '#777'" stroke-width="2"/>
      </svg>
      <span>便签</span>
    </div>
    <div
      class="nav-item"
      :class="{ active: activeRoute === 'category' }"
      @click="$router.push('/category')"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M3 7L10 4L21 8L14 12L3 7Z" :stroke="activeRoute === 'category' ? '#4A90D9' : '#777'" stroke-width="2" stroke-linejoin="round"/>
        <path d="M3 7V16L14 20V11" :stroke="activeRoute === 'category' ? '#4A90D9' : '#777'" stroke-width="2" stroke-linejoin="round"/>
        <path d="M14 12L21 8V17L14 20V12Z" :stroke="activeRoute === 'category' ? '#4A90D9' : '#777'" stroke-width="2" stroke-linejoin="round"/>
      </svg>
      <span>分类</span>
    </div>
    <div
      class="nav-item"
      :class="{ active: activeRoute === 'settings' }"
      @click="$router.push('/settings')"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="3" :stroke="activeRoute === 'settings' ? '#4A90D9' : '#777'" stroke-width="2"/>
        <path d="M12 1V5M12 19V23M5 12H1M23 12H19M5.5 5.5L8 8M16 16L18.5 18.5M5.5 18.5L8 16M18.5 5.5L16 8" :stroke="activeRoute === 'settings' ? '#4A90D9' : '#777'" stroke-width="2" stroke-linecap="round"/>
      </svg>
      <span>设置</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const activeRoute = computed(() => route.name as string)
</script>

<style scoped>
.bottom-nav {
  display: flex;
  align-items: center;
  justify-content: space-around;
  width: 100%;
  height: 60px;
  padding: 8px 0;
  background: #fff;
  border-top: 1px solid #f0f0f0;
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
  color: #777;
}

.nav-item.active span {
  color: #4A90D9;
}
</style>

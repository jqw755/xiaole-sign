<template>
  <div class="top-bar">
    <div class="top-bar-left">
      <slot name="left">
      </slot>
    </div>
    <div class="top-bar-title">{{ title }}</div>
    <div class="top-bar-right">
      <slot name="right" />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title: string
}>()
</script>

<style scoped>
.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: var(--bg-header);
  border-bottom: 1px solid var(--border-light);
  position: sticky;
  top: 0;
  z-index: 100;
}

.top-bar-left {
  width: 60px;
  display: flex;
  align-items: center;
}

.top-bar-title {
  flex: 1;
  text-align: center;
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}

.top-bar-right {
  width: 60px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.avatar-icon {
  cursor: pointer;
}
</style>

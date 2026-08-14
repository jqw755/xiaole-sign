<template>
  <div class="setting-row" @click="$emit('click')">
    <div class="setting-left">
      <AppIcon v-if="iconName" :name="iconName" :size="18" class="setting-icon" />
      <span v-else class="setting-icon" v-html="icon"></span>
      <span class="setting-label">{{ label }}</span>
    </div>
    <div class="setting-right">
      <span v-if="value" class="setting-value" :title="valueTitle || value">{{ value }}</span>
      <slot name="control" />
      <AppIcon v-if="showArrow" name="置行右侧箭头" :size="14" color="#ccc" />
    </div>
  </div>
</template>

<script setup lang="ts">
import AppIcon from '@/components/common/AppIcon.vue'

defineProps<{
  icon?: string
  iconName?: string
  label: string
  value?: string
  valueTitle?: string
  showArrow?: boolean
}>()

defineEmits<{
  click: []
}>()
</script>

<style scoped>
.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  background: var(--bg-group);
  cursor: pointer;
  transition: background 0.15s;
}

.setting-row:hover {
  background: var(--border-light);
}

.setting-row + .setting-row {
  border-top: 1px solid var(--border-light);
}

.setting-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.setting-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  font-size: 18px;
}

.setting-label {
  font-size: var(--font-card-title);
  color: var(--text-primary);
}

.setting-right {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  max-width: 60%;
}

.setting-value {
  font-size: 14px;
  color: var(--text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>

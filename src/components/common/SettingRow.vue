<template>
  <div class="setting-row" @click="$emit('click')">
    <div class="setting-left">
      <span class="setting-icon" v-html="icon"></span>
      <span class="setting-label">{{ label }}</span>
    </div>
    <div class="setting-right">
      <span v-if="value" class="setting-value">{{ value }}</span>
      <slot name="control" />
      <svg v-if="showArrow" width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M6 4L10 8L6 12" stroke="#ccc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  icon: string
  label: string
  value?: string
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
  background: #fff;
  cursor: pointer;
  transition: background 0.15s;
}

.setting-row:hover {
  background: #f9f9f9;
}

.setting-row + .setting-row {
  border-top: 1px solid #f0f0f0;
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
  color: #666;
  font-size: 18px;
}

.setting-label {
  font-size: 15px;
  color: #333;
}

.setting-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.setting-value {
  font-size: 14px;
  color: #999;
}
</style>

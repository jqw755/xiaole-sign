<template>
  <span class="category-tag" :style="{ backgroundColor: color }">
    {{ name }}
  </span>
</template>

<script setup lang="ts">
defineProps<{
  name: string
  color: string
}>()
</script>

<style scoped>
.category-tag {
  display: inline-block;
  font-size: 11px;
  padding: 2px 10px;
  border-radius: 10px;
  color: #555;
  font-weight: 500;
}
</style>

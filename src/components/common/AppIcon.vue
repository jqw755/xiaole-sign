<template>
  <span
    class="app-icon"
    :style="iconStyle"
    v-html="svgContent"
  ></span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  /** 图标文件名（不含 .svg 后缀） */
  name: string
  size?: number
  /** 自定义颜色，默认跟随父级 color */
  color?: string
}>(), {
  size: 20
})

// 按需导入 src/assets/icons 下所有 SVG 原始内容
const modules = import.meta.glob('@/assets/icons/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true
}) as Record<string, string>

const svgContent = computed(() => {
  const key = Object.keys(modules).find((k) => k.endsWith(`/${props.name}.svg`))
  const raw = key ? modules[key] : ''
  if (!raw) return ''
  // 清洗 iconfont 导出格式：去 XML/DOCTYPE 声明、去固定宽高（尺寸由容器控制）、
  // 统一黑色为 currentColor（跟随主题色 / 激活色）
  return raw
    .replace(/^<\?xml[\s\S]*?\?>\s*/i, '')
    .replace(/^<!DOCTYPE[\s\S]*?>\s*/i, '')
    .replace(/\s(width|height)="\d+"/g, '')
    .replace(/fill="#000000"/g, 'fill="currentColor"')
})

const iconStyle = computed(() => ({
  width: props.size + 'px',
  height: props.size + 'px',
  color: props.color || undefined
}))
</script>

<style scoped>
.app-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  line-height: 0;
}

.app-icon :deep(svg) {
  width: 100%;
  height: 100%;
  display: block;
}
</style>

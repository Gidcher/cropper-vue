<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  x: number
  y: number
  w: number
  h: number
}>()

// Преобразуем реактивные координаты в стили
const selectionStyle = computed(() => ({
  left: `${props.x}px`,
  top: `${props.y}px`,
  width: `${props.w}px`,
  height: `${props.h}px`,
}))
</script>

<template>
  <div class="selection-area" :style="selectionStyle"></div>
</template>

<style scoped>
.selection-area {
  position: absolute;
  border: var(--border-dashed);
  background: rgba(255, 255, 255, 0.2);
  box-shadow: 0 0 0 10000px rgba(0, 0, 0, 0.5); /* Затемнение вокруг выделенной области */
  pointer-events: none; /* Чтобы рамка не мешала событиям мыши на картинке */
}
</style>
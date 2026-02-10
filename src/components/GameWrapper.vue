<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useEngineStore } from '@/stores/engine.store.ts'
const store = useEngineStore()
const canvasEl = ref<HTMLCanvasElement | null>(null)

const painting = reactive({
  down: false,
  value: 1 as 0 | 1,
})

/**
 * Triggered when mouse button is clicked
 * @param e
 */
function onPointerDown(e: PointerEvent) {
  if (!store.engine) return
  ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
  painting.down = true
  painting.value = store.engine.getPaintingValue(e)
}

/**
 * Triggered when pointer is moved
 * @param e
 */
function onPointerMove(e: PointerEvent) {
  if (!painting.down || !store.engine) return
  const { r, c } = store.engine.canvasToCell(e)
  store.engine.toggleCell(r, c, painting.value)
}

/**
 * Triggered when button is "let go"
 */
function onPointerUp() {
  painting.down = false
}

onMounted(() => {
  if (canvasEl.value) store.initialize(canvasEl.value)
})

onBeforeUnmount(() => {
  store.stop()
})
</script>

<template>
  <canvas
    ref="canvasEl"
    class="canvas"
    :style="{
      width: `${store.cols * store.cellSize}px`,
      height: `${store.rows * store.cellSize}px`,
    }"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp"
    @pointerleave="onPointerUp"
  />
</template>

<style scoped>
.canvas {
  display: block;
  image-rendering: pixelated;
  touch-action: none;
  background: white;
}
</style>

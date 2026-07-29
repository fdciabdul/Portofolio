<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Icon } from '@iconify/vue'

const PALETTE = [
  '#000000', '#7f7f7f', '#880015', '#ed1c24', '#ff7f27', '#fff200',
  '#22b14c', '#00a2e8', '#3f48cc', '#a349a4',
  '#ffffff', '#c3c3c3', '#b97a57', '#ffaec9', '#ffc90e', '#efe4b0',
  '#b5e61d', '#99d9ea', '#7092be', '#c8bfe7',
]

const canvasRef = ref<HTMLCanvasElement | null>(null)
let ctx: CanvasRenderingContext2D | null = null
const color = ref('#000000')
const size = ref(4)
const tool = ref<'pencil' | 'eraser'>('pencil')
let drawing = false
let lastX = 0
let lastY = 0

function pos(e: PointerEvent, canvas: HTMLCanvasElement) {
  const rect = canvas.getBoundingClientRect()
  const scaleX = canvas.width / rect.width
  const scaleY = canvas.height / rect.height
  return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY }
}

function start(e: PointerEvent) {
  const canvas = canvasRef.value
  if (!canvas || !ctx) return
  drawing = true
  const p = pos(e, canvas)
  lastX = p.x
  lastY = p.y
  ctx.fillStyle = tool.value === 'eraser' ? '#ffffff' : color.value
  ctx.beginPath()
  ctx.arc(p.x, p.y, size.value / 2, 0, Math.PI * 2)
  ctx.fill()
  canvas.setPointerCapture(e.pointerId)
}

function move(e: PointerEvent) {
  const canvas = canvasRef.value
  if (!drawing || !canvas || !ctx) return
  const p = pos(e, canvas)
  ctx.strokeStyle = tool.value === 'eraser' ? '#ffffff' : color.value
  ctx.lineWidth = size.value
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(lastX, lastY)
  ctx.lineTo(p.x, p.y)
  ctx.stroke()
  lastX = p.x
  lastY = p.y
}

function end() {
  drawing = false
}

function clearCanvas() {
  const canvas = canvasRef.value
  if (!canvas || !ctx) return
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
}

function saveImage() {
  const canvas = canvasRef.value
  if (!canvas) return
  const link = document.createElement('a')
  link.download = 'painting.png'
  link.href = canvas.toDataURL('image/png')
  link.click()
}

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return
  ctx = canvas.getContext('2d')
  clearCanvas()
})
</script>

<template>
  <div class="paint-app">
    <div class="menubar">
      <span>File</span>
      <span>Edit</span>
      <span>View</span>
      <span>Image</span>
      <span>Colors</span>
    </div>

    <div class="paint-main">
      <div class="tools">
        <button
          type="button"
          class="tool-btn"
          :class="{ active: tool === 'pencil' }"
          title="Pencil"
          @click="tool = 'pencil'"
        >
          <Icon icon="mdi:pencil" />
        </button>
        <button
          type="button"
          class="tool-btn"
          :class="{ active: tool === 'eraser' }"
          title="Eraser"
          @click="tool = 'eraser'"
        >
          <Icon icon="mdi:eraser" />
        </button>
        <button type="button" class="tool-btn" title="Clear canvas" @click="clearCanvas">
          <Icon icon="mdi:file-outline" />
        </button>
        <button type="button" class="tool-btn" title="Save as PNG" @click="saveImage">
          <Icon icon="mdi:content-save-outline" />
        </button>

        <div class="size-control">
          <span>Size</span>
          <input v-model.number="size" type="range" min="1" max="36" />
        </div>
      </div>

      <div class="canvas-wrap">
        <canvas
          ref="canvasRef"
          width="620"
          height="380"
          @pointerdown="start"
          @pointermove="move"
          @pointerup="end"
          @pointerleave="end"
        />
      </div>
    </div>

    <div class="palette-bar">
      <div class="current-color" :style="{ background: color }" />
      <div class="palette">
        <button
          v-for="c in PALETTE"
          :key="c"
          type="button"
          class="swatch"
          :class="{ active: color === c }"
          :style="{ background: c }"
          @click="color = c; tool = 'pencil'"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.paint-app {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #ece9d8;
}
.menubar {
  display: flex;
  gap: 14px;
  padding: 4px 10px;
  font-size: 11.5px;
  background: linear-gradient(180deg, #fdfdfd, #e6e6e6);
  border-bottom: 1px solid #b8b8b8;
  flex-shrink: 0;
  user-select: none;
}

.paint-main {
  flex: 1;
  display: flex;
  min-height: 0;
}

.tools {
  width: 66px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 8px 6px;
  background: linear-gradient(180deg, #f4f4f4, #dcdcdc);
  border-right: 1px solid #b8b8b8;
  overflow-y: auto;
}
.tool-btn {
  width: 40px;
  height: 34px;
  min-width: 0;
  min-height: 0;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}
.tool-btn.active {
  box-shadow: inset 1px 1px 2px #0006;
  background: #cfe4fa;
}
.size-control {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  font-size: 10px;
  width: 100%;
  margin-top: 6px;
}
.size-control input {
  width: 52px;
}

.canvas-wrap {
  flex: 1;
  overflow: auto;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 10px;
  background: #808080;
}
canvas {
  background: #fff;
  box-shadow: 2px 2px 6px rgba(0, 0, 0, 0.5);
  touch-action: none;
  cursor: crosshair;
  max-width: 100%;
  height: auto;
}

.palette-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  background: linear-gradient(180deg, #f4f4f4, #dcdcdc);
  border-top: 1px solid #b8b8b8;
  flex-shrink: 0;
}
.current-color {
  width: 24px;
  height: 24px;
  border: 2px inset #888;
  flex-shrink: 0;
}
.palette {
  display: grid;
  grid-template-columns: repeat(10, 16px);
  grid-template-rows: repeat(2, 16px);
  gap: 2px;
}
.swatch {
  width: 16px;
  height: 16px;
  min-width: 0;
  min-height: 0;
  border: 1px solid #0000004d;
  border-radius: 0;
  box-shadow: none;
  padding: 0;
}
.swatch::before,
.swatch::after {
  content: none;
}
.swatch.active {
  outline: 2px solid #2f5f9b;
  outline-offset: 1px;
}
</style>

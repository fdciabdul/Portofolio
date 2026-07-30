<script setup lang="ts">
import { computed, reactive, onUnmounted } from 'vue'
import { Icon } from '@iconify/vue'
import { useWindowManager } from './useWindowManager'
import { snapPreview } from './useSnapPreview'

const props = defineProps<{ id: string; mobile: boolean }>()

const { windows, closeWindow, minimizeWindow, toggleMaximize, focusWindow, activeId } = useWindowManager()

const win = computed(() => windows[props.id])
const isActive = computed(() => activeId() === props.id)

const drag = reactive({ active: false, sx: 0, sy: 0, ox: 0, oy: 0 })
const resize = reactive({ active: false, sx: 0, sy: 0, ow: 0, oh: 0 })

function onTitlePointerDown(e: PointerEvent) {
  focusWindow(props.id)
  const w = win.value
  const target = e.target as HTMLElement
  if (!w || target.closest('.title-bar-controls') || props.mobile || w.maximized) return
  // Dragging a snapped window away restores its previous bounds (real Aero behavior).
  if (w.snapped && w.prev) {
    Object.assign(w, { ...w.prev })
    w.snapped = null
    w.prev = null
    drag.ox = w.x
    drag.oy = w.y
  }
  drag.active = true
  drag.sx = e.clientX
  drag.sy = e.clientY
  drag.ox = w.x
  drag.oy = w.y
  window.addEventListener('pointermove', onDragMove)
  window.addEventListener('pointerup', onDragEnd)
}

function onDragMove(e: PointerEvent) {
  if (!drag.active || !win.value) return
  const dx = e.clientX - drag.sx
  const dy = e.clientY - drag.sy
  win.value.x = Math.max(-40, drag.ox + dx)
  win.value.y = Math.max(0, drag.oy + dy)
  // Aero Snap zones: top edge = maximize, side edges = half screen.
  if (e.clientY <= 6) snapPreview.value = 'top'
  else if (e.clientX <= 6) snapPreview.value = 'left'
  else if (e.clientX >= window.innerWidth - 6) snapPreview.value = 'right'
  else snapPreview.value = null
}

function onDragEnd() {
  if (drag.active && win.value && snapPreview.value) {
    const w = win.value
    const zone = snapPreview.value
    if (zone === 'top') {
      toggleMaximize(props.id)
    } else {
      w.prev = { x: w.x, y: w.y, width: w.width, height: w.height }
      w.snapped = zone
      w.x = zone === 'left' ? 0 : Math.floor(window.innerWidth / 2)
      w.y = 0
      w.width = Math.floor(window.innerWidth / 2)
      w.height = window.innerHeight - 40
      focusWindow(props.id)
    }
  }
  snapPreview.value = null
  drag.active = false
  window.removeEventListener('pointermove', onDragMove)
  window.removeEventListener('pointerup', onDragEnd)
}

function onResizePointerDown(e: PointerEvent) {
  e.stopPropagation()
  const w = win.value
  if (!w || props.mobile || w.maximized) return
  focusWindow(props.id)
  resize.active = true
  resize.sx = e.clientX
  resize.sy = e.clientY
  resize.ow = w.width
  resize.oh = w.height
  window.addEventListener('pointermove', onResizeMove)
  window.addEventListener('pointerup', onResizeEnd)
}

function onResizeMove(e: PointerEvent) {
  if (!resize.active || !win.value) return
  win.value.width = Math.max(win.value.minWidth, resize.ow + (e.clientX - resize.sx))
  win.value.height = Math.max(win.value.minHeight, resize.oh + (e.clientY - resize.sy))
}

function onResizeEnd() {
  resize.active = false
  window.removeEventListener('pointermove', onResizeMove)
  window.removeEventListener('pointerup', onResizeEnd)
}

onUnmounted(() => {
  onDragEnd()
  onResizeEnd()
})

const style = computed(() => {
  const w = win.value
  if (!w) return {}
  if (w.maximized || props.mobile) {
    return { left: '0px', top: '0px', width: '100%', height: '100%', zIndex: w.zIndex }
  }
  return {
    left: w.x + 'px',
    top: w.y + 'px',
    width: w.width + 'px',
    height: w.height + 'px',
    zIndex: w.zIndex,
  }
})
</script>

<template>
  <div
    v-if="win && !win.minimized"
    class="win-frame"
    :class="{ maximized: win.maximized || mobile }"
    :style="style"
    @pointerdown="focusWindow(id)"
  >
    <div class="window glass" :class="{ active: isActive }">
      <div class="title-bar" :class="{ active: isActive }" @pointerdown="onTitlePointerDown" @dblclick="!mobile && toggleMaximize(id)">
        <Icon :icon="win.icon" class="title-bar-icon" />
        <div class="title-bar-text">{{ win.title }}</div>
        <div class="title-bar-controls">
          <button aria-label="Minimize" @click.stop="minimizeWindow(id)"></button>
          <button v-if="!mobile" :aria-label="win.maximized ? 'Restore' : 'Maximize'" @click.stop="toggleMaximize(id)"></button>
          <button aria-label="Close" @click.stop="closeWindow(id)"></button>
        </div>
      </div>
      <div class="window-body win-body">
        <slot />
      </div>
      <div v-if="!win.maximized && !mobile" class="resize-grip" @pointerdown="onResizePointerDown"></div>
    </div>
  </div>
</template>

<style scoped>
.win-frame {
  position: absolute;
  display: flex;
}
.win-frame.maximized {
  border-radius: 0;
}
.win-frame .window {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  margin: 0;
  min-width: 0;
}
.win-frame.maximized .window {
  border-radius: 0;
  height: 100%;
}
.title-bar {
  cursor: default;
  user-select: none;
  flex-shrink: 0;
  touch-action: none;
}
.title-bar-icon {
  width: 16px;
  height: 16px;
  margin-right: 6px;
  flex-shrink: 0;
  filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.4));
}
.title-bar-text {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.win-body {
  flex: 1;
  overflow: auto;
  min-height: 0;
}
.resize-grip {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 16px;
  height: 16px;
  cursor: nwse-resize;
  z-index: 2;
}
.resize-grip::after {
  content: '';
  position: absolute;
  right: 4px;
  bottom: 4px;
  width: 7px;
  height: 7px;
  border-right: 2px solid #ffffff9c;
  border-bottom: 2px solid #ffffff9c;
  opacity: 0.8;
}
</style>

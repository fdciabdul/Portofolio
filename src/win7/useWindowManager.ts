import { reactive } from 'vue'

export interface AppDef {
  id: string
  title: string
  icon: string
  width: number
  height: number
  minWidth?: number
  minHeight?: number
}

export interface WinState {
  id: string
  title: string
  icon: string
  x: number
  y: number
  width: number
  height: number
  minWidth: number
  minHeight: number
  minimized: boolean
  maximized: boolean
  snapped: 'left' | 'right' | null
  zIndex: number
  prev: { x: number; y: number; width: number; height: number } | null
}

const registry: Record<string, AppDef> = {}
const windows = reactive<Record<string, WinState>>({})
const order = reactive<string[]>([])
let zCounter = 10
let cascade = 0

function registerApp(def: AppDef) {
  registry[def.id] = def
}

function focusWindow(id: string) {
  const w = windows[id]
  if (!w) return
  zCounter += 1
  w.zIndex = zCounter
}

function activeId(): string | null {
  let top: string | null = null
  let topZ = -1
  for (const id of order) {
    const w = windows[id]
    if (w && !w.minimized && w.zIndex > topZ) {
      topZ = w.zIndex
      top = id
    }
  }
  return top
}

function openWindow(id: string) {
  const def = registry[id]
  if (!def) return
  if (windows[id]) {
    windows[id].minimized = false
    focusWindow(id)
    return
  }
  const offset = (cascade++ % 6) * 28
  windows[id] = reactive({
    id,
    title: def.title,
    icon: def.icon,
    x: 70 + offset,
    y: 46 + offset,
    width: def.width,
    height: def.height,
    minWidth: def.minWidth ?? 320,
    minHeight: def.minHeight ?? 220,
    minimized: false,
    maximized: false,
    snapped: null,
    zIndex: 0,
    prev: null,
  })
  order.push(id)
  focusWindow(id)
}

function closeWindow(id: string) {
  delete windows[id]
  const i = order.indexOf(id)
  if (i >= 0) order.splice(i, 1)
}

function minimizeWindow(id: string) {
  const w = windows[id]
  if (!w) return
  w.minimized = true
}

function toggleMaximize(id: string) {
  const w = windows[id]
  if (!w) return
  if (w.maximized) {
    if (w.prev) Object.assign(w, w.prev)
    w.maximized = false
  } else {
    w.prev = { x: w.x, y: w.y, width: w.width, height: w.height }
    w.maximized = true
  }
  focusWindow(id)
}

function toggleWindow(id: string) {
  const w = windows[id]
  if (!w) {
    openWindow(id)
    return
  }
  if (w.minimized) {
    w.minimized = false
    focusWindow(id)
  } else if (activeId() === id) {
    minimizeWindow(id)
  } else {
    focusWindow(id)
  }
}

export function useWindowManager() {
  return {
    windows,
    order,
    registerApp,
    openWindow,
    closeWindow,
    minimizeWindow,
    toggleMaximize,
    toggleWindow,
    focusWindow,
    activeId,
  }
}

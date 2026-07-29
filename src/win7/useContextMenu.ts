import { reactive } from 'vue'

export interface ContextMenuItem {
  label: string
  action?: () => void
  disabled?: boolean
  divider?: boolean
}

interface MenuState {
  open: boolean
  x: number
  y: number
  items: ContextMenuItem[]
}

const state = reactive<MenuState>({ open: false, x: 0, y: 0, items: [] })

function openContextMenu(e: MouseEvent, items: ContextMenuItem[]) {
  e.preventDefault()
  e.stopPropagation()
  state.x = e.clientX
  state.y = e.clientY
  state.items = items
  state.open = true
}

function closeContextMenu() {
  state.open = false
}

export function useContextMenu() {
  return { state, openContextMenu, closeContextMenu }
}

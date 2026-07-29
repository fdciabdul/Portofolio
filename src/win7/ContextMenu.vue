<script setup lang="ts">
import { computed } from 'vue'
import { useContextMenu } from './useContextMenu'

const { state, closeContextMenu } = useContextMenu()

// keep the menu on-screen even when the click lands near an edge
const style = computed(() => {
  const menuWidth = 180
  const menuHeight = state.items.length * 24 + 10
  const maxX = window.innerWidth - menuWidth - 4
  const maxY = window.innerHeight - menuHeight - 4
  return {
    left: Math.max(4, Math.min(state.x, maxX)) + 'px',
    top: Math.max(4, Math.min(state.y, maxY)) + 'px',
  }
})

function run(item: { action?: () => void; disabled?: boolean }) {
  if (item.disabled) return
  item.action?.()
  closeContextMenu()
}
</script>

<template>
  <ul
    v-if="state.open"
    role="menu"
    class="ctx-menu"
    :style="style"
    @pointerdown.stop
    @contextmenu.prevent
  >
    <li
      v-for="(item, i) in state.items"
      :key="i"
      role="menuitem"
      :class="{ 'has-divider': item.divider }"
      :aria-disabled="item.disabled ? true : undefined"
    >
      <button type="button" @click="run(item)">{{ item.label }}</button>
    </li>
  </ul>
</template>

<style scoped>
.ctx-menu {
  position: fixed;
  z-index: 7000;
  min-width: 170px;
}
</style>

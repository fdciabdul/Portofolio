<script setup lang="ts">
import { Icon } from '@iconify/vue'
import type { IconSpec } from './icons'
import { useContextMenu } from './useContextMenu'
import { usePropertiesDialog } from './usePropertiesDialog'

const props = defineProps<{ label: string; icon: IconSpec; kind?: string }>()
const emit = defineEmits<{ open: [] }>()

const { openContextMenu } = useContextMenu()
const { showProperties } = usePropertiesDialog()

function onContextMenu(e: MouseEvent) {
  openContextMenu(e, [
    { label: 'Open', action: () => emit('open') },
    {
      label: 'Properties',
      divider: true,
      action: () =>
        showProperties({
          title: props.label,
          glyph: props.icon.glyph,
          from: props.icon.from,
          to: props.icon.to,
          fields: [
            { label: 'Type', value: props.kind ?? 'Application' },
            { label: 'Location', value: 'Desktop' },
          ],
        }),
    },
  ])
}
</script>

<template>
  <button class="dicon" type="button" @click="emit('open')" @contextmenu="onContextMenu">
    <img v-if="icon.img" :src="icon.img" class="icon-img" :alt="label" />
    <span v-else class="badge" :style="{ background: `linear-gradient(160deg, ${icon.from}, ${icon.to})` }">
      <Icon :icon="icon.glyph" class="glyph" />
    </span>
    <span class="dicon-label">{{ label }}</span>
  </button>
</template>

<style scoped>
.dicon {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  width: 84px;
  min-width: 0;
  min-height: 0;
  padding: 8px 4px 6px;
  border-radius: 3px;
  background: transparent;
  border: 1px solid transparent;
  box-shadow: none;
  font: inherit;
}
.dicon:hover,
.dicon:focus-visible {
  background: #ffffff26;
  border-color: #ffffff40;
  outline: none;
}
.dicon:active .badge,
.dicon:active .icon-img {
  transform: scale(0.94);
}

.icon-img {
  width: 44px;
  height: 44px;
  object-fit: contain;
  filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.55));
  transition: transform 0.1s;
}

.badge {
  width: 42px;
  height: 42px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow:
    0 1px 0 #ffffff80 inset,
    0 2px 5px #00000070,
    0 0 0 1px #00000030;
  transition: transform 0.1s;
}
.glyph {
  width: 24px;
  height: 24px;
  color: #fff;
  filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.45));
}

.dicon-label {
  font-size: 11.5px;
  line-height: 1.25;
  color: #fff;
  text-align: center;
  text-shadow:
    1px 1px 2px #000,
    0 0 4px rgba(0, 0, 0, 0.8);
  word-break: break-word;
}
</style>

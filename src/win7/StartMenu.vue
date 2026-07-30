<script setup lang="ts">
import { ref, computed } from 'vue'
import { Icon } from '@iconify/vue'
import { APP_ICONS, SEARCH_ICON, CLOSE_ICON } from './icons'
import type { StartItem } from './types'
import type { AppId } from './icons'

const props = defineProps<{ items: StartItem[] }>()
const emit = defineEmits<{ open: [id: string]; shutdown: [] }>()

// Right-hand "places" column, mirroring the real Windows 7 start menu.
// id: null = present for looks, not wired to anything.
const RIGHT_LINKS: { label: string; id: AppId | null }[] = [
  { label: 'Abdul Muttaqin', id: 'about' },
  { label: 'Documents', id: 'cv' },
  { label: 'Pictures', id: 'paint' },
  { label: 'Music', id: null },
  { label: 'Games', id: 'games' },
  { label: 'Computer', id: 'computer' },
  { label: 'Control Panel', id: 'controlpanel' },
  { label: 'Help and Support', id: 'about' },
]

const query = ref('')

const filteredPrograms = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return props.items
  return props.items.filter(
    (i) => i.label.toLowerCase().includes(q) || i.sub.toLowerCase().includes(q)
  )
})

function badgeStyle(id: AppId) {
  const spec = APP_ICONS[id]
  return { background: `linear-gradient(160deg, ${spec.from}, ${spec.to})` }
}

function openLink(id: AppId | null) {
  if (id) emit('open', id)
}
</script>

<template>
  <div class="start-menu" @pointerdown.stop>
    <div class="sm-avatar">
      <img src="/avatar.jpg" alt="User picture" />
    </div>

    <div class="sm-columns">
      <div class="sm-left">
        <ul class="sm-list">
          <li v-for="item in filteredPrograms" :key="item.id">
            <button type="button" class="sm-item" @click="emit('open', item.id)">
              <img
                v-if="APP_ICONS[item.id].img"
                :src="APP_ICONS[item.id].img"
                class="sm-icon-img"
                :alt="item.label"
              />
              <span v-else class="sm-badge" :style="badgeStyle(item.id)">
                <Icon :icon="APP_ICONS[item.id].glyph" />
              </span>
              <span class="sm-item-title">{{ item.label }}</span>
            </button>
          </li>
          <li v-if="!filteredPrograms.length" class="sm-empty">No items found.</li>
        </ul>

        <div class="sm-allprograms">
          <span>All Programs</span>
          <span class="sm-all-arrow">▸</span>
        </div>

        <div class="sm-search">
          <input v-model="query" type="text" placeholder="Search programs and files" />
          <Icon :icon="SEARCH_ICON" class="sm-search-icon" />
        </div>
      </div>

      <div class="sm-right">
        <ul class="sm-right-list">
          <li v-for="link in RIGHT_LINKS" :key="link.label">
            <button
              type="button"
              class="sm-right-item"
              :class="{ disabled: !link.id }"
              @click="openLink(link.id)"
            >
              {{ link.label }}
            </button>
          </li>
        </ul>

        <div class="sm-shutdown">
          <button type="button" class="sm-power-btn" @click="emit('shutdown')">
            <Icon :icon="CLOSE_ICON" class="sm-power-icon" />
            <span>Shut down</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.start-menu {
  position: absolute;
  left: 4px;
  bottom: 44px;
  width: 460px;
  max-width: calc(100vw - 8px);
  display: flex;
  flex-direction: column;
  background: rgba(38, 62, 86, 0.42);
  -webkit-backdrop-filter: blur(16px) saturate(1.5);
  backdrop-filter: blur(16px) saturate(1.5);
  border: 1px solid rgba(16, 34, 52, 0.7);
  border-radius: 8px 8px 3px 3px;
  box-shadow:
    0 6px 22px rgba(0, 0, 0, 0.55),
    inset 0 0 0 1px rgba(255, 255, 255, 0.28);
  overflow: visible;
  z-index: 6000;
}

/* The user picture floats over the top-right corner, like the real thing. */
.sm-avatar {
  position: absolute;
  top: -26px;
  right: 18px;
  width: 56px;
  height: 66px;
  padding: 4px;
  background: rgba(240, 246, 252, 0.72);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.55);
  border-radius: 4px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
  z-index: 1;
}
.sm-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
  display: block;
  border-radius: 1px;
}

.sm-columns {
  display: flex;
  min-height: 340px;
  max-height: 56vh;
  border-radius: 7px 7px 2px 2px;
  overflow: hidden;
}

.sm-left {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.94), rgba(238, 245, 251, 0.94));
}
.sm-list {
  flex: 1;
  overflow-y: auto;
  list-style: none;
  margin: 0;
  padding: 8px 5px 4px;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.sm-item {
  width: 100%;
  min-width: 0;
  min-height: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 10px;
  border: 1px solid transparent;
  border-radius: 3px;
  background: transparent;
  box-shadow: none;
  text-align: left;
}
.sm-item::before,
.sm-item::after {
  content: none;
}
.sm-item:hover,
.sm-item:focus-visible {
  background: linear-gradient(180deg, #e8f3fd, #d2e8fa);
  border-color: #a8cdec;
  outline: none;
}
.sm-icon-img {
  width: 32px;
  height: 32px;
  object-fit: contain;
  flex-shrink: 0;
  filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.3));
}
.sm-badge {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 18px;
  box-shadow:
    inset 0 1px 0 #ffffff80,
    0 1px 2px rgba(0, 0, 0, 0.4);
}
.sm-item-title {
  font-size: 12.5px;
  font-weight: 600;
  color: #16324f;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sm-empty {
  padding: 12px;
  font-size: 12px;
  color: #5a7691;
  text-align: center;
}

.sm-allprograms {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 5px;
  padding: 6px 10px;
  border-top: 1px solid #d7e4ee;
  font-size: 12px;
  font-weight: 600;
  color: #1a3a5c;
  cursor: default;
  flex-shrink: 0;
}
.sm-all-arrow {
  color: #2f6db0;
}

.sm-search {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 6px;
  padding: 4px 9px;
  background: #fff;
  border: 1px solid #8ba7c0;
  border-radius: 12px;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.12);
  flex-shrink: 0;
}
.sm-search input[type='text'] {
  border: none;
  background: transparent;
  outline: none;
  font-size: 12px;
  height: auto;
  padding: 0;
  width: 100%;
  font-style: italic;
  color: #3a4f63;
}
.sm-search-icon {
  width: 14px;
  height: 14px;
  color: #5a7691;
  flex-shrink: 0;
}

.sm-right {
  width: 168px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: linear-gradient(
    180deg,
    rgba(120, 150, 175, 0.28) 0%,
    rgba(80, 110, 138, 0.34) 45%,
    rgba(52, 80, 106, 0.42) 100%
  );
  border-left: 1px solid rgba(255, 255, 255, 0.22);
  box-shadow: inset 1px 0 0 rgba(255, 255, 255, 0.18);
}
.sm-right-list {
  flex: 1;
  overflow-y: auto;
  list-style: none;
  margin: 0;
  padding: 30px 0 8px;
}
.sm-right-item {
  width: 100%;
  min-width: 0;
  min-height: 0;
  display: block;
  text-align: left;
  padding: 5px 16px;
  border: none;
  background: transparent;
  box-shadow: none;
  font-size: 12px;
  font-weight: 600;
  color: #f4f9ff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}
.sm-right-item::before,
.sm-right-item::after {
  content: none;
}
.sm-right-item:hover,
.sm-right-item:focus-visible {
  background: #ffffff1e;
  outline: none;
}
.sm-right-item.disabled {
  color: #c3d2de80;
  cursor: default;
}
.sm-right-item.disabled:hover {
  background: transparent;
}

.sm-shutdown {
  padding: 10px;
  border-top: 1px solid #ffffff22;
  box-shadow: 0 -1px 0 #00000030;
}
.sm-power-btn {
  width: 100%;
  min-width: 0;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 4px;
  border: 1px solid #23384d;
  background: linear-gradient(180deg, #f2f8fd, #d3e5f4 45%, #aecde6);
  box-shadow:
    inset 0 1px 0 #ffffffc0,
    0 1px 2px rgba(0, 0, 0, 0.35);
  color: #16324f;
  font-size: 12px;
  font-weight: 600;
}
.sm-power-btn::before,
.sm-power-btn::after {
  content: none;
}
.sm-power-btn:hover {
  background: linear-gradient(180deg, #ffffff, #e2f1fc 45%, #bfdff5);
}
.sm-power-icon {
  width: 15px;
  height: 15px;
  color: #c1493a;
}

@media (max-width: 500px) {
  .start-menu {
    width: calc(100vw - 8px);
  }
  .sm-right {
    width: 128px;
  }
}
</style>

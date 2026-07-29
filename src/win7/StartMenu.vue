<script setup lang="ts">
import { ref, computed } from 'vue'
import { Icon } from '@iconify/vue'
import { APP_ICONS, SEARCH_ICON, CLOSE_ICON } from './icons'
import type { StartItem } from './types'
import type { AppId } from './icons'

const props = defineProps<{ items: StartItem[] }>()
const emit = defineEmits<{ open: [id: string]; shutdown: [] }>()

// Windows 7's start menu splits pinned programs (left) from system places
// (right, "Computer" / "Documents" / "Recycle Bin") — mirror that split.
const PLACE_IDS: AppId[] = ['computer', 'cv', 'recycle']

const query = ref('')

const programItems = computed(() => props.items.filter((i) => !PLACE_IDS.includes(i.id)))
const placeItems = computed(() => props.items.filter((i) => PLACE_IDS.includes(i.id)))

const filteredPrograms = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return programItems.value
  return programItems.value.filter(
    (i) => i.label.toLowerCase().includes(q) || i.sub.toLowerCase().includes(q)
  )
})

function badgeStyle(id: AppId) {
  const spec = APP_ICONS[id]
  return { background: `linear-gradient(160deg, ${spec.from}, ${spec.to})` }
}
</script>

<template>
  <div class="start-menu" @pointerdown.stop>
    <div class="sm-header">
      <div class="sm-avatar">
        <img src="/avatar.jpg" alt="" />
      </div>
      <span class="sm-user">Abdul Muttaqin</span>
    </div>

    <div class="sm-columns">
      <div class="sm-left">
        <ul class="sm-list">
          <li v-for="item in filteredPrograms" :key="item.id">
            <button type="button" class="sm-item" @click="emit('open', item.id)">
              <span class="sm-badge" :style="badgeStyle(item.id)">
                <Icon :icon="APP_ICONS[item.id].glyph" />
              </span>
              <span class="sm-item-title">{{ item.label }}</span>
            </button>
          </li>
          <li v-if="!filteredPrograms.length" class="sm-empty">No items found.</li>
        </ul>

        <div class="sm-search">
          <Icon :icon="SEARCH_ICON" class="sm-search-icon" />
          <input v-model="query" type="text" placeholder="Search programs and files" />
        </div>
      </div>

      <div class="sm-right">
        <ul class="sm-right-list">
          <li v-for="item in placeItems" :key="item.id">
            <button type="button" class="sm-right-item" @click="emit('open', item.id)">
              {{ item.label }}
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
  width: 420px;
  max-width: calc(100vw - 8px);
  display: flex;
  flex-direction: column;
  background: #f4f8fc;
  border: 1px solid #4a7ab5;
  border-radius: 8px 8px 3px 3px;
  box-shadow: 0 6px 22px rgba(0, 0, 0, 0.55), inset 0 0 0 1px #ffffffb0;
  overflow: hidden;
  z-index: 6000;
}

.sm-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: linear-gradient(180deg, #5c93cf, #2f5f9b);
  border-bottom: 1px solid #1e3f66;
}
.sm-avatar {
  width: 32px;
  height: 32px;
  border-radius: 3px;
  overflow: hidden;
  background: #ffffff30;
  border: 1px solid #ffffff80;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
  flex-shrink: 0;
}
.sm-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
  display: block;
}
.sm-user {
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.4);
}

.sm-columns {
  flex: 1;
  display: flex;
  min-height: 320px;
  max-height: 52vh;
}

.sm-left {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  background: #fff;
}
.sm-list {
  flex: 1;
  overflow-y: auto;
  list-style: none;
  margin: 0;
  padding: 5px;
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
  gap: 9px;
  padding: 5px 8px;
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
  background: linear-gradient(180deg, #eaf4fd, #cfe6f7);
  border-color: #9dc7e8;
  outline: none;
}
.sm-badge {
  width: 24px;
  height: 24px;
  border-radius: 5px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  box-shadow: inset 0 1px 0 #ffffff80, 0 1px 2px rgba(0, 0, 0, 0.4);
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

.sm-search {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 6px;
  padding: 3px 8px;
  background: #fff;
  border: 1px solid #7f9db9;
  border-radius: 2px;
  box-shadow: inset 1px 1px 0 #8e8f8f, inset -1px -1px 0 #ccc;
  flex-shrink: 0;
}
.sm-search-icon {
  width: 14px;
  height: 14px;
  color: #5a7691;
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
}

.sm-right {
  width: 152px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #dfebf7, #c3d9ec);
  border-left: 1px solid #b7cee1;
  box-shadow: inset 1px 0 0 #ffffffa0;
}
.sm-right-list {
  flex: 1;
  overflow-y: auto;
  list-style: none;
  margin: 0;
  padding: 8px 0;
}
.sm-right-item {
  width: 100%;
  min-width: 0;
  min-height: 0;
  display: block;
  text-align: left;
  padding: 5px 14px;
  border: none;
  background: transparent;
  box-shadow: none;
  font-size: 12px;
  color: #1a3a5c;
}
.sm-right-item::before,
.sm-right-item::after {
  content: none;
}
.sm-right-item:hover,
.sm-right-item:focus-visible {
  text-decoration: underline;
  color: #0a3d7a;
  outline: none;
}

.sm-shutdown {
  padding: 8px;
  border-top: 1px solid #b7cee1;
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
  border: 1px solid #4a7ab5;
  background: linear-gradient(180deg, #eef6fd, #cfe4f7 45%, #a9cdea);
  box-shadow: inset 0 1px 0 #ffffffc0, 0 1px 2px rgba(0, 0, 0, 0.25);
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

@media (max-width: 460px) {
  .start-menu {
    width: calc(100vw - 8px);
  }
  .sm-right {
    width: 120px;
  }
}
</style>

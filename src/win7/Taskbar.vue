<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { Icon } from '@iconify/vue'
import { useWindowManager } from './useWindowManager'
import { useContextMenu } from './useContextMenu'
import { START_ORB, SPEAKER_ICON, NETWORK_ICON, SHOW_DESKTOP_ICON } from './icons'

const props = defineProps<{ startOpen: boolean }>()
const emit = defineEmits<{ toggleStart: []; showDesktop: [] }>()

const { windows, order, toggleWindow, activeId, closeWindow, minimizeWindow, focusWindow } = useWindowManager()
const { openContextMenu } = useContextMenu()

function onAppContextMenu(e: MouseEvent, id: string) {
  const w = windows[id]
  openContextMenu(e, [
    { label: 'Restore', action: () => { focusWindow(id); if (w) w.minimized = false } },
    { label: 'Minimize', action: () => minimizeWindow(id) },
    { label: 'Close window', divider: true, action: () => closeWindow(id) },
  ])
}

const taskbarApps = computed(() =>
  order.filter((id) => windows[id]).map((id) => windows[id]!)
)

const now = ref(new Date())
let timer: number | undefined
onMounted(() => {
  timer = window.setInterval(() => {
    now.value = new Date()
  }, 1000 * 15)
})
onUnmounted(() => {
  if (timer) window.clearInterval(timer)
})

const timeLabel = computed(() =>
  now.value.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
)
const dateLabel = computed(() => now.value.toLocaleDateString())

// Calendar flyout (click the tray clock)
const calOpen = ref(false)
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const calTitle = computed(() =>
  now.value.toLocaleDateString([], { month: 'long', year: 'numeric' }),
)
const calCells = computed(() => {
  const d = now.value
  const first = new Date(d.getFullYear(), d.getMonth(), 1)
  const days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  const cells: ({ n: number; today: boolean } | null)[] = []
  for (let i = 0; i < first.getDay(); i++) cells.push(null)
  for (let n = 1; n <= days; n++) cells.push({ n, today: n === d.getDate() })
  return cells
})

function toggleCalendar() {
  calOpen.value = !calOpen.value
}
</script>

<template>
  <div class="taskbar">
    <button
      class="start-btn"
      type="button"
      :class="{ open: props.startOpen }"
      @click="emit('toggleStart')"
    >
      <Icon :icon="START_ORB" class="start-glyph" />
      <span class="start-text">Start</span>
    </button>

    <div class="tb-sep" />

    <div class="tb-apps">
      <button
        v-for="w in taskbarApps"
        :key="w.id"
        class="tb-app"
        type="button"
        :class="{ active: activeId() === w.id && !w.minimized, minimized: w.minimized }"
        @click="toggleWindow(w.id)"
        @contextmenu="onAppContextMenu($event, w.id)"
      >
        <Icon :icon="w.icon" class="tb-app-glyph" />
        <span class="tb-app-label">{{ w.title }}</span>
      </button>
    </div>

    <div class="tb-tray">
      <Icon :icon="NETWORK_ICON" class="tray-glyph" />
      <Icon :icon="SPEAKER_ICON" class="tray-glyph" />
      <button class="tb-clock" type="button" @click.stop="toggleCalendar">
        <div>{{ timeLabel }}</div>
        <div class="tb-date">{{ dateLabel }}</div>
      </button>
      <button class="tb-show-desktop" type="button" aria-label="Show desktop" @click="emit('showDesktop')">
        <Icon :icon="SHOW_DESKTOP_ICON" />
      </button>
    </div>

    <div v-if="calOpen" class="cal-backdrop" @pointerdown="calOpen = false" />
    <div v-if="calOpen" class="cal-flyout" @pointerdown.stop>
      <div class="cal-time">{{ timeLabel }}</div>
      <div class="cal-date">{{ now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) }}</div>
      <div class="cal-month">{{ calTitle }}</div>
      <div class="cal-grid">
        <span v-for="wd in WEEKDAYS" :key="wd" class="cal-wd">{{ wd }}</span>
        <span
          v-for="(c, i) in calCells"
          :key="i"
          class="cal-cell"
          :class="{ empty: !c, today: c?.today }"
        >{{ c?.n ?? '' }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.taskbar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  height: 40px;
  display: flex;
  align-items: stretch;
  z-index: 5000;
  background: linear-gradient(180deg, #4b83c1e6 0%, #2f5f9be6 8%, #1c4479e6 60%, #123061f2 100%);
  border-top: 1px solid #6fa8e0a0;
  box-shadow: 0 -1px 6px rgba(0, 0, 0, 0.45), inset 0 1px 0 #ffffff30;
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
  font-family: 'Segoe UI', 'Noto Sans', sans-serif;
}

.start-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  min-height: 0;
  padding: 0 16px 0 12px;
  border: none;
  border-radius: 0;
  background: linear-gradient(180deg, #7fc24a 0%, #4a9a1e 45%, #3a7d16 55%, #4a9a1e 100%);
  color: #fff;
  font-weight: 700;
  font-size: 13px;
  box-shadow: inset 0 1px 0 #ffffff90, inset 0 0 0 1px #2a5c0f80, 1px 0 4px rgba(0, 0, 0, 0.4);
  clip-path: polygon(0 0, 92% 0, 100% 100%, 0% 100%);
}
.start-btn::before,
.start-btn::after {
  content: none;
}
.start-btn:hover,
.start-btn.open {
  background: linear-gradient(180deg, #96db5c 0%, #5cb62a 45%, #499018 55%, #5cb62a 100%);
}
.start-glyph {
  width: 20px;
  height: 20px;
  filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.5));
}
.start-text {
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.4);
}

.tb-sep {
  width: 1px;
  margin: 6px 4px;
  background: #ffffff30;
}

.tb-apps {
  flex: 1;
  display: flex;
  align-items: stretch;
  gap: 3px;
  padding: 4px;
  min-width: 0;
  overflow: hidden;
}

.tb-app {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  min-height: 0;
  padding: 0 10px;
  max-width: 200px;
  border: 1px solid transparent;
  border-radius: 3px;
  background: #ffffff12;
  color: #eef4fb;
  font-size: 12.5px;
  box-shadow: none;
}
.tb-app::before,
.tb-app::after,
.tb-show-desktop::before,
.tb-show-desktop::after {
  content: none;
}
.tb-app:hover {
  background: #ffffff28;
  border-color: #ffffff40;
}
.tb-app.active {
  background: linear-gradient(180deg, #ffffff40, #ffffff10);
  border-color: #ffffff60;
  box-shadow: inset 0 0 6px #ffffff30, 0 0 6px #7fc6ff70;
}
.tb-app.minimized {
  opacity: 0.7;
}
.tb-app-glyph {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}
.tb-app-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tb-tray {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 10px;
  background: #ffffff10;
  border-left: 1px solid #ffffff25;
  color: #eef4fb;
}
.tray-glyph {
  width: 16px;
  height: 16px;
  opacity: 0.9;
}
.tb-clock {
  font-size: 11.5px;
  line-height: 1.25;
  text-align: right;
  border: none;
  background: transparent;
  box-shadow: none;
  color: #eef4fb;
  padding: 2px 4px;
  min-width: 0;
  min-height: 0;
  border-radius: 3px;
  font-family: inherit;
}
.tb-clock::before,
.tb-clock::after {
  content: none;
}
.tb-clock:hover {
  background: #ffffff1e;
}
.tb-date {
  opacity: 0.8;
  font-size: 10.5px;
}

.cal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 5990;
}
.cal-flyout {
  position: fixed;
  right: 4px;
  bottom: 44px;
  width: 240px;
  padding: 12px 14px;
  z-index: 6000;
  background: rgba(38, 62, 86, 0.55);
  -webkit-backdrop-filter: blur(14px) saturate(1.4);
  backdrop-filter: blur(14px) saturate(1.4);
  border: 1px solid rgba(16, 34, 52, 0.7);
  border-radius: 6px;
  box-shadow:
    0 6px 22px rgba(0, 0, 0, 0.55),
    inset 0 0 0 1px rgba(255, 255, 255, 0.25);
  color: #f0f6fc;
  font-family: 'Segoe UI', 'Noto Sans', sans-serif;
}
.cal-time {
  font-size: 22px;
  font-weight: 300;
}
.cal-date {
  font-size: 11px;
  opacity: 0.85;
  margin-bottom: 10px;
}
.cal-month {
  font-size: 12px;
  font-weight: 600;
  text-align: center;
  margin-bottom: 6px;
}
.cal-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
  text-align: center;
}
.cal-wd {
  font-size: 10px;
  opacity: 0.7;
  padding: 2px 0;
}
.cal-cell {
  font-size: 11px;
  padding: 3px 0;
  border-radius: 3px;
}
.cal-cell.today {
  background: #4a9ad4;
  font-weight: 700;
  box-shadow: 0 0 6px #7fc6ff80;
}
.tb-show-desktop {
  align-self: stretch;
  width: 8px;
  min-width: 0;
  min-height: 0;
  padding: 0;
  border: none;
  border-radius: 0;
  border-left: 1px solid #ffffff25;
  background: transparent;
  box-shadow: none;
  color: #eef4fb;
  display: flex;
  align-items: center;
  justify-content: center;
}
.tb-show-desktop:hover {
  background: #ffffff30;
}
.tb-show-desktop :deep(svg) {
  display: none;
}

@media (max-width: 640px) {
  .start-text {
    display: none;
  }
  .start-btn {
    padding: 0 10px;
  }
  .tb-app-label {
    display: none;
  }
  .tb-app {
    padding: 0 8px;
  }
  .tb-date {
    display: none;
  }
}
</style>

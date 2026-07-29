<script setup lang="ts">
import { onMounted, onUnmounted, ref, shallowRef } from 'vue'
import '7.css/dist/7.scoped.css'
import { useWindowManager } from './useWindowManager'
import { useContextMenu } from './useContextMenu'
import { APP_ICONS, type AppId } from './icons'
import DesktopIcon from './DesktopIcon.vue'
import WinWindow from './WinWindow.vue'
import Taskbar from './Taskbar.vue'
import StartMenu from './StartMenu.vue'
import ContextMenu from './ContextMenu.vue'
import PropertiesDialog from './PropertiesDialog.vue'
import type { StartItem } from './types'

import AboutApp from './apps/AboutApp.vue'
import ProjectsApp from './apps/ProjectsApp.vue'
import ContactApp from './apps/ContactApp.vue'
import ComputerApp from './apps/ComputerApp.vue'
import PaintApp from './apps/PaintApp.vue'
import CvApp from './apps/CvApp.vue'
import RecycleBinApp from './apps/RecycleBinApp.vue'
import GamesApp from './apps/GamesApp.vue'

const { windows, order, registerApp, openWindow, minimizeWindow } = useWindowManager()

const APP_COMPONENTS: Record<string, any> = {
  about: AboutApp,
  projects: ProjectsApp,
  contact: ContactApp,
  computer: ComputerApp,
  paint: PaintApp,
  cv: CvApp,
  recycle: RecycleBinApp,
  games: GamesApp,
}

const desktopIcons = ref<{ id: AppId; label: string; kind: string }[]>([
  { id: 'computer', label: 'Computer', kind: 'System' },
  { id: 'about', label: 'About Me', kind: 'Application' },
  { id: 'projects', label: 'Projects', kind: 'File Explorer' },
  { id: 'cv', label: 'CV', kind: 'Document Viewer' },
  { id: 'contact', label: 'Contact Me', kind: 'Application' },
  { id: 'paint', label: 'Paint', kind: 'Application' },
  { id: 'games', label: 'Games', kind: 'Application' },
  { id: 'recycle', label: 'Recycle Bin', kind: 'System Folder' },
])

const startItems: StartItem[] = [
  { id: 'about', label: 'About Me', sub: 'Bio, stack, and stats' },
  { id: 'projects', label: 'Projects', sub: 'Explorer — selected work' },
  { id: 'contact', label: 'Contact Me', sub: 'E-mail, GitHub, LinkedIn' },
  { id: 'paint', label: 'Paint', sub: 'Doodle something' },
  { id: 'games', label: 'Games', sub: 'PlayStation emulator' },
  { id: 'computer', label: 'Computer', sub: 'System properties' },
  { id: 'cv', label: 'CV', sub: 'CV and project PDFs' },
  { id: 'recycle', label: 'Recycle Bin', sub: 'Nothing to see here' },
]

const startOpen = ref(false)
const shuttingDown = ref(false)
const isMobile = ref(false)
const rootEl = shallowRef<HTMLElement | null>(null)
const { openContextMenu, closeContextMenu } = useContextMenu()

function toggleStart() {
  startOpen.value = !startOpen.value
}

function onGlobalPointerDown(e: PointerEvent) {
  closeContextMenu()
  if (!startOpen.value) return
  const target = e.target as HTMLElement
  if (target.closest('.start-menu') || target.closest('.start-btn')) return
  startOpen.value = false
}

function sortIconsByName() {
  desktopIcons.value = [...desktopIcons.value].sort((a, b) => a.label.localeCompare(b.label))
}

function onDesktopContextMenu(e: MouseEvent) {
  openContextMenu(e, [
    { label: 'Refresh' },
    { label: 'Sort icons by name', divider: true, action: sortIconsByName },
    { label: 'Personalize…', disabled: true },
  ])
}

function openFromStart(id: string) {
  openWindow(id)
  startOpen.value = false
}

function showDesktop() {
  for (const id of order) {
    if (windows[id]) minimizeWindow(id)
  }
}

function shutdown() {
  startOpen.value = false
  shuttingDown.value = true
  window.setTimeout(() => {
    shuttingDown.value = false
  }, 1800)
}

let mq: MediaQueryList | null = null
function updateMobile() {
  isMobile.value = window.innerWidth <= 760
}

onMounted(() => {
  registerApp({ id: 'about', title: 'About Me', icon: APP_ICONS.about.glyph, width: 560, height: 540, minWidth: 380, minHeight: 360 })
  registerApp({ id: 'projects', title: 'Projects', icon: APP_ICONS.projects.glyph, width: 820, height: 560, minWidth: 560, minHeight: 360 })
  registerApp({ id: 'contact', title: 'Contact Me', icon: APP_ICONS.contact.glyph, width: 480, height: 460, minWidth: 340, minHeight: 340 })
  registerApp({ id: 'computer', title: 'Computer', icon: APP_ICONS.computer.glyph, width: 620, height: 500, minWidth: 380, minHeight: 340 })
  registerApp({ id: 'paint', title: 'untitled - Paint', icon: APP_ICONS.paint.glyph, width: 720, height: 520, minWidth: 480, minHeight: 380 })
  registerApp({ id: 'cv', title: 'CV', icon: APP_ICONS.cv.glyph, width: 560, height: 520, minWidth: 380, minHeight: 360 })
  registerApp({ id: 'recycle', title: 'Recycle Bin', icon: APP_ICONS.recycle.glyph, width: 520, height: 420, minWidth: 360, minHeight: 300 })
  registerApp({ id: 'games', title: 'Games', icon: APP_ICONS.games.glyph, width: 760, height: 600, minWidth: 460, minHeight: 420 })

  updateMobile()
  window.addEventListener('resize', updateMobile)
  window.addEventListener('pointerdown', onGlobalPointerDown)
  document.body.classList.add('win7-active')

  // the whole point: land on a desktop that's already telling the story —
  // side by side with a real gap, not stacked on top of each other
  openWindow('about')
  openWindow('projects')
  if (windows.about) {
    // clear of the desktop icon column (icons sit at left: 10px, ~84px wide)
    windows.about.x = isMobile.value ? 0 : 116
    windows.about.y = isMobile.value ? 0 : 36
  }
  if (windows.projects) {
    if (isMobile.value) {
      windows.projects.x = 0
      windows.projects.y = 0
    } else {
      const aboutRight = (windows.about?.x ?? 0) + (windows.about?.width ?? 560)
      const desired = aboutRight + 70
      const maxX = window.innerWidth - windows.projects.width - 20
      windows.projects.x = Math.max(aboutRight + 20, Math.min(desired, maxX))
      windows.projects.y = 84
    }
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', updateMobile)
  window.removeEventListener('pointerdown', onGlobalPointerDown)
  document.body.classList.remove('win7-active')
})
</script>

<template>
  <div ref="rootEl" class="win7 desktop-root">
    <div class="wallpaper" @contextmenu="onDesktopContextMenu" />

    <div class="icon-grid">
      <DesktopIcon
        v-for="icon in desktopIcons"
        :key="icon.id"
        :label="icon.label"
        :icon="APP_ICONS[icon.id]"
        :kind="icon.kind"
        @open="openWindow(icon.id)"
      />
    </div>

    <WinWindow v-for="id in order" :key="id" :id="id" :mobile="isMobile">
      <component :is="APP_COMPONENTS[id]" />
    </WinWindow>

    <StartMenu v-if="startOpen" :items="startItems" @open="openFromStart" @shutdown="shutdown" />

    <Taskbar :start-open="startOpen" @toggle-start="toggleStart" @show-desktop="showDesktop" />

    <ContextMenu />
    <PropertiesDialog />

    <Transition name="fade">
      <div v-if="shuttingDown" class="shutdown-overlay">
        <div class="shutdown-spinner" />
        <p>Shutting down&hellip;</p>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.desktop-root {
  position: fixed;
  inset: 0;
  overflow: hidden;
  font-family: 'Segoe UI', 'Noto Sans', sans-serif;
}

.wallpaper {
  position: absolute;
  inset: 0;
  background-image: url('/wallpaper.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}
.wallpaper::before {
  /* thin bottom scrim so light parts of the wallpaper don't wash out the taskbar */
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 78%, #000000a0 100%);
}

.icon-grid {
  position: absolute;
  top: 14px;
  left: 10px;
  bottom: 54px;
  display: flex;
  flex-direction: column;
  flex-wrap: wrap;
  align-content: flex-start;
  gap: 4px;
  z-index: 10;
}

.shutdown-overlay {
  position: fixed;
  inset: 0;
  z-index: 9000;
  background: #000;
  color: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
  font-size: 15px;
}
.shutdown-spinner {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 3px solid #ffffff40;
  border-top-color: #7fc6ff;
  animation: spin 0.9s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 760px) {
  .icon-grid {
    top: 8px;
    left: 4px;
    bottom: 46px;
  }
}
</style>

<style>
body.win7-active {
  overflow: hidden;
}
</style>

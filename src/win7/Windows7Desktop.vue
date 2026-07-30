<script setup lang="ts">
import { onMounted, onUnmounted, ref, shallowRef } from 'vue'
import '7.css/dist/7.scoped.css'
import { useWindowManager } from './useWindowManager'
import { useContextMenu } from './useContextMenu'
import { APP_ICONS, type AppId } from './icons'
import { wallpaperUrl } from './useWallpaper'
import { snapPreview } from './useSnapPreview'
import { navigateBrowser } from './useBrowser'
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
import NotepadApp from './apps/NotepadApp.vue'
import CalculatorApp from './apps/CalculatorApp.vue'
import CmdApp from './apps/CmdApp.vue'
import ControlPanelApp from './apps/ControlPanelApp.vue'
import InternetExplorerApp from './apps/InternetExplorerApp.vue'
import MinesweeperApp from './apps/MinesweeperApp.vue'
import SolitaireApp from './apps/SolitaireApp.vue'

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
  notepad: NotepadApp,
  calculator: CalculatorApp,
  cmd: CmdApp,
  controlpanel: ControlPanelApp,
  ie: InternetExplorerApp,
  minesweeper: MinesweeperApp,
  solitaire: SolitaireApp,
}

const desktopIcons = ref<{ id: AppId; label: string; kind: string }[]>([
  { id: 'computer', label: 'Computer', kind: 'System' },
  { id: 'about', label: 'About Me', kind: 'Application' },
  { id: 'projects', label: 'Projects', kind: 'File Explorer' },
  { id: 'cv', label: 'CV', kind: 'Document Viewer' },
  { id: 'contact', label: 'Contact Me', kind: 'Application' },
  { id: 'paint', label: 'Paint', kind: 'Application' },
  { id: 'notepad', label: 'Notepad', kind: 'Application' },
  { id: 'ie', label: 'Internet Explorer', kind: 'Application' },
  { id: 'minesweeper', label: 'Minesweeper', kind: 'Game' },
  { id: 'solitaire', label: 'Solitaire', kind: 'Game' },
  { id: 'games', label: 'Games', kind: 'Application' },
  { id: 'github', label: 'GitHub', kind: 'Shortcut' },
  { id: 'linkedin', label: 'LinkedIn', kind: 'Shortcut' },
  { id: 'blog', label: 'Writing', kind: 'Shortcut' },
  { id: 'recycle', label: 'Recycle Bin', kind: 'System Folder' },
])

// Desktop shortcuts that open in the Internet Explorer app.
const EXTERNAL_LINKS: Partial<Record<AppId, string>> = {
  github: 'https://github.com/fdciabdul',
  linkedin: 'https://www.linkedin.com/in/fdciabdul',
  blog: 'https://imtaqin.id',
}

function openDesktopIcon(id: AppId) {
  const url = EXTERNAL_LINKS[id]
  if (url) {
    navigateBrowser(url)
    openWindow('ie')
    return
  }
  openWindow(id)
}

const startItems: StartItem[] = [
  { id: 'about', label: 'About Me', sub: 'Bio, stack, and stats' },
  { id: 'projects', label: 'Projects', sub: 'Explorer — selected work' },
  { id: 'contact', label: 'Contact Me', sub: 'E-mail, GitHub, LinkedIn' },
  { id: 'paint', label: 'Paint', sub: 'Doodle something' },
  { id: 'notepad', label: 'Notepad', sub: 'Catatan-catatan' },
  { id: 'ie', label: 'Internet Explorer', sub: 'Browse the web' },
  { id: 'minesweeper', label: 'Minesweeper', sub: 'Classic Windows game' },
  { id: 'solitaire', label: 'Solitaire', sub: 'Classic Klondike' },
  { id: 'calculator', label: 'Calculator', sub: 'Accessories' },
  { id: 'cmd', label: 'Command Prompt', sub: 'C:\\Windows\\system32\\cmd.exe' },
  { id: 'controlpanel', label: 'Control Panel', sub: 'Adjust computer settings' },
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
    { label: 'Personalize…', action: () => openWindow('controlpanel') },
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
  registerApp({ id: 'projects', title: 'Projects', icon: APP_ICONS.projects.glyph, width: 980, height: 560, minWidth: 560, minHeight: 360 })
  registerApp({ id: 'contact', title: 'Contact Me', icon: APP_ICONS.contact.glyph, width: 480, height: 460, minWidth: 340, minHeight: 340 })
  registerApp({ id: 'computer', title: 'Computer', icon: APP_ICONS.computer.glyph, width: 620, height: 500, minWidth: 380, minHeight: 340 })
  registerApp({ id: 'paint', title: 'untitled - Paint', icon: APP_ICONS.paint.glyph, width: 720, height: 520, minWidth: 480, minHeight: 380 })
  registerApp({ id: 'notepad', title: 'Untitled - Notepad', icon: APP_ICONS.notepad.glyph, width: 560, height: 480, minWidth: 320, minHeight: 240 })
  registerApp({ id: 'calculator', title: 'Calculator', icon: APP_ICONS.calculator.glyph, width: 300, height: 380, minWidth: 260, minHeight: 340 })
  registerApp({ id: 'cmd', title: 'C:\\Windows\\system32\\cmd.exe', icon: APP_ICONS.cmd.glyph, width: 640, height: 420, minWidth: 400, minHeight: 260 })
  registerApp({ id: 'controlpanel', title: 'Control Panel', icon: APP_ICONS.controlpanel.glyph, width: 720, height: 520, minWidth: 520, minHeight: 380 })
  registerApp({ id: 'ie', title: 'Internet Explorer', icon: APP_ICONS.ie.glyph, width: 900, height: 600, minWidth: 520, minHeight: 380 })
  registerApp({ id: 'minesweeper', title: 'Minesweeper', icon: APP_ICONS.minesweeper.glyph, width: 420, height: 520, minWidth: 300, minHeight: 380 })
  registerApp({ id: 'solitaire', title: 'Solitaire', icon: APP_ICONS.solitaire.glyph, width: 720, height: 560, minWidth: 560, minHeight: 440 })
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
    <div class="wallpaper" :style="{ backgroundImage: `url(${wallpaperUrl})` }" @contextmenu="onDesktopContextMenu" />

    <div v-if="snapPreview" class="snap-preview" :class="snapPreview" />

    <div class="icon-grid">
      <DesktopIcon
        v-for="icon in desktopIcons"
        :key="icon.id"
        :label="icon.label"
        :icon="APP_ICONS[icon.id]"
        :kind="icon.kind"
        @open="openDesktopIcon(icon.id)"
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
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.snap-preview {
  position: absolute;
  z-index: 4000;
  background: #7fc6ff30;
  border: 1px solid #7fc6ff90;
  border-radius: 6px;
  box-shadow: inset 0 0 30px #7fc6ff30;
  pointer-events: none;
}
.snap-preview.top {
  inset: 0 0 40px 0;
}
.snap-preview.left {
  top: 0;
  bottom: 40px;
  left: 0;
  width: 50%;
}
.snap-preview.right {
  top: 0;
  bottom: 40px;
  right: 0;
  width: 50%;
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

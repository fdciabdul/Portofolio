<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'

interface GameEntry {
  id: string
  title: string
  system: string
  year: string
  core: string
  gameUrl: string
  biosUrl?: string
  /** Unique EmulatorJS game ID — keeps saves/states separate per title. */
  ejsId: number
}

// Games bundled with the site — the library renders automatically from this array.
// Vigilante 8's CHD is Git-LFS-tracked (583 MB > 100 MB limit), so on the deployed
// site it streams from GitHub's LFS media endpoint; locally the dev server copy is used.
const V8_CHD_REMOTE =
  'https://media.githubusercontent.com/media/fdciabdul/Portofolio/refs/heads/main/public/roms/vigilante8-2nd-offense.chd'

const GAMES: GameEntry[] = [
  {
    id: 'vigilante8-2nd-offense',
    title: 'Vigilante 8: 2nd Offense',
    system: 'PlayStation',
    year: '1999',
    core: 'psx',
    gameUrl: import.meta.env.DEV ? '/roms/vigilante8-2nd-offense.chd' : V8_CHD_REMOTE,
    biosUrl: '/bios/scph1001.bin',
    ejsId: 1,
  },
  {
    id: 'super-shot-soccer',
    title: 'Super Shot Soccer',
    system: 'PlayStation',
    year: '2002',
    core: 'psx',
    gameUrl: '/roms/super-shot-soccer.chd',
    biosUrl: '/bios/scph1001.bin',
    ejsId: 2,
  },
  {
    id: 'harvest-moon-btn-indo',
    title: 'Harvest Moon: Back to Nature (ID)',
    system: 'PlayStation',
    year: '1999',
    core: 'psx',
    gameUrl: '/roms/harvest-moon-back-to-nature-indo.chd',
    biosUrl: '/bios/scph1001.bin',
    ejsId: 3,
  },
]

const status = ref<'idle' | 'loading' | 'running'>('idle')
const activeId = ref('')
const reloadTick = ref(0)
const bootPhase = ref<'sce' | 'logo'>('sce')
const frameRef = ref<HTMLIFrameElement | null>(null)

let bootTimer: number | undefined

function resetBootSequence() {
  bootPhase.value = 'sce'
  if (bootTimer !== undefined) window.clearTimeout(bootTimer)
  // Like the real hardware: white Sony screen first, then the PS logo screen.
  bootTimer = window.setTimeout(() => {
    bootPhase.value = 'logo'
  }, 2200)
}

const activeGame = computed(() => GAMES.find((g) => g.id === activeId.value) ?? null)

// EmulatorJS runs inside /ejs-player.html (same-origin iframe) so every boot
// gets a clean global scope — re-injecting loader.js in this document breaks it.
const playerUrl = computed(() => {
  const g = activeGame.value
  if (!g) return ''
  const p = new URLSearchParams({
    core: g.core,
    game: g.gameUrl,
    name: g.title,
    gameid: String(g.ejsId),
  })
  if (g.biosUrl) p.set('bios', g.biosUrl)
  return `/ejs-player.html?${p.toString()}&t=${reloadTick.value}`
})

let pollTimer: number | undefined

function stopPolling() {
  if (pollTimer !== undefined) {
    window.clearInterval(pollTimer)
    pollTimer = undefined
  }
}

function startPolling() {
  stopPolling()
  pollTimer = window.setInterval(() => {
    const w = frameRef.value?.contentWindow as any
    if (!w) return
    if (w.EJS_emulator?.started) {
      status.value = 'running'
      stopPolling()
      // Hand keyboard focus to the emulator so WASD/arrows/Enter reach it
      // without the user having to click the screen first.
      frameRef.value?.focus()
    }
  }, 1000)
}

function play(game: GameEntry) {
  if (game.id === activeId.value) {
    // Same title: force a fresh boot by reloading the iframe document.
    reloadTick.value++
  } else {
    activeId.value = game.id
  }
  status.value = 'loading'
  resetBootSequence()
  startPolling()
}

onMounted(() => {
  play(GAMES[0]!)
})

onUnmounted(() => {
  stopPolling()
  if (bootTimer !== undefined) window.clearTimeout(bootTimer)
})
</script>

<template>
  <div class="psx-app">
    <header class="psx-topbar">
      <div class="psx-brand">
        <img src="/ps/logo.svg" class="psx-logo-img" alt="PlayStation logo" />
        <span class="psx-wordmark">PlayStation<em> emulator</em></span>
      </div>
      <div class="psx-status" :class="status">
        <span class="psx-led" />
        {{ status === 'loading' ? 'LOADING…' : status === 'running' ? 'RUNNING' : 'STANDBY' }}
      </div>
    </header>

    <div class="psx-body">
      <aside class="psx-library">
        <div class="psx-library-title">GAME LIBRARY</div>
        <button
          v-for="g in GAMES"
          :key="g.id"
          type="button"
          class="psx-game"
          :class="{ active: g.id === activeId }"
          @click="play(g)"
        >
          <span class="psx-disc" />
          <span class="psx-game-meta">
            <span class="psx-game-title">{{ g.title }}</span>
            <span class="psx-game-sub">{{ g.system }} · {{ g.year }}</span>
          </span>
        </button>
        <div class="psx-controls-title">CONTROLS</div>
        <div class="psx-controls">
          <div class="psx-diamond">
            <span class="pk pk-up"><kbd>W</kbd><i>△</i></span>
            <span class="pk pk-left"><kbd>A</kbd><i>◻</i></span>
            <span class="pk pk-right"><kbd>D</kbd><i>◯</i></span>
            <span class="pk pk-down"><kbd>S</kbd><i>✕</i></span>
          </div>
          <ul class="psx-keys">
            <li><span><kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd></span> D-Pad</li>
            <li><span><kbd>Enter</kbd></span> Start</li>
            <li><span><kbd>Space</kbd></span> Select</li>
            <li><span><kbd>Q</kbd><kbd>E</kbd></span> L1 / R1</li>
            <li><span><kbd>Tab</kbd><kbd>R</kbd></span> L2 / R2</li>
          </ul>
        </div>

        <p class="psx-library-hint">
          First play of a title downloads its disc image (8–555 MB). Click a title to (re)boot
          it.
        </p>
      </aside>

      <main class="psx-stage">
        <div class="psx-bezel">
          <iframe
            v-if="playerUrl"
            :key="playerUrl"
            ref="frameRef"
            :src="playerUrl"
            class="psx-screen"
            title="PlayStation emulator"
            allow="autoplay; gamepad; fullscreen"
            allowfullscreen
            @load="frameRef?.focus()"
          />
          <div v-if="status === 'loading'" class="psx-overlay">
            <Transition name="bootfade" mode="out-in">
              <div v-if="bootPhase === 'sce'" key="sce" class="psx-boot-sce">
                <p class="sce-text">Sony Computer Entertainment</p>
              </div>
              <div v-else key="logo" class="psx-boot-ps">
                <img src="/ps/logo.svg" class="boot-logo" alt="PlayStation" />
                <p class="boot-word">PlayStation<sup>™</sup></p>
                <p class="boot-lic">Licensed by Sony Computer Entertainment America</p>
                <p class="boot-model">SCPH-1001</p>
              </div>
            </Transition>
          </div>
        </div>
        <div class="psx-console-bar">
          <span class="psx-chip">SCPH-1001 BIOS</span>
          <span class="psx-chip">pcsx_rearmed</span>
          <span class="psx-chip">WASD + arrows · gamepad supported</span>
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
.psx-app {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #0b0b14;
  color: #cfd2e0;
  font-family: 'Segoe UI', Tahoma, sans-serif;
  overflow: hidden;
}

.psx-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px;
  background: linear-gradient(180deg, #1b1c2e, #121322);
  border-bottom: 1px solid #2a2c46;
  flex-shrink: 0;
}
.psx-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}
.psx-logo-img {
  width: 30px;
  height: 30px;
  object-fit: contain;
  filter: drop-shadow(0 1px 2px #0009);
}
.psx-wordmark {
  font-size: 15px;
  font-weight: 700;
  font-style: italic;
  letter-spacing: 0.5px;
  color: #eef0fa;
}
.psx-wordmark em {
  font-style: normal;
  font-weight: 400;
  color: #8a8fb0;
  font-size: 12px;
  margin-left: 6px;
}
.psx-status {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  letter-spacing: 1px;
  color: #9aa0c0;
}
.psx-led {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #e0a72e;
  box-shadow: 0 0 6px #e0a72e;
}
.psx-status.running .psx-led {
  background: #37d67a;
  box-shadow: 0 0 6px #37d67a;
}

.psx-body {
  display: flex;
  flex: 1;
  min-height: 0;
}

.psx-library {
  width: 200px;
  flex-shrink: 0;
  background: #101122;
  border-right: 1px solid #262842;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow-y: auto;
}
.psx-library-title {
  font-size: 10px;
  letter-spacing: 2px;
  color: #6d7296;
  margin-bottom: 4px;
}
.psx-game {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  text-align: left;
  padding: 8px;
  border-radius: 6px;
  border: 1px solid transparent;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font: inherit;
}
.psx-game:hover {
  background: #1a1c34;
}
.psx-game.active {
  background: #1c2140;
  border-color: #3d4a8a;
  box-shadow: inset 0 0 12px #2f7de122;
}
.psx-disc {
  width: 26px;
  height: 26px;
  flex-shrink: 0;
  border-radius: 50%;
  background: radial-gradient(circle at 50% 50%, #0b0b14 0 22%, #c8ccd8 24% 30%, #8f94a8 32% 48%, #d6d9e2 50% 66%, #9ba0b4 68%);
  box-shadow: 0 0 4px #0008;
}
.psx-game-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.psx-game-title {
  font-size: 12px;
  font-weight: 600;
  color: #e6e8f4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.psx-game-sub {
  font-size: 10.5px;
  color: #7d82a4;
}
.psx-controls-title {
  font-size: 10px;
  letter-spacing: 2px;
  color: #6d7296;
  margin-top: 10px;
}
.psx-controls {
  background: #14162a;
  border: 1px solid #262842;
  border-radius: 6px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.psx-diamond {
  display: grid;
  grid-template-areas:
    '. up .'
    'left . right'
    '. down .';
  gap: 4px;
  justify-content: center;
}
.pk {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}
.pk i {
  font-style: normal;
  font-size: 10px;
  color: #8d92b4;
}
.pk-up {
  grid-area: up;
}
.pk-left {
  grid-area: left;
}
.pk-right {
  grid-area: right;
}
.pk-down {
  grid-area: down;
}
.psx-controls kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 22px;
  padding: 0 5px;
  border-radius: 4px;
  background: linear-gradient(180deg, #2b2e4c, #1c1e36);
  border: 1px solid #3d4066;
  border-bottom-width: 2px;
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 600;
  color: #dfe2f2;
}
.psx-keys {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 10.5px;
  color: #9aa0c0;
}
.psx-keys li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.psx-keys li span {
  display: inline-flex;
  gap: 3px;
}

.psx-library-hint {
  margin-top: auto;
  font-size: 10.5px;
  line-height: 1.5;
  color: #5d6284;
}

.psx-stage {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: 12px;
  gap: 10px;
  background: radial-gradient(ellipse at 50% 0%, #14162a 0%, #0b0b14 70%);
}
.psx-bezel {
  position: relative;
  flex: 1;
  min-height: 0;
  border-radius: 10px;
  padding: 10px;
  background: linear-gradient(180deg, #23252f, #101116);
  box-shadow:
    inset 0 1px 0 #ffffff14,
    0 6px 18px #000a;
}
.psx-screen {
  width: 100%;
  height: 100%;
  border: 0;
  border-radius: 4px;
  display: block;
  background: #000;
  box-shadow: inset 0 0 24px #000;
}
.psx-overlay {
  position: absolute;
  inset: 10px;
  border-radius: 4px;
  overflow: hidden;
  pointer-events: none;
}

/* Authentic two-stage boot: white Sony screen, then the PS logo screen. */
.psx-boot-sce {
  position: absolute;
  inset: 0;
  background: #fdfdfd;
  display: flex;
  align-items: center;
  justify-content: center;
}
.sce-text {
  margin: 0;
  font-family: 'Times New Roman', Times, serif;
  font-size: 19px;
  letter-spacing: 0.5px;
  color: #141414;
}
.psx-boot-ps {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at 50% 42%, #101018 0%, #000 75%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
}
.boot-logo {
  width: 118px;
  height: auto;
  filter: drop-shadow(0 0 22px #ffffff14);
}
.boot-word {
  margin: 0;
  font-size: 34px;
  font-weight: 800;
  font-style: italic;
  letter-spacing: 3px;
  color: #f4f4f6;
  text-shadow: 0 2px 10px #000;
}
.boot-word sup {
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0;
  margin-left: 2px;
}
.boot-lic {
  position: absolute;
  bottom: 34px;
  margin: 0;
  font-size: 10.5px;
  letter-spacing: 0.5px;
  color: #8f93a8;
}
.boot-model {
  position: absolute;
  bottom: 16px;
  margin: 0;
  font-size: 9.5px;
  letter-spacing: 2px;
  color: #565a70;
}
.bootfade-enter-active,
.bootfade-leave-active {
  transition: opacity 0.45s ease;
}
.bootfade-enter-from,
.bootfade-leave-to {
  opacity: 0;
}

.psx-console-bar {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
  flex-wrap: wrap;
}
.psx-chip {
  font-size: 10px;
  letter-spacing: 0.5px;
  padding: 4px 9px;
  border-radius: 20px;
  background: #181a2e;
  border: 1px solid #2b2e4c;
  color: #8d92b4;
}
</style>

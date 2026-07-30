<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'

interface Cell {
  mine: boolean
  open: boolean
  flag: boolean
  adjacent: number
}

interface Level {
  label: string
  cols: number
  rows: number
  mines: number
}

const LEVELS: Level[] = [
  { label: 'Beginner', cols: 9, rows: 9, mines: 10 },
  { label: 'Intermediate', cols: 16, rows: 16, mines: 40 },
  { label: 'Expert', cols: 30, rows: 16, mines: 99 },
]

const levelIndex = ref(0)
const grid = ref<Cell[][]>([])
const status = ref<'ready' | 'playing' | 'won' | 'lost'>('ready')
const seconds = ref(0)
const flagsUsed = ref(0)
let timer: number | undefined
let firstClick = true

const level = computed(() => LEVELS[levelIndex.value]!)
const smiley = computed(() =>
  status.value === 'lost' ? '😵' : status.value === 'won' ? '😎' : '🙂',
)
const minesLeft = computed(() => level.value.mines - flagsUsed.value)

function build() {
  const { rows, cols } = level.value
  grid.value = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ mine: false, open: false, flag: false, adjacent: 0 })),
  )
  status.value = 'ready'
  seconds.value = 0
  flagsUsed.value = 0
  firstClick = true
  stopTimer()
}

function stopTimer() {
  if (timer !== undefined) {
    window.clearInterval(timer)
    timer = undefined
  }
}

function startTimer() {
  stopTimer()
  timer = window.setInterval(() => {
    if (seconds.value < 999) seconds.value++
  }, 1000)
}

function plant(safeR: number, safeC: number) {
  const { rows, cols, mines } = level.value
  let placed = 0
  while (placed < mines) {
    const r = Math.floor(Math.random() * rows)
    const c = Math.floor(Math.random() * cols)
    const cell = grid.value[r]![c]!
    // keep the first click (and its neighbors) mine-free, like the original
    if (cell.mine || (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1)) continue
    cell.mine = true
    placed++
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let n = 0
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++)
          if (grid.value[r + dr]?.[c + dc]?.mine) n++
      grid.value[r]![c]!.adjacent = n
    }
  }
}

function openCell(r: number, c: number) {
  const cell = grid.value[r]?.[c]
  if (!cell || cell.open || cell.flag || status.value === 'lost' || status.value === 'won') return

  if (firstClick) {
    plant(r, c)
    firstClick = false
    status.value = 'playing'
    startTimer()
  }

  if (cell.mine) {
    cell.open = true
    status.value = 'lost'
    stopTimer()
    // reveal everything
    for (const row of grid.value)
      for (const cl of row) if (cl.mine) cl.open = true
    return
  }

  // flood fill
  const stack: [number, number][] = [[r, c]]
  while (stack.length) {
    const [cr, cc] = stack.pop()!
    const cl = grid.value[cr]?.[cc]
    if (!cl || cl.open || cl.flag || cl.mine) continue
    cl.open = true
    if (cl.adjacent === 0) {
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++)
          if (dr || dc) stack.push([cr + dr, cc + dc])
    }
  }

  checkWin()
}

function toggleFlag(r: number, c: number, e: MouseEvent) {
  e.preventDefault()
  const cell = grid.value[r]?.[c]
  if (!cell || cell.open || status.value === 'lost' || status.value === 'won') return
  cell.flag = !cell.flag
  flagsUsed.value += cell.flag ? 1 : -1
}

function checkWin() {
  for (const row of grid.value)
    for (const cl of row)
      if (!cl.mine && !cl.open) return
  status.value = 'won'
  stopTimer()
}

function setLevel(i: number) {
  levelIndex.value = i
  build()
}

const NUM_COLORS = ['', '#2c5cc5', '#1c7a1c', '#c52828', '#5c2c8c', '#8c2c2c', '#1c7a7a', '#333', '#777']

build()
onUnmounted(stopTimer)
</script>

<template>
  <div class="ms-app">
    <div class="ms-menubar">
      <span v-for="(l, i) in LEVELS" :key="l.label">
        <button
          type="button"
          class="ms-level"
          :class="{ active: i === levelIndex }"
          @click="setLevel(i)"
        >{{ l.label }}</button>
      </span>
    </div>

    <div class="ms-board-wrap">
      <div class="ms-hud">
        <div class="ms-counter">{{ String(Math.max(-99, minesLeft)).padStart(3, '0') }}</div>
        <button type="button" class="ms-smiley" title="New game" @click="build">{{ smiley }}</button>
        <div class="ms-counter">{{ String(seconds).padStart(3, '0') }}</div>
      </div>

      <div
        class="ms-grid"
        :style="{ gridTemplateColumns: `repeat(${level.cols}, 1fr)` }"
        @contextmenu.prevent
      >
        <template v-for="(row, r) in grid" :key="r">
          <button
            v-for="(cell, c) in row"
            :key="c"
            type="button"
            class="ms-cell"
            :class="{ open: cell.open, mine: cell.open && cell.mine, boom: cell.open && cell.mine && status === 'lost' }"
            @click="openCell(r, c)"
            @contextmenu="toggleFlag(r, c, $event)"
          >
            <template v-if="cell.open">
              <span v-if="cell.mine">💣</span>
              <span
                v-else-if="cell.adjacent > 0"
                class="ms-num"
                :style="{ color: NUM_COLORS[cell.adjacent] }"
              >{{ cell.adjacent }}</span>
            </template>
            <span v-else-if="cell.flag">🚩</span>
          </button>
        </template>
      </div>

      <div v-if="status === 'won'" class="ms-banner win">You win! 🎉 Klik {{ smiley }} buat main lagi.</div>
      <div v-else-if="status === 'lost'" class="ms-banner lose">Boom! 💥 Klik {{ smiley }} buat coba lagi.</div>
    </div>
  </div>
</template>

<style scoped>
.ms-app {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #c3cfdd;
  user-select: none;
  overflow: auto;
}
.ms-menubar {
  display: flex;
  gap: 4px;
  padding: 4px 8px;
  background: #f0f0f0;
  border-bottom: 1px solid #d9d9d9;
  flex-shrink: 0;
}
.ms-level {
  min-width: 0;
  min-height: 0;
  padding: 3px 10px;
  border: 1px solid transparent;
  border-radius: 3px;
  background: transparent;
  box-shadow: none;
  font-size: 12px;
  color: #222;
}
.ms-level::before,
.ms-level::after {
  content: none;
}
.ms-level:hover {
  background: #dbe9f5;
}
.ms-level.active {
  border-color: #7a93ab;
  background: #cfe4f7;
}
.ms-board-wrap {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 12px;
}
.ms-hud {
  display: flex;
  align-items: center;
  gap: 14px;
}
.ms-counter {
  font-family: 'Consolas', monospace;
  font-size: 20px;
  font-weight: 700;
  color: #e33;
  background: #1a1a1a;
  border: 2px inset #8b98a8;
  padding: 1px 6px;
  min-width: 56px;
  text-align: center;
}
.ms-smiley {
  width: 40px;
  height: 40px;
  min-width: 0;
  min-height: 0;
  font-size: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px outset #e8eef4;
  background: #d4dee9;
  padding: 0;
}
.ms-smiley:active {
  border-style: inset;
}
.ms-grid {
  display: grid;
  gap: 0;
  border: 3px inset #e8eef4;
  background: #9fb0c3;
}
.ms-cell {
  width: 26px;
  height: 26px;
  min-width: 0;
  min-height: 0;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  border: 2px outset #e8eef4;
  border-radius: 0;
  background: #c3cfdd;
  box-shadow: none;
  line-height: 1;
}
.ms-cell.open {
  border: 1px solid #8b98a8;
  background: #b3c1d1;
}
.ms-cell.mine {
  background: #e88;
}
.ms-num {
  font-weight: 700;
  font-family: 'Consolas', monospace;
  font-size: 14px;
}
.ms-banner {
  font-size: 12.5px;
  padding: 5px 12px;
  border-radius: 4px;
}
.ms-banner.win {
  background: #d8f0d8;
  color: #1c6a1c;
  border: 1px solid #8cc88c;
}
.ms-banner.lose {
  background: #f0d8d8;
  color: #8c2c2c;
  border: 1px solid #d89c9c;
}
</style>

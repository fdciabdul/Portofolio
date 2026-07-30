<script setup lang="ts">
import { ref } from 'vue'

const display = ref('0')
let accumulator: number | null = null
let pendingOp: string | null = null
let waitingForOperand = true

function inputDigit(d: string) {
  if (waitingForOperand) {
    display.value = d === '.' ? '0.' : d
    waitingForOperand = false
  } else {
    if (d === '.' && display.value.includes('.')) return
    if (display.value.replace(/[-.]/g, '').length >= 15) return
    display.value = display.value === '0' && d !== '.' ? d : display.value + d
  }
}

function clearAll() {
  display.value = '0'
  accumulator = null
  pendingOp = null
  waitingForOperand = true
}

function clearEntry() {
  display.value = '0'
  waitingForOperand = true
}

function backspace() {
  if (waitingForOperand) return
  display.value = display.value.length > 1 ? display.value.slice(0, -1) : '0'
  if (display.value === '-') display.value = '0'
}

function negate() {
  if (display.value === '0') return
  display.value = display.value.startsWith('-')
    ? display.value.slice(1)
    : '-' + display.value
}

function applyOp(a: number, b: number, op: string): number {
  switch (op) {
    case '+':
      return a + b
    case '-':
      return a - b
    case '*':
      return a * b
    case '/':
      return b === 0 ? NaN : a / b
    default:
      return b
  }
}

function format(n: number): string {
  if (Number.isNaN(n) || !Number.isFinite(n)) return 'Error'
  const rounded = Math.round(n * 1e10) / 1e10
  return String(rounded)
}

function setOp(op: string) {
  const current = parseFloat(display.value)
  if (accumulator !== null && pendingOp && !waitingForOperand) {
    accumulator = applyOp(accumulator, current, pendingOp)
    display.value = format(accumulator)
  } else if (accumulator === null) {
    accumulator = current
  }
  pendingOp = op
  waitingForOperand = true
}

function equals() {
  if (pendingOp === null || accumulator === null) return
  accumulator = applyOp(accumulator, parseFloat(display.value), pendingOp)
  display.value = format(accumulator)
  pendingOp = null
  accumulator = null
  waitingForOperand = true
}

function percent() {
  display.value = format(parseFloat(display.value) / 100)
  waitingForOperand = true
}

function sqrt() {
  display.value = format(Math.sqrt(parseFloat(display.value)))
  waitingForOperand = true
}

const KEYS: { label: string; action: () => void; span?: boolean; op?: boolean }[] = [
  { label: '⌫', action: backspace },
  { label: 'CE', action: clearEntry },
  { label: 'C', action: clearAll },
  { label: '±', action: negate },
  { label: '√', action: sqrt },
  { label: '7', action: () => inputDigit('7') },
  { label: '8', action: () => inputDigit('8') },
  { label: '9', action: () => inputDigit('9') },
  { label: '/', action: () => setOp('/'), op: true },
  { label: '%', action: percent },
  { label: '4', action: () => inputDigit('4') },
  { label: '5', action: () => inputDigit('5') },
  { label: '6', action: () => inputDigit('6') },
  { label: '*', action: () => setOp('*'), op: true },
  { label: '1/x', action: () => { display.value = format(1 / parseFloat(display.value)); waitingForOperand = true } },
  { label: '1', action: () => inputDigit('1') },
  { label: '2', action: () => inputDigit('2') },
  { label: '3', action: () => inputDigit('3') },
  { label: '-', action: () => setOp('-'), op: true },
  { label: '=', action: equals, span: true },
  { label: '0', action: () => inputDigit('0'), span: true },
  { label: '.', action: () => inputDigit('.') },
  { label: '+', action: () => setOp('+'), op: true },
]
</script>

<template>
  <div class="calc-app">
    <div class="calc-menubar">
      <span class="calc-menu">View</span>
      <span class="calc-menu">Edit</span>
      <span class="calc-menu">Help</span>
    </div>
    <div class="calc-display">{{ display }}</div>
    <div class="calc-grid">
      <button
        v-for="k in KEYS"
        :key="k.label"
        type="button"
        class="calc-key"
        :class="{ op: k.op, wide: k.span }"
        @click="k.action"
      >
        {{ k.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.calc-app {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #dce6f0;
  user-select: none;
}
.calc-menubar {
  display: flex;
  gap: 2px;
  padding: 2px 6px;
  background: #f0f0f0;
  border-bottom: 1px solid #d9d9d9;
  font-size: 12px;
  color: #222;
  flex-shrink: 0;
}
.calc-menu {
  padding: 3px 8px;
  border-radius: 2px;
  cursor: default;
}
.calc-menu:hover {
  background: #dbe9f5;
}
.calc-display {
  margin: 10px 10px 8px;
  padding: 8px 10px;
  background: linear-gradient(180deg, #f6fafd, #e4eef7);
  border: 1px solid #8ba7c0;
  border-radius: 3px;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.15);
  font-size: 26px;
  font-family: 'Segoe UI', Tahoma, sans-serif;
  text-align: right;
  color: #16283c;
  min-height: 40px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  direction: ltr;
}
.calc-grid {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 5px;
  padding: 0 10px 10px;
}
.calc-key {
  min-width: 0;
  min-height: 0;
  border: 1px solid #7a93ab;
  border-radius: 3px;
  background: linear-gradient(180deg, #fdfefe, #dbe6f0);
  box-shadow: inset 0 1px 0 #ffffffc0;
  font-size: 13px;
  color: #16283c;
}
.calc-key.op {
  color: #1c4e86;
  font-weight: 600;
}
.calc-key.wide {
  grid-row: span 2;
}
.calc-key:hover {
  background: linear-gradient(180deg, #ffffff, #e8f1f9);
}
.calc-key:active {
  background: linear-gradient(180deg, #c8dcec, #aecfe8);
}
</style>

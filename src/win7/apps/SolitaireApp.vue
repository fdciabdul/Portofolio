<script setup lang="ts">
import { computed, ref } from 'vue'

interface Card {
  id: number
  suit: number // 0♠ 1♥ 2♦ 3♣
  rank: number // 1..13
  red: boolean
  faceUp: boolean
}

interface Sel {
  src: 'waste' | 'tableau' | 'foundation'
  pile: number
  index: number
}

const SUITS = ['♠', '♥', '♦', '♣']
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']

const stock = ref<Card[]>([])
const waste = ref<Card[]>([])
const foundations = ref<Card[][]>([[], [], [], []])
const tableau = ref<Card[][]>([[], [], [], [], [], [], []])
const sel = ref<Sel | null>(null)
const moves = ref(0)
const won = ref(false)

const foundationCount = computed(() => foundations.value.reduce((n, f) => n + f.length, 0))

function deal() {
  const deck: Card[] = []
  let id = 0
  for (let s = 0; s < 4; s++)
    for (let r = 1; r <= 13; r++)
      deck.push({ id: id++, suit: s, rank: r, red: s === 1 || s === 2, faceUp: false })
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j]!, deck[i]!]
  }
  tableau.value = [[], [], [], [], [], [], []]
  for (let p = 0; p < 7; p++) {
    for (let k = 0; k <= p; k++) {
      const card = deck.pop()!
      card.faceUp = k === p
      tableau.value[p]!.push(card)
    }
  }
  stock.value = deck
  waste.value = []
  foundations.value = [[], [], [], []]
  sel.value = null
  moves.value = 0
  won.value = false
}

function flipStock() {
  if (won.value) return
  if (stock.value.length) {
    const c = stock.value.pop()!
    c.faceUp = true
    waste.value.push(c)
  } else {
    stock.value = waste.value.reverse().map((c) => ((c.faceUp = false), c))
    waste.value = []
  }
  moves.value++
  sel.value = null
}

function topCard(pile: Card[]): Card | null {
  return pile.length ? pile[pile.length - 1]! : null
}

function selectedCards(): Card[] {
  const s = sel.value
  if (!s) return []
  if (s.src === 'waste') return waste.value.length ? [waste.value[waste.value.length - 1]!] : []
  if (s.src === 'foundation') {
    const f = foundations.value[s.pile]!
    return f.length ? [f[f.length - 1]!] : []
  }
  return tableau.value[s.pile]!.slice(s.index)
}

function clearSelectionSource() {
  const s = sel.value!
  if (s.src === 'waste') waste.value.pop()
  else if (s.src === 'foundation') foundations.value[s.pile]!.pop()
  else tableau.value[s.pile]!.splice(s.index)
}

function afterMove() {
  // flip exposed tableau tops
  for (const pile of tableau.value) {
    const t = topCard(pile)
    if (t && !t.faceUp) t.faceUp = true
  }
  moves.value++
  sel.value = null
  if (foundationCount.value === 52) won.value = true
}

function canDropOnTableau(cards: Card[], pile: number): boolean {
  if (!cards.length) return false
  const first = cards[0]!
  const dest = tableau.value[pile]!
  if (!dest.length) return first.rank === 13
  const t = topCard(dest)!
  return t.faceUp && t.red !== first.red && t.rank === first.rank + 1
}

function canDropOnFoundation(card: Card, pile: number): boolean {
  const f = foundations.value[pile]!
  if (!f.length) return card.rank === 1
  const t = topCard(f)!
  return t.suit === card.suit && card.rank === t.rank + 1
}

function clickTableauCard(pile: number, index: number) {
  if (won.value) return
  const p = tableau.value[pile]!
  const card = p[index]
  if (!card) return
  if (!card.faceUp) {
    if (index === p.length - 1) {
      card.faceUp = true
      moves.value++
    }
    return
  }
  if (sel.value) {
    if (sel.value.src === 'tableau' && sel.value.pile === pile && sel.value.index === index) {
      sel.value = null
      return
    }
    dropOnTableau(pile)
    return
  }
  sel.value = { src: 'tableau', pile, index }
}

function clickTableauEmpty(pile: number) {
  if (sel.value) dropOnTableau(pile)
}

function dropOnTableau(pile: number) {
  const cards = selectedCards()
  if (!canDropOnTableau(cards, pile)) {
    sel.value = null
    return
  }
  clearSelectionSource()
  tableau.value[pile]!.push(...cards)
  afterMove()
}

function clickWaste() {
  if (won.value) return
  if (!waste.value.length) return
  if (sel.value?.src === 'waste') sel.value = null
  else sel.value = { src: 'waste', pile: 0, index: waste.value.length - 1 }
}

function clickFoundation(pile: number) {
  if (won.value) return
  if (sel.value) {
    const cards = selectedCards()
    if (cards.length === 1 && canDropOnFoundation(cards[0]!, pile)) {
      clearSelectionSource()
      foundations.value[pile]!.push(cards[0]!)
      afterMove()
      return
    }
    sel.value = null
    return
  }
  const f = foundations.value[pile]!
  if (f.length) sel.value = { src: 'foundation', pile, index: f.length - 1 }
}

function autoFoundation(src: 'waste' | 'tableau', pile: number, index: number) {
  const card =
    src === 'waste' ? topCard(waste.value) : tableau.value[pile]![index]
  if (!card || !card.faceUp) return
  if (src === 'tableau' && index !== tableau.value[pile]!.length - 1) return
  for (let f = 0; f < 4; f++) {
    if (canDropOnFoundation(card, f)) {
      if (src === 'waste') waste.value.pop()
      else tableau.value[pile]!.pop()
      foundations.value[f]!.push(card)
      afterMove()
      return
    }
  }
}

function isSelected(src: Sel['src'], pile: number, index: number): boolean {
  const s = sel.value
  if (!s || s.src !== src || s.pile !== pile) return false
  if (src === 'tableau') return index >= s.index
  return true
}

function cardLabel(c: Card) {
  return RANKS[c.rank - 1]! + SUITS[c.suit]
}

deal()
</script>

<template>
  <div class="sol-app" @click="sel = null">
    <div class="sol-topbar">
      <button type="button" class="sol-btn" @click.stop="deal">New Game</button>
      <span class="sol-stat">Moves: {{ moves }}</span>
      <span class="sol-stat">Foundation: {{ foundationCount }}/52</span>
    </div>

    <div class="sol-felt" @click.stop>
      <div class="sol-top">
        <div class="sol-row-left">
          <div class="sol-slot" @click="flipStock">
            <div v-if="stock.length" class="sol-card back" />
            <span v-else class="sol-recycle">↺</span>
          </div>
          <div class="sol-slot" @click.stop="clickWaste">
            <div
              v-if="waste.length"
              class="sol-card"
              :class="{ red: waste[waste.length - 1]!.red, sel: isSelected('waste', 0, 0) }"
            >{{ cardLabel(waste[waste.length - 1]!) }}</div>
          </div>
        </div>
        <div class="sol-row-right">
          <div
            v-for="(f, i) in foundations"
            :key="i"
            class="sol-slot"
            @click.stop="clickFoundation(i)"
          >
            <span v-if="!f.length" class="sol-ace">{{ SUITS[i] }}</span>
            <div
              v-else
              class="sol-card"
              :class="{ red: f[f.length - 1]!.red, sel: isSelected('foundation', i, 0) }"
            >{{ cardLabel(f[f.length - 1]!) }}</div>
          </div>
        </div>
      </div>

      <div class="sol-tableau">
        <div v-for="(pile, p) in tableau" :key="p" class="sol-pile" @click.stop="clickTableauEmpty(p)">
          <div v-if="!pile.length" class="sol-slot empty" />
          <div
            v-for="(card, i) in pile"
            :key="card.id"
            class="sol-card stacked"
            :class="{ back: !card.faceUp, red: card.faceUp && card.red, sel: card.faceUp && isSelected('tableau', p, i) }"
            :style="{ top: i * 22 + 'px' }"
            @click.stop="clickTableauCard(p, i)"
            @dblclick.stop="autoFoundation('tableau', p, i)"
          >
            <template v-if="card.faceUp">{{ cardLabel(card) }}</template>
          </div>
        </div>
      </div>

      <div v-if="won" class="sol-win">You win! 🎉 Klik New Game buat main lagi.</div>
    </div>
  </div>
</template>

<style scoped>
.sol-app {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #0e5a2f;
  user-select: none;
  overflow: auto;
}
.sol-topbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 5px 10px;
  background: #0a4525;
  border-bottom: 1px solid #083a1f;
  flex-shrink: 0;
  color: #d8ecd8;
  font-size: 12px;
}
.sol-btn {
  min-width: 0;
  min-height: 0;
  padding: 3px 10px;
  border: 1px solid #d8ecd880;
  border-radius: 3px;
  background: #ffffff14;
  box-shadow: none;
  color: #e8f4e8;
  font-size: 12px;
}
.sol-btn::before,
.sol-btn::after {
  content: none;
}
.sol-btn:hover {
  background: #ffffff28;
}
.sol-felt {
  flex: 1;
  min-height: 0;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  position: relative;
}
.sol-top {
  display: flex;
  justify-content: space-between;
}
.sol-row-left,
.sol-row-right {
  display: flex;
  gap: 10px;
}
.sol-slot {
  width: 58px;
  height: 80px;
  border-radius: 5px;
  border: 1.5px dashed #ffffff40;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  cursor: pointer;
}
.sol-slot.empty {
  cursor: default;
}
.sol-recycle {
  font-size: 26px;
  color: #ffffff70;
}
.sol-ace {
  font-size: 24px;
  color: #ffffff35;
}
.sol-tableau {
  display: flex;
  gap: 10px;
  flex: 1;
}
.sol-pile {
  width: 58px;
  position: relative;
}
.sol-card {
  width: 58px;
  height: 80px;
  border-radius: 5px;
  background: #fdfdfd;
  border: 1px solid #b9c4b9;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
  color: #1a1a1a;
  font-size: 15px;
  font-weight: 700;
  font-family: 'Segoe UI', Tahoma, sans-serif;
  display: flex;
  align-items: flex-start;
  justify-content: flex-start;
  padding: 4px 5px;
  box-sizing: border-box;
  cursor: pointer;
}
.sol-card.red {
  color: #c52828;
}
.sol-card.back {
  background:
    repeating-linear-gradient(45deg, #2c5cc5 0 4px, #1e3f8c 4px 8px);
  border-color: #16305e;
}
.sol-card.stacked {
  position: absolute;
  left: 0;
}
.sol-card.sel {
  outline: 2.5px solid #ffd75e;
  outline-offset: -1px;
}
.sol-win {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0e5a2fd0;
  color: #fff;
  font-size: 20px;
  font-weight: 600;
}
</style>

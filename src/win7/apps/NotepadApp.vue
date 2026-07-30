<script setup lang="ts">
import { ref, watch } from 'vue'

const STORAGE_KEY = 'win7-notepad-content'

const DEFAULT_NOTE = `Halo, selamat datang di "komputer" saya!
==================================================

Portfolio ini sengaja dibikin kayak Windows 7 beneran.
Silakan explore — semuanya bisa diklik:

== BUAT REKRUTER / HRD ==
- Saya Abdul Muttaqin, Software Engineer & Security
  Researcher dari Kabupaten Bogor.
- 9+ tahun freelancing: WhatsApp gateway (ratusan ribu
  pesan/hari), AI customer-service, platform PPOB,
  sistem workshop motor, sampai VR platform.
- Stack: Rust, Go, TypeScript, PHP, Kotlin, Python, C#
- 200+ repository, 4.000+ GitHub stars.
- OPEN untuk: full-time, kontrak, freelance, atau
  sekadar diskusi project. Lanjut ke window Contact Me!

== YANG WAJIB DICOBA ==
- Projects   — 40+ project pilihan (double-click buat detail)
- CV         — versi PDF, siap download
- Games      — emulator PS1 beneran, 3 game tinggal main
- CMD        — coba ketik "help" terus Enter :)
- Paint      — iseng-iseng coret-coret

== TIPS ==
- Drag window ke pinggir layar = Aero Snap
- Klik kanan desktop = Personalize (ganti wallpaper)
- Klik jam di pojok kanan bawah = kalender
- Notepad ini otomatis nyimpen apa pun yang kamu tulis

Makasih udah mampir!
— Abdul
`

// Earlier default texts — if the visitor still has one of these saved,
// upgrade them to the current welcome note (never overwrite real edits).
const LEGACY_DEFAULTS = [
  `Catatan
=======

- Tulis apa aja di sini — otomatis kesimpen (localStorage).
- Hapus contoh ini kalau mau mulai bersih.
`,
  `CATATAN ABDUL
==============
`,
]

const stored = localStorage.getItem(STORAGE_KEY)
const isLegacy =
  stored !== null && LEGACY_DEFAULTS.some((legacy) => stored.startsWith(legacy))
const content = ref(stored === null || isLegacy ? DEFAULT_NOTE : stored)
const saved = ref(true)

watch(content, (v) => {
  saved.value = false
  localStorage.setItem(STORAGE_KEY, v)
  window.setTimeout(() => (saved.value = true), 400)
})
</script>

<template>
  <div class="notepad-app">
    <div class="np-menubar">
      <span class="np-menu">File</span>
      <span class="np-menu">Edit</span>
      <span class="np-menu">Format</span>
      <span class="np-menu">View</span>
      <span class="np-menu">Help</span>
      <span class="np-status">{{ saved ? 'Saved' : 'Saving…' }}</span>
    </div>
    <textarea
      v-model="content"
      class="np-editor"
      spellcheck="false"
      placeholder="Tulis catatan di sini…"
    />
  </div>
</template>

<style scoped>
.notepad-app {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #fff;
}
.np-menubar {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 2px 6px;
  background: #f0f0f0;
  border-bottom: 1px solid #d9d9d9;
  flex-shrink: 0;
  font-size: 12px;
  color: #222;
  user-select: none;
}
.np-menu {
  padding: 3px 8px;
  border-radius: 2px;
  cursor: default;
}
.np-menu:hover {
  background: #dbe9f5;
}
.np-status {
  margin-left: auto;
  font-size: 11px;
  color: #777;
  padding-right: 4px;
}
.np-editor {
  flex: 1;
  min-height: 0;
  border: none;
  outline: none;
  resize: none;
  padding: 6px 8px;
  font-family: 'Lucida Console', 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.45;
  color: #111;
  background: #fff;
  white-space: pre-wrap;
}
</style>

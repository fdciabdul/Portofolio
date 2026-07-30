<script setup lang="ts">
import { ref, watch } from 'vue'

const STORAGE_KEY = 'win7-notepad-content'

const DEFAULT_NOTE = `CATATAN ABDUL
==============

== TODO ==
[ ] Deploy Portofolio Win7 — cek GitHub Pages jalan
[ ] Update projects.json — tambah project 2026
[ ] Backup save PS1 (Vigilante 8, SSS, Harvest Moon)
[ ] Bersihin repo lama — 200+ repo, banyak yang mangkrak

== INGAT ==
- Quota Git LFS cuma 1 GB/bulan. CHD Vigilante 555 MB,
  jangan sering-sering ke-download dari site.
- BIOS scph1001 + ROM jangan ke-push ke repo public lain.
- Password JANGAN disimpen di notepad :)

== IDE PROJECT ==
- EmulatorJS: tambah core SNES/GBA, game list dari JSON
- Notepad: sync ke gist biar ke-backup
- Win7 portfolio: startup sound + BSOD easter egg
- bidintel.id: notif WA kalau ada tender baru

== LINK PENTING ==
- github.com/fdciabdul
- linkedin.com/in/fdciabdul
- imtaqin.id

== GAME BACKLOG ==
[x] Vigilante 8: 2nd Offense — tamat
[ ] Super Shot Soccer — career mode
[ ] Harvest Moon BTN — tahun 1 kelarin dulu
`

const OLD_DEFAULT = `Catatan
=======

- Tulis apa aja di sini — otomatis kesimpen (localStorage).
- Hapus contoh ini kalau mau mulai bersih.
`

// First-run default; also upgrades anyone who still has the old sample text.
const stored = localStorage.getItem(STORAGE_KEY)
const content = ref(stored === null || stored === OLD_DEFAULT ? DEFAULT_NOTE : stored)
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

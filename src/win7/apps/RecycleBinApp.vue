<script setup lang="ts">
import { Icon } from '@iconify/vue'

const deleted = [
  { name: 'jquery_slideshow_final_v3.js', size: '4 KB', from: 'Desktop' },
  { name: 'internet_explorer_6_support.txt', size: '1 KB', from: 'Documents' },
  { name: 'todo_someday.txt', size: '1 KB', from: 'Desktop' },
  { name: 'flash_player_installer.exe', size: '18 MB', from: 'Downloads' },
  { name: 'old_resume_2016.doc', size: '32 KB', from: 'Documents' },
]
</script>

<template>
  <div class="bin-app">
    <table class="has-shadow">
      <thead>
        <tr>
          <th>Name</th>
          <th style="width: 30%">Original location</th>
          <th style="width: 18%">Size</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="d in deleted" :key="d.name">
          <td class="cell-name">
            <Icon icon="mdi:file-outline" class="row-icon" />
            {{ d.name }}
          </td>
          <td>{{ d.from }}</td>
          <td>{{ d.size }}</td>
        </tr>
      </tbody>
    </table>

    <div class="status-bar">
      <p class="status-bar-field">{{ deleted.length }} items</p>
      <p class="status-bar-field">This bin has never been emptied. Some things you just keep.</p>
    </div>
  </div>
</template>

<style scoped>
.bin-app {
  display: flex;
  flex-direction: column;
  height: 100%;
}
.bin-app > table {
  flex: 1;
  overflow: auto;
  margin: 8px;
  width: calc(100% - 16px);
}
th,
td {
  font-size: 11.5px;
  padding: 4px 8px;
}
.cell-name {
  display: flex;
  align-items: center;
  gap: 6px;
}
.row-icon {
  width: 14px;
  height: 14px;
  color: #888;
  flex-shrink: 0;
}
.status-bar {
  margin: 0 !important;
  flex-shrink: 0;
}
</style>

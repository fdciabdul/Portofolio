<script setup lang="ts">
import { Icon } from '@iconify/vue'

const drives = [
  { name: 'Languages (C:)', used: 92, detail: 'Rust, Go, TypeScript, JavaScript, PHP, Kotlin, Python, C#' },
  { name: 'Frontend (D:)', used: 85, detail: 'Vue.js, Svelte, React Native, TailwindCSS' },
  { name: 'Backend (E:)', used: 90, detail: 'Node.js, Hono, AdonisJS, Laravel, Express' },
  { name: 'Data (F:)', used: 80, detail: 'PostgreSQL, MySQL, Redis, Drizzle, pgvector' },
  { name: 'Infra (G:)', used: 75, detail: 'Docker, Terraform, Nginx, Grafana, Prometheus' },
  { name: 'Desktop (H:)', used: 70, detail: 'Tauri, Electron, WebView2, Win32 API' },
  { name: 'Security (I:)', used: 78, detail: 'Frida, Burp Suite, Metasploit, JADX' },
]

const specs = [
  { label: 'Rating', value: '4,000+ GitHub stars' },
  { label: 'Processor', value: '5 years in production, freelancing since 2016' },
  { label: 'Installed repositories', value: '200+' },
  { label: 'System type', value: 'Fullstack Engineer, Security Researcher' },
]
</script>

<template>
  <div class="computer-app">
    <fieldset class="group">
      <legend>System</legend>
      <table class="specs-table">
        <tbody>
          <tr v-for="s in specs" :key="s.label">
            <th scope="row">{{ s.label }}</th>
            <td>{{ s.value }}</td>
          </tr>
        </tbody>
      </table>
    </fieldset>

    <fieldset class="group drives-group">
      <legend>Hard Disk Drives</legend>
      <div class="drives">
        <div v-for="d in drives" :key="d.name" class="drive" :title="d.detail">
          <div class="drive-head">
            <Icon icon="mdi:harddisk" class="drive-icon" />
            <span class="drive-name">{{ d.name }}</span>
          </div>
          <div role="progressbar" :aria-valuenow="d.used">
            <div :style="{ width: d.used + '%' }" />
          </div>
          <p class="drive-detail">{{ d.detail }}</p>
        </div>
      </div>
    </fieldset>
  </div>
</template>

<style scoped>
.computer-app {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px 14px 16px;
  height: 100%;
  overflow: auto;
}

.specs-table {
  width: 100%;
  border: none;
  box-shadow: none;
}
.specs-table th,
.specs-table td {
  border: none;
  background: none;
  font-size: 11.5px;
  padding: 3px 6px;
  white-space: normal;
}
.specs-table th {
  width: 110px;
  text-align: left;
  color: #16324f;
}

.drives-group {
  flex: 1;
}
.drives {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}
.drive {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.drive-head {
  display: flex;
  align-items: center;
  gap: 6px;
}
.drive-icon {
  width: 16px;
  height: 16px;
  color: #3f6bb0;
}
.drive-name {
  font-size: 11.5px;
  font-weight: 600;
}
.drive-detail {
  margin: 2px 0 0;
  font-size: 10px;
  color: #666;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>

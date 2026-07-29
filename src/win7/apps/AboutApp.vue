<script setup lang="ts">
import { useWindowManager } from '../useWindowManager'

const { openWindow } = useWindowManager()

const stack = [
  { label: 'Languages', items: 'Rust, Go, TypeScript, JavaScript, PHP, Kotlin, Python, C#' },
  { label: 'Frontend', items: 'Vue.js, Svelte, React Native, TailwindCSS' },
  { label: 'Backend', items: 'Node.js, Hono, AdonisJS, Laravel, Express' },
  { label: 'Data', items: 'PostgreSQL, MySQL, Redis, Drizzle, pgvector' },
  { label: 'Infra', items: 'Docker, Terraform, Nginx, Grafana, Prometheus' },
  { label: 'Desktop', items: 'Tauri, Electron, WebView2, Win32 API' },
  { label: 'Security', items: 'Frida, Burp Suite, Metasploit, JADX' },
]

const stats = [
  { value: '4,000+', label: 'GitHub stars' },
  { value: '200+', label: 'Repositories' },
  { value: '5 yrs', label: 'In production' },
]

function openCv() {
  openWindow('cv')
}
</script>

<template>
  <div class="about-app">
    <div class="tabs" role="tablist">
      <menu role="tablist">
        <button role="tab" aria-selected="true">General</button>
      </menu>
    </div>

    <div class="about-content">
      <div class="about-head">
        <img class="avatar" src="/avatar.jpg" alt="Abdul Muttaqin" />
        <div class="about-head-text">
          <h1>Abdul Muttaqin</h1>
          <p class="role">Software Engineer &middot; Security Researcher</p>
          <p class="location">Kabupaten Bogor, Jawa Barat, Indonesia</p>
        </div>
      </div>

      <dl class="stats">
        <div v-for="s in stats" :key="s.label" class="stat">
          <dt>{{ s.value }}</dt>
          <dd>{{ s.label }}</dd>
        </div>
      </dl>

      <fieldset class="group">
        <legend>Summary</legend>
        <p>
          I started freelancing in 2016 and never really stopped. Since then I've built
          WhatsApp gateways that move hundreds of thousands of messages a day, an AI
          customer-service platform for a motorcycle workshop chain, a PPOB payments
          platform, and a VR application for a national energy company.
        </p>
        <p>
          The other half of my work is security research &mdash; Android tooling, SSL pinning
          bypasses, and offensive toolkits. Roughly 200 repositories and 4,000+ GitHub stars
          came out of that habit.
        </p>
      </fieldset>

      <fieldset class="group">
        <legend>Installed technologies</legend>
        <table class="stack-table">
          <tbody>
            <tr v-for="s in stack" :key="s.label">
              <th scope="row">{{ s.label }}</th>
              <td>{{ s.items }}</td>
            </tr>
          </tbody>
        </table>
      </fieldset>

      <div class="about-actions">
        <button type="button" @click="openCv">View full CV&hellip;</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.about-app {
  display: flex;
  flex-direction: column;
  height: 100%;
}
.about-content {
  flex: 1;
  overflow: auto;
  padding: 12px 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.about-head {
  display: flex;
  align-items: center;
  gap: 14px;
}
.avatar {
  width: 64px;
  height: 64px;
  object-fit: cover;
  object-position: top center;
  border: 2px solid #8e8f8f;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
}
.about-head-text h1 {
  font-size: 16px;
  margin: 0;
}
.role {
  font-size: 12px;
  font-weight: 600;
  margin: 2px 0 0;
}
.location {
  font-size: 11px;
  color: #444;
  margin: 2px 0 0;
}

.stats {
  display: flex;
  gap: 18px;
  margin: 0;
}
.stat dt {
  font-size: 15px;
  font-weight: 700;
}
.stat dd {
  margin: 0;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #555;
}

.group p {
  margin: 0 0 8px;
  font-size: 12px;
  line-height: 1.5;
}
.group p:last-child {
  margin-bottom: 0;
}

.stack-table {
  width: 100%;
  border: none;
  box-shadow: none;
}
.stack-table th,
.stack-table td {
  vertical-align: top;
  padding: 3px 6px;
  font-size: 11.5px;
  white-space: normal;
  border: none;
  background: none;
}
.stack-table th {
  width: 92px;
  text-align: left;
  font-weight: 700;
  color: #16324f;
}

.about-actions {
  display: flex;
  justify-content: flex-end;
}
</style>

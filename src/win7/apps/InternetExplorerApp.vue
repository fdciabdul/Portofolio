<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Icon } from '@iconify/vue'
import { browserUrl } from '../useBrowser'

const HOME = 'https://imtaqin.id'

// Hosts that refuse to be framed (X-Frame-Options / CSP frame-ancestors).
const BLOCKED_HOSTS = ['github.com', 'linkedin.com', 'www.linkedin.com', 'facebook.com', 'x.com', 'twitter.com']

const history = ref<string[]>([browserUrl.value || HOME])
const historyIndex = ref(0)
const address = ref(history.value[0]!)
const reloadTick = ref(0)

const currentUrl = computed(() => history.value[historyIndex.value] ?? HOME)

const blocked = computed(() => {
  try {
    const host = new URL(currentUrl.value).hostname
    return BLOCKED_HOSTS.includes(host)
  } catch {
    return false
  }
})

function normalize(raw: string): string {
  const v = raw.trim()
  if (!v) return HOME
  if (/^https?:\/\//i.test(v)) return v
  if (v.includes('.')) return 'https://' + v
  return 'https://www.bing.com/search?q=' + encodeURIComponent(v)
}

function go(raw: string) {
  const url = normalize(raw)
  history.value = history.value.slice(0, historyIndex.value + 1)
  history.value.push(url)
  historyIndex.value = history.value.length - 1
  address.value = url
}

function back() {
  if (historyIndex.value > 0) {
    historyIndex.value--
    address.value = currentUrl.value
  }
}

function forward() {
  if (historyIndex.value < history.value.length - 1) {
    historyIndex.value++
    address.value = currentUrl.value
  }
}

function reload() {
  reloadTick.value++
}

function home() {
  go(HOME)
}

// External navigation (desktop shortcuts etc.)
watch(browserUrl, (url) => {
  if (url && url !== currentUrl.value) go(url)
})

function openExternal() {
  window.open(currentUrl.value, '_blank', 'noopener')
}

const frameSrc = computed(() => (blocked.value ? 'about:blank' : currentUrl.value))
</script>

<template>
  <div class="ie-app">
    <div class="ie-toolbar">
      <button type="button" class="ie-nav" :disabled="historyIndex === 0" title="Back" @click="back">
        <Icon icon="mdi:arrow-left" />
      </button>
      <button
        type="button"
        class="ie-nav"
        :disabled="historyIndex >= history.length - 1"
        title="Forward"
        @click="forward"
      >
        <Icon icon="mdi:arrow-right" />
      </button>
      <button type="button" class="ie-nav" title="Refresh" @click="reload">
        <Icon icon="mdi:refresh" />
      </button>
      <button type="button" class="ie-nav" title="Home" @click="home">
        <Icon icon="mdi:home-outline" />
      </button>
      <div class="ie-address">
        <Icon icon="mdi:magnify" class="ie-address-icon" />
        <input
          v-model="address"
          type="text"
          spellcheck="false"
          @keydown.enter="go(address)"
        />
      </div>
      <button type="button" class="ie-go" @click="go(address)">Go</button>
    </div>

    <div class="ie-page">
      <div v-if="blocked" class="ie-error">
        <Icon icon="mdi:alert-circle-outline" class="ie-error-icon" />
        <h3>Internet Explorer cannot display the webpage</h3>
        <p>
          Situs <strong>{{ currentUrl }}</strong> tidak mengizinkan tampil di dalam frame
          (X-Frame-Options). Seperti IE beneran, kadang mentok juga.
        </p>
        <button type="button" class="ie-error-btn" @click="openExternal">
          Buka di tab baru ↗
        </button>
      </div>
      <iframe
        v-else
        :key="frameSrc + reloadTick"
        :src="frameSrc"
        class="ie-frame"
        title="Internet Explorer"
      />
    </div>

    <div class="ie-statusbar">
      <span class="ie-zone">
        <Icon icon="mdi:earth" /> Internet{{ blocked ? ' — diblokir situsnya' : '' }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.ie-app {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #dce6f0;
}
.ie-toolbar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 5px 8px;
  background: linear-gradient(180deg, #f4f8fc, #d9e6f2);
  border-bottom: 1px solid #b3c6d8;
  flex-shrink: 0;
}
.ie-nav {
  width: 28px;
  height: 28px;
  min-width: 0;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: 1px solid #7a93ab;
  background: linear-gradient(180deg, #ffffff, #d5e4f1);
  color: #2a5a8c;
  font-size: 15px;
  padding: 0;
}
.ie-nav:disabled {
  opacity: 0.4;
}
.ie-nav:not(:disabled):hover {
  background: linear-gradient(180deg, #ffffff, #e6f2fc);
}
.ie-address {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 3px 9px;
  background: #fff;
  border: 1px solid #8ba7c0;
  border-radius: 3px;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.12);
}
.ie-address-icon {
  color: #5a7691;
  flex-shrink: 0;
}
.ie-address input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  font-size: 12.5px;
  padding: 2px 0;
  background: transparent;
}
.ie-go {
  min-width: 0;
  min-height: 0;
  padding: 4px 12px;
  border: 1px solid #7a93ab;
  border-radius: 3px;
  background: linear-gradient(180deg, #fdfefe, #dbe6f0);
  font-size: 12px;
  color: #16283c;
}
.ie-page {
  flex: 1;
  min-height: 0;
  position: relative;
  background: #fff;
}
.ie-frame {
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}
.ie-error {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 20px;
  text-align: center;
  color: #333;
}
.ie-error-icon {
  font-size: 44px;
  color: #c8a038;
}
.ie-error h3 {
  margin: 0;
  font-size: 16px;
  color: #1e3a56;
}
.ie-error p {
  margin: 0;
  font-size: 12.5px;
  color: #555;
  max-width: 420px;
  line-height: 1.5;
}
.ie-error-btn {
  margin-top: 6px;
  padding: 6px 14px;
  border: 1px solid #4a7ab5;
  border-radius: 3px;
  background: linear-gradient(180deg, #eef6fd, #cfe4f7 45%, #a9cdea);
  color: #16324f;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}
.ie-statusbar {
  display: flex;
  align-items: center;
  padding: 3px 10px;
  background: linear-gradient(180deg, #f0f4f9, #dbe5ee);
  border-top: 1px solid #b3c6d8;
  font-size: 11px;
  color: #3a4f63;
  flex-shrink: 0;
}
.ie-zone {
  display: flex;
  align-items: center;
  gap: 5px;
}
</style>

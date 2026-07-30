<script setup lang="ts">
import { WALLPAPERS, wallpaperId, setWallpaper } from '../useWallpaper'
import { useWindowManager } from '../useWindowManager'

const { openWindow } = useWindowManager()
</script>

<template>
  <div class="cp-app">
    <div class="cp-header">
      <img src="/icons/win7/controlpanel.png" class="cp-header-icon" alt="" />
      <div>
        <h2 class="cp-title">Control Panel</h2>
        <p class="cp-sub">Adjust your computer's settings</p>
      </div>
    </div>

    <section class="cp-section">
      <h3 class="cp-section-title">Appearance and Personalization</h3>
      <p class="cp-link-label">Change desktop background</p>
      <div class="cp-wallpapers">
        <button
          v-for="w in WALLPAPERS"
          :key="w.id"
          type="button"
          class="cp-wp"
          :class="{ active: wallpaperId === w.id }"
          @click="setWallpaper(w.id)"
        >
          <img :src="w.url" :alt="w.label" />
          <span class="cp-wp-label">{{ w.label }}</span>
        </button>
      </div>
    </section>

    <section class="cp-section">
      <h3 class="cp-section-title">System and Security</h3>
      <button type="button" class="cp-link" @click="openWindow('computer')">
        System — view RAM, processor, and Windows edition
      </button>
    </section>
  </div>
</template>

<style scoped>
.cp-app {
  height: 100%;
  overflow-y: auto;
  background: linear-gradient(180deg, #f0f6fb, #dde9f3);
  padding: 14px 18px;
}
.cp-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}
.cp-header-icon {
  width: 48px;
  height: 48px;
}
.cp-title {
  margin: 0;
  font-size: 19px;
  font-weight: 400;
  color: #1e3a56;
}
.cp-sub {
  margin: 2px 0 0;
  font-size: 12px;
  color: #4a637c;
}
.cp-section {
  background: #ffffffb8;
  border: 1px solid #c3d4e2;
  border-radius: 4px;
  padding: 10px 14px;
  margin-bottom: 12px;
}
.cp-section-title {
  margin: 0 0 8px;
  font-size: 13px;
  font-weight: 600;
  color: #1e3a56;
}
.cp-link-label {
  margin: 0 0 8px;
  font-size: 12px;
  color: #1c4e86;
}
.cp-wallpapers {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.cp-wp {
  width: 168px;
  padding: 4px;
  border: 2px solid transparent;
  border-radius: 4px;
  background: transparent;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font: inherit;
}
.cp-wp:hover {
  background: #dbe9f580;
}
.cp-wp.active {
  border-color: #3f7fc4;
  background: #d6e8f8;
}
.cp-wp img {
  width: 100%;
  height: 96px;
  object-fit: cover;
  border-radius: 2px;
  display: block;
}
.cp-wp-label {
  font-size: 11.5px;
  color: #1e3a56;
  text-align: center;
}
.cp-link {
  padding: 0;
  border: none;
  background: transparent;
  box-shadow: none;
  font-size: 12px;
  color: #1c4e86;
  cursor: pointer;
  text-align: left;
}
.cp-link::before,
.cp-link::after {
  content: none;
}
.cp-link:hover {
  text-decoration: underline;
}
</style>

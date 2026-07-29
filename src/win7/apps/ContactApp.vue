<script setup lang="ts">
import { Icon } from '@iconify/vue'

const links = [
  { label: 'Email', value: 'taqin2731@gmail.com', href: 'mailto:taqin2731@gmail.com', icon: 'mdi:email-outline' },
  { label: 'GitHub', value: 'github.com/fdciabdul', href: 'https://github.com/fdciabdul', icon: 'mdi:github' },
  { label: 'LinkedIn', value: 'linkedin.com/in/fdciabdul', href: 'https://www.linkedin.com/in/fdciabdul', icon: 'mdi:linkedin' },
  { label: 'Writing', value: 'imtaqin.id', href: 'https://imtaqin.id', icon: 'mdi:web' },
]
</script>

<template>
  <div class="contact-app">
    <div class="contact-banner">
      <Icon icon="mdi:email-fast-outline" class="banner-icon" />
      <div>
        <p class="banner-title">New Message</p>
        <p class="banner-sub">Open to full-time roles, contract, and freelance work &mdash; remote or around Jakarta.</p>
      </div>
    </div>

    <fieldset class="group">
      <legend>Contact details</legend>
      <ul class="contact-list">
        <li v-for="l in links" :key="l.label">
          <a :href="l.href" target="_blank" rel="noopener" class="contact-row">
            <Icon :icon="l.icon" class="row-icon" />
            <span class="row-label">{{ l.label }}</span>
            <span class="row-value">{{ l.value }}</span>
          </a>
        </li>
      </ul>
    </fieldset>

    <div class="contact-actions">
      <a href="mailto:taqin2731@gmail.com" class="send-btn">
        <button type="button">Send e-mail</button>
      </a>
    </div>
  </div>
</template>

<style scoped>
.contact-app {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px 14px 16px;
  height: 100%;
  overflow: auto;
}

.contact-banner {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  background: linear-gradient(180deg, #eaf3fc, #d7e9f7);
  border: 1px solid #b9d3e8;
  border-radius: 3px;
}
.banner-icon {
  width: 34px;
  height: 34px;
  color: #2f5f9b;
  flex-shrink: 0;
}
.banner-title {
  margin: 0;
  font-weight: 700;
  font-size: 13px;
  color: #16324f;
}
.banner-sub {
  margin: 2px 0 0;
  font-size: 11.5px;
  color: #40556b;
}

.contact-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
}
.contact-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 4px;
  border-bottom: 1px solid #e2e2e2;
  color: #000;
}
.contact-list li:last-child .contact-row {
  border-bottom: none;
}
.contact-row:hover {
  background: #eaf3fc;
}
.row-icon {
  width: 16px;
  height: 16px;
  color: #2f5f9b;
  flex-shrink: 0;
}
.row-label {
  width: 70px;
  font-size: 10.5px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #666;
  flex-shrink: 0;
}
.row-value {
  font-size: 12px;
}

.contact-actions {
  display: flex;
  justify-content: flex-end;
}
.send-btn {
  text-decoration: none;
}
</style>

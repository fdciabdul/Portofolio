<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { buildCvPdfBlob } from '../../lib/buildCvPdf'

const previewUrl = ref<string | null>(null)
const loading = ref(true)
const failed = ref(false)

async function generate() {
  loading.value = true
  failed.value = false
  try {
    const blob = await buildCvPdfBlob()
    if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
    previewUrl.value = URL.createObjectURL(blob)
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
}

function download() {
  if (!previewUrl.value) return
  const a = document.createElement('a')
  a.href = previewUrl.value
  a.download = 'Abdul-Muttaqin-CV.pdf'
  document.body.appendChild(a)
  a.click()
  a.remove()
}

function openProjectsDoc() {
  window.open('#/projects-pdf', '_blank')
}

onMounted(generate)
onUnmounted(() => {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
})
</script>

<template>
  <div class="cv-app">
    <div class="toolbar">
      <button type="button" :disabled="loading" @click="generate">
        {{ loading ? 'Generating…' : 'Refresh' }}
      </button>
      <button type="button" :disabled="!previewUrl" @click="download">Download PDF</button>
      <button type="button" @click="openProjectsDoc">Open Projects.pdf</button>
    </div>

    <div class="preview-area">
      <div v-if="loading" class="state">
        <div class="spinner" />
        <p>Generating CV.pdf&hellip;</p>
      </div>
      <div v-else-if="failed" class="state">
        <p>Could not generate the preview.</p>
        <button type="button" @click="generate">Try again</button>
      </div>
      <iframe v-else-if="previewUrl" :src="previewUrl" class="pdf-frame" title="CV preview" />
    </div>
  </div>
</template>

<style scoped>
.cv-app {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #808080;
}
.toolbar {
  display: flex;
  gap: 6px;
  padding: 6px 8px;
  background: linear-gradient(180deg, #f4f4f4, #dcdcdc);
  border-bottom: 1px solid #b8b8b8;
  flex-shrink: 0;
}
.toolbar button {
  font-size: 11px;
}

.preview-area {
  flex: 1;
  min-height: 0;
  display: flex;
}
.pdf-frame {
  flex: 1;
  width: 100%;
  border: none;
  background: #fff;
}
.state {
  margin: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: #fff;
  font-size: 12px;
}
.spinner {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 3px solid #ffffff40;
  border-top-color: #fff;
  animation: spin 0.9s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

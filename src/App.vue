<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import CvPage from './components/CvPage.vue'
import ProjectsDoc from './components/ProjectsDoc.vue'
import Windows7Desktop from './win7/Windows7Desktop.vue'

const route = ref(window.location.hash)

function onHashChange() {
  route.value = window.location.hash
  window.scrollTo(0, 0)
}

onMounted(() => window.addEventListener('hashchange', onHashChange))
onUnmounted(() => window.removeEventListener('hashchange', onHashChange))
</script>

<template>
  <CvPage v-if="route.startsWith('#/cv')" />
  <ProjectsDoc v-else-if="route.startsWith('#/projects-pdf')" />
  <Windows7Desktop v-else />
</template>

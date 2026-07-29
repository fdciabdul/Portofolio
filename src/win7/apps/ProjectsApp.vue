<script setup lang="ts">
import { ref, computed } from 'vue'
import { Icon } from '@iconify/vue'
import projects from '../../data/projects.json'

const CATEGORIES = ['Web', 'Mobile', 'Security', 'Automation', 'Native', 'Module', 'Language']

const filter = ref('All')
const selected = ref<any | null>(null)
const imgFailed = ref<Record<string, boolean>>({})

const filtered = computed(() =>
  filter.value === 'All'
    ? (projects as any[])
    : (projects as any[]).filter((p) => p.category === filter.value)
)

function countFor(cat: string) {
  return (projects as any[]).filter((p) => p.category === cat).length
}

function setFilter(f: string) {
  filter.value = f
  selected.value = null
}

function href(p: any) {
  return p.live || p.github || null
}

function selectProject(p: any) {
  selected.value = p
}

function openProject(p: any) {
  const url = href(p)
  if (url) window.open(url, '_blank', 'noopener')
}

function onImgError(title: string) {
  imgFailed.value[title] = true
}
</script>

<template>
  <div class="projects-app">
    <div class="explorer-body">
      <nav class="tree-pane">
        <ul class="tree-view has-collapse-button">
          <li>
            <a
              href="#"
              class="tree-link"
              :class="{ 'tree-active': filter === 'All' }"
              @click.prevent="setFilter('All')"
            >
              <Icon icon="mdi:star-outline" class="tree-icon" /> Favorites
            </a>
            <ul>
              <li>
                <a
                  href="#"
                  class="tree-link"
                  :class="{ 'tree-active': filter === 'All' }"
                  @click.prevent="setFilter('All')"
                >
                  <Icon icon="mdi:view-list-outline" class="tree-icon" /> All Projects
                </a>
              </li>
            </ul>
          </li>
          <li>
            <details open>
              <summary>
                <Icon icon="mdi:folder-multiple-outline" class="tree-icon" /> Libraries
              </summary>
              <ul>
                <li v-for="cat in CATEGORIES" :key="cat">
                  <a
                    href="#"
                    class="tree-link"
                    :class="{ 'tree-active': filter === cat }"
                    @click.prevent="setFilter(cat)"
                  >
                    <Icon icon="mdi:folder-outline" class="tree-icon" /> {{ cat }} ({{ countFor(cat) }})
                  </a>
                </li>
              </ul>
            </details>
          </li>
        </ul>
      </nav>

      <div class="list-pane">
        <table class="has-shadow">
          <thead>
            <tr>
              <th>Name</th>
              <th style="width: 30%">Category</th>
              <th style="width: 18%">Stars</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="p in filtered"
              :key="p.title"
              class="row"
              :class="{ selected: selected === p }"
              @click="selectProject(p)"
              @dblclick="openProject(p)"
            >
              <td class="cell-name">
                <Icon icon="mdi:file-code-outline" class="row-icon" />
                {{ p.title }}
              </td>
              <td>{{ p.category }}</td>
              <td>{{ p.stars ? p.stars.toLocaleString() : '—' }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <aside class="detail-pane">
        <template v-if="selected">
          <div class="detail-shot">
            <img
              v-if="selected.image && !imgFailed[selected.title]"
              :src="selected.image"
              :alt="selected.title"
              @error="onImgError(selected.title)"
            />
            <div v-else class="detail-shot-fallback">
              <Icon icon="mdi:image-off-outline" />
            </div>
          </div>
          <h2 class="detail-title">{{ selected.title }}</h2>
          <table class="detail-meta">
            <tbody>
              <tr>
                <th scope="row">Category</th>
                <td>{{ selected.category }}</td>
              </tr>
              <tr v-if="selected.stars">
                <th scope="row">Stars</th>
                <td>{{ selected.stars.toLocaleString() }}</td>
              </tr>
            </tbody>
          </table>
          <p class="detail-desc">{{ selected.description }}</p>
          <div class="detail-tags">
            <span v-for="t in selected.tags" :key="t" class="tag-chip">{{ t }}</span>
          </div>
          <button
            v-if="href(selected)"
            type="button"
            class="detail-open"
            @click="openProject(selected)"
          >
            Open&hellip;
          </button>
        </template>
        <div v-else class="detail-empty">
          <Icon icon="mdi:cursor-default-click-outline" class="detail-empty-icon" />
          <p>Select an item to view its details.</p>
        </div>
      </aside>
    </div>

    <div class="status-bar">
      <p class="status-bar-field">{{ filtered.length }} item(s)</p>
      <p class="status-bar-field">Double-click a row to open</p>
    </div>
  </div>
</template>

<style scoped>
.projects-app {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.explorer-body {
  flex: 1;
  display: flex;
  min-height: 0;
}

.tree-pane {
  width: 160px;
  flex-shrink: 0;
  overflow-y: auto;
  background: #fff;
  border-right: 1px solid #c7d7e4;
}
.tree-link {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  padding: 2px 4px;
  border-radius: 2px;
}
.tree-link.tree-active {
  background: linear-gradient(180deg, #e4f1fc, #cfe6f9);
  box-shadow: inset 0 0 0 1px #99c8ea;
}
.tree-icon {
  width: 13px;
  height: 13px;
  color: #5a8ab8;
  flex-shrink: 0;
}
.tree-pane summary {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  cursor: default;
}

.list-pane {
  flex: 1;
  min-width: 0;
  overflow: auto;
  padding: 8px;
}
.list-pane table {
  width: 100%;
}
.list-pane th,
.list-pane td {
  font-size: 11.5px;
  padding: 4px 8px;
}
.row {
  cursor: default;
}
.row:hover {
  background: #eef6fd;
}
.row.selected {
  background: linear-gradient(180deg, #cfe6fb, #aed4f2) !important;
}
.cell-name {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
}
.row-icon {
  width: 14px;
  height: 14px;
  color: #7a8b93;
  flex-shrink: 0;
}

.detail-pane {
  width: 250px;
  flex-shrink: 0;
  overflow-y: auto;
  padding: 10px;
  background: linear-gradient(180deg, #fbfdff, #eef4f9);
  border-left: 1px solid #c7d7e4;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.detail-shot {
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #dde5ea;
  border: 1px solid #8e8f8f;
  box-shadow: inset 0 0 0 1px #fff;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}
.detail-shot img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.detail-shot-fallback {
  color: #98a5ac;
  font-size: 28px;
  display: flex;
}
.detail-title {
  font-size: 13.5px;
  margin: 0;
  color: #16324f;
}
.detail-meta {
  width: 100%;
  border: none;
  box-shadow: none;
}
.detail-meta th,
.detail-meta td {
  border: none;
  background: none;
  font-size: 10.5px;
  padding: 1px 0;
  white-space: normal;
}
.detail-meta th {
  width: 60px;
  text-align: left;
  color: #5a7691;
  font-weight: 600;
}
.detail-desc {
  font-size: 11px;
  line-height: 1.5;
  margin: 0;
  color: #223;
}
.detail-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.tag-chip {
  font-size: 9.5px;
  padding: 1px 6px;
  border-radius: 8px;
  background: #dfeaf4;
  color: #2f5f9b;
  border: 1px solid #c3daea;
}
.detail-open {
  align-self: flex-start;
  font-size: 11px;
}
.detail-empty {
  margin: auto;
  text-align: center;
  color: #7a8b93;
  font-size: 11.5px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px 10px;
}
.detail-empty-icon {
  width: 26px;
  height: 26px;
}

.status-bar {
  margin: 0 !important;
  flex-shrink: 0;
}

@media (max-width: 760px) {
  .tree-pane {
    display: none;
  }
  .detail-pane {
    display: none;
  }
}
</style>

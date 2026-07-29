<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { usePropertiesDialog } from './usePropertiesDialog'

const { state, closeProperties } = usePropertiesDialog()
</script>

<template>
  <div v-if="state.open" class="props-backdrop" @pointerdown.self="closeProperties">
    <div class="window glass active props-window" @contextmenu.prevent>
      <div class="title-bar active">
        <div class="title-bar-text">{{ state.title }} Properties</div>
        <div class="title-bar-controls">
          <button aria-label="Close" @click="closeProperties"></button>
        </div>
      </div>
      <div class="window-body has-space props-body">
        <div class="props-head">
          <span class="props-badge" :style="{ background: `linear-gradient(160deg, ${state.from}, ${state.to})` }">
            <Icon :icon="state.glyph" />
          </span>
          <span class="props-name">{{ state.title }}</span>
        </div>
        <table class="props-table">
          <tbody>
            <tr v-for="f in state.fields" :key="f.label">
              <th scope="row">{{ f.label }}</th>
              <td>{{ f.value }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="window-footer props-footer">
        <button type="button" @click="closeProperties">OK</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.props-backdrop {
  position: fixed;
  inset: 0;
  z-index: 6500;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.15);
}
.props-window {
  width: 300px;
}
.props-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.props-head {
  display: flex;
  align-items: center;
  gap: 10px;
}
.props-badge {
  width: 34px;
  height: 34px;
  border-radius: 7px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  box-shadow: inset 0 1px 0 #ffffff80, 0 1px 2px rgba(0, 0, 0, 0.4);
}
.props-name {
  font-weight: 700;
  font-size: 13px;
}
.props-table {
  width: 100%;
  border: none;
  box-shadow: none;
}
.props-table th,
.props-table td {
  border: none;
  background: none;
  font-size: 11.5px;
  padding: 2px 0;
  white-space: normal;
}
.props-table th {
  width: 70px;
  text-align: left;
  color: #5a7691;
  font-weight: 600;
}
.props-footer {
  display: flex;
  justify-content: flex-end;
}
.props-footer button {
  font-size: 11px;
  min-width: 64px;
}
</style>

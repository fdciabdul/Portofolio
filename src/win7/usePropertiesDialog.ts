import { reactive } from 'vue'

interface PropertiesState {
  open: boolean
  title: string
  glyph: string
  from: string
  to: string
  fields: { label: string; value: string }[]
}

const state = reactive<PropertiesState>({
  open: false,
  title: '',
  glyph: 'mdi:application',
  from: '#ccc',
  to: '#888',
  fields: [],
})

function showProperties(data: Omit<PropertiesState, 'open'>) {
  Object.assign(state, data, { open: true })
}

function closeProperties() {
  state.open = false
}

export function usePropertiesDialog() {
  return { state, showProperties, closeProperties }
}

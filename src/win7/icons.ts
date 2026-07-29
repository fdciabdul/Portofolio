// Central icon + badge-color registry. Icon glyphs come from the mdi set via
// @iconify/vue; the Aero-glass badge color is what actually reads as
// "Windows 7" — the glyph itself is deliberately plain.
export interface IconSpec {
  glyph: string
  from: string
  to: string
  /** Optional image URL (from public/) shown instead of the iconify glyph. */
  img?: string
}

export type AppId = 'about' | 'projects' | 'contact' | 'computer' | 'paint' | 'cv' | 'recycle' | 'games' | 'github' | 'security' | 'network'

export const APP_ICONS: Record<AppId, IconSpec> = {
  about: { glyph: 'mdi:account', from: '#7fb8e8', to: '#2a5f9e' },
  projects: { glyph: 'mdi:folder', from: '#ffe28a', to: '#e8a72e' },
  contact: { glyph: 'mdi:email', from: '#8fd9c4', to: '#1f8a6c' },
  computer: { glyph: 'mdi:monitor', from: '#cfe0ea', to: '#5c7d91' },
  paint: { glyph: 'mdi:palette', from: '#f4a6c8', to: '#a13a7c' },
  cv: { glyph: 'mdi:file-document', from: '#a9c8f0', to: '#3f6bb0' },
  recycle: { glyph: 'mdi:delete-restore', from: '#dfe6ea', to: '#7a8b93' },
  games: { glyph: 'mdi:controller-classic', from: '#3a3d55', to: '#14152a', img: '/ps/logo.svg' },
  github: { glyph: 'mdi:github', from: '#c9c9c9', to: '#333333' },
  security: { glyph: 'mdi:shield-lock', from: '#e39a9a', to: '#a13232' },
  network: { glyph: 'mdi:web', from: '#b7e0a3', to: '#4a8f2c' },
}

export const START_ORB = 'mdi:microsoft-windows'
export const CLOSE_ICON = 'mdi:power'
export const SEARCH_ICON = 'mdi:magnify'
export const SPEAKER_ICON = 'mdi:volume-high'
export const NETWORK_ICON = 'mdi:wifi'
export const SHOW_DESKTOP_ICON = 'mdi:chevron-up'

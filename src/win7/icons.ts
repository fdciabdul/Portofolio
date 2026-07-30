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

export type AppId = 'about' | 'projects' | 'contact' | 'computer' | 'paint' | 'cv' | 'recycle' | 'games' | 'github' | 'security' | 'network' | 'linkedin' | 'blog' | 'notepad' | 'calculator' | 'cmd' | 'controlpanel' | 'ie' | 'minesweeper' | 'solitaire'

export const APP_ICONS: Record<AppId, IconSpec> = {
  about: { glyph: 'mdi:account', from: '#7fb8e8', to: '#2a5f9e', img: '/icons/win7/about.png' },
  projects: { glyph: 'mdi:folder', from: '#ffe28a', to: '#e8a72e', img: '/icons/win7/projects.png' },
  contact: { glyph: 'mdi:email', from: '#8fd9c4', to: '#1f8a6c', img: '/icons/win7/contact.png' },
  computer: { glyph: 'mdi:monitor', from: '#cfe0ea', to: '#5c7d91', img: '/icons/win7/computer.png' },
  paint: { glyph: 'mdi:palette', from: '#f4a6c8', to: '#a13a7c', img: '/icons/win7/paint.png' },
  cv: { glyph: 'mdi:file-document', from: '#a9c8f0', to: '#3f6bb0', img: '/icons/win7/cv.png' },
  recycle: { glyph: 'mdi:delete-restore', from: '#dfe6ea', to: '#7a8b93', img: '/icons/win7/recycle.png' },
  games: { glyph: 'mdi:controller-classic', from: '#3a3d55', to: '#14152a', img: '/ps/logo.svg' },
  notepad: { glyph: 'mdi:notebook-outline', from: '#f5f5f5', to: '#9e9e9e', img: '/icons/win7/notepad.png' },
  calculator: { glyph: 'mdi:calculator', from: '#f0e6c8', to: '#b8933a', img: '/icons/win7/calculator.png' },
  cmd: { glyph: 'mdi:console', from: '#5c5c5c', to: '#141414', img: '/icons/win7/cmd.png' },
  controlpanel: { glyph: 'mdi:tune', from: '#a9c8e8', to: '#3f6bb0', img: '/icons/win7/controlpanel.png' },
  ie: { glyph: 'fa6-brands:internet-explorer', from: '#7ec0ee', to: '#1a5fb4' },
  minesweeper: { glyph: 'mdi:mine', from: '#e8b0b0', to: '#a13232', img: '/icons/win7/minesweeper.png' },
  solitaire: { glyph: 'mdi:cards-playing', from: '#a8e6b0', to: '#1c6a1c', img: '/icons/win7/solitaire.png' },
  github: { glyph: 'mdi:github', from: '#c9c9c9', to: '#333333' },
  linkedin: { glyph: 'mdi:linkedin', from: '#7ec0ee', to: '#0a66c2' },
  blog: { glyph: 'mdi:notebook-edit-outline', from: '#a8e6b0', to: '#2e8b57' },
  security: { glyph: 'mdi:shield-lock', from: '#e39a9a', to: '#a13232' },
  network: { glyph: 'mdi:web', from: '#b7e0a3', to: '#4a8f2c' },
}

export const START_ORB = 'mdi:microsoft-windows'
export const CLOSE_ICON = 'mdi:power'
export const SEARCH_ICON = 'mdi:magnify'
export const SPEAKER_ICON = 'mdi:volume-high'
export const NETWORK_ICON = 'mdi:wifi'
export const SHOW_DESKTOP_ICON = 'mdi:chevron-up'

import { ref } from 'vue'

export interface Wallpaper {
  id: string
  label: string
  url: string
}

export const WALLPAPERS: Wallpaper[] = [
  { id: 'nature', label: 'Nature (default)', url: '/wallpaper.jpg' },
  { id: 'id-network', label: 'Indonesia Network', url: '/wallpapers/indonesia-network.jpg' },
  { id: 'id-dots', label: 'Indonesia Dots', url: '/wallpapers/indonesia-dots.jpg' },
]

const STORAGE_KEY = 'win7-wallpaper'

const saved = localStorage.getItem(STORAGE_KEY)
export const wallpaperUrl = ref(
  WALLPAPERS.find((w) => w.id === saved)?.url ?? WALLPAPERS[0]!.url,
)
export const wallpaperId = ref(WALLPAPERS.find((w) => w.id === saved)?.id ?? WALLPAPERS[0]!.id)

export function setWallpaper(id: string) {
  const wp = WALLPAPERS.find((w) => w.id === id)
  if (!wp) return
  wallpaperId.value = wp.id
  wallpaperUrl.value = wp.url
  localStorage.setItem(STORAGE_KEY, wp.id)
}

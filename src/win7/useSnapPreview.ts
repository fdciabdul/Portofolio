import { ref } from 'vue'

/** Shared Aero-Snap preview zone, set by WinWindow while dragging, rendered by the desktop. */
export const snapPreview = ref<'left' | 'right' | 'top' | null>(null)

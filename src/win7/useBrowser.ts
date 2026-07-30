import { ref } from 'vue'

/** Shared address for the Internet Explorer app. */
export const browserUrl = ref('https://imtaqin.id')

export function navigateBrowser(url: string) {
  browserUrl.value = url
}

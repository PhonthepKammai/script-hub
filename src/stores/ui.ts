import { ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { i18n } from '@/i18n'
import { uid } from '@/core/id'

export type Theme = 'light' | 'dark'
export type ToastKind = 'success' | 'error'
export interface Toast { id: string; message: string; kind: ToastKind }

const THEME_KEY = 'script-hub:theme'
const TOAST_MS = 2000
const translate = i18n.global.t as unknown as (key: string) => string

function readTheme(): Theme {
  try { return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light' } catch { return 'light' }
}

export const useUiStore = defineStore('ui', () => {
  const theme = ref<Theme>(readTheme())
  const drawerOpen = ref(false)
  const toasts = ref<Toast[]>([])

  watch(theme, (v) => {
    document.documentElement.classList.toggle('dark', v === 'dark')
    try { localStorage.setItem(THEME_KEY, v) } catch { /* private mode */ }
  }, { immediate: true })

  const toggleTheme = () => { theme.value = theme.value === 'dark' ? 'light' : 'dark' }
  const openDrawer = () => { drawerOpen.value = true }
  const closeDrawer = () => { drawerOpen.value = false }

  /** `key` is an i18n key, translated at call time so toasts always use the active UI language. */
  function toast(key: string, kind: ToastKind = 'success'): void {
    const id = uid()
    toasts.value = [...toasts.value.slice(-2), { id, message: translate(key), kind }]
    window.setTimeout(() => { toasts.value = toasts.value.filter((t) => t.id !== id) }, TOAST_MS)
  }
  return { theme, drawerOpen, toasts, toggleTheme, openDrawer, closeDrawer, toast }
})

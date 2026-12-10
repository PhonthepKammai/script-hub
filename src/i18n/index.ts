import { createI18n } from 'vue-i18n'
import en, { type MessageSchema } from './messages/en'
import th from './messages/th'
import { DEFAULT_UI_LOCALE, FALLBACK_UI_LOCALE, UI_LOCALE_STORAGE_KEY } from '@/core/languages'

type Messages = Record<string, MessageSchema>

function readStoredLocale(): string {
  try { return localStorage.getItem(UI_LOCALE_STORAGE_KEY) ?? DEFAULT_UI_LOCALE } catch { return DEFAULT_UI_LOCALE }
}

export const i18n = createI18n<[MessageSchema], string, false>({
  legacy: false,
  locale: readStoredLocale(),
  fallbackLocale: FALLBACK_UI_LOCALE,
  messages: { en, th } as Messages,
})

/** Lazy UI dictionaries: adding CN = create messages/cn.ts (no core changes). */
const loaders = import.meta.glob<{ default: MessageSchema }>('./messages/!(en|th).ts')

export async function setUiLocale(code: string): Promise<void> {
  const g = i18n.global
  if (!g.availableLocales.includes(code)) {
    const loader = loaders[`./messages/${code}.ts`]
    if (loader) g.setLocaleMessage(code, (await loader()).default)
  }
  // Languages without a UI dictionary still work for content; UI falls back to EN.
  g.locale.value = g.availableLocales.includes(code) ? code : FALLBACK_UI_LOCALE
  try { localStorage.setItem(UI_LOCALE_STORAGE_KEY, g.locale.value) } catch { /* private mode */ }
  document.documentElement.lang = g.locale.value
}

/** True when a UI dictionary file exists for this code (messages/<code>.ts). */
export const hasUiDictionary = (code: string): boolean => code === "en" || code === "th" || `./messages/${code}.ts` in loaders

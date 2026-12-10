import type { LanguageDef } from './types'

/** Seed languages. New ones (cn/jp/kr/my) are added at runtime via Settings -> stored in Dexie. */
export const BUILT_IN_LANGUAGES: readonly LanguageDef[] = [
  { code: 'th', label: 'ไทย',     badge: 'TH', builtIn: true, enabled: true, hasUiMessages: true, order: 0 },
  { code: 'en', label: 'English', badge: 'EN', builtIn: true, enabled: true, hasUiMessages: true, order: 1 },
]
export const DEFAULT_UI_LOCALE = 'th'
export const FALLBACK_UI_LOCALE = 'en'
export const UI_LOCALE_STORAGE_KEY = 'script-hub:ui-locale'

/** Optional presets so "add language" is a 1-click pick, still fully custom-able. */
export const LANGUAGE_PRESETS: readonly Pick<LanguageDef, 'code' | 'label' | 'badge'>[] = [
  { code: 'cn', label: '中文',    badge: 'CN' },
  { code: 'jp', label: '日本語',  badge: 'JP' },
  { code: 'kr', label: '한국어',  badge: 'KR' },
  { code: 'my', label: 'Melayu', badge: 'MY' },
]

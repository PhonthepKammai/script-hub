import { reactive } from 'vue'
import { defineStore } from 'pinia'
import type { LangCode } from '@/core/types'

/** Per-card working state (not persisted): survives filtering, reordering and navigation. */
export interface CardSession { lang: LangCode | null; checked: number[]; vars: Record<string, string> }
const EMPTY: CardSession = { lang: null, checked: [], vars: {} } // read-only fallback, never mutated

export const useScriptSessionStore = defineStore('scriptSession', () => {
  const sessions = reactive<Record<string, CardSession>>({})
  const get = (id: string): CardSession => sessions[id] ?? EMPTY
  function ensure(id: string): CardSession {
    if (!sessions[id]) sessions[id] = { lang: null, checked: [], vars: {} }
    return sessions[id]
  }
  const setLang = (id: string, lang: LangCode | null): void => { ensure(id).lang = lang }
  function toggleChecked(id: string, index: number): void {
    const s = ensure(id)
    s.checked = s.checked.includes(index) ? s.checked.filter((i) => i !== index) : [...s.checked, index].sort((a, b) => a - b)
  }
  const setAllChecked = (id: string, count: number): void => { ensure(id).checked = Array.from({ length: count }, (_, i) => i) }
  const clearChecked = (id: string): void => { ensure(id).checked = [] }
  const setVar = (id: string, name: string, value: string): void => { ensure(id).vars[name] = value }
  const clearVars = (id: string): void => { ensure(id).vars = {} }
  const resetLangs = (): void => { Object.values(sessions).forEach((s) => { s.lang = null }) }
  const drop = (id: string): void => { delete sessions[id] }
  return { get, setLang, toggleChecked, setAllChecked, clearChecked, setVar, clearVars, resetLangs, drop }
})

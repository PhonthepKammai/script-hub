import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { languageRepo } from '@/db/repositories/languageRepo'
import { hasUiDictionary } from '@/i18n'
import type { LanguageDef } from '@/core/types'

const CODE_RE = /^[a-z]{2,8}(-[a-z0-9]{2,8})?$/
export type AddLanguageError = 'invalid' | 'duplicate'

export const useLanguagesStore = defineStore('languages', () => {
  const all = ref<LanguageDef[]>([])
  const enabled = computed(() => all.value.filter((l) => l.enabled))
  const byCode = (code: string): LanguageDef | undefined => all.value.find((l) => l.code === code)

  async function load(): Promise<void> { all.value = await languageRepo.list() }

  async function add(input: { code: string; label: string; badge: string }): Promise<AddLanguageError | null> {
    const code = input.code.trim().toLowerCase()
    if (!CODE_RE.test(code) || !input.label.trim()) return 'invalid'
    if (byCode(code)) return 'duplicate'
    const def: LanguageDef = {
      code, label: input.label.trim(), badge: (input.badge.trim() || code).toUpperCase().slice(0, 4),
      builtIn: false, enabled: true, hasUiMessages: hasUiDictionary(code),
      order: (all.value.at(-1)?.order ?? -1) + 1,
    }
    await languageRepo.put(def)
    all.value.push(def)
    return null
  }
  async function setEnabled(code: string, value: boolean): Promise<void> {
    const lang = byCode(code)
    if (!lang || (!value && enabled.value.length <= 1)) return // always keep one active language
    lang.enabled = value
    await languageRepo.put({ ...lang })
  }
  async function remove(code: string): Promise<void> {
    const lang = byCode(code)
    if (!lang || lang.builtIn) return
    await languageRepo.remove(code) // script/image variants stay in the DB, just hidden
    all.value = all.value.filter((l) => l.code !== code)
  }
  return { all, enabled, byCode, load, add, setEnabled, remove }
})

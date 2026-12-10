<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import ModalDialog from '@/components/common/ModalDialog.vue'
import CategoryChips from '@/components/common/CategoryChips.vue'
import { newDraft, toDraft, validateDraft, variantHasContent, type ScriptDraft } from '@/services/scriptDraft'
import { extractVariables } from '@/services/scriptText'
import { useLanguagesStore } from '@/stores/languages'
import { useScriptsStore } from '@/stores/scripts'
import { useUiStore } from '@/stores/ui'
import type { LangCode, Script, ScriptType } from '@/core/types'

const props = defineProps<{ open: boolean; script: Script | null }>()
const emit = defineEmits<{ close: [] }>()
const { t, locale } = useI18n()
const langs = useLanguagesStore()
const scripts = useScriptsStore()
const ui = useUiStore()

const types: { value: ScriptType; key: string }[] = [
  { value: 'plain', key: 'scripts.form.typePlain' },
  { value: 'checklist', key: 'scripts.form.typeChecklist' },
  { value: 'variable', key: 'scripts.form.typeVariable' },
]
const draft = ref<ScriptDraft>(newDraft([], 'en'))
const codes = ref<LangCode[]>([])
const activeLang = ref<LangCode>('en')
const errorKey = ref<string | null>(null)
const saving = ref(false)

const current = computed(() => draft.value.variants[activeLang.value])
const detected = computed(() => (draft.value.type === 'variable' && current.value ? extractVariables(current.value.text) : []))
const badge = (code: LangCode): string => langs.byCode(code)?.badge ?? code.toUpperCase()

function init(): void {
  const enabled = langs.enabled.map((l) => l.code)
  if (props.script) {
    const extra = Object.keys(props.script.variants).filter((c) => !enabled.includes(c)) // keep editing hidden-language variants
    codes.value = [...enabled, ...extra]
    draft.value = toDraft(props.script, codes.value)
  } else {
    codes.value = enabled
    const def = enabled.includes(locale.value) ? locale.value : (enabled[0] ?? 'en')
    draft.value = newDraft(codes.value, def, scripts.categoryId ? [scripts.categoryId] : [])
  }
  activeLang.value = draft.value.defaultLang
  errorKey.value = null
}
watch(() => props.open, (open) => { if (open) init() }, { immediate: true })

async function submit(): Promise<void> {
  const err = validateDraft(draft.value)
  if (err) { errorKey.value = err === 'title' ? 'scripts.form.errTitle' : 'scripts.form.errContent'; return }
  saving.value = true
  try {
    await scripts.saveDraft(draft.value, codes.value)
    ui.toast('toast.saved')
    emit('close')
  } catch {
    ui.toast('common.error', 'error')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <ModalDialog :open="open" :title="script ? t('scripts.edit') : t('scripts.new')" @close="emit('close')">
    <form class="space-y-3" @submit.prevent="submit">
      <label class="block text-xs text-muted">{{ t('scripts.form.title') }}
        <input v-model="draft.title" class="input mt-0.5 w-full" maxlength="120" />
      </label>

      <div>
        <p class="mb-1 text-xs text-muted">{{ t('scripts.form.type') }}</p>
        <div class="inline-flex rounded-lg border border-border p-0.5" :title="script ? t('scripts.form.typeLocked') : ''">
          <button
            v-for="ty in types" :key="ty.value" type="button" :disabled="script !== null"
            class="t-snap rounded-md px-3 py-1 text-sm disabled:cursor-not-allowed"
            :class="draft.type === ty.value ? 'bg-primary text-primary-fg' : 'text-muted hover:text-fg'" @click="draft.type = ty.value"
          >{{ t(ty.key) }}</button>
        </div>
      </div>

      <div>
        <p class="mb-1 text-xs text-muted">{{ t('scripts.form.categories') }}</p>
        <CategoryChips v-model="draft.categoryIds" scope="script" />
      </div>

      <div class="rounded-lg border border-border">
        <div class="flex items-center gap-1 border-b border-border p-1.5">
          <button
            v-for="code in codes" :key="code" type="button" class="t-snap flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold"
            :class="activeLang === code ? 'bg-primary text-primary-fg' : 'text-muted hover:text-fg'" @click="activeLang = code"
          >
            {{ badge(code) }}
            <span v-if="draft.variants[code] && variantHasContent(draft.type, draft.variants[code])" class="h-1.5 w-1.5 rounded-full bg-success" />
          </button>
          <label v-if="codes.length > 1" class="ml-auto flex items-center gap-1 text-xs text-muted">
            <input v-model="draft.defaultLang" type="radio" :value="activeLang" class="accent-orange-500" />{{ t('scripts.form.defaultLang') }}
          </label>
        </div>

        <div v-if="current" class="space-y-2 p-2">
          <template v-if="draft.type === 'checklist'">
            <label class="block text-xs text-muted">{{ t('scripts.form.header') }}
              <input v-model="current.header" class="input mt-0.5 w-full" />
            </label>
            <label class="block text-xs text-muted">{{ t('scripts.form.items') }}
              <textarea v-model="current.itemsText" rows="6" class="input mt-0.5 w-full resize-y" />
            </label>
            <label class="block text-xs text-muted">{{ t('scripts.form.footer') }}
              <input v-model="current.footer" class="input mt-0.5 w-full" />
            </label>
          </template>
          <template v-else>
            <label class="block text-xs text-muted">{{ t('scripts.form.text') }}
              <textarea v-model="current.text" rows="7" class="input mt-0.5 w-full resize-y" />
            </label>
            <p v-if="draft.type === 'variable'" class="text-xs text-muted">
              {{ t('scripts.form.variablesHint') }}
              <span v-if="detected.length"> · {{ t('scripts.form.detected') }}: </span>
              <span v-for="v in detected" :key="v" class="chip chip-active ml-1">${{ v }}</span>
            </p>
          </template>
        </div>
      </div>

      <p v-if="errorKey" class="text-xs text-danger">{{ t(errorKey) }}</p>
      <div class="flex justify-end gap-2 pt-1">
        <button type="button" class="btn-ghost" @click="emit('close')">{{ t('common.cancel') }}</button>
        <button type="submit" class="btn-primary" :disabled="saving">{{ t('common.save') }}</button>
      </div>
    </form>
  </ModalDialog>
</template>

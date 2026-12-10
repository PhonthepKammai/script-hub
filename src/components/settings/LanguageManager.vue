<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Plus, Trash2 } from 'lucide-vue-next'
import { LANGUAGE_PRESETS } from '@/core/languages'
import { hasUiDictionary } from '@/i18n'
import { useLanguagesStore } from '@/stores/languages'
import { useUiStore } from '@/stores/ui'

interface LangInput { code: string; label: string; badge: string }
const { t } = useI18n()
const langs = useLanguagesStore()
const ui = useUiStore()
const form = reactive<LangInput>({ code: '', label: '', badge: '' })
const errorKey = ref<string | null>(null)
const presets = computed(() => LANGUAGE_PRESETS.filter((p) => !langs.byCode(p.code)))

async function submit(input: LangInput): Promise<void> {
  const err = await langs.add(input)
  if (err) { errorKey.value = err === 'invalid' ? 'settings.invalidCode' : 'settings.duplicateCode'; return }
  errorKey.value = null
  form.code = ''; form.label = ''; form.badge = ''
  ui.toast('toast.saved')
}
function remove(code: string): void {
  if (window.confirm(t('common.confirmDelete'))) void langs.remove(code)
}
</script>

<template>
  <div class="space-y-3">
    <p class="text-sm text-muted">{{ t('settings.languagesHint') }}</p>
    <ul class="divide-y divide-border rounded-lg border border-border">
      <li v-for="l in langs.all" :key="l.code" class="flex items-center gap-3 px-3 py-2">
        <span class="chip chip-active w-10 justify-center font-semibold">{{ l.badge }}</span>
        <span class="min-w-0 flex-1 truncate text-sm">{{ l.label }} <span class="text-muted">· {{ l.code }}</span></span>
        <span class="hidden text-xs text-muted sm:inline">
          {{ l.builtIn ? t('settings.builtIn') : hasUiDictionary(l.code) ? t('settings.uiReady') : t('settings.contentOnly') }}
        </span>
        <button
          type="button" role="switch" :aria-checked="l.enabled" :aria-label="l.label"
          class="t-snap relative h-5 w-9 shrink-0 rounded-full" :class="l.enabled ? 'bg-primary' : 'bg-border'"
          @click="langs.setEnabled(l.code, !l.enabled)"
        >
          <span class="t-snap absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white" :class="l.enabled ? 'translate-x-4' : ''" />
        </button>
        <button
          v-if="!l.builtIn" type="button" class="rounded p-1 hover:bg-danger/10 hover:text-danger"
          :aria-label="t('common.delete')" @click="remove(l.code)"
        >
          <Trash2 class="h-4 w-4" />
        </button>
        <span v-else class="w-6" />
      </li>
    </ul>

    <div v-if="presets.length" class="flex flex-wrap items-center gap-2">
      <span class="text-xs text-muted">{{ t('settings.presets') }}</span>
      <button
        v-for="p in presets" :key="p.code" type="button" class="chip press hover:border-primary hover:text-primary-strong"
        @click="submit({ code: p.code, label: p.label, badge: p.badge })"
      >
        <Plus class="mr-1 h-3 w-3" />{{ p.badge }} {{ p.label }}
      </button>
    </div>

    <form class="flex flex-wrap items-end gap-2" @submit.prevent="submit(form)">
      <label class="text-xs text-muted">{{ t('settings.code') }}
        <input v-model="form.code" class="input mt-0.5 w-24" placeholder="cn" maxlength="14" />
      </label>
      <label class="text-xs text-muted">{{ t('settings.label') }}
        <input v-model="form.label" class="input mt-0.5 w-32" placeholder="中文" />
      </label>
      <label class="text-xs text-muted">{{ t('settings.badge') }}
        <input v-model="form.badge" class="input mt-0.5 w-20" placeholder="CN" maxlength="4" />
      </label>
      <button type="submit" class="btn-primary flex items-center gap-1"><Plus class="h-4 w-4" />{{ t('settings.addLanguage') }}</button>
    </form>
    <p v-if="errorKey" class="text-xs text-danger">{{ t(errorKey) }}</p>
  </div>
</template>

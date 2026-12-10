<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Check, Eraser, GripVertical, Pencil, Trash2 } from 'lucide-vue-next'
import { copyText } from '@/services/clipboard'
import { buildChecklistText, extractVariables, interpolate, resolveVariant } from '@/services/scriptText'
import { useCategoriesStore } from '@/stores/categories'
import { useLanguagesStore } from '@/stores/languages'
import { useScriptsStore } from '@/stores/scripts'
import { useScriptSessionStore } from '@/stores/scriptSession'
import { useUiStore } from '@/stores/ui'
import type { Category, LangCode, Script } from '@/core/types'

const props = defineProps<{ script: Script }>()
defineEmits<{ edit: [script: Script] }>()

const { t } = useI18n()
const cats = useCategoriesStore()
const langs = useLanguagesStore()
const scripts = useScriptsStore()
const session = useScriptSessionStore()
const ui = useUiStore()

const state = computed(() => session.get(props.script.id))
const activeLang = computed<LangCode>(() => {
  if (state.value.lang) return state.value.lang
  const f = scripts.langFilter
  return f && f in props.script.variants ? f : props.script.defaultLang
})
const resolved = computed(() => resolveVariant(props.script, activeLang.value))
const checklist = computed(() => (resolved.value?.type === 'checklist' ? resolved.value.variant : null))
const variableText = computed(() => (resolved.value?.type === 'variable' ? resolved.value.variant.text : null))
const variables = computed(() => (variableText.value === null ? [] : extractVariables(variableText.value)))

const output = computed<string>(() => {
  const r = resolved.value
  if (!r) return ''
  switch (r.type) {
    case 'plain': return r.variant.text
    case 'checklist': return buildChecklistText(r.variant, state.value.checked)
    case 'variable': return interpolate(r.variant.text, state.value.vars)
  }
})

const cardLangs = computed(() => Object.keys(props.script.variants).filter((c) => langs.byCode(c)?.enabled))
const badge = (code: LangCode): string => langs.byCode(code)?.badge ?? code.toUpperCase()
const categories = computed(() =>
  props.script.categoryIds.map((id) => cats.items.find((c) => c.id === id)).filter((c): c is Category => c !== undefined))

const justCopied = ref(false)
let copiedTimer = 0
async function copy(): Promise<void> {
  const text = output.value
  if (!text) return
  justCopied.value = true // optimistic: feedback is instant
  window.clearTimeout(copiedTimer)
  copiedTimer = window.setTimeout(() => { justCopied.value = false }, 1200)
  if (!(await copyText(text))) { justCopied.value = false; ui.toast('toast.copyFailed', 'error') }
}
async function remove(): Promise<void> {
  if (!window.confirm(t('common.confirmDelete'))) return
  await scripts.remove(props.script.id)
  session.drop(props.script.id)
  ui.toast('toast.deleted')
}
function onVarInput(name: string, e: Event): void { session.setVar(props.script.id, name, (e.target as HTMLInputElement).value) }
</script>

<template>
  <article
    data-script-card role="button" tabindex="0"
    class="card-copy group relative animate-card-in p-3"
    :class="justCopied ? '!border-success/60' : ''"
    @click="copy" @keydown.enter.self.prevent="copy" @keydown.space.self.prevent="copy"
  >
    <header class="flex items-start gap-2">
      <button type="button" class="drag-handle no-copy -ml-1 mt-0.5 cursor-grab touch-none rounded p-0.5 text-muted hover:text-fg active:cursor-grabbing" :title="t('scripts.drag')" :aria-label="t('scripts.drag')" @click.stop>
        <GripVertical class="h-4 w-4" />
      </button>
      <div class="min-w-0 flex-1">
        <h3 class="truncate text-sm font-semibold">{{ script.title }}</h3>
        <div v-if="categories.length" class="mt-1 flex flex-wrap gap-1">
          <span v-for="c in categories" :key="c.id" class="chip !py-0 text-[11px] text-muted">{{ c.name }}</span>
        </div>
      </div>
      <div class="no-copy flex shrink-0 items-center gap-0.5" @click.stop>
        <div v-if="cardLangs.length > 1" class="mr-1 flex rounded-md border border-border p-0.5" role="group" :aria-label="t('scripts.language')">
          <button
            v-for="code in cardLangs" :key="code" type="button" class="t-snap rounded px-1.5 text-[11px] font-semibold"
            :class="resolved?.lang === code ? 'bg-primary text-primary-fg' : 'text-muted hover:text-fg'" @click="session.setLang(script.id, code)"
          >{{ badge(code) }}</button>
        </div>
        <button type="button" class="rounded p-1 text-muted hover:bg-surface-2 hover:text-fg" :aria-label="t('common.edit')" :title="t('common.edit')" @click="$emit('edit', script)"><Pencil class="h-3.5 w-3.5" /></button>
        <button type="button" class="rounded p-1 text-muted hover:bg-danger/10 hover:text-danger" :aria-label="t('common.delete')" :title="t('common.delete')" @click="remove"><Trash2 class="h-3.5 w-3.5" /></button>
      </div>
    </header>

    <!-- Checklist zone: distinct surface, click never copies -->
    <div v-if="checklist" class="zone-box no-copy mt-2 p-2" @click.stop>
      <div class="mb-1 flex items-center justify-between text-xs text-muted">
        <span>{{ state.checked.length }}/{{ checklist.items.length }}</span>
        <span class="flex gap-2">
          <button type="button" class="hover:text-primary-strong" @click="session.setAllChecked(script.id, checklist.items.length)">{{ t('scripts.selectAll') }}</button>
          <button type="button" class="hover:text-primary-strong" @click="session.clearChecked(script.id)">{{ t('scripts.clearSelection') }}</button>
        </span>
      </div>
      <div class="grid gap-x-3 gap-y-0.5" :class="checklist.items.length >= 5 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'">
        <label v-for="(item, i) in checklist.items" :key="item.id" class="flex cursor-pointer items-start gap-2 rounded px-1 py-1 text-sm hover:bg-primary/10">
          <input type="checkbox" class="mt-0.5 h-4 w-4 shrink-0 accent-orange-500" :checked="state.checked.includes(i)" @change="session.toggleChecked(script.id, i)" />
          <span class="min-w-0 break-words">{{ i + 1 }}. {{ item.text }}</span>
        </label>
      </div>
    </div>

    <!-- Variable zone -->
    <div v-else-if="variables.length" class="zone-box no-copy mt-2 p-2" @click.stop>
      <div class="grid gap-1.5 sm:grid-cols-2">
        <label v-for="name in variables" :key="name" class="min-w-0 text-xs text-muted">
          ${{ name }}
          <input class="input mt-0.5 w-full !py-1" :value="state.vars[name] ?? ''" @input="onVarInput(name, $event)" />
        </label>
      </div>
      <button type="button" class="mt-1.5 flex items-center gap-1 text-xs text-muted hover:text-primary-strong" @click="session.clearVars(script.id)">
        <Eraser class="h-3 w-3" />{{ t('scripts.clearInputs') }}
      </button>
    </div>

    <!-- Copy surface (live preview) -->
    <p class="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed" :class="output ? '' : 'text-muted'">{{ output || t('scripts.noText') }}</p>

    <Transition name="pop">
      <span v-if="justCopied" class="absolute right-2 top-2 flex animate-copied-pop items-center gap-1 rounded-full bg-success px-2 py-0.5 text-xs font-medium text-white shadow">
        <Check class="h-3 w-3" />{{ t('common.copied') }}
      </span>
    </Transition>
  </article>
</template>

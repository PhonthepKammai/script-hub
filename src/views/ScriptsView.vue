<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { FileText, Plus, Search, SearchX, X } from 'lucide-vue-next'
import EmptyState from '@/components/common/EmptyState.vue'
import ScriptCard from '@/components/scripts/ScriptCard.vue'
import ScriptForm from '@/components/scripts/ScriptForm.vue'
import { useReorderable, useSlashFocus } from '@/composables/useReorderable'
import { useCategoriesStore } from '@/stores/categories'
import { useLanguagesStore } from '@/stores/languages'
import { useScriptsStore } from '@/stores/scripts'
import { useScriptSessionStore } from '@/stores/scriptSession'
import type { Script } from '@/core/types'

const { t } = useI18n()
const scripts = useScriptsStore()
const cats = useCategoriesStore()
const langs = useLanguagesStore()
const session = useScriptSessionStore()

const categories = computed(() => cats.forScope('script'))
const formOpen = ref(false)
const editing = ref<Script | null>(null)
const searchEl = ref<HTMLInputElement | null>(null)
const listEl = ref<HTMLElement | null>(null)

function openForm(script: Script | null): void { editing.value = script; formOpen.value = true }

useReorderable(listEl, () => scripts.filtered, (next) => { void scripts.reorderSubset(next) }, { handle: '.drag-handle', draggable: '[data-script-card]' })

watch(() => scripts.langFilter, () => session.resetLangs())

useSlashFocus(searchEl, () => formOpen.value)
</script>

<template>
  <section class="space-y-3">
    <div class="flex flex-wrap items-center gap-2">
      <div class="relative min-w-[12rem] flex-1">
        <Search class="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          ref="searchEl" v-model="scripts.query" type="search" class="input w-full !pl-8 !pr-8" :placeholder="`${t('scripts.search')}  ( / )`"
          @keydown.esc="scripts.query = ''"
        />
        <button v-if="scripts.query" type="button" class="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-fg" :aria-label="t('scripts.clearSearch')" @click="scripts.query = ''; searchEl?.focus()">
          <X class="h-4 w-4" />
        </button>
      </div>
      <button type="button" class="btn-primary flex items-center gap-1.5" @click="openForm(null)"><Plus class="h-4 w-4" />{{ t('scripts.new') }}</button>
    </div>

    <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
      <div class="flex min-w-0 flex-wrap items-center gap-1.5">
        <button type="button" class="chip press" :class="scripts.categoryId === null ? 'chip-active' : 'text-muted hover:border-primary/40'" @click="scripts.categoryId = null">{{ t('common.all') }}</button>
        <button
          v-for="c in categories" :key="c.id" type="button" class="chip press" :class="scripts.categoryId === c.id ? 'chip-active' : 'text-muted hover:border-primary/40'"
          @click="scripts.categoryId = c.id"
        >{{ c.name }}</button>
      </div>
      <div v-if="langs.enabled.length > 1" class="flex items-center gap-1.5">
        <button type="button" class="chip press" :class="scripts.langFilter === null ? 'chip-active' : 'text-muted'" @click="scripts.langFilter = null">{{ t('common.all') }}</button>
        <button
          v-for="l in langs.enabled" :key="l.code" type="button" class="chip press font-semibold" :class="scripts.langFilter === l.code ? 'chip-active' : 'text-muted hover:border-primary/40'"
          :title="l.label" @click="scripts.langFilter = l.code"
        >{{ l.badge }}</button>
      </div>
    </div>

    <EmptyState v-if="scripts.items.length === 0" :icon="FileText" :title="t('empty.scripts')" :hint="t('empty.scriptsHint')">
      <button type="button" class="btn-primary mt-2 flex items-center gap-1.5" @click="openForm(null)"><Plus class="h-4 w-4" />{{ t('scripts.new') }}</button>
    </EmptyState>
    <EmptyState v-else-if="scripts.filtered.length === 0" :icon="SearchX" :title="t('scripts.noResults')" :hint="t('scripts.noResultsHint')">
      <button type="button" class="btn-primary mt-2" @click="scripts.clearFilters()">{{ t('scripts.clearFilters') }}</button>
    </EmptyState>
    <div v-else ref="listEl" class="grid items-start gap-3 md:grid-cols-2 xl:grid-cols-3">
      <ScriptCard v-for="s in scripts.filtered" :key="s.id" :script="s" @edit="openForm" />
    </div>

    <ScriptForm :open="formOpen" :script="editing" @close="formOpen = false" />
  </section>
</template>

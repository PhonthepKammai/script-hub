<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { hasUiDictionary, setUiLocale } from '@/i18n'
import { useLanguagesStore } from '@/stores/languages'

const { t, locale } = useI18n()
const langs = useLanguagesStore()
// Only languages that are enabled AND have a UI dictionary can drive the interface.
const options = computed(() => langs.enabled.filter((l) => hasUiDictionary(l.code)))
</script>

<template>
  <div v-if="options.length > 1" class="flex rounded-lg border border-border p-0.5" role="group" :aria-label="t('header.uiLanguage')">
    <button
      v-for="l in options" :key="l.code" type="button" :title="l.label"
      class="t-snap rounded-md px-2 py-1 text-xs font-semibold"
      :class="locale === l.code ? 'bg-primary text-primary-fg' : 'text-muted hover:text-fg'"
      :aria-pressed="locale === l.code" @click="setUiLocale(l.code)"
    >
      {{ l.badge }}
    </button>
  </div>
</template>

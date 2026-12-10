<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import LanguageManager from '@/components/settings/LanguageManager.vue'
import CategoryManager from '@/components/settings/CategoryManager.vue'
import BackupPanel from '@/components/settings/BackupPanel.vue'
import { useUiStore } from '@/stores/ui'

const { t } = useI18n()
const ui = useUiStore()
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-4">
    <section class="card-section">
      <h2 class="mb-3 font-semibold">{{ t('settings.appearance') }}</h2>
      <label class="flex items-center justify-between text-sm">
        {{ t('settings.darkMode') }}
        <button
          type="button" role="switch" :aria-checked="ui.theme === 'dark'" class="t-snap relative h-5 w-9 rounded-full"
          :class="ui.theme === 'dark' ? 'bg-primary' : 'bg-border'" @click="ui.toggleTheme()"
        >
          <span class="t-snap absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white" :class="ui.theme === 'dark' ? 'translate-x-4' : ''" />
        </button>
      </label>
    </section>
    <section class="card-section"><h2 class="mb-3 font-semibold">{{ t('settings.languages') }}</h2><LanguageManager /></section>
    <section class="card-section"><h2 class="mb-3 font-semibold">{{ t('settings.categories') }}</h2><CategoryManager /></section>
    <section class="card-section"><h2 class="mb-3 font-semibold">{{ t('settings.backup') }}</h2><BackupPanel /></section>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Moon, Sun } from 'lucide-vue-next'
import { useUiStore } from '@/stores/ui'

const { t } = useI18n()
const ui = useUiStore()
</script>

<template>
  <button
    type="button" :aria-label="t('header.theme')" :title="t('header.theme')"
    class="press rounded-lg border border-border p-2 hover:border-primary/40 hover:text-primary-strong" @click="ui.toggleTheme()"
  >
    <Sun v-if="ui.theme === 'dark'" class="h-4 w-4" />
    <Moon v-else class="h-4 w-4" />
  </button>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterView } from 'vue-router'
import { useI18n } from 'vue-i18n'
import AppHeader from '@/components/layout/AppHeader.vue'
import NotepadDrawer from '@/components/notepad/NotepadDrawer.vue'
import ToastHost from '@/components/common/ToastHost.vue'
import { setUiLocale } from '@/i18n'
import { useLanguagesStore } from '@/stores/languages'
import { useCategoriesStore } from '@/stores/categories'
import { useNotesStore } from '@/stores/notes'
import { useScriptsStore } from '@/stores/scripts'
import { useImagesStore } from '@/stores/images'

const { t, locale } = useI18n()
const langs = useLanguagesStore()
const cats = useCategoriesStore()
const notes = useNotesStore()
const scripts = useScriptsStore()
const images = useImagesStore()
const reload = (): void => window.location.reload()
const ready = ref(false)
const failed = ref(false)

onMounted(async () => {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') void notes.flush() })
  window.addEventListener('pagehide', () => { void notes.flush() })
  try {
    await Promise.all([langs.load(), cats.load(), notes.load(), scripts.load(), images.load()])
    await setUiLocale(locale.value) // loads a lazy dictionary (e.g. cn) if the saved locale needs one
  } catch (err) {
    console.error('App startup load failed:', err)
    failed.value = true
  } finally {
    ready.value = true
  }
})
</script>

<template>
  <div class="min-h-dvh bg-bg text-fg">
    <AppHeader />
    <main class="mx-auto w-full max-w-6xl px-3 py-4 sm:px-4">
      <div v-if="!ready" class="space-y-3" aria-busy="true">
        <div v-for="n in 3" :key="n" class="h-24 animate-skeleton rounded-xl bg-surface-2" />
      </div>
      <div v-else-if="failed" class="mx-auto max-w-sm rounded-xl border border-border bg-surface p-6 text-center">
        <p class="mb-3 text-sm">{{ t('common.error') }}</p>
        <button type="button" class="btn-primary" @click="reload">{{ t('common.retry') }}</button>
      </div>
      <RouterView v-else v-slot="{ Component }">
        <Transition name="fade" mode="out-in"><component :is="Component" /></Transition>
      </RouterView>
    </main>
    <NotepadDrawer />
    <ToastHost />
  </div>
</template>

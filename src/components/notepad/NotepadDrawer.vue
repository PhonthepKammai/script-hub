<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Maximize2, X } from 'lucide-vue-next'
import NotepadPanel from './NotepadPanel.vue'
import { useUiStore } from '@/stores/ui'

const { t } = useI18n()
const ui = useUiStore()
const route = useRoute()

function onKey(e: KeyboardEvent): void { if (e.key === 'Escape' && ui.drawerOpen) ui.closeDrawer() }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
watch(() => route.path, () => ui.closeDrawer())
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="ui.drawerOpen" class="fixed inset-0 z-40 bg-black/30" @click="ui.closeDrawer()" />
    </Transition>
    <Transition name="slide-right">
      <aside
        v-if="ui.drawerOpen" role="dialog" aria-modal="true" :aria-label="t('header.notes')"
        class="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border bg-surface shadow-xl"
      >
        <div class="flex items-center justify-between border-b border-border px-3 py-2">
          <h2 class="text-sm font-semibold">{{ t('header.notes') }}</h2>
          <div class="flex items-center gap-1">
            <RouterLink to="/notes" :title="t('notes.openFull')" class="rounded-lg p-1.5 hover:bg-surface-2" @click="ui.closeDrawer()">
              <Maximize2 class="h-4 w-4" />
            </RouterLink>
            <button type="button" :aria-label="t('common.close')" class="rounded-lg p-1.5 hover:bg-surface-2" @click="ui.closeDrawer()">
              <X class="h-4 w-4" />
            </button>
          </div>
        </div>
        <NotepadPanel class="min-h-0 flex-1 p-3" />
      </aside>
    </Transition>
  </Teleport>
</template>

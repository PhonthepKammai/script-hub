<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { X } from 'lucide-vue-next'

const props = defineProps<{ open: boolean; title: string }>()
const emit = defineEmits<{ close: [] }>()
const { t } = useI18n()

function onKey(e: KeyboardEvent): void { if (e.key === 'Escape') emit('close') }
watch(() => props.open, (open) => {
  if (open) window.addEventListener('keydown', onKey)
  else window.removeEventListener('keydown', onKey)
}, { immediate: true })
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Teleport to="body">
    <Transition name="fade"><div v-if="open" class="fixed inset-0 z-[55] bg-black/40" /></Transition>
    <Transition name="pop">
      <div v-if="open" class="fixed inset-0 z-[56] flex items-start justify-center overflow-y-auto p-3 sm:items-center" role="dialog" aria-modal="true" :aria-label="title">
        <div class="w-full max-w-xl rounded-xl border border-border bg-surface shadow-xl">
          <div class="flex items-center justify-between border-b border-border px-4 py-2.5">
            <h2 class="font-semibold">{{ title }}</h2>
            <button type="button" class="rounded-lg p-1.5 hover:bg-surface-2" :aria-label="t('common.close')" @click="emit('close')"><X class="h-4 w-4" /></button>
          </div>
          <div class="p-4"><slot /></div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

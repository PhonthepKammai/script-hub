<script setup lang="ts">
import { AlertCircle, Check } from 'lucide-vue-next'
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()
</script>

<template>
  <div class="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-3" role="status" aria-live="polite">
    <TransitionGroup name="pop" tag="div" class="flex flex-col items-center gap-2">
      <div
        v-for="toast in ui.toasts" :key="toast.id"
        class="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm shadow-lg"
      >
        <Check v-if="toast.kind === 'success'" class="h-4 w-4 text-success" />
        <AlertCircle v-else class="h-4 w-4 text-danger" />
        <span>{{ toast.message }}</span>
      </div>
    </TransitionGroup>
  </div>
</template>

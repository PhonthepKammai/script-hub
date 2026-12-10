<script setup lang="ts">
import type { Component } from 'vue'
defineProps<{ icon: Component; title: string; hint?: string }>()
</script>

<template>
  <div class="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-surface px-4 py-16 text-center">
    <component :is="icon" class="h-10 w-10 text-primary" />
    <p class="font-medium">{{ title }}</p>
    <p v-if="hint" class="text-sm text-muted">{{ hint }}</p>
    <slot />
  </div>
</template>

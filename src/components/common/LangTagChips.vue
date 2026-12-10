<script setup lang="ts">
import { useLanguagesStore } from '@/stores/languages'

const props = defineProps<{ modelValue: string[] }>()
const emit = defineEmits<{ 'update:modelValue': [codes: string[]] }>()
const langs = useLanguagesStore()
const toggle = (code: string): void =>
  emit('update:modelValue', props.modelValue.includes(code) ? props.modelValue.filter((c) => c !== code) : [...props.modelValue, code])
</script>

<template>
  <div class="flex flex-wrap gap-1.5">
    <button
      v-for="l in langs.enabled" :key="l.code" type="button" class="chip press font-semibold" :title="l.label"
      :class="modelValue.includes(l.code) ? 'chip-active' : 'text-muted hover:border-primary/40'" :aria-pressed="modelValue.includes(l.code)" @click="toggle(l.code)"
    >{{ l.badge }}</button>
  </div>
</template>

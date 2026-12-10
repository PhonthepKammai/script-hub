<script setup lang="ts">
import { ref, watch } from 'vue'
import { getThumbUrl } from '@/services/imageUrls'

const props = defineProps<{ id: string; alt: string }>()
const src = ref<string | null>(null)

watch(() => props.id, async (id) => {
  src.value = null
  const url = await getThumbUrl(id)
  if (props.id === id) src.value = url
}, { immediate: true })
</script>

<template>
  <img v-if="src" :src="src" :alt="alt" draggable="false" decoding="async" />
  <div v-else class="h-full w-full animate-skeleton bg-surface-2" aria-hidden="true" />
</template>

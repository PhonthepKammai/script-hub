<script setup lang="ts">
import type { Component } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { FileText, Image as ImageIcon, NotebookPen, PanelRightOpen, Settings } from 'lucide-vue-next'
import LanguageSwitcher from './LanguageSwitcher.vue'
import ThemeToggle from './ThemeToggle.vue'
import { useUiStore } from '@/stores/ui'

interface NavItem { to: string; key: string; icon: Component }
const nav: NavItem[] = [
  { to: '/', key: 'nav.scripts', icon: FileText },
  { to: '/images', key: 'nav.images', icon: ImageIcon },
  { to: '/notes', key: 'nav.notes', icon: NotebookPen },
  { to: '/settings', key: 'nav.settings', icon: Settings },
]
const { t } = useI18n()
const route = useRoute()
const ui = useUiStore()
</script>

<template>
  <header class="sticky top-0 z-30 border-b border-border bg-bg/90 backdrop-blur">
    <div class="mx-auto flex h-14 max-w-6xl items-center gap-2 px-3 sm:px-4">
      <span class="hidden truncate text-base font-semibold text-primary-strong lg:block">{{ t('app.name') }}</span>
      <nav class="flex min-w-0 flex-1 items-center gap-1" aria-label="Main">
        <RouterLink
          v-for="item in nav" :key="item.to" :to="item.to" :title="t(item.key)"
          class="t-snap flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-muted hover:bg-surface-2 hover:text-fg"
          active-class="!bg-primary/10 !text-primary-strong font-medium" exact-active-class=""
        >
          <component :is="item.icon" class="h-4 w-4 shrink-0" />
          <span class="hidden md:inline">{{ t(item.key) }}</span>
        </RouterLink>
      </nav>
      <LanguageSwitcher />
      <button
        v-if="route.path !== '/notes'" type="button" :aria-label="t('header.notes')" :title="t('header.notes')"
        class="press rounded-lg border border-border p-2 hover:border-primary/40 hover:text-primary-strong" @click="ui.openDrawer()"
      >
        <PanelRightOpen class="h-4 w-4" />
      </button>
      <ThemeToggle />
    </div>
  </header>
</template>

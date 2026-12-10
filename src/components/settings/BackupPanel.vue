<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Download, Upload } from 'lucide-vue-next'
import { buildBackup, downloadBackup, parseBackupFile, restoreBackup, type ImportMode } from '@/services/backup'
import { useUiStore } from '@/stores/ui'
import { useLanguagesStore } from '@/stores/languages'
import { useCategoriesStore } from '@/stores/categories'
import { useNotesStore } from '@/stores/notes'
import { useScriptsStore } from '@/stores/scripts'
import { useImagesStore } from '@/stores/images'

const { t } = useI18n()
const ui = useUiStore()
const langs = useLanguagesStore()
const cats = useCategoriesStore()
const notes = useNotesStore()
const scripts = useScriptsStore()
const images = useImagesStore()
const mode = ref<ImportMode>('merge')
const busy = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

async function doExport(): Promise<void> {
  busy.value = true
  try { downloadBackup(await buildBackup()); ui.toast('toast.exported') }
  catch { ui.toast('common.error', 'error') }
  finally { busy.value = false }
}
async function onFile(e: Event): Promise<void> {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = '' // allow re-importing the same file
  if (!file) return
  if (mode.value === 'replace' && !window.confirm(t('settings.confirmReplace'))) return
  busy.value = true
  try {
    await restoreBackup(await parseBackupFile(file), mode.value)
    await Promise.all([langs.load(), cats.load(), notes.load(), scripts.load(), images.load()])
    ui.toast('toast.imported')
  } catch {
    ui.toast('toast.importFailed', 'error')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="space-y-3">
    <p class="text-sm text-muted">{{ t('settings.backupHint') }}</p>
    <div class="flex flex-wrap items-center gap-2">
      <button type="button" class="btn-primary flex items-center gap-1.5" :disabled="busy" @click="doExport">
        <Download class="h-4 w-4" />{{ t('settings.export') }}
      </button>
      <button type="button" class="btn-ghost flex items-center gap-1.5" :disabled="busy" @click="fileInput?.click()">
        <Upload class="h-4 w-4" />{{ t('settings.import') }}
      </button>
      <input ref="fileInput" type="file" accept="application/json,.json" class="hidden" @change="onFile" />
      <label class="flex items-center gap-1.5 text-sm text-muted">{{ t('settings.mode') }}
        <select v-model="mode" class="input">
          <option value="merge">{{ t('settings.merge') }}</option>
          <option value="replace">{{ t('settings.replace') }}</option>
        </select>
      </label>
    </div>
  </div>
</template>

import { useI18n } from 'vue-i18n'
import { copyImage } from '@/services/clipboard'
import { fileNameFor } from '@/services/imageProcessing'
import { useImagesStore } from '@/stores/images'
import { useUiStore } from '@/stores/ui'

export function useImageActions() {
  const images = useImagesStore()
  const ui = useUiStore()
  const { t } = useI18n()

  /** Call synchronously from a click handler (Safari clipboard gesture rule). */
  const copy = (id: string): Promise<boolean> => copyImage(images.loadBlob(id))

  async function download(id: string): Promise<void> {
    const meta = images.find(id)
    if (!meta) return
    try {
      const url = URL.createObjectURL(await images.loadBlob(id))
      const a = document.createElement('a')
      a.href = url
      a.download = fileNameFor(meta.title, meta.mime)
      a.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch {
      ui.toast('common.error', 'error')
    }
  }
  async function remove(id: string): Promise<boolean> {
    if (!window.confirm(t('common.confirmDelete'))) return false
    await images.remove(id)
    ui.toast('toast.deleted')
    return true
  }
  return { copy, download, remove }
}

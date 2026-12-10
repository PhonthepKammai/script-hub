import { computed, onBeforeUnmount, onMounted, type Ref } from 'vue'
import { insertNodeAt, removeNode, useSortable } from '@vueuse/integrations/useSortable'
import type { SortableEvent } from 'sortablejs'

/**
 * Drag-and-drop reordering with Vue as the source of truth: SortableJS's DOM move is undone and
 * `onReorder` receives the new array, so keyed v-for re-renders cleanly.
 */
export function useReorderable<T>(
  el: Ref<HTMLElement | null>, getItems: () => readonly T[], onReorder: (next: T[]) => void,
  selectors: { handle: string; draggable: string },
): void {
  function onUpdate(e: SortableEvent): void {
    const from = e.oldIndex
    const to = e.newIndex
    if (from === undefined || to === undefined || from === to) return
    removeNode(e.item)
    insertNodeAt(e.from, e.item, from)
    const next = [...getItems()]
    const [moved] = next.splice(from, 1)
    if (moved === undefined) return
    next.splice(to, 0, moved)
    onReorder(next)
  }
  useSortable(el, computed(() => [...getItems()]), {
    watchElement: true, animation: 150, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', ghostClass: 'opacity-40', onUpdate, ...selectors,
  })
}

/** "/" focuses the given search input unless you're typing somewhere or a dialog is open. */
export function useSlashFocus(target: Ref<HTMLInputElement | null>, isBlocked: () => boolean): void {
  function onKey(e: KeyboardEvent): void {
    const el = e.target as HTMLElement | null
    const typing = !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)
    if (e.key === '/' && !typing && !isBlocked()) { e.preventDefault(); target.value?.focus() }
  }
  onMounted(() => window.addEventListener('keydown', onKey))
  onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
}

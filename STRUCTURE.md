src/
├─ core/            types.ts, languages.ts, (later) script-types registry, constants
├─ db/              database.ts (Dexie), repositories/ (scripts, images, categories, notes, languages)
├─ services/        scriptText.ts (checklist builder, $var parser), clipboard.ts, backup.ts, imageProcessing.ts
├─ stores/          languages, categories, scripts, images, notes, ui (theme, drawer, toasts)
├─ composables/     useCopy, useSortable, useTheme, useHotkeys
├─ i18n/            index.ts + messages/{en,th}.ts (+ cn.ts later)
├─ components/      ui/ (shadcn-vue), layout/, scripts/, gallery/, notepad/, common/
├─ views/           ScriptsView, ImagesView, NotesView, SettingsView
├─ router/          index.ts
├─ styles/          main.css (tokens + motion)
└─ main.ts, App.vue
Rule: views/components -> stores -> services -> db/core. Never upward; core imports nothing.

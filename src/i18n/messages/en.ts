const en = {
  app: { name: 'Script Hub' },
  nav: { scripts: 'Scripts', images: 'Images', notes: 'Notes', settings: 'Settings' },
  header: { notes: 'Quick notes', theme: 'Toggle dark mode', uiLanguage: 'Interface language' },
  common: {
    search: 'Search', clear: 'Clear', copy: 'Copy', copied: 'Copied', save: 'Save', cancel: 'Cancel',
    edit: 'Edit', delete: 'Delete', rename: 'Rename', add: 'Add', all: 'All', close: 'Close',
    confirmDelete: 'Delete this item?', loading: 'Loading…', error: 'Something went wrong', retry: 'Retry',
  },
  toast: {
    copied: 'Copied to clipboard', imageCopied: 'Image copied', saved: 'Saved', deleted: 'Deleted', copyFailed: 'Copy failed',
    exported: 'Backup downloaded', imported: 'Backup imported', importFailed: 'Invalid or unreadable backup file',
  },
  empty: { scripts: 'No scripts yet', scriptsHint: 'Create your first reply script to copy it in one click.', images: 'No images yet', imagesHint: 'Upload your first reference image, then click it to copy it into chat.' },
  notes: {
    title: 'Notes', newTab: 'New note', untitled: 'Note', placeholder: 'Jot down customer details…',
    deleteTab: 'Delete note', confirmDelete: 'Delete this note tab?', openFull: 'Open full page',
  },
  scripts: {
    new: 'New script', edit: 'Edit script', search: 'Search scripts…', clearSearch: 'Clear search',
    noResults: 'No matching scripts', noResultsHint: 'Try another keyword or clear the filters.', clearFilters: 'Clear filters',
    language: 'Language', drag: 'Drag to reorder', selectAll: 'Select all', clearSelection: 'Clear selection',
    clearInputs: 'Clear inputs', noText: '(No text in this language)',
    form: {
      title: 'Title', type: 'Type', typePlain: 'Plain text', typeChecklist: 'Checklist', typeVariable: 'Variables',
      typeLocked: 'Type cannot be changed after creation', categories: 'Categories', newCategory: 'New category',
      header: 'Header', items: 'Items (one per line, numbering is automatic)', footer: 'Footer', text: 'Text',
      variablesHint: 'Use $name for placeholders, e.g. $price', detected: 'Detected', defaultLang: 'Default language',
      errTitle: 'Title is required', errContent: 'Add content in at least one language',
    },
  },
  images: {
    upload: 'Upload', uploadTitle: 'Upload images', edit: 'Edit image', search: 'Search images by title…',
    noResults: 'No matching images', noResultsHint: 'Try another title or clear the filters.',
    dropHint: 'Click, drop or paste images here', dropHere: 'Drop images to upload',
    title: 'Title', categories: 'Categories', languageTags: 'Language tags', copy: 'Copy image', expand: 'View full size',
    download: 'Download', prev: 'Previous image', next: 'Next image', drag: 'Drag to reorder', renameHint: 'double-click to rename',
    errTitle: 'Title is required', loadFailed: 'Could not load this image',
    rejected: 'Some files were skipped (unsupported type or over 15 MB)', someFailed: 'Some images could not be read',
  },
  settings: {
    appearance: 'Appearance', darkMode: 'Dark mode',
    languages: 'Languages', languagesHint: 'Languages available for scripts and images. Interface language also needs a dictionary file.',
    addLanguage: 'Add language', code: 'Code', label: 'Name', badge: 'Badge', presets: 'Quick add',
    builtIn: 'Built-in', uiReady: 'UI ready', contentOnly: 'Content only',
    invalidCode: 'Use 2–8 lowercase letters (e.g. cn, pt-br)', duplicateCode: 'This code already exists',
    categories: 'Categories', scriptCategories: 'Script categories', imageCategories: 'Image categories', newCategory: 'New category',
    backup: 'Backup & restore', backupHint: 'Everything (scripts, images, notes, categories, languages) as one JSON file.',
    export: 'Export JSON', import: 'Import JSON', mode: 'Import mode',
    merge: 'Merge (keep existing)', replace: 'Replace everything', confirmReplace: 'This replaces ALL current data. Continue?',
  },
}

export default en
export type MessageSchema = typeof en

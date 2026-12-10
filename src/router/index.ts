import { createRouter, createWebHashHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHashHistory(), // works on any static host / file server
  routes: [
    { path: '/', name: 'scripts', component: () => import('@/views/ScriptsView.vue') },
    { path: '/images', name: 'images', component: () => import('@/views/ImagesView.vue') },
    { path: '/notes', name: 'notes', component: () => import('@/views/NotesView.vue') },
    { path: '/settings', name: 'settings', component: () => import('@/views/SettingsView.vue') },
  ],
})

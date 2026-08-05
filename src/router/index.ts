import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'list',
      component: () => import('@/views/ListPage.vue')
    },
    {
      path: '/edit/:id',
      name: 'edit',
      component: () => import('@/views/EditPage.vue')
    },
    {
      path: '/category',
      name: 'category',
      component: () => import('@/views/CategoryPage.vue')
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('@/views/SettingsPage.vue')
    },
    {
      path: '/trash',
      name: 'trash',
      component: () => import('@/views/TrashPage.vue')
    },
    {
      path: '/float/:id',
      name: 'float',
      component: () => import('@/views/FloatPage.vue')
    }
  ]
})

export default router

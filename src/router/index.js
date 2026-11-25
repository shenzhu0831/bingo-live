import { createRouter, createWebHistory } from 'vue-router'
import PlayerApp from '../components/player/PlayerApp.vue'
import AdminApp from '../components/admin/AdminApp.vue'
import AdminGate from '../components/admin/AdminGate.vue'
import { isAdminAuthed } from '../composables/useAdminAuth.js'

const routes = [
  { path: '/', name: 'player', component: PlayerApp },
  { path: '/admin', name: 'admin', component: AdminApp, meta: { requiresAdmin: true } },
  { path: '/admin/login', name: 'adminLogin', component: AdminGate },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// 前端路由守衛：未通過管理金鑰驗證者導向登入頁。
// （後端 /admin 連線驗證為待完成，見 docs/requirements.md FR-1）
router.beforeEach((to) => {
  if (to.meta.requiresAdmin && !isAdminAuthed()) {
    return { name: 'adminLogin' }
  }
  return true
})

export default router

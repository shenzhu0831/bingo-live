import { ref } from 'vue'

// ⚠️ 本版僅為「前端路由守衛」：金鑰比對在瀏覽器端進行，EXPECTED_KEY 會被打包進前端 JS，
// 無法真正防止有心人直接連 /admin socket 繞過。後端 /admin 連線驗證為待完成項目
// （見 docs/requirements.md FR-1 與 §8）。
const STORAGE_KEY = 'bingo_admin_authed'
const EXPECTED_KEY = import.meta.env.VITE_ADMIN_KEY || 'bingo-admin'

const readStoredAuth = () => {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

const authed = ref(readStoredAuth())

/** 供路由守衛直接查詢是否已通過前端驗證。 */
export const isAdminAuthed = () => authed.value

export const useAdminAuth = () => {
  const login = (key) => {
    if (key !== EXPECTED_KEY) {
      return false
    }
    authed.value = true
    try {
      sessionStorage.setItem(STORAGE_KEY, '1')
    } catch {
      // 無 sessionStorage（如無痕視窗）時僅保留記憶體狀態
    }
    return true
  }

  const logout = () => {
    authed.value = false
    try {
      sessionStorage.removeItem(STORAGE_KEY)
    } catch {
      // 忽略
    }
  }

  return { authed, login, logout }
}

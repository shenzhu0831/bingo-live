<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminAuth } from '../../composables/useAdminAuth.js'

const router = useRouter()
const { login } = useAdminAuth()

const key = ref('')
const error = ref('')

const handleSubmit = () => {
  if (login(key.value)) {
    error.value = ''
    router.replace({ name: 'admin' })
    return
  }
  error.value = '管理金鑰錯誤'
}
</script>

<template>
  <div
    class="fixed inset-0 flex items-center justify-center bg-[#f4f5f7] px-4 text-[#1c2430]"
    style="image-rendering: auto; -webkit-font-smoothing: antialiased; font-family: 'Noto Sans TC', system-ui, -apple-system, 'Segoe UI', sans-serif"
  >
    <section class="flex w-full max-w-sm flex-col gap-5 rounded-2xl border border-[#e2e5ea] bg-white p-8 shadow-sm">
      <h1 class="text-center text-lg font-bold">
        管理員登入
      </h1>
      <p class="text-center text-sm text-[#6b7280]">
        請輸入管理金鑰以進入後台
      </p>

      <label class="flex flex-col gap-2">
        <span class="text-sm font-medium">管理金鑰</span>
        <input
          v-model="key"
          type="password"
          class="rounded-xl border border-[#e2e5ea] px-3 py-3 text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e63946]"
          aria-label="管理金鑰"
          tabindex="0"
          @keydown.enter="handleSubmit"
        >
      </label>

      <p
        v-if="error"
        class="text-center text-sm text-[#e63946]"
        role="alert"
      >
        {{ error }}
      </p>

      <button
        type="button"
        class="rounded-xl bg-[#e63946] px-6 py-3 font-medium text-white shadow-sm transition hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e63946]"
        tabindex="0"
        @click="handleSubmit"
      >
        進入後台
      </button>

      <p class="text-center text-xs text-[#9aa0aa]">
        注意：本版為前端守衛，後端連線驗證尚待完成
      </p>
    </section>
  </div>
</template>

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
  error.value = '管理金鑰錯誤，請再試一次'
}
</script>

<template>
  <div class="adm-page flex items-center justify-center px-4 py-6">
    <section class="adm-panel flex w-full max-w-[400px] flex-col gap-[18px] rounded-[22px] px-7 pb-6 pt-8">
      <div class="flex items-center gap-2.5">
        <span
          class="flex h-[34px] w-[34px] items-center justify-center rounded-[10px] bg-adm-brand text-[15px] font-black text-white"
          aria-hidden="true"
        >B</span>
        <span class="text-[15px] font-bold">賓果管理後台</span>
      </div>

      <div>
        <h1 class="m-0 text-2xl font-bold">
          管理員登入
        </h1>
        <p class="mt-2 text-sm text-adm-muted">
          輸入管理金鑰後即可開場與抽號
        </p>
      </div>

      <form
        class="flex flex-col gap-[18px]"
        @submit.prevent="handleSubmit"
      >
        <div class="flex flex-col gap-2">
          <label
            for="admin-key"
            class="text-sm font-medium"
          >管理金鑰</label>
          <input
            id="admin-key"
            v-model="key"
            type="password"
            autocomplete="current-password"
            class="adm-input"
            :class="{ 'adm-input--invalid': error }"
            :aria-invalid="Boolean(error) || undefined"
            :aria-describedby="error ? 'admin-key-error' : undefined"
          >
          <p
            v-if="error"
            id="admin-key-error"
            class="m-0 text-[13px] text-adm-brand-hover"
            role="alert"
          >
            {{ error }}
          </p>
        </div>

        <button
          type="submit"
          class="adm-btn adm-focus w-full"
        >
          進入後台
        </button>
      </form>

      <p class="m-0 rounded-[10px] bg-adm-warn-soft px-3 py-2.5 text-[13px] leading-relaxed text-adm-warn-text">
        目前為前端金鑰守衛，後端 /admin 連線驗證尚未完成。
      </p>
    </section>
  </div>
</template>

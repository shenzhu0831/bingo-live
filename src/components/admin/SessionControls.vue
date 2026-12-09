<script setup>
import { ref } from 'vue'

// 場次控制：結束並重設場次（會清空資料，需再按一次確認）。
const emit = defineEmits(['reset'])

const isConfirming = ref(false)

const handleAskReset = () => {
  isConfirming.value = true
}

const handleCancelReset = () => {
  isConfirming.value = false
}

const handleConfirmReset = () => {
  isConfirming.value = false
  emit('reset')
}
</script>

<template>
  <section
    class="adm-panel flex flex-col gap-3 px-6 py-5"
    aria-label="場次控制"
  >
    <h2 class="m-0 text-[15px] font-bold">
      場次控制
    </h2>

    <button
      v-if="!isConfirming"
      type="button"
      class="adm-btn adm-btn--danger adm-focus w-full"
      @click="handleAskReset"
    >
      結束並重設場次
    </button>

    <div
      v-else
      class="flex flex-col gap-2.5 rounded-xl bg-adm-brand-soft p-3"
      role="alertdialog"
      aria-labelledby="reset-confirm-text"
    >
      <p
        id="reset-confirm-text"
        class="m-0 text-sm font-bold text-adm-brand-text"
      >
        確定要重設嗎？目前的開獎與勝負會全部清除。
      </p>
      <div class="grid grid-cols-2 gap-2">
        <button
          type="button"
          class="adm-btn adm-btn--ghost adm-focus py-2.5"
          @click="handleCancelReset"
        >
          取消
        </button>
        <button
          type="button"
          class="adm-btn adm-focus py-2.5"
          @click="handleConfirmReset"
        >
          確定重設
        </button>
      </div>
    </div>

    <p class="m-0 text-[13px] leading-relaxed text-adm-muted">
      會清除所有標記、開獎紀錄與勝負，回到「等待中」。
    </p>
  </section>
</template>

<script setup>
import ProgressBar from './ProgressBar.vue'

// 等待中：玩家填卡進度＋開始抽號。
defineProps({
  submittedCount: { type: Number, default: 0 },
  playerCount: { type: Number, default: 0 },
})

defineEmits(['start'])
</script>

<template>
  <section class="adm-panel flex flex-wrap items-center justify-between gap-5 p-6">
    <div class="flex min-w-[240px] flex-1 flex-col gap-2">
      <span class="text-sm text-adm-muted">玩家填卡中</span>
      <span class="text-[28px] font-black">
        {{ submittedCount }}
        <span class="text-base font-medium text-adm-muted">/ {{ playerCount }} 人已填好卡</span>
      </span>
      <ProgressBar
        class="max-w-[280px]"
        :value="submittedCount"
        :max="playerCount"
        label="填卡進度"
        tone="ok"
      />
    </div>

    <div class="flex min-w-[240px] flex-col gap-2">
      <button
        type="button"
        class="adm-btn adm-focus min-h-[60px] text-lg"
        :disabled="submittedCount === 0"
        @click="$emit('start')"
      >
        開始抽號
      </button>
      <p class="m-0 text-[13px] text-adm-muted">
        {{ submittedCount === 0 ? '至少要有 1 人填好卡才能開始' : '開始後所有玩家卡片鎖定；未填卡者不能參加' }}
      </p>
    </div>
  </section>
</template>

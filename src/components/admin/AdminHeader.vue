<script setup>
import { computed } from 'vue'
import { SESSION_STATUS } from '../../constants/socketEvents.js'

// 後台頂部：品牌、場次狀態膠囊、連線狀態、登出。
const props = defineProps({
  status: { type: String, default: null },
  statusLabel: { type: String, required: true },
  connected: { type: Boolean, default: false },
})

defineEmits(['logout'])

// status 為 null 代表尚未開場。
const PILL_TONE = {
  idle: { pill: 'border border-solid border-adm-strong bg-white text-[#3b4452]', dot: 'bg-[#9aa0aa]' },
  [SESSION_STATUS.WAITING]: { pill: 'bg-[#eef0f4] text-[#3b4452]', dot: 'bg-[#8b93a1]' },
  [SESSION_STATUS.DRAWING]: { pill: 'bg-adm-ok-soft text-adm-ok-text', dot: 'bg-adm-ok' },
  [SESSION_STATUS.SUDDEN_DEATH]: { pill: 'bg-adm-brand-soft text-adm-brand-text', dot: 'bg-brand-500' },
  [SESSION_STATUS.ENDED]: { pill: 'bg-adm-text text-white', dot: 'bg-white' },
}

const tone = computed(() => PILL_TONE[props.status ?? 'idle'] ?? PILL_TONE.idle)
</script>

<template>
  <header class="border-b border-solid border-adm-border bg-white">
    <div class="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-6 py-3.5">
      <div class="flex items-center gap-3">
        <span
          class="flex h-[34px] w-[34px] items-center justify-center rounded-[10px] bg-adm-brand text-[15px] font-black text-white"
          aria-hidden="true"
        >B</span>
        <h1 class="m-0 text-lg font-bold">
          賓果管理後台
        </h1>
        <span
          class="adm-pill"
          :class="tone.pill"
          role="status"
          aria-live="polite"
        >
          <span
            class="h-2 w-2 rounded-full"
            :class="tone.dot"
            aria-hidden="true"
          />
          {{ statusLabel }}
        </span>
      </div>

      <div class="flex items-center gap-4">
        <span class="inline-flex items-center gap-1.5 text-[13px] text-adm-muted">
          <span
            class="h-2 w-2 rounded-full"
            :class="connected ? 'bg-adm-ok' : 'bg-[#9aa0aa]'"
            aria-hidden="true"
          />
          {{ connected ? '即時連線中' : '連線中…' }}
        </span>
        <button
          type="button"
          class="adm-btn adm-btn--ghost adm-focus px-3.5 py-[7px] text-sm"
          @click="$emit('logout')"
        >
          登出
        </button>
      </div>
    </div>
  </header>
</template>

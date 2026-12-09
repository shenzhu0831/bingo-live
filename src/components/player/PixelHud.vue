<script setup>
// 前台頂部 HUD：左側場次狀態、右側暱稱（未加入時顯示號碼池）。
defineProps({
  statusLabel: { type: String, required: true },
  isAlert: { type: Boolean, default: false },
  nickname: { type: String, default: '' },
  poolMax: { type: Number, default: 36 },
})
</script>

<template>
  <header class="flex items-center justify-between gap-2">
    <span
      class="pixel-chip"
      :class="{ 'pixel-chip--red': isAlert }"
    >
      <span
        class="h-2 w-2"
        :class="isAlert ? 'bg-brand-400' : 'bg-gold-400'"
        aria-hidden="true"
      />
      <span>{{ statusLabel }}</span>
    </span>

    <span
      v-if="nickname"
      class="pixel-chip pixel-chip--red max-w-[55%]"
    >
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 10 10"
        shape-rendering="crispEdges"
        class="shrink-0"
      >
        <rect
          x="3"
          y="1"
          width="4"
          height="4"
          fill="#ffd23f"
        />
        <rect
          x="3"
          y="1"
          width="4"
          height="1"
          fill="#fff09a"
        />
        <rect
          x="2"
          y="6"
          width="6"
          height="3"
          fill="#f4a93a"
        />
        <rect
          x="2"
          y="6"
          width="6"
          height="1"
          fill="#ffd23f"
        />
      </svg>
      <span class="truncate">{{ nickname }}</span>
    </span>
    <span
      v-else
      class="pixel-chip pixel-chip--red"
    >
      <span class="font-pixel text-[9px]">POOL</span>
      <span>1–{{ poolMax }}</span>
    </span>
  </header>
</template>

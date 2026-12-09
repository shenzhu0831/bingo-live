<script setup>
// 加賽提示（參賽者看到）：平手、新卡、門檻與參賽名單。
defineProps({
  finalistNames: { type: Array, default: () => [] },
  linesToWin: { type: Number, required: true },
})
</script>

<template>
  <section
    class="border-4 border-brand-500 bg-ink p-3 text-center shadow-[0_4px_0_#7a131c]"
    role="status"
  >
    <p class="pixel-title text-[28px] tracking-[3px]">
      平手！進入加賽
    </p>
    <p class="mt-3.5 text-sm tracking-wide text-cream">
      系統已發新卡，<b class="font-normal text-gold-300">先連 {{ linesToWin }} 條線</b>就贏
    </p>
    <p
      v-if="finalistNames.length > 0"
      class="mt-2 text-[13px] text-silver-400"
    >
      參賽：{{ finalistNames.join('・') }}
    </p>
  </section>
</template>

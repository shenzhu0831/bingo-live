<script setup>
// 加賽提示：平手人數與加賽規則。
defineProps({
  finalistCount: { type: Number, default: 0 },
  linesToWin: { type: Number, required: true },
})
</script>

<template>
  <section
    class="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-[14px] border border-solid border-adm-brand-line bg-adm-brand-soft px-5 py-4 text-adm-brand-text"
    role="status"
  >
    <span class="adm-tag bg-adm-brand px-2.5 py-1 text-[13px] text-white">加賽中</span>
    <span class="text-base font-bold">{{ finalistCount }} 人同時達標，進入加賽</span>
    <span class="text-sm">系統已發新卡給平手玩家，先連 {{ linesToWin }} 條線者勝；再平手就再加賽一輪</span>
  </section>
</template>

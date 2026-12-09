<script setup>
// 開獎紀錄：依抽出順序列出號碼，最新一顆金色強調。
defineProps({
  drawnNumbers: { type: Array, default: () => [] },
  latestNumber: { type: Number, default: null },
  poolMax: { type: Number, default: 36 },
  title: { type: String, default: '開獎紀錄' },
})
</script>

<template>
  <section
    class="pixel-panel flex flex-col gap-2 px-3 py-2.5"
    :aria-label="title"
  >
    <div class="flex items-center justify-between">
      <h2 class="m-0 text-sm font-normal tracking-[2px] text-gold-400">
        {{ title }}
      </h2>
      <span class="font-pixel text-[9px] text-silver-400">{{ drawnNumbers.length }} / {{ poolMax }}</span>
    </div>
    <ol
      v-if="drawnNumbers.length > 0"
      class="flex flex-wrap gap-1.5"
    >
      <li
        v-for="(number, index) in drawnNumbers"
        :key="number"
        class="pixel-ball"
        :class="{ 'pixel-ball--latest': number === latestNumber }"
        :aria-label="`第 ${index + 1} 球 ${number}${number === latestNumber ? '，最新' : ''}`"
      >
        {{ number }}
      </li>
    </ol>
    <p
      v-else
      class="text-sm text-cream"
    >
      尚未開獎
    </p>
  </section>
</template>

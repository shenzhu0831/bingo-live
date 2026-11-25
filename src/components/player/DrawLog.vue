<script setup>
defineProps({
  drawnNumbers: { type: Array, default: () => [] },
  latestNumber: { type: Number, default: null },
})
</script>

<template>
  <section
    class="flex w-full flex-col gap-2"
    aria-label="開獎紀錄"
  >
    <h3 class="font-pixel text-[10px] text-gold-400">
      開獎紀錄（{{ drawnNumbers.length }}）
    </h3>
    <div class="flex flex-wrap gap-1">
      <span
        v-for="number in drawnNumbers"
        :key="number"
        class="pixel-border px-2 py-1 font-pixel text-[10px]"
        :class="number === latestNumber ? 'bg-gold-400 text-ink' : 'bg-night-700 text-cream'"
      >
        {{ number }}
      </span>
      <span
        v-if="drawnNumbers.length === 0"
        class="text-xs text-cream"
      >尚未開獎</span>
    </div>
  </section>
</template>

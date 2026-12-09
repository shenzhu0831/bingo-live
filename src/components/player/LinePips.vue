<script setup>
// 線數進度格：已完成的線為實心金格。
defineProps({
  count: { type: Number, default: 0 },
  total: { type: Number, required: true },
})
</script>

<template>
  <span
    class="flex gap-1.5"
    aria-hidden="true"
  >
    <span
      v-for="index in total"
      :key="index"
      class="pixel-pip"
      :class="{ 'pixel-pip--on': index <= count }"
    />
  </span>
</template>

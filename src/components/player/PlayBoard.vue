<script setup>
import { computed } from 'vue'

const props = defineProps({
  cardState: { type: Object, default: null },
  winningLines: { type: Array, default: () => [] },
})

const cells = computed(() => props.cardState?.cells ?? [])
const markedSet = computed(() => new Set(props.cardState?.marked ?? []))
const winningSet = computed(() => new Set(props.winningLines.flat()))

const cellClass = (index) => {
  if (winningSet.value.has(index)) {
    return 'pixel-cell--win'
  }
  if (markedSet.value.has(index)) {
    return 'pixel-cell--marked'
  }
  return ''
}

const cellLabel = (index, value) => {
  const marked = markedSet.value.has(index) ? '，已標記' : ''
  return `第 ${index + 1} 格，號碼 ${value}${marked}`
}
</script>

<template>
  <div
    v-if="cells.length === 9"
    class="grid grid-cols-3 gap-2"
    role="group"
    aria-label="你的賓果卡片"
  >
    <div
      v-for="(value, index) in cells"
      :key="index"
      class="pixel-cell text-xl"
      :class="cellClass(index)"
      :aria-label="cellLabel(index, value)"
    >
      {{ value }}
    </div>
  </div>
  <p
    v-else
    class="text-center text-xs text-cream"
  >
    尚無卡片
  </p>
</template>

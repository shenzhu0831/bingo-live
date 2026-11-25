<script setup>
import { computed } from 'vue'

const props = defineProps({
  publicState: { type: Object, default: null },
  myId: { type: String, default: null },
})

const isWinner = computed(
  () => props.publicState?.winner && props.publicState.winner.id === props.myId,
)

const message = computed(() => {
  const state = props.publicState
  if (!state) {
    return ''
  }
  if (state.noWinner) {
    return '無人獲勝'
  }
  if (isWinner.value) {
    return '你贏了！'
  }
  if (state.winner) {
    return `${state.winner.nickname} 獲勝`
  }
  return '遊戲結束'
})
</script>

<template>
  <section
    class="flex flex-col items-center gap-3"
    role="status"
  >
    <p
      class="font-pixel text-base leading-relaxed"
      :class="isWinner ? 'text-gold-400' : 'text-cream'"
    >
      {{ message }}
    </p>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  error: { type: String, default: '' },
  connected: { type: Boolean, default: false },
})

const emit = defineEmits(['join'])

const nickname = ref('')

const canJoin = computed(() => props.connected && nickname.value.trim().length > 0)

const handleJoin = () => {
  if (!canJoin.value) {
    return
  }
  emit('join', nickname.value.trim())
}
</script>

<template>
  <section
    class="flex w-full max-w-sm flex-col gap-6"
    aria-labelledby="join-title"
  >
    <h1
      id="join-title"
      class="text-center font-pixel text-base leading-relaxed text-gold-400"
    >
      BINGO
    </h1>
    <p class="text-center text-sm text-cream">
      輸入暱稱加入遊戲
    </p>

    <label class="flex flex-col gap-2">
      <span class="font-pixel text-[10px] text-cream">暱稱</span>
      <input
        v-model="nickname"
        type="text"
        maxlength="12"
        class="pixel-border pixel-focus bg-cream px-3 py-3 font-cjk text-lg text-ink"
        aria-label="暱稱"
        tabindex="0"
        @keydown.enter="handleJoin"
      >
    </label>

    <button
      type="button"
      class="pixel-btn pixel-btn--primary pixel-focus"
      :disabled="!canJoin"
      tabindex="0"
      @click="handleJoin"
    >
      加入遊戲
    </button>

    <p
      v-if="!connected"
      class="text-center text-xs text-gold-300"
      role="status"
    >
      連線中…
    </p>
    <p
      v-if="error"
      class="text-center text-xs text-brand-400"
      role="alert"
    >
      {{ error }}
    </p>
  </section>
</template>

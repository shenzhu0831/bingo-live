<script setup>
import { ref, computed } from 'vue'
import PixelHeading from './PixelHeading.vue'
import PixelCard from './PixelCard.vue'

const props = defineProps({
  error: { type: String, default: '' },
  connected: { type: Boolean, default: false },
  linesToWin: { type: Number, default: 3 },
})

const emit = defineEmits(['join'])

const NICKNAME_MAX = 12

const RULE_STEPS = ['填 9 個數字', '抽到自動標記', '平手就加賽']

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
    class="flex flex-col gap-4"
    aria-labelledby="join-title"
  >
    <PixelHeading
      class="mt-6"
      ribbon="BINGO LIVE"
      title="尾牙賓果"
      size="lg"
      heading-id="join-title"
    >
      3×3 卡片・先連成 <b class="font-normal text-gold-300">{{ linesToWin }} 條線</b> 就贏
    </PixelHeading>

    <PixelCard class="mt-4">
      <form
        class="flex flex-col gap-3.5 px-1 py-2"
        @submit.prevent="handleJoin"
      >
        <label
          for="nickname"
          class="text-base tracking-[2px] text-gold-400"
        >
          你的暱稱<span class="ml-2 font-pixel text-[8px] text-gold-300 opacity-75">NICKNAME</span>
        </label>
        <input
          id="nickname"
          v-model="nickname"
          type="text"
          :maxlength="NICKNAME_MAX"
          :placeholder="`最多 ${NICKNAME_MAX} 個字`"
          autocomplete="nickname"
          class="pixel-border pixel-focus box-border w-full bg-cream px-3 py-3.5 font-cjk text-xl tracking-[2px] text-ink shadow-[inset_0_4px_0_#d9c9a3]"
        >
        <button
          type="submit"
          class="pixel-btn pixel-btn--gold pixel-focus mt-1.5"
          :disabled="!canJoin"
        >
          加入遊戲<span class="pixel-btn-sub">PRESS START</span>
        </button>
      </form>
    </PixelCard>

    <p
      v-if="!connected"
      class="text-center text-sm text-gold-300"
      role="status"
    >
      連線中…
    </p>
    <p
      v-if="error"
      class="text-center text-sm text-brand-400"
      role="alert"
    >
      {{ error }}
    </p>

    <ol class="mt-2 grid grid-cols-3 gap-2">
      <li
        v-for="(step, index) in RULE_STEPS"
        :key="step"
        class="pixel-panel flex flex-col items-center gap-2 px-1 py-3 text-center"
      >
        <span class="pixel-key">{{ index + 1 }}</span>
        <span class="text-sm tracking-wide">{{ step }}</span>
      </li>
    </ol>
  </section>
</template>

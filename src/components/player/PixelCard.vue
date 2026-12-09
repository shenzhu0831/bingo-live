<script setup>
// 紅色立體卡框：四角金色鉚釘＋頂端資訊列（bar-start / bar-end 插槽）＋內容＋底部提示（hint 插槽）。
defineProps({
  ariaLabel: { type: String, default: '' },
})

const STUD_POSITIONS = ['-left-2 -top-2', '-right-2 -top-2', '-bottom-2 -left-2', '-bottom-2 -right-2']
</script>

<template>
  <section
    class="pixel-card px-3.5 pb-3 pt-3.5"
    :aria-label="ariaLabel || undefined"
  >
    <span
      v-for="position in STUD_POSITIONS"
      :key="position"
      class="pixel-stud"
      :class="position"
      aria-hidden="true"
    />

    <div
      v-if="$slots['bar-start'] || $slots['bar-end']"
      class="pixel-bar mb-3"
    >
      <slot name="bar-start" />
      <slot name="bar-end" />
    </div>

    <slot />

    <div
      v-if="$slots.hint"
      class="mt-3 text-center text-sm tracking-wide text-cream"
    >
      <slot name="hint" />
    </div>
  </section>
</template>

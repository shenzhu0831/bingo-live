<script setup>
// 畫面標題區：緞帶小標＋像素大標＋說明文字（預設插槽）。
defineProps({
  ribbon: { type: String, default: '' },
  ribbonTone: {
    type: String,
    default: 'gold',
    validator: (value) => ['gold', 'red', 'silver'].includes(value),
  },
  title: { type: String, required: true },
  size: {
    type: String,
    default: 'md',
    validator: (value) => ['md', 'lg'].includes(value),
  },
  headingId: { type: String, default: undefined },
})
</script>

<template>
  <div class="text-center">
    <span
      v-if="ribbon"
      class="pixel-ribbon"
      :class="{
        'pixel-ribbon--red': ribbonTone === 'red',
        'pixel-ribbon--silver': ribbonTone === 'silver',
      }"
    >{{ ribbon }}</span>
    <h1
      :id="headingId"
      class="pixel-title mt-4"
      :class="size === 'lg' ? 'text-[52px]' : 'text-[40px]'"
    >
      {{ title }}
    </h1>
    <p
      v-if="$slots.default"
      class="mt-3.5 text-[15px] tracking-wide text-cream"
    >
      <slot />
    </p>
  </div>
</template>

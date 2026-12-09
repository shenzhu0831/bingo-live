<script setup>
import { computed } from 'vue'

// 後台進度條（抽號進度、填卡進度共用）。
const props = defineProps({
  value: { type: Number, default: 0 },
  max: { type: Number, required: true },
  label: { type: String, required: true },
  tone: {
    type: String,
    default: 'brand',
    validator: (value) => ['brand', 'ok'].includes(value),
  },
})

const percent = computed(() => (props.max > 0 ? Math.round((props.value / props.max) * 100) : 0))
</script>

<template>
  <div
    class="adm-progress"
    role="progressbar"
    aria-valuemin="0"
    :aria-valuemax="max"
    :aria-valuenow="value"
    :aria-label="label"
  >
    <div
      class="h-full rounded-full transition-[width]"
      :class="tone === 'ok' ? 'bg-adm-ok' : 'bg-adm-brand'"
      :style="{ width: `${percent}%` }"
    />
  </div>
</template>

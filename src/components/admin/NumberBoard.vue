<script setup>
import { computed } from 'vue'

// 號碼盤 1～poolMax：一眼看出已抽 / 最新 / 未抽。
const props = defineProps({
  drawnNumbers: { type: Array, default: () => [] },
  latestNumber: { type: Number, default: null },
  poolMax: { type: Number, default: 36 },
})

const LEGEND = [
  { label: '最新', className: 'bg-adm-brand' },
  { label: '已抽', className: 'border border-solid border-adm-brand-line bg-adm-brand-soft' },
  { label: '未抽', className: 'border border-solid border-adm-border bg-white' },
]

const numbers = computed(() => {
  const drawnSet = new Set(props.drawnNumbers)
  return Array.from({ length: props.poolMax }, (_, index) => {
    const number = index + 1
    if (number === props.latestNumber) {
      return { number, className: 'adm-nb--latest', ariaLabel: `${number}，最新` }
    }
    if (drawnSet.has(number)) {
      return { number, className: 'adm-nb--drawn', ariaLabel: `${number}，已抽` }
    }
    return { number, className: '', ariaLabel: `${number}，未抽` }
  })
})
</script>

<template>
  <section
    class="adm-panel px-6 pb-6 pt-5"
    aria-label="號碼盤"
  >
    <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h2 class="m-0 text-[15px] font-bold">
        號碼盤 1–{{ poolMax }}
      </h2>
      <div class="flex gap-3.5 text-[13px] text-adm-muted">
        <span
          v-for="item in LEGEND"
          :key="item.label"
          class="inline-flex items-center gap-1.5"
        >
          <span
            class="h-3 w-3 rounded"
            :class="item.className"
            aria-hidden="true"
          />{{ item.label }}
        </span>
      </div>
    </div>
    <ol class="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(52px,1fr))] gap-2 p-0">
      <li
        v-for="item in numbers"
        :key="item.number"
        class="adm-nb"
        :class="item.className"
        :aria-label="item.ariaLabel"
      >
        {{ item.number }}
      </li>
    </ol>
  </section>
</template>

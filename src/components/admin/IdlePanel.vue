<script setup>
import { computed } from 'vue'
import { MAIN_LINES_TO_WIN, SUDDEN_DEATH_LINES_TO_WIN } from '../../constants/sessionStatus.js'

// 尚未開場：規則摘要＋開場按鈕＋場次流程。
const props = defineProps({
  poolMax: { type: Number, default: 36 },
})

defineEmits(['open'])

const rules = computed(() => [
  { label: '號碼池', value: `1–${props.poolMax}（固定）` },
  { label: '卡片', value: '3 × 3' },
  { label: '獲勝條件', value: `先連成 ${MAIN_LINES_TO_WIN} 條線` },
  { label: '平手', value: `加賽，先連 ${SUDDEN_DEATH_LINES_TO_WIN} 線` },
])

const FLOW_STEPS = ['開場', '等待中', '進行中', '加賽中（平手時）', '已結束']

// 裝飾用 3×3 小圖示：對角線為實心。
const ICON_DIAGONAL = new Set([0, 4, 8])
</script>

<template>
  <section class="adm-panel flex flex-col items-center gap-6 px-8 py-12 text-center">
    <span
      class="grid grid-cols-[repeat(3,18px)] gap-1 rounded-2xl bg-adm-brand-soft p-3.5"
      aria-hidden="true"
    >
      <span
        v-for="index in 9"
        :key="index"
        class="h-[18px] rounded"
        :class="ICON_DIAGONAL.has(index - 1) ? 'bg-adm-brand' : 'bg-adm-brand-line'"
      />
    </span>

    <div>
      <h2 class="m-0 text-[28px] font-black">
        還沒有開場
      </h2>
      <p class="mt-2.5 text-[15px] text-adm-muted">
        開場後玩家就能用暱稱加入、填寫卡片
      </p>
    </div>

    <dl class="m-0 grid w-full max-w-[720px] grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3 text-left">
      <div
        v-for="rule in rules"
        :key="rule.label"
        class="flex flex-col gap-1 rounded-xl border border-solid border-adm-border bg-adm-subtle px-4 py-3.5"
      >
        <dt class="text-[13px] text-adm-muted">
          {{ rule.label }}
        </dt>
        <dd class="m-0 text-base font-bold">
          {{ rule.value }}
        </dd>
      </div>
    </dl>

    <button
      type="button"
      class="adm-btn adm-focus min-h-[60px] min-w-[280px] text-lg tracking-[2px]"
      @click="$emit('open')"
    >
      開場
    </button>
  </section>

  <section
    class="adm-panel px-6 py-5"
    aria-label="場次流程"
  >
    <h2 class="m-0 mb-4 text-[15px] font-bold">
      場次流程
    </h2>
    <ol class="m-0 flex list-none flex-wrap items-center gap-3 p-0">
      <template
        v-for="(step, index) in FLOW_STEPS"
        :key="step"
      >
        <li
          v-if="index > 0"
          class="h-0.5 min-w-4 flex-[1_1_24px] bg-adm-border"
          aria-hidden="true"
        />
        <li
          class="flex items-center gap-2"
          :aria-current="index === 0 ? 'step' : undefined"
        >
          <span
            class="flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-bold"
            :class="index === 0 ? 'bg-adm-brand text-white' : 'border border-solid border-adm-strong bg-white text-adm-muted'"
          >{{ index + 1 }}</span>
          <span
            class="text-sm"
            :class="index === 0 ? 'font-bold' : 'text-adm-muted'"
          >{{ step }}</span>
        </li>
      </template>
    </ol>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue'
import { buildRandomCard } from '../../utils/randomCard.js'
import PixelHeading from './PixelHeading.vue'
import PixelCard from './PixelCard.vue'

const props = defineProps({
  poolMax: { type: Number, default: 36 },
  serverError: { type: String, default: '' },
})

const emit = defineEmits(['submit'])

const CELL_COUNT = 9

const cells = ref(Array.from({ length: CELL_COUNT }, () => ''))

const trimmedCells = computed(() => cells.value.map((value) => String(value).trim()))

const filledCount = computed(() => trimmedCells.value.filter((value) => value !== '').length)

const emptyCount = computed(() => CELL_COUNT - filledCount.value)

const isOutOfRange = (value) => {
  const number = Number(value)
  return !Number.isInteger(number) || number < 1 || number > props.poolMax
}

const outOfRangeIndexes = computed(() =>
  trimmedCells.value.flatMap((value, index) => (value !== '' && isOutOfRange(value) ? [index] : [])),
)

// 依數字分組，出現兩次以上者即為重複。
const duplicateNumbers = computed(() => {
  const countByNumber = trimmedCells.value
    .filter((value) => value !== '')
    .reduce((counts, value) => counts.set(Number(value), (counts.get(Number(value)) ?? 0) + 1), new Map())
  return [...countByNumber].filter(([, count]) => count > 1).map(([number]) => number)
})

const invalidIndexSet = computed(() => {
  const duplicates = new Set(duplicateNumbers.value)
  const duplicateIndexes = trimmedCells.value.flatMap((value, index) =>
    value !== '' && duplicates.has(Number(value)) ? [index] : [],
  )
  return new Set([...outOfRangeIndexes.value, ...duplicateIndexes])
})

// 錯誤（重複 / 超出範圍）以 role="alert" 提示；只缺格數時用一般提示即可。
const errorMessage = computed(() => {
  const problems = []
  if (duplicateNumbers.value.length > 0) {
    problems.push(`${duplicateNumbers.value.join('、')} 重複了`)
  }
  if (outOfRangeIndexes.value.length > 0) {
    problems.push(`數字需為 1～${props.poolMax}`)
  }
  if (problems.length === 0) {
    return ''
  }
  if (emptyCount.value > 0) {
    problems.push(`還有 ${emptyCount.value} 格沒填`)
  }
  return problems.join('，')
})

const helperMessage = computed(() => {
  if (emptyCount.value > 0) {
    return `還有 ${emptyCount.value} 格沒填`
  }
  return '卡片 OK！按「完成填卡」送出'
})

const canSubmit = computed(() => emptyCount.value === 0 && errorMessage.value === '')

const cellClass = (index) => ({
  'pixel-cell--invalid': invalidIndexSet.value.has(index),
})

const cellLabel = (index) => {
  const value = trimmedCells.value[index]
  if (value === '') {
    return `第 ${index + 1} 格，空白`
  }
  const invalid = invalidIndexSet.value.has(index) ? '，有誤' : ''
  return `第 ${index + 1} 格，${value}${invalid}`
}

const handleRandomFill = () => {
  cells.value = buildRandomCard(props.poolMax).map((value) => String(value))
}

const handleCellInput = (index, event) => {
  const digitsOnly = event.target.value.replace(/\D/g, '').slice(0, 2)
  cells.value[index] = digitsOnly
  event.target.value = digitsOnly
}

const handleSubmit = () => {
  if (!canSubmit.value) {
    return
  }
  emit('submit', trimmedCells.value.map((value) => Number(value)))
}
</script>

<template>
  <section
    class="flex flex-col gap-4"
    aria-labelledby="fill-title"
  >
    <PixelHeading
      ribbon="STEP 1 · FILL CARD"
      title="填寫卡片"
      heading-id="fill-title"
    >
      填入 <b class="font-normal text-gold-300">{{ CELL_COUNT }} 個</b> 1～{{ poolMax }} 不重複的數字
    </PixelHeading>

    <PixelCard aria-label="我的賓果卡">
      <template #bar-start>
        <span class="font-pixel text-[9px] tracking-[1.5px] text-gold-300">MY CARD</span>
      </template>
      <template #bar-end>
        <span class="text-sm text-cream">
          已填 <b class="font-pixel text-xs font-normal text-gold-400">{{ filledCount }}</b> / {{ CELL_COUNT }}
        </span>
      </template>

      <div
        class="pixel-grid"
        role="group"
        aria-label="3 乘 3 賓果卡片"
      >
        <input
          v-for="(cell, index) in cells"
          :key="index"
          :value="cell"
          type="text"
          inputmode="numeric"
          maxlength="2"
          placeholder="--"
          class="pixel-cell"
          :class="cellClass(index)"
          :aria-label="cellLabel(index)"
          :aria-invalid="invalidIndexSet.has(index) || undefined"
          @input="handleCellInput(index, $event)"
          @keydown.enter="handleSubmit"
        >
      </div>

      <template #hint>
        <span
          v-if="errorMessage"
          class="inline-flex items-center gap-2 bg-ink px-2.5 py-1 text-brand-400"
          role="alert"
        >
          <span
            class="font-pixel text-[10px]"
            aria-hidden="true"
          >!</span>{{ errorMessage }}
        </span>
        <span
          v-else-if="serverError"
          class="inline-flex items-center gap-2 bg-ink px-2.5 py-1 text-brand-400"
          role="alert"
        >{{ serverError }}</span>
        <span v-else>{{ helperMessage }}</span>
      </template>
    </PixelCard>

    <div class="mt-1 grid grid-cols-2 gap-3">
      <button
        type="button"
        class="pixel-btn pixel-btn--gold pixel-focus"
        @click="handleRandomFill"
      >
        隨機產生<span class="pixel-btn-sub">RANDOM</span>
      </button>
      <button
        type="button"
        class="pixel-btn pixel-focus"
        :disabled="!canSubmit"
        @click="handleSubmit"
      >
        完成填卡<span class="pixel-btn-sub">READY</span>
      </button>
    </div>
  </section>
</template>

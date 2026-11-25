<script setup>
import { ref, computed } from 'vue'
import { buildRandomCard } from '../../utils/randomCard.js'

const props = defineProps({
  poolMax: { type: Number, default: 36 },
  serverError: { type: String, default: '' },
  submitted: { type: Boolean, default: false },
})

const emit = defineEmits(['submit'])

const cells = ref(Array.from({ length: 9 }, () => ''))

const parsedCells = computed(() => cells.value.map((value) => Number(value)))

const validationError = computed(() => {
  const values = cells.value.map((value) => String(value).trim())

  if (values.some((value) => value === '')) {
    return '請填滿 9 格'
  }
  const numbers = values.map((value) => Number(value))
  if (numbers.some((value) => !Number.isInteger(value) || value < 1 || value > props.poolMax)) {
    return `數字需為 1～${props.poolMax} 的整數`
  }
  if (new Set(numbers).size !== numbers.length) {
    return '數字不可重複'
  }
  return ''
})

const canSubmit = computed(() => validationError.value === '' && !props.submitted)

const handleRandomFill = () => {
  cells.value = buildRandomCard(props.poolMax).map((value) => String(value))
}

const handleCellInput = (index, event) => {
  const digitsOnly = event.target.value.replace(/\D/g, '').slice(0, 2)
  cells.value[index] = digitsOnly
}

const handleSubmit = () => {
  if (!canSubmit.value) {
    return
  }
  emit('submit', parsedCells.value)
}
</script>

<template>
  <section
    class="flex w-full max-w-sm flex-col gap-5"
    aria-labelledby="fill-title"
  >
    <h2
      id="fill-title"
      class="text-center font-pixel text-xs leading-relaxed text-gold-400"
    >
      填寫卡片
    </h2>
    <p class="text-center text-xs text-cream">
      填入 9 個 1～{{ poolMax }} 不重複的數字
    </p>

    <div
      class="grid grid-cols-3 gap-2"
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
        class="pixel-cell pixel-focus text-xl"
        :aria-label="`第 ${index + 1} 格`"
        :disabled="submitted"
        tabindex="0"
        @input="handleCellInput(index, $event)"
      >
    </div>

    <p
      v-if="validationError"
      class="text-center text-xs text-brand-400"
      role="alert"
    >
      {{ validationError }}
    </p>
    <p
      v-else-if="serverError"
      class="text-center text-xs text-brand-400"
      role="alert"
    >
      {{ serverError }}
    </p>

    <div class="flex gap-3">
      <button
        type="button"
        class="pixel-btn pixel-focus flex-1"
        :disabled="submitted"
        tabindex="0"
        @click="handleRandomFill"
      >
        隨機產生
      </button>
      <button
        type="button"
        class="pixel-btn pixel-btn--primary pixel-focus flex-1"
        :disabled="!canSubmit"
        tabindex="0"
        @click="handleSubmit"
      >
        {{ submitted ? '已完成' : '完成填卡' }}
      </button>
    </div>

    <p
      v-if="submitted"
      class="text-center text-xs text-gold-300"
      role="status"
    >
      已完成填卡，等待管理員開始抽號…
    </p>
  </section>
</template>

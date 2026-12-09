<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import ProgressBar from './ProgressBar.vue'

// 抽號面板：最新號碼大圓＋抽號按鈕＋抽號進度。支援 Enter / Space 快捷鍵抽號。
const props = defineProps({
  latestNumber: { type: Number, default: null },
  drawnCount: { type: Number, default: 0 },
  poolMax: { type: Number, default: 36 },
  label: { type: String, default: '最新號碼' },
  // 抽號動作（回傳 Promise），等待後端回應期間按鈕鎖定，避免連點重複抽號。
  drawAction: { type: Function, required: true },
})

const isDrawing = ref(false)

// 輸入框、按鈕等可互動元素本身會處理 Enter / Space，不重複觸發。
const INTERACTIVE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A', 'SUMMARY'])

const handleDraw = async () => {
  if (isDrawing.value || props.drawnCount >= props.poolMax) {
    return
  }
  isDrawing.value = true
  try {
    await props.drawAction()
  } finally {
    isDrawing.value = false
  }
}

const handleKeyDown = (event) => {
  const isDrawKey = event.key === 'Enter' || event.key === ' '
  if (!isDrawKey || event.repeat || INTERACTIVE_TAGS.has(event.target?.tagName)) {
    return
  }
  event.preventDefault()
  handleDraw()
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
})
</script>

<template>
  <section class="adm-panel flex flex-wrap items-center gap-6 p-6">
    <div class="flex flex-[1_1_260px] items-center gap-5">
      <div class="flex h-[124px] w-[124px] shrink-0 items-center justify-center rounded-full border-[6px] border-solid border-adm-brand bg-adm-brand-soft">
        <span
          class="text-[54px] font-black tabular-nums text-adm-brand-text"
          aria-live="polite"
        >{{ latestNumber ?? '—' }}</span>
      </div>
      <div class="flex min-w-0 flex-1 flex-col gap-2.5">
        <span class="text-sm text-adm-muted">
          {{ label }}<template v-if="latestNumber != null"> · 第 {{ drawnCount }} 球</template>
        </span>
        <span class="text-[15px] font-bold">已抽 {{ drawnCount }} / {{ poolMax }}</span>
        <ProgressBar
          :value="drawnCount"
          :max="poolMax"
          label="抽號進度"
        />
      </div>
    </div>

    <div class="flex flex-[1_1_220px] flex-col gap-2">
      <button
        type="button"
        class="adm-btn adm-focus min-h-[72px] w-full rounded-[14px] text-[22px] tracking-[8px]"
        :disabled="isDrawing || drawnCount >= poolMax"
        @click="handleDraw"
      >
        {{ isDrawing ? '抽號中…' : '抽號' }}
      </button>
      <p class="m-0 text-center text-[13px] text-adm-muted">
        按 Enter 或 Space 也能抽號
      </p>
    </div>
  </section>
</template>

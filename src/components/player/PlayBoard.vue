<script setup>
import { computed } from 'vue'
import PixelCard from './PixelCard.vue'

// 唯讀的賓果卡片：已標記格紅底＋星星、剛抽中的格子金框、獲勝線金底。
const props = defineProps({
  cardState: { type: Object, default: null },
  winningLines: { type: Array, default: () => [] },
  latestNumber: { type: Number, default: null },
  label: { type: String, default: 'MY CARD' },
})

const cells = computed(() => props.cardState?.cells ?? [])
const markedSet = computed(() => new Set(props.cardState?.marked ?? []))
const winningSet = computed(() => new Set(props.winningLines.flat()))

const getCellState = (index, value) => {
  if (winningSet.value.has(index)) {
    return 'win'
  }
  if (markedSet.value.has(index)) {
    return value === props.latestNumber ? 'latest' : 'marked'
  }
  return 'idle'
}

const CELL_STATE_CLASS = {
  win: 'pixel-cell--win',
  latest: 'pixel-cell--latest',
  marked: 'pixel-cell--marked',
  idle: 'pixel-cell--idle',
}

const CELL_STATE_TEXT = {
  win: '，獲勝線',
  latest: '，剛剛標記',
  marked: '，已標記',
  idle: '',
}

const decoratedCells = computed(() =>
  cells.value.map((value, index) => {
    const state = getCellState(index, value)
    return {
      value,
      index,
      className: CELL_STATE_CLASS[state],
      showStar: state === 'marked' || state === 'latest',
      ariaLabel: `第 ${index + 1} 格，號碼 ${value}${CELL_STATE_TEXT[state]}`,
    }
  }),
)
</script>

<template>
  <PixelCard aria-label="我的賓果卡片">
    <template #bar-start>
      <span class="font-pixel text-[9px] tracking-[1.5px] text-gold-300">{{ label }}</span>
    </template>
    <template #bar-end>
      <slot name="bar-end">
        <span class="inline-flex items-center gap-1.5 text-silver-400">
          <svg
            aria-hidden="true"
            width="12"
            height="12"
            viewBox="0 0 6 6"
            shape-rendering="crispEdges"
          >
            <rect
              x="1"
              y="0"
              width="4"
              height="1"
              fill="currentColor"
            />
            <rect
              x="1"
              y="1"
              width="1"
              height="2"
              fill="currentColor"
            />
            <rect
              x="4"
              y="1"
              width="1"
              height="2"
              fill="currentColor"
            />
            <rect
              x="0"
              y="3"
              width="6"
              height="3"
              fill="currentColor"
            />
          </svg>
          <span class="font-pixel text-[9px] tracking-wide">LOCKED</span>
        </span>
      </slot>
    </template>

    <div
      v-if="decoratedCells.length > 0"
      class="pixel-grid"
      role="group"
      aria-label="3 乘 3 賓果卡片"
    >
      <div
        v-for="cell in decoratedCells"
        :key="cell.index"
        class="pixel-cell pixel-focus"
        :class="cell.className"
        :aria-label="cell.ariaLabel"
        tabindex="0"
      >
        {{ cell.value }}
        <svg
          v-if="cell.showStar"
          aria-hidden="true"
          width="14"
          height="14"
          viewBox="0 0 7 7"
          shape-rendering="crispEdges"
          class="absolute right-1.5 top-1.5"
        >
          <rect
            x="3"
            y="0"
            width="1"
            height="7"
            fill="#ffd23f"
          />
          <rect
            x="0"
            y="3"
            width="7"
            height="1"
            fill="#ffd23f"
          />
          <rect
            x="2"
            y="2"
            width="3"
            height="3"
            fill="#fff09a"
          />
        </svg>
      </div>
    </div>
    <p
      v-else
      class="py-8 text-center text-sm text-cream"
    >
      尚無卡片
    </p>

    <template
      v-if="$slots.hint"
      #hint
    >
      <slot name="hint" />
    </template>
  </PixelCard>
</template>

<script setup>
import { computed } from 'vue'
import { SESSION_STATUS } from '../../constants/socketEvents.js'
import PlayBoard from './PlayBoard.vue'
import LinePips from './LinePips.vue'

// 結束畫面：你贏了 / 他人獲勝 / 無人獲勝，並附上自己的卡片（獲勝線金底）。
const props = defineProps({
  publicState: { type: Object, default: null },
  myId: { type: String, default: null },
  cardState: { type: Object, default: null },
  showCard: { type: Boolean, default: true },
  linesToWin: { type: Number, required: true },
})

const OUTCOME = Object.freeze({ WIN: 'win', LOSE: 'lose', NONE: 'none' })

const winner = computed(() => props.publicState?.winner ?? null)
const drawnCount = computed(() => props.publicState?.drawnCount ?? 0)
const myLineCount = computed(() => props.cardState?.lineCount ?? 0)

const outcome = computed(() => {
  if (!winner.value) {
    return OUTCOME.NONE
  }
  return winner.value.id === props.myId ? OUTCOME.WIN : OUTCOME.LOSE
})

const title = computed(() => {
  if (outcome.value === OUTCOME.WIN) {
    return '你贏了！'
  }
  if (outcome.value === OUTCOME.LOSE) {
    return `${winner.value.nickname} 獲勝`
  }
  return '無人獲勝'
})

const cardHint = computed(() => {
  if (outcome.value === OUTCOME.WIN) {
    return '金色格子＝獲勝的線'
  }
  const isOneLineAway = myLineCount.value > 0 && props.linesToWin - myLineCount.value === 1
  return isOneLineAway ? `你連成 ${myLineCount.value} 條線，差一點點！` : `你連成 ${myLineCount.value} 條線`
})

// 加賽決勝時，球數為加賽重新計算的球數。
const ballPrefix = computed(() => (props.publicState?.round === SESSION_STATUS.SUDDEN_DEATH ? '加賽第' : '第'))
</script>

<template>
  <section
    class="flex flex-col gap-4"
    aria-labelledby="result-title"
  >
    <div
      class="pt-2 text-center"
      role="status"
    >
      <span
        class="pixel-ribbon"
        :class="{ 'pixel-ribbon--silver': outcome !== OUTCOME.WIN }"
      >{{ outcome === OUTCOME.WIN ? 'WINNER' : 'GAME OVER' }}</span>
      <p
        v-if="outcome === OUTCOME.WIN"
        class="mt-5 font-pixel text-[34px] leading-none text-gold-400 [text-shadow:4px_4px_0_#08050f,4px_8px_0_#7a131c]"
        aria-hidden="true"
      >
        BINGO!
      </p>
      <h1
        id="result-title"
        class="pixel-title mt-6 text-[40px]"
      >
        {{ title }}
      </h1>
      <p class="mt-4 text-[15px] tracking-wide text-cream">
        <template v-if="winner">
          {{ ballPrefix }} <b class="font-pixel text-xs font-normal text-gold-400">{{ drawnCount }}</b> 球連成 {{ winner.lineCount }} 條線
        </template>
        <template v-else>
          號碼已全部抽完
        </template>
      </p>
    </div>

    <PlayBoard
      v-if="showCard && cardState"
      :card-state="cardState"
      :winning-lines="cardState.winningLines ?? []"
    >
      <template #bar-end>
        <LinePips
          :count="myLineCount"
          :total="linesToWin"
        />
      </template>
      <template #hint>
        {{ cardHint }}
      </template>
    </PlayBoard>

    <p class="mt-1 text-center text-sm tracking-wide text-silver-400">
      等主持人重設，就能開始下一局
    </p>
  </section>
</template>

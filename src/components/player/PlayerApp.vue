<script setup>
import { computed } from 'vue'
import { useGameSocket } from '../../composables/useGameSocket.js'
import { SESSION_STATUS } from '../../constants/socketEvents.js'
import NicknameJoin from './NicknameJoin.vue'
import CardFill from './CardFill.vue'
import PlayBoard from './PlayBoard.vue'
import DrawLog from './DrawLog.vue'
import ResultBanner from './ResultBanner.vue'

const { publicState, cardState, connected, lastError, joined, handleJoin, handleSubmitCard, getMyId } =
  useGameSocket()

const status = computed(() => publicState.value?.status ?? SESSION_STATUS.WAITING)
const poolMax = computed(() => publicState.value?.poolMax ?? 36)
const latestNumber = computed(() => publicState.value?.latestNumber ?? null)
const drawnNumbers = computed(() => publicState.value?.drawnNumbers ?? [])
const lineCount = computed(() => cardState.value?.lineCount ?? 0)
const submitted = computed(() => Boolean(cardState.value) || status.value !== SESSION_STATUS.WAITING)
const winningLines = computed(() => cardState.value?.winningLines ?? [])

const statusLabel = computed(() => {
  const map = {
    [SESSION_STATUS.WAITING]: '等待中',
    [SESSION_STATUS.DRAWING]: '進行中',
    [SESSION_STATUS.SUDDEN_DEATH]: '加賽中',
    [SESSION_STATUS.ENDED]: '已結束',
  }
  return map[status.value] ?? ''
})

const liveMessage = computed(() => {
  if (status.value === SESSION_STATUS.ENDED) {
    return '遊戲結束'
  }
  if (latestNumber.value != null) {
    return `最新號碼 ${latestNumber.value}，已完成 ${lineCount.value} 條線`
  }
  return statusLabel.value
})
</script>

<template>
  <main class="flex min-h-screen flex-col items-center gap-6 px-4 py-8">
    <!-- 尚未加入：輸入暱稱 -->
    <NicknameJoin
      v-if="!joined"
      :error="lastError"
      :connected="connected"
      @join="handleJoin"
    />

    <template v-else>
      <!-- 狀態列（aria-live 播報） -->
      <header class="flex w-full max-w-sm items-center justify-between font-pixel text-[10px]">
        <span class="pixel-border bg-night-700 px-2 py-1 text-gold-400">{{ statusLabel }}</span>
        <span
          v-if="status !== SESSION_STATUS.WAITING"
          class="text-cream"
        >
          已完成 {{ lineCount }} 線
        </span>
      </header>
      <p
        class="sr-only"
        role="status"
        aria-live="polite"
      >
        {{ liveMessage }}
      </p>

      <!-- 進行中 / 加賽中：最新號碼大字 -->
      <div
        v-if="status === SESSION_STATUS.DRAWING || status === SESSION_STATUS.SUDDEN_DEATH"
        class="flex flex-col items-center gap-1"
      >
        <span
          v-if="status === SESSION_STATUS.SUDDEN_DEATH"
          class="font-pixel text-xs text-brand-400"
        >
          平手！加賽中
        </span>
        <span class="font-pixel text-5xl text-gold-400">{{ latestNumber ?? '--' }}</span>
        <span class="font-pixel text-[10px] text-cream">最新號碼</span>
      </div>

      <!-- 結束：結果 -->
      <ResultBanner
        v-if="status === SESSION_STATUS.ENDED"
        :public-state="publicState"
        :my-id="getMyId()"
      />

      <!-- 填卡（等待中）或卡片（其餘狀態） -->
      <CardFill
        v-if="status === SESSION_STATUS.WAITING"
        :pool-max="poolMax"
        :server-error="lastError"
        :submitted="submitted"
        @submit="handleSubmitCard"
      />
      <PlayBoard
        v-else
        :card-state="cardState"
        :winning-lines="winningLines"
      />

      <!-- 開獎紀錄 -->
      <DrawLog
        v-if="status !== SESSION_STATUS.WAITING"
        class="max-w-sm"
        :drawn-numbers="drawnNumbers"
        :latest-number="latestNumber"
      />
    </template>
  </main>
</template>

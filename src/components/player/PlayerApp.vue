<script setup>
import { computed } from 'vue'
import { useGameSocket } from '../../composables/useGameSocket.js'
import { SESSION_STATUS } from '../../constants/socketEvents.js'
import { DEFAULT_POOL_MAX, STATUS_LABEL, resolveLinesToWin } from '../../constants/sessionStatus.js'
import PixelHud from './PixelHud.vue'
import NicknameJoin from './NicknameJoin.vue'
import CardFill from './CardFill.vue'
import CardReady from './CardReady.vue'
import LatestNumber from './LatestNumber.vue'
import PlayBoard from './PlayBoard.vue'
import DrawLog from './DrawLog.vue'
import SuddenDeathBanner from './SuddenDeathBanner.vue'
import SpectatorPanel from './SpectatorPanel.vue'
import ResultBanner from './ResultBanner.vue'

const { publicState, cardState, connected, lastError, joined, handleJoin, handleSubmitCard, getMyId } =
  useGameSocket()

const myId = computed(() => (connected.value ? getMyId() : null))
const status = computed(() => publicState.value?.status ?? SESSION_STATUS.WAITING)
const poolMax = computed(() => publicState.value?.poolMax ?? DEFAULT_POOL_MAX)
const latestNumber = computed(() => publicState.value?.latestNumber ?? null)
const drawnNumbers = computed(() => publicState.value?.drawnNumbers ?? [])
const players = computed(() => publicState.value?.players ?? [])
const activePlayerIds = computed(() => publicState.value?.activePlayerIds ?? [])
const linesToWin = computed(() => resolveLinesToWin(publicState.value))
const lineCount = computed(() => cardState.value?.lineCount ?? 0)

const me = computed(() => players.value.find((player) => player.id === myId.value) ?? null)
const nickname = computed(() => me.value?.nickname ?? '')

// 以後端公開狀態判斷是否已填卡：重設場次後會回到 false，可重新填卡。
const hasSubmitted = computed(() => Boolean(me.value?.submitted))

const isWaiting = computed(() => status.value === SESSION_STATUS.WAITING)
const isDrawing = computed(() => status.value === SESSION_STATUS.DRAWING)
const isSuddenDeath = computed(() => status.value === SESSION_STATUS.SUDDEN_DEATH)
const isEnded = computed(() => status.value === SESSION_STATUS.ENDED)

// 加賽參賽者：後端提供 activePlayerIds；舊版後端未提供時一律視為參賽者。
const isFinalist = computed(
  () => activePlayerIds.value.length === 0 || activePlayerIds.value.includes(myId.value),
)
const finalists = computed(() =>
  players.value.filter((player) => activePlayerIds.value.includes(player.id)),
)
const finalistNames = computed(() => finalists.value.map((player) => player.nickname))

// 加賽後結束時，被淘汰者的舊卡片已與加賽開獎無關，不再顯示。
const shouldShowResultCard = computed(
  () => publicState.value?.round !== SESSION_STATUS.SUDDEN_DEATH || isFinalist.value,
)

const statusLabel = computed(() => {
  if (!joined.value) {
    return connected.value ? '已連線' : '連線中…'
  }
  return STATUS_LABEL[status.value] ?? ''
})

const playHint = computed(() => {
  const missing = linesToWin.value - lineCount.value
  if (isSuddenDeath.value) {
    return `先連 ${linesToWin.value} 條線就贏！`
  }
  if (missing === 1) {
    return '再連 1 條線就賓果！'
  }
  return `還差 ${missing} 條線`
})

const liveMessage = computed(() => {
  if (isEnded.value) {
    const winner = publicState.value?.winner
    if (!winner) {
      return '遊戲結束，無人獲勝'
    }
    return winner.id === myId.value ? '遊戲結束，你贏了' : `遊戲結束，${winner.nickname} 獲勝`
  }
  if (latestNumber.value != null) {
    return `最新號碼 ${latestNumber.value}，已完成 ${lineCount.value} 條線`
  }
  return statusLabel.value
})
</script>

<template>
  <main class="mx-auto flex min-h-screen w-full max-w-[400px] flex-col gap-4 px-[18px] py-[18px]">
    <PixelHud
      :status-label="statusLabel"
      :is-alert="isSuddenDeath"
      :nickname="joined ? nickname : ''"
      :pool-max="poolMax"
    />
    <p
      class="sr-only"
      role="status"
      aria-live="polite"
    >
      {{ liveMessage }}
    </p>

    <!-- 尚未加入：輸入暱稱 -->
    <NicknameJoin
      v-if="!joined"
      :error="lastError"
      :connected="connected"
      :lines-to-win="linesToWin"
      @join="handleJoin"
    />

    <!-- 等待中：填卡 / 填卡完成 -->
    <template v-else-if="isWaiting">
      <CardReady
        v-if="hasSubmitted"
        :card-state="cardState"
      />
      <CardFill
        v-else
        :pool-max="poolMax"
        :server-error="lastError"
        @submit="handleSubmitCard"
      />
    </template>

    <!-- 進行中 -->
    <template v-else-if="isDrawing">
      <LatestNumber
        :number="latestNumber"
        :ball-index="drawnNumbers.length"
        :line-count="lineCount"
        :lines-to-win="linesToWin"
      />
      <PlayBoard
        :card-state="cardState"
        :latest-number="latestNumber"
      >
        <template #hint>
          {{ playHint }}
        </template>
      </PlayBoard>
      <DrawLog
        :drawn-numbers="drawnNumbers"
        :latest-number="latestNumber"
        :pool-max="poolMax"
      />
    </template>

    <!-- 加賽中：參賽者 / 觀戰者 -->
    <template v-else-if="isSuddenDeath">
      <template v-if="isFinalist">
        <SuddenDeathBanner
          :finalist-names="finalistNames"
          :lines-to-win="linesToWin"
        />
        <LatestNumber
          :number="latestNumber"
          :ball-index="drawnNumbers.length"
          :line-count="lineCount"
          :lines-to-win="linesToWin"
          label="加賽最新號碼"
          tag="SUDDEN DEATH"
        />
        <PlayBoard
          :card-state="cardState"
          :latest-number="latestNumber"
          label="NEW CARD"
        >
          <template #hint>
            {{ playHint }}
          </template>
        </PlayBoard>
      </template>
      <SpectatorPanel
        v-else
        :finalists="finalists"
        :lines-to-win="linesToWin"
        :drawn-numbers="drawnNumbers"
        :latest-number="latestNumber"
        :pool-max="poolMax"
      />
    </template>

    <!-- 已結束 -->
    <ResultBanner
      v-else-if="isEnded"
      :public-state="publicState"
      :my-id="myId"
      :card-state="cardState"
      :show-card="shouldShowResultCard"
      :lines-to-win="linesToWin"
    />
  </main>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminSocket } from '../../composables/useAdminSocket.js'
import { useAdminAuth } from '../../composables/useAdminAuth.js'
import { SESSION_STATUS } from '../../constants/socketEvents.js'
import { DEFAULT_POOL_MAX, STATUS_LABEL, resolveLinesToWin } from '../../constants/sessionStatus.js'
import AdminHeader from './AdminHeader.vue'
import IdlePanel from './IdlePanel.vue'
import WaitingPanel from './WaitingPanel.vue'
import DrawPanel from './DrawPanel.vue'
import NumberBoard from './NumberBoard.vue'
import PlayerRanking from './PlayerRanking.vue'
import SessionControls from './SessionControls.vue'
import SuddenDeathNotice from './SuddenDeathNotice.vue'
import ResultPanel from './ResultPanel.vue'

const router = useRouter()
const { logout } = useAdminAuth()
const { publicState, connected, lastError, handleOpenGame, handleStartDraw, handleDraw, handleReset } =
  useAdminSocket()

const hasGame = computed(() => Boolean(publicState.value?.hasGame))
const status = computed(() => (hasGame.value ? publicState.value?.status ?? null : null))
const poolMax = computed(() => publicState.value?.poolMax ?? DEFAULT_POOL_MAX)
const latestNumber = computed(() => publicState.value?.latestNumber ?? null)
const drawnNumbers = computed(() => publicState.value?.drawnNumbers ?? [])
const drawnCount = computed(() => publicState.value?.drawnCount ?? 0)
const players = computed(() => publicState.value?.players ?? [])
const activePlayerIds = computed(() => publicState.value?.activePlayerIds ?? [])
const winner = computed(() => publicState.value?.winner ?? null)
const linesToWin = computed(() => resolveLinesToWin(publicState.value))

const submittedCount = computed(() => players.value.filter((player) => player.submitted).length)

const isWaiting = computed(() => status.value === SESSION_STATUS.WAITING)
const isSuddenDeath = computed(() => status.value === SESSION_STATUS.SUDDEN_DEATH)
const isEnded = computed(() => status.value === SESSION_STATUS.ENDED)
const isDrawingPhase = computed(() => status.value === SESSION_STATUS.DRAWING || isSuddenDeath.value)

const statusLabel = computed(() => (hasGame.value ? STATUS_LABEL[status.value] ?? '—' : '尚未開場'))

const handleLogout = () => {
  logout()
  router.replace({ name: 'adminLogin' })
}
</script>

<template>
  <div class="adm-page">
    <AdminHeader
      :status="status"
      :status-label="statusLabel"
      :connected="connected"
      @logout="handleLogout"
    />

    <main class="mx-auto flex max-w-[1200px] flex-col gap-6 p-6">
      <p
        v-if="lastError"
        class="m-0 rounded-xl border border-solid border-adm-brand-line bg-adm-brand-soft px-4 py-3 text-sm text-adm-brand-text"
        role="alert"
      >
        {{ lastError }}
      </p>

      <!-- 尚未開場 -->
      <IdlePanel
        v-if="!hasGame"
        :pool-max="poolMax"
        @open="handleOpenGame"
      />

      <template v-else>
        <SuddenDeathNotice
          v-if="isSuddenDeath"
          :finalist-count="activePlayerIds.length"
          :lines-to-win="linesToWin"
        />
        <ResultPanel
          v-if="isEnded"
          :winner="winner"
          :drawn-count="drawnCount"
          :pool-max="poolMax"
          :is-sudden-death="publicState?.round === SESSION_STATUS.SUDDEN_DEATH"
          @reset="handleReset"
        />

        <div class="flex flex-wrap items-start gap-6">
          <!-- 左欄：主要操作＋號碼盤 -->
          <div class="flex min-w-0 flex-[999_1_560px] flex-col gap-6">
            <WaitingPanel
              v-if="isWaiting"
              :submitted-count="submittedCount"
              :player-count="players.length"
              @start="handleStartDraw"
            />
            <DrawPanel
              v-if="isDrawingPhase"
              :latest-number="latestNumber"
              :drawn-count="drawnCount"
              :pool-max="poolMax"
              :label="isSuddenDeath ? '加賽最新號碼' : '最新號碼'"
              :draw-action="handleDraw"
            />
            <NumberBoard
              :drawn-numbers="drawnNumbers"
              :latest-number="latestNumber"
              :pool-max="poolMax"
            />
          </div>

          <!-- 右欄：玩家＋場次控制 -->
          <div class="flex min-w-0 flex-[1_1_340px] flex-col gap-6">
            <PlayerRanking
              :players="players"
              :status="status"
              :active-player-ids="activePlayerIds"
              :lines-to-win="linesToWin"
              :winner-id="winner?.id ?? null"
            />
            <SessionControls
              v-if="!isEnded"
              @reset="handleReset"
            />
          </div>
        </div>
      </template>
    </main>
  </div>
</template>

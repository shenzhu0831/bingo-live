<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminSocket } from '../../composables/useAdminSocket.js'
import { useAdminAuth } from '../../composables/useAdminAuth.js'
import { SESSION_STATUS } from '../../constants/socketEvents.js'

const router = useRouter()
const { logout } = useAdminAuth()

const { publicState, connected, lastError, handleOpenGame, handleStartDraw, handleDraw, handleReset } =
  useAdminSocket()

const handleLogout = () => {
  logout()
  router.replace({ name: 'adminLogin' })
}

const hasGame = computed(() => Boolean(publicState.value?.hasGame))
const status = computed(() => publicState.value?.status ?? null)
const poolMax = computed(() => publicState.value?.poolMax ?? 36)
const latestNumber = computed(() => publicState.value?.latestNumber ?? null)
const drawnNumbers = computed(() => publicState.value?.drawnNumbers ?? [])
const drawnCount = computed(() => publicState.value?.drawnCount ?? 0)
const winner = computed(() => publicState.value?.winner ?? null)
const noWinner = computed(() => Boolean(publicState.value?.noWinner))

// 排行榜：依已完成線數由高到低
const leaderboard = computed(() =>
  [...(publicState.value?.players ?? [])].sort((a, b) => b.lineCount - a.lineCount),
)

const isDrawingPhase = computed(
  () => status.value === SESSION_STATUS.DRAWING || status.value === SESSION_STATUS.SUDDEN_DEATH,
)

const statusLabel = computed(() => {
  const map = {
    [SESSION_STATUS.WAITING]: '等待中',
    [SESSION_STATUS.DRAWING]: '進行中',
    [SESSION_STATUS.SUDDEN_DEATH]: '加賽中',
    [SESSION_STATUS.ENDED]: '已結束',
  }
  return hasGame.value ? map[status.value] ?? '—' : '尚未開場'
})

const resultLabel = computed(() => {
  if (status.value !== SESSION_STATUS.ENDED) {
    return ''
  }
  if (noWinner.value) {
    return '無人獲勝'
  }
  if (winner.value) {
    return `${winner.value.nickname} 獲勝（${winner.value.lineCount} 線）`
  }
  return '遊戲結束'
})
</script>

<template>
  <div
    class="fixed inset-0 overflow-auto bg-[#f4f5f7] text-[#1c2430]"
    style="image-rendering: auto; -webkit-font-smoothing: antialiased; font-family: 'Noto Sans TC', system-ui, -apple-system, 'Segoe UI', sans-serif"
  >
    <div class="mx-auto flex max-w-2xl flex-col gap-5 px-4 py-6">
      <!-- 標頭 -->
      <header class="flex items-center justify-between">
        <h1 class="text-xl font-bold">
          賓果管理員後台
        </h1>
        <div class="flex items-center gap-2">
          <span
            class="rounded-full border border-[#e2e5ea] bg-white px-3 py-1 text-sm font-medium"
            aria-live="polite"
          >
            {{ statusLabel }}
          </span>
          <button
            type="button"
            class="rounded-full border border-[#e2e5ea] bg-white px-3 py-1 text-sm text-[#6b7280] transition hover:bg-[#f4f5f7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#9aa0aa]"
            tabindex="0"
            @click="handleLogout"
          >
            登出
          </button>
        </div>
      </header>

      <p
        v-if="!connected"
        class="text-sm text-[#6b7280]"
        role="status"
      >
        連線中…
      </p>
      <p
        v-if="lastError"
        class="text-sm text-[#e63946]"
        role="alert"
      >
        {{ lastError }}
      </p>

      <!-- 尚未開場 -->
      <section
        v-if="!hasGame"
        class="flex flex-col items-center gap-4 rounded-2xl border border-[#e2e5ea] bg-white p-8 shadow-sm"
      >
        <p class="text-[#6b7280]">
          號碼池固定 1～{{ poolMax }}
        </p>
        <button
          type="button"
          class="rounded-xl bg-[#e63946] px-6 py-3 font-medium text-white shadow-sm transition hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e63946]"
          @click="handleOpenGame"
        >
          開場
        </button>
      </section>

      <template v-else>
        <!-- 抽號區 -->
        <section class="rounded-2xl border border-[#e2e5ea] bg-white p-6 shadow-sm">
          <div class="flex flex-col items-center gap-3">
            <span class="text-sm text-[#6b7280]">
              {{ status === SESSION_STATUS.SUDDEN_DEATH ? '加賽・最新號碼' : '最新號碼' }}
            </span>
            <span
              class="text-6xl font-bold tabular-nums"
              aria-live="polite"
            >
              {{ latestNumber ?? '—' }}
            </span>
            <span class="text-sm text-[#6b7280]">已抽 {{ drawnCount }} / {{ poolMax }}</span>

            <button
              v-if="isDrawingPhase"
              type="button"
              class="mt-2 w-full rounded-xl bg-[#e63946] px-6 py-4 text-lg font-semibold text-white shadow-sm transition hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e63946]"
              @click="handleDraw"
            >
              抽 號
            </button>

            <p
              v-if="resultLabel"
              class="mt-2 text-lg font-semibold text-[#e63946]"
            >
              {{ resultLabel }}
            </p>
          </div>
        </section>

        <!-- 控制列 -->
        <section class="flex flex-wrap gap-3">
          <button
            v-if="status === SESSION_STATUS.WAITING"
            type="button"
            class="flex-1 rounded-xl bg-[#e63946] px-4 py-3 font-medium text-white shadow-sm transition hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e63946]"
            @click="handleStartDraw"
          >
            開始抽號
          </button>
          <button
            type="button"
            class="flex-1 rounded-xl border border-[#e2e5ea] bg-white px-4 py-3 font-medium text-[#1c2430] shadow-sm transition hover:bg-[#f4f5f7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#9aa0aa]"
            @click="handleReset"
          >
            結束 / 重設場次
          </button>
        </section>

        <!-- 玩家排行 -->
        <section class="rounded-2xl border border-[#e2e5ea] bg-white p-5 shadow-sm">
          <h2 class="mb-3 text-sm font-semibold text-[#6b7280]">
            玩家（{{ leaderboard.length }}）
          </h2>
          <ul class="flex flex-col divide-y divide-[#f0f1f4]">
            <li
              v-for="player in leaderboard"
              :key="player.id"
              class="flex items-center justify-between py-2"
            >
              <span class="font-medium">{{ player.nickname }}</span>
              <span class="flex items-center gap-2 text-sm">
                <span class="text-[#6b7280]">{{ player.lineCount }} 線</span>
                <span
                  v-if="player.achieved"
                  class="rounded-full bg-[#e63946] px-2 py-0.5 text-xs text-white"
                >達標</span>
                <span
                  v-else-if="!player.submitted"
                  class="text-xs text-[#9aa0aa]"
                >未填卡</span>
              </span>
            </li>
            <li
              v-if="leaderboard.length === 0"
              class="py-2 text-sm text-[#9aa0aa]"
            >
              尚無玩家加入
            </li>
          </ul>
        </section>

        <!-- 開獎紀錄 -->
        <section
          v-if="drawnNumbers.length > 0"
          class="rounded-2xl border border-[#e2e5ea] bg-white p-5 shadow-sm"
        >
          <h2 class="mb-3 text-sm font-semibold text-[#6b7280]">
            開獎紀錄
          </h2>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="number in drawnNumbers"
              :key="number"
              class="flex h-8 w-8 items-center justify-center rounded-full text-sm tabular-nums"
              :class="
                number === latestNumber
                  ? 'bg-[#e63946] text-white'
                  : 'border border-[#e2e5ea] bg-[#f4f5f7] text-[#1c2430]'
              "
            >
              {{ number }}
            </span>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

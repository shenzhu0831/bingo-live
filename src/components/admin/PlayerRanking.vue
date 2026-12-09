<script setup>
import { computed } from 'vue'
import { SESSION_STATUS } from '../../constants/socketEvents.js'

// 玩家排行：等待中顯示填卡狀態；進行中 / 加賽中 / 已結束依線數排序並標示達標。
// 非本局參賽者（未填卡、加賽淘汰）收合在下方。
const props = defineProps({
  players: { type: Array, default: () => [] },
  status: { type: String, default: null },
  activePlayerIds: { type: Array, default: () => [] },
  linesToWin: { type: Number, required: true },
  winnerId: { type: String, default: null },
})

const TAG_STYLE = {
  win: 'bg-adm-brand text-white',
  achieved: 'bg-adm-brand text-white',
  close: 'bg-cream text-adm-warn-text',
  submitted: 'bg-adm-ok-soft text-adm-ok-text',
  pending: 'bg-[#eef0f4] text-adm-muted',
}

const isWaiting = computed(() => props.status === SESSION_STATUS.WAITING)
const isSuddenDeath = computed(() => props.status === SESSION_STATUS.SUDDEN_DEATH)

// 後端未提供 activePlayerIds 時，以已填卡者視為參賽者。
const activeIdSet = computed(() => {
  if (props.activePlayerIds.length > 0) {
    return new Set(props.activePlayerIds)
  }
  return new Set(props.players.filter((player) => player.submitted).map((player) => player.id))
})

const getTag = (player) => {
  if (isWaiting.value) {
    return player.submitted ? { text: '已填卡', style: TAG_STYLE.submitted } : { text: '未填卡', style: TAG_STYLE.pending }
  }
  if (player.id === props.winnerId) {
    return { text: '獲勝', style: TAG_STYLE.win }
  }
  if (player.achieved) {
    return { text: '達標', style: TAG_STYLE.achieved }
  }
  if (props.linesToWin - player.lineCount === 1 && props.linesToWin > 1) {
    return { text: '差 1 線', style: TAG_STYLE.close }
  }
  return null
}

const rankedPlayers = computed(() => {
  const list = isWaiting.value
    ? props.players
    : props.players.filter((player) => activeIdSet.value.has(player.id))
  const sorted = isWaiting.value ? list : [...list].sort((a, b) => b.lineCount - a.lineCount)
  return sorted.map((player) => ({ ...player, tag: getTag(player) }))
})

const benchedPlayers = computed(() =>
  isWaiting.value ? [] : props.players.filter((player) => !activeIdSet.value.has(player.id)),
)

const title = computed(() => {
  if (isSuddenDeath.value) {
    return '加賽參賽者'
  }
  if (props.status === SESSION_STATUS.ENDED) {
    return '最終排行'
  }
  return isWaiting.value ? '玩家' : '玩家排行'
})

const subtitle = computed(() => {
  if (isWaiting.value) {
    return `${props.players.length} 人加入`
  }
  return `先連 ${props.linesToWin} 線獲勝`
})

const benchedTitle = computed(() => (isSuddenDeath.value ? '已淘汰玩家' : '未參加（未填卡）'))
</script>

<template>
  <section
    class="adm-panel px-6 pb-3 pt-5"
    :aria-label="title"
  >
    <div class="mb-2 flex items-baseline justify-between">
      <h2 class="m-0 text-[15px] font-bold">
        {{ title }}
      </h2>
      <span class="text-[13px] text-adm-muted">{{ subtitle }}</span>
    </div>

    <ol
      v-if="rankedPlayers.length > 0"
      class="m-0 list-none p-0"
    >
      <li
        v-for="(player, index) in rankedPlayers"
        :key="player.id"
        class="flex items-center gap-3 border-0 border-t border-solid border-[#f0f1f4] py-2.5"
      >
        <span class="w-[22px] text-[13px] font-bold tabular-nums text-adm-muted">{{ index + 1 }}</span>
        <span class="min-w-0 flex-1 truncate font-medium">{{ player.nickname }}</span>
        <template v-if="!isWaiting">
          <span
            class="flex gap-1"
            aria-hidden="true"
          >
            <span
              v-for="line in linesToWin"
              :key="line"
              class="h-2 w-[18px] rounded-[3px]"
              :class="line <= player.lineCount ? 'bg-adm-brand' : 'bg-adm-border'"
            />
          </span>
          <span class="w-10 text-right text-[13px] text-adm-muted">{{ player.lineCount }} 線</span>
        </template>
        <span
          v-if="player.tag"
          class="adm-tag"
          :class="player.tag.style"
        >{{ player.tag.text }}</span>
      </li>
    </ol>
    <p
      v-else
      class="m-0 border-0 border-t border-solid border-[#f0f1f4] py-3 text-sm text-adm-muted"
    >
      尚無玩家加入
    </p>

    <details
      v-if="benchedPlayers.length > 0"
      class="border-0 border-t border-solid border-[#f0f1f4] py-3"
    >
      <summary class="adm-focus cursor-pointer text-sm font-bold">
        {{ benchedTitle }}（{{ benchedPlayers.length }}）
      </summary>
      <p class="m-0 mt-2 text-sm leading-relaxed text-adm-muted">
        {{ benchedPlayers.map((player) => player.nickname).join('、') }}
      </p>
    </details>
  </section>
</template>

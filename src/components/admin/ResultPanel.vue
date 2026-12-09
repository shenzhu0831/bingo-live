<script setup>
// 已結束：獲勝者（或無人獲勝）＋重設開始下一局。
defineProps({
  winner: { type: Object, default: null },
  drawnCount: { type: Number, default: 0 },
  poolMax: { type: Number, default: 36 },
  isSuddenDeath: { type: Boolean, default: false },
})

defineEmits(['reset'])
</script>

<template>
  <section
    class="adm-panel flex flex-wrap items-center gap-5 p-6"
    role="status"
  >
    <span
      class="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-[3px] border-solid border-gold-500 bg-cream text-[22px] font-black text-adm-warn-text"
      aria-hidden="true"
    >{{ winner ? '1' : '—' }}</span>

    <div class="flex min-w-[220px] flex-1 flex-col gap-1.5">
      <span class="text-sm text-adm-muted">{{ winner ? '本局獲勝' : '本局結果' }}</span>
      <span class="text-[28px] font-black">{{ winner ? winner.nickname : '無人獲勝' }}</span>
      <span class="text-sm text-adm-muted">
        <template v-if="winner">{{ isSuddenDeath ? '加賽第' : '第' }} {{ drawnCount }} 球連成 {{ winner.lineCount }} 條線・</template>共抽 {{ drawnCount }} / {{ poolMax }} 球
      </span>
    </div>

    <button
      type="button"
      class="adm-btn adm-focus min-h-14 min-w-[220px] text-[17px]"
      @click="$emit('reset')"
    >
      重設，開始下一局
    </button>
  </section>
</template>

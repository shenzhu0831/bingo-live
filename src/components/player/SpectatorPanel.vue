<script setup>
import PixelHeading from './PixelHeading.vue'
import PixelCard from './PixelCard.vue'
import LinePips from './LinePips.vue'
import DrawLog from './DrawLog.vue'

// 加賽觀戰（未進入加賽的玩家）：參賽者進度＋加賽開獎。
defineProps({
  finalists: { type: Array, default: () => [] },
  linesToWin: { type: Number, required: true },
  drawnNumbers: { type: Array, default: () => [] },
  latestNumber: { type: Number, default: null },
  poolMax: { type: Number, default: 36 },
})
</script>

<template>
  <section
    class="flex flex-col gap-4"
    aria-labelledby="spectator-title"
  >
    <PixelHeading
      class="mt-2"
      ribbon="SPECTATOR"
      title="加賽進行中"
      heading-id="spectator-title"
    >
      這局你沒有進入加賽，一起看誰勝出！
    </PixelHeading>

    <PixelCard aria-label="加賽參賽者">
      <template #bar-start>
        <span class="font-pixel text-[9px] tracking-[1.5px] text-gold-300">FINALISTS</span>
      </template>
      <template #bar-end>
        <span class="text-sm text-cream">
          先連 <b class="font-pixel text-xs font-normal text-gold-400">{{ linesToWin }}</b> 線勝
        </span>
      </template>

      <ul class="flex flex-col gap-1.5">
        <li
          v-for="finalist in finalists"
          :key="finalist.id"
          class="pixel-border flex items-center justify-between bg-night-800 px-3 py-2.5"
        >
          <span class="truncate text-[17px] tracking-wide">{{ finalist.nickname }}</span>
          <span class="flex items-center gap-2">
            <LinePips
              :count="finalist.lineCount"
              :total="linesToWin"
            />
            <span class="sr-only">已連 {{ finalist.lineCount }} 線</span>
          </span>
        </li>
      </ul>
    </PixelCard>

    <DrawLog
      title="加賽開獎"
      :drawn-numbers="drawnNumbers"
      :latest-number="latestNumber"
      :pool-max="poolMax"
    />
  </section>
</template>

<script setup>
import LinePips from './LinePips.vue'

// 最新號碼面板：金色大號碼方塊＋第幾球＋已連線數。
defineProps({
  number: { type: Number, default: null },
  ballIndex: { type: Number, default: 0 },
  lineCount: { type: Number, default: 0 },
  linesToWin: { type: Number, required: true },
  label: { type: String, default: '最新號碼' },
  tag: { type: String, default: '' },
})
</script>

<template>
  <section
    class="pixel-panel flex items-center gap-4 p-3.5 shadow-[0_4px_0_#000]"
    :aria-label="label"
  >
    <div
      class="flex h-[104px] w-[104px] shrink-0 items-center justify-center border-4 border-ink bg-gold-400 shadow-[inset_0_6px_0_#fff09a,inset_0_-6px_0_#b4791d,inset_6px_0_0_#fff09a,inset_-6px_0_0_#b4791d]"
    >
      <span class="font-pixel text-[38px] text-brand-700 [text-shadow:3px_3px_0_#f4a93a]">
        {{ number ?? '--' }}
      </span>
    </div>

    <div class="flex min-w-0 flex-col items-start gap-2">
      <span
        v-if="tag"
        class="pixel-ribbon pixel-ribbon--red text-[9px]"
      >{{ tag }}</span>
      <span class="text-sm tracking-[2px] text-gold-300">{{ label }}</span>
      <span class="font-pixel text-[10px] text-silver-400">
        {{ number == null ? 'WAITING' : `BALL #${ballIndex}` }}
      </span>
      <div class="flex items-center gap-2.5">
        <LinePips
          :count="lineCount"
          :total="linesToWin"
        />
        <span class="text-sm text-cream">
          已連 <b class="font-pixel text-xs font-normal text-gold-400">{{ lineCount }}</b> / {{ linesToWin }} 線
        </span>
      </div>
    </div>
  </section>
</template>

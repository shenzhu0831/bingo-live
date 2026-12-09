<script setup>
import PixelHeading from './PixelHeading.vue'
import PlayBoard from './PlayBoard.vue'

// 填卡完成、等待管理員開始抽號（卡片已鎖定）。
defineProps({
  cardState: { type: Object, default: null },
})
</script>

<template>
  <section
    class="flex flex-col gap-4"
    aria-labelledby="ready-title"
  >
    <PixelHeading
      ribbon="READY!"
      title="填卡完成"
      heading-id="ready-title"
    >
      等待主持人開始抽號<span
        class="ml-1.5 font-pixel text-[10px] text-gold-400"
        aria-hidden="true"
      >...</span>
    </PixelHeading>

    <PlayBoard :card-state="cardState">
      <template #hint>
        卡片已鎖定，開始後不能再改
      </template>
    </PlayBoard>

    <div class="pixel-panel flex items-start gap-3 px-3.5 py-3">
      <span class="pixel-key shrink-0">TIP</span>
      <p class="m-0 text-sm leading-relaxed tracking-wide text-cream">
        抽到你卡上的號碼會<b class="font-normal text-gold-300">自動標記</b>，不用手動點。保持畫面開著就好！
      </p>
    </div>
  </section>
</template>

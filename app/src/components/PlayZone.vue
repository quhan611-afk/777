<script setup>
import PokerCard from './PokerCard.vue'

defineProps({
  preview: { type: Object, default: null },
  selectedCards: { type: Array, default: () => [] },
  maxSelect: { type: Number, required: true },
})

const emit = defineEmits(['scoring-pop-end'])
</script>

<template>
  <div class="play-zone">
    <div v-if="preview" class="hand-type-badge">
      {{ preview.name }} &nbsp;+{{ preview.score }} 分
    </div>
    <div class="play-cards">
      <PokerCard
        v-for="card in selectedCards"
        :key="card.suit + card.rank + Math.random()"
        :card="card"
      />
      <div
        v-for="n in (maxSelect - selectedCards.length)"
        :key="'ph' + n"
        class="play-placeholder"
      >+</div>
    </div>
    <div class="zone-hint">选中 1–5 张牌后点击「出牌」</div>
  </div>
</template>

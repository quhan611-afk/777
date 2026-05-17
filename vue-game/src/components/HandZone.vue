<script setup>
import PokerCard from './PokerCard.vue'

const props = defineProps({
  hand: { type: Array, required: true },
  selected: { type: Set, required: true },
  isPlaying: { type: Boolean, default: true },
})

const emit = defineEmits(['toggle'])

function isSelected(index) {
  return props.selected.has(index)
}
</script>

<template>
  <div class="hand-zone">
    <div class="hand-zone-label">手牌 · {{ hand.length }} 张</div>
    <div class="hand-cards">
      <PokerCard
        v-for="(card, index) in hand"
        :key="card.uid || (card.suit + card.rank + '-' + index)"
        :card="card"
        :selected="isSelected(index)"
        :disabled="!isPlaying"
        @click="emit('toggle', index)"
      />
    </div>
  </div>
</template>

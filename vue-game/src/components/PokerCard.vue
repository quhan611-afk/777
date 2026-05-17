<script setup>
defineProps({
  card: { type: Object, required: true },
  selected: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
})
</script>

<template>
  <div
    class="poker-card"
    :class="[
      (card.suit === '♥' || card.suit === '♦') ? 'red-card' : 'black-card',
      { 'card-selected': selected, 'card-disabled': disabled }
    ]"
  >
    <div class="corner tl">
      <span class="rank">{{ card.rank }}</span>
      <span class="suit">{{ card.suit }}</span>
    </div>
    <div class="center-suit">{{ card.suit }}</div>
    <div class="corner br">
      <span class="rank">{{ card.rank }}</span>
      <span class="suit">{{ card.suit }}</span>
    </div>
  </div>
</template>

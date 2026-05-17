<script setup>
defineProps({
  target: Number,
  score: Number,
  handsLeft: Number,
  discardsLeft: Number,
})
</script>

<template>
  <div class="hud">
    <div class="hud-item">
      <div class="hud-label">目标分</div>
      <div class="hud-value target">{{ target }}</div>
    </div>
    <div class="hud-item">
      <div class="hud-label">当前分</div>
      <div class="hud-value score">{{ score }}</div>
    </div>
    <div class="hud-item">
      <div class="hud-label">剩余出牌</div>
      <div class="hud-value plays">{{ handsLeft }}</div>
    </div>
    <div class="hud-item">
      <div class="hud-label">剩余弃牌</div>
      <div class="hud-value discards">{{ discardsLeft }}</div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  canPlay: Boolean,
  canDiscard: Boolean,
  isPlaying: Boolean,
})

const emit = defineEmits(['play', 'discard', 'restart'])
</script>

<template>
  <div class="action-bar">
    <button
      class="btn btn-play"
      :disabled="!canPlay"
      @click="emit('play')"
    >出牌</button>
    <button
      class="btn btn-discard"
      :disabled="!canDiscard"
      @click="emit('discard')"
    >弃牌</button>
    <button class="btn btn-restart" @click="emit('restart')">重新开始</button>
  </div>
</template>

<script setup>
defineProps({
  type: { type: String, default: null }, // 'win' | 'lose' | null
  score: { type: Number, default: 0 },
  target: { type: Number, default: 300 },
})

const emit = defineEmits(['restart'])
</script>

<template>
  <div v-if="type" class="modal-overlay">
    <div v-if="type === 'win'" class="modal-box win">
      <div class="modal-title">Beat the Blind!</div>
      <div class="modal-body">最终得分：{{ score }} 分 — 目标达成！</div>
      <button class="modal-btn" @click="emit('restart')">再来一局</button>
    </div>
    <div v-else class="modal-box lose">
      <div class="modal-title">游戏结束</div>
      <div class="modal-body">最终得分：{{ score }} 分 / 目标 {{ target }} 分 — 继续加油！</div>
      <button class="modal-btn" @click="emit('restart')">重新开始</button>
    </div>
  </div>
</template>

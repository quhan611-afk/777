<script setup>
import { watch, ref } from 'vue'

const props = defineProps({
  pop: { type: Object, default: null },
})

const visible = ref(false)
const key = ref(0)

watch(() => props.pop, (p) => {
  if (p) {
    key.value++
    visible.value = true
    setTimeout(() => { visible.value = false }, 1200)
  }
})
</script>

<template>
  <div
    v-if="visible && pop"
    :key="key"
    class="scoring-pop"
    :style="{ left: pop.x + 'px', top: pop.y + 'px' }"
  >+{{ pop.score }}</div>
</template>

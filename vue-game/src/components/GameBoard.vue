<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { useGame } from '../composables/useGame.js'
import GameHud from './GameHud.vue'
import PlayZone from './PlayZone.vue'
import HandZone from './HandZone.vue'
import ActionBar from './ActionBar.vue'
import GameModal from './GameModal.vue'
import ScoringPop from './ScoringPop.vue'

const GAME_W = 1080
const GAME_H = 640

const {
  state,
  selectedCards,
  handPreview,
  canPlay,
  canDiscard,
  toggleCard,
  playHand,
  discardHand,
  restartGame,
  initGame,
  MAX_SELECT,
} = useGame()

const scale = ref(1)

function updateScale() {
  scale.value = Math.min(window.innerWidth / GAME_W, window.innerHeight / GAME_H)
}

onMounted(() => {
  initGame()
  updateScale()
  window.addEventListener('resize', updateScale)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateScale)
})
</script>

<template>
  <div
    class="game-container"
    :style="{ transform: `translate(-50%, -50%) scale(${scale})` }"
  >
    <GameHud
      :target="state.target"
      :score="state.score"
      :hands-left="state.handsLeft"
      :discards-left="state.discardsLeft"
    />
    <PlayZone
      :preview="handPreview"
      :selected-cards="selectedCards"
      :max-select="MAX_SELECT"
    />
    <HandZone
      :hand="state.hand"
      :selected="state.selected"
      :is-playing="state.gameStatus === 'playing'"
      @toggle="toggleCard"
    />
    <ActionBar
      :can-play="canPlay"
      :can-discard="canDiscard"
      :is-playing="state.gameStatus === 'playing'"
      @play="playHand"
      @discard="discardHand"
      @restart="restartGame"
    />
    <GameModal
      :type="state.modal"
      :score="state.score"
      :target="state.target"
      @restart="restartGame"
    />
    <ScoringPop :pop="state.scoringPop" />
  </div>
</template>

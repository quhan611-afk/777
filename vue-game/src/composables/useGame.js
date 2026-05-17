import { reactive, computed } from 'vue'

/* ========== CONSTANTS ========== */
const SUITS = ["♥", "♦", "♣", "♠"]
const RANKS = ["A","2","3","4","5","6","7","8","9","10","J","Q","K"]
const TARGET_SCORE = 300
const MAX_HAND = 8
const MAX_SELECT = 5
const MAX_PLAYS = 4
const MAX_DISCARDS = 3

const HAND_TYPES = [
  { name: "皇家同花顺", base: 100, mult: 8, id: "royal_flush" },
  { name: "同花顺",     base: 100, mult: 8, id: "straight_flush" },
  { name: "四条",       base: 60,  mult: 7, id: "four_of_a_kind" },
  { name: "葫芦",       base: 40,  mult: 4, id: "full_house" },
  { name: "同花",       base: 35,  mult: 4, id: "flush" },
  { name: "顺子",       base: 30,  mult: 4, id: "straight" },
  { name: "三条",       base: 30,  mult: 3, id: "three_of_a_kind" },
  { name: "两对",       base: 20,  mult: 2, id: "two_pair" },
  { name: "对子",       base: 10,  mult: 2, id: "pair" },
  { name: "高牌",       base: 5,   mult: 1, id: "high_card" },
]

const RANK_ORDER = { "2":2,"3":3,"4":4,"5":5,"6":6,"7":7,"8":8,"9":9,"10":10,"J":11,"Q":12,"K":13,"A":14 }

function rankValue(rank) {
  if (rank === "A") return 11
  if (rank === "K" || rank === "Q" || rank === "J") return 10
  return parseInt(rank, 10)
}

/* ========== DECK ========== */
function createDeck() {
  const deck = []
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ suit, rank, value: rankValue(rank) })
    }
  }
  return deck
}

function shuffle(deck) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}

/* ========== HAND EVALUATION ========== */
function isStraight(sortedVals) {
  if (sortedVals.length < 5) return false
  let straight = true
  for (let i = 1; i < sortedVals.length; i++) {
    if (sortedVals[i] !== sortedVals[i - 1] + 1) { straight = false; break }
  }
  if (straight) return true
  const aceLow = [2, 3, 4, 5, 14]
  if (sortedVals.length === 5) {
    return aceLow.every(v => sortedVals.includes(v))
  }
  return false
}

function evaluateHand(cards) {
  if (cards.length === 0) return null

  const suits = cards.map(c => c.suit)
  const ranks = cards.map(c => c.rank)
  const values = cards.map(c => RANK_ORDER[c.rank]).sort((a, b) => a - b)

  const isFlush = new Set(suits).size === 1

  const counts = {}
  for (const r of ranks) {
    counts[r] = (counts[r] || 0) + 1
  }
  const freq = Object.values(counts).sort((a, b) => b - a)

  const straight = isStraight(values) && cards.length === 5
  const royal = straight && isFlush &&
    ranks.includes("A") && ranks.includes("K") && ranks.includes("Q") &&
    ranks.includes("J") && ranks.includes("10")

  if (royal && cards.length === 5) return HAND_TYPES.find(h => h.id === "royal_flush")
  if (straight && isFlush && cards.length === 5) return HAND_TYPES.find(h => h.id === "straight_flush")
  if (freq[0] >= 4) return HAND_TYPES.find(h => h.id === "four_of_a_kind")
  if (freq[0] === 3 && freq[1] >= 2) return HAND_TYPES.find(h => h.id === "full_house")
  if (isFlush && cards.length === 5) return HAND_TYPES.find(h => h.id === "flush")
  if (straight) return HAND_TYPES.find(h => h.id === "straight")
  if (freq[0] === 3) return HAND_TYPES.find(h => h.id === "three_of_a_kind")
  if (freq[0] === 2 && freq[1] >= 2) return HAND_TYPES.find(h => h.id === "two_pair")
  if (freq[0] === 2) return HAND_TYPES.find(h => h.id === "pair")
  return HAND_TYPES.find(h => h.id === "high_card")
}

function calculateScore(cards, handType) {
  const chipSum = cards.reduce((sum, c) => sum + c.value, 0)
  return (handType.base + chipSum) * handType.mult
}

/* ========== REACTIVE STATE ========== */
const state = reactive({
  deck: [],
  hand: [],
  selected: new Set(),
  score: 0,
  target: TARGET_SCORE,
  handsLeft: MAX_PLAYS,
  discardsLeft: MAX_DISCARDS,
  gameStatus: "playing", // playing | win | lose
  scoringPop: null, // { x, y, score, id }
  modal: null, // 'win' | 'lose' | null
})

/* ========== COMPUTED ========== */
const selectedCards = computed(() => {
  return Array.from(state.selected)
    .sort((a, b) => a - b)
    .map(i => state.hand[i])
})

const handPreview = computed(() => {
  if (selectedCards.value.length === 0) return null
  const ht = evaluateHand(selectedCards.value)
  if (!ht) return null
  return { name: ht.name, score: calculateScore(selectedCards.value, ht) }
})

const canPlay = computed(() => {
  return state.gameStatus === "playing" &&
    state.selected.size > 0 &&
    state.handsLeft > 0
})

const canDiscard = computed(() => {
  return state.gameStatus === "playing" &&
    state.selected.size > 0 &&
    state.discardsLeft > 0
})

/* ========== ACTIONS ========== */
function drawCards(count) {
  return state.deck.splice(0, count)
}

function fillHand() {
  const needed = MAX_HAND - state.hand.length
  if (needed > 0) {
    state.hand.push(...drawCards(needed))
  }
}

function toggleCard(index) {
  if (state.gameStatus !== "playing") return
  if (state.selected.has(index)) {
    state.selected.delete(index)
  } else {
    if (state.selected.size >= MAX_SELECT) return
    state.selected.add(index)
  }
  // Trigger reactivity for Set
  state.selected = new Set(state.selected)
}

let popId = 0
function triggerScoringPop(score) {
  state.scoringPop = { x: 540, y: 200, score, id: ++popId }
}

function playHand() {
  if (!canPlay.value) return

  const cards = selectedCards.value
  const handType = evaluateHand(cards)
  const points = calculateScore(cards, handType)

  state.score += points
  state.handsLeft--

  const indices = Array.from(state.selected).sort((a, b) => b - a)
  for (const i of indices) {
    state.hand.splice(i, 1)
  }
  state.selected = new Set()

  fillHand()
  triggerScoringPop(points)
  checkGameEnd()
}

function discardHand() {
  if (!canDiscard.value) return

  state.discardsLeft--

  const indices = Array.from(state.selected).sort((a, b) => b - a)
  for (const i of indices) {
    state.hand.splice(i, 1)
  }
  state.selected = new Set()

  fillHand()
  checkGameEnd()
}

function checkGameEnd() {
  if (state.gameStatus !== "playing") return

  if (state.score >= state.target) {
    state.gameStatus = "win"
    state.modal = "win"
  } else if (state.handsLeft <= 0) {
    state.gameStatus = "lose"
    state.modal = "lose"
  } else if (state.deck.length === 0 && state.hand.length === 0) {
    if (state.score < state.target) {
      state.gameStatus = "lose"
      state.modal = "lose"
    }
  }
}

function restartGame() {
  state.deck = shuffle(createDeck())
  state.hand = state.deck.splice(0, MAX_HAND)
  state.selected = new Set()
  state.score = 0
  state.target = TARGET_SCORE
  state.handsLeft = MAX_PLAYS
  state.discardsLeft = MAX_DISCARDS
  state.gameStatus = "playing"
  state.modal = null
  state.scoringPop = null
}

function initGame() {
  state.deck = shuffle(createDeck())
  state.hand = state.deck.splice(0, MAX_HAND)
}

export function useGame() {
  return {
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
  }
}

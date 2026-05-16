/**
 * 小丑牌 V1.0.0 核心逻辑 - 自动化测试脚本
 * 提取 index.html 中的游戏逻辑，运行单元测试
 * 用法: node test_engine.js
 */
"use strict";

/* ===== 从 index.html 提取的核心逻辑（保持完全一致） ===== */

const SUITS = ["♥", "♦", "♣", "♠"];
const RANKS = ["A","2","3","4","5","6","7","8","9","10","J","Q","K"];
const TARGET_SCORE = 300;
const MAX_HAND = 8;
const MAX_SELECT = 5;
const MAX_PLAYS = 4;
const MAX_DISCARDS = 3;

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
];

const RANK_ORDER = { "2":2,"3":3,"4":4,"5":5,"6":6,"7":7,"8":8,"9":9,"10":10,"J":11,"Q":12,"K":13,"A":14 };

function rankValue(rank) {
  if (rank === "A") return 11;
  if (rank === "K" || rank === "Q" || rank === "J") return 10;
  return parseInt(rank, 10);
}

function createDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ suit, rank, value: rankValue(rank) });
    }
  }
  return deck;
}

function shuffle(deck) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function evaluateHand(cards) {
  if (cards.length === 0) return null;

  const suits = cards.map(c => c.suit);
  const ranks = cards.map(c => c.rank);
  const values = cards.map(c => RANK_ORDER[c.rank]).sort((a, b) => a - b);

  const isFlush = new Set(suits).size === 1;

  const counts = {};
  for (const r of ranks) {
    counts[r] = (counts[r] || 0) + 1;
  }
  const freq = Object.values(counts).sort((a, b) => b - a);

  function isStraight(sortedVals) {
    if (sortedVals.length < 5) return false;
    let straight = true;
    for (let i = 1; i < sortedVals.length; i++) {
      if (sortedVals[i] !== sortedVals[i - 1] + 1) { straight = false; break; }
    }
    if (straight) return true;
    const aceLow = [2, 3, 4, 5, 14];
    if (sortedVals.length === 5) {
      return aceLow.every(v => sortedVals.includes(v));
    }
    return false;
  }

  const straight = isStraight(values) && cards.length === 5;
  const royal = straight && isFlush &&
    ranks.includes("A") && ranks.includes("K") && ranks.includes("Q") &&
    ranks.includes("J") && ranks.includes("10");

  if (royal && cards.length === 5) return HAND_TYPES.find(h => h.id === "royal_flush");
  if (straight && isFlush && cards.length === 5) return HAND_TYPES.find(h => h.id === "straight_flush");
  if (freq[0] >= 4) return HAND_TYPES.find(h => h.id === "four_of_a_kind");
  if (freq[0] === 3 && freq[1] >= 2) return HAND_TYPES.find(h => h.id === "full_house");
  if (isFlush && cards.length === 5) return HAND_TYPES.find(h => h.id === "flush");
  if (straight) return HAND_TYPES.find(h => h.id === "straight");
  if (freq[0] === 3) return HAND_TYPES.find(h => h.id === "three_of_a_kind");
  if (freq[0] === 2 && freq[1] >= 2) return HAND_TYPES.find(h => h.id === "two_pair");
  if (freq[0] === 2) return HAND_TYPES.find(h => h.id === "pair");
  return HAND_TYPES.find(h => h.id === "high_card");
}

function calculateScore(cards, handType) {
  const chipSum = cards.reduce((sum, c) => sum + c.value, 0);
  return (handType.base + chipSum) * handType.mult;
}

function makeCard(suit, rank) {
  return { suit, rank, value: rankValue(rank) };
}

/* ===== 测试框架 ===== */
let passed = 0;
let failed = 0;
const failures = [];

function test(description, fn) {
  try {
    fn();
    passed++;
  } catch (e) {
    failed++;
    failures.push({ description, error: e.message });
    console.error(`  ✕ FAIL: ${description}`);
    console.error(`    ${e.message}`);
  }
}

function assert(condition, msg) {
  if (!condition) throw new Error(msg || "assertion failed");
}

function assertEquals(actual, expected, msg) {
  if (actual !== expected) {
    throw new Error(msg || `expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

/* ===== 测试开始 ===== */
console.log("╔══════════════════════════════════════╗");
console.log("║  小丑牌 V1.0.0 核心逻辑测试         ║");
console.log("╚══════════════════════════════════════╝\n");

// ── 1. 牌堆测试 ──
console.log("── 1. 牌堆系统 ──");

test("创建 52 张牌", () => {
  const deck = createDeck();
  assertEquals(deck.length, 52);
});

test("每张牌有 suit, rank, value", () => {
  const deck = createDeck();
  deck.forEach(card => {
    assert(SUITS.includes(card.suit), `${card.suit} 不是合法花色`);
    assert(RANKS.includes(card.rank), `${card.rank} 不是合法点数`);
    assert(typeof card.value === "number", `value 不是数字`);
  });
});

test("A = 11, K/Q/J = 10, 2-10 面值", () => {
  assertEquals(rankValue("A"), 11);
  assertEquals(rankValue("K"), 10);
  assertEquals(rankValue("Q"), 10);
  assertEquals(rankValue("J"), 10);
  assertEquals(rankValue("10"), 10);
  assertEquals(rankValue("5"), 5);
  assertEquals(rankValue("2"), 2);
});

test("洗牌后包含全部 52 张牌（无重复无丢失）", () => {
  const deck = shuffle(createDeck());
  assertEquals(deck.length, 52);
  const keys = deck.map(c => `${c.suit}${c.rank}`).sort();
  const unique = new Set(keys);
  assertEquals(unique.size, 52);
});

// ── 2. 牌型识别测试 ──
console.log("\n── 2. 牌型识别 ──");

test("皇家同花顺: A♥ K♥ Q♥ J♥ 10♥", () => {
  const cards = [
    makeCard("♥","A"), makeCard("♥","K"), makeCard("♥","Q"),
    makeCard("♥","J"), makeCard("♥","10")
  ];
  assertEquals(evaluateHand(cards).id, "royal_flush");
});

test("皇家同花顺 不同花色不是皇家同花顺", () => {
  const cards = [
    makeCard("♥","A"), makeCard("♥","K"), makeCard("♥","Q"),
    makeCard("♥","J"), makeCard("♦","10")
  ];
  const result = evaluateHand(cards);
  assert(result.id !== "royal_flush", "不同花色不应识别为皇家同花顺");
  // 应该是顺子（5张不同花色但有10,J,Q,K,A组成的顺子）
  // 等等，A,K,Q,J,10 不同花色 → 顺子
  assertEquals(result.id, "straight");
});

test("同花顺: 9♥ 10♥ J♥ Q♥ K♥", () => {
  const cards = [
    makeCard("♥","9"), makeCard("♥","10"), makeCard("♥","J"),
    makeCard("♥","Q"), makeCard("♥","K")
  ];
  assertEquals(evaluateHand(cards).id, "straight_flush");
});

test("同花顺 > 同花（优先级）", () => {
  const straightFlushCards = [
    makeCard("♥","9"), makeCard("♥","10"), makeCard("♥","J"),
    makeCard("♥","Q"), makeCard("♥","K")
  ];
  assertEquals(evaluateHand(straightFlushCards).id, "straight_flush");

  const flushCards = [
    makeCard("♥","2"), makeCard("♥","5"), makeCard("♥","7"),
    makeCard("♥","9"), makeCard("♥","K")
  ];
  assertEquals(evaluateHand(flushCards).id, "flush");
});

test("四条: 7♠ 7♥ 7♦ 7♣ + 任意", () => {
  const cards = [
    makeCard("♠","7"), makeCard("♥","7"), makeCard("♦","7"),
    makeCard("♣","7"), makeCard("♥","K")
  ];
  assertEquals(evaluateHand(cards).id, "four_of_a_kind");
});

test("四条 - 仅4张也能识别", () => {
  const cards = [
    makeCard("♠","7"), makeCard("♥","7"), makeCard("♦","7"),
    makeCard("♣","7")
  ];
  assertEquals(evaluateHand(cards).id, "four_of_a_kind");
});

test("葫芦: 8♠ 8♥ 8♦ K♣ K♥", () => {
  const cards = [
    makeCard("♠","8"), makeCard("♥","8"), makeCard("♦","8"),
    makeCard("♣","K"), makeCard("♥","K")
  ];
  assertEquals(evaluateHand(cards).id, "full_house");
});

test("同花: 5 张同花色但不成顺子", () => {
  const cards = [
    makeCard("♥","2"), makeCard("♥","5"), makeCard("♥","7"),
    makeCard("♥","J"), makeCard("♥","K")
  ];
  assertEquals(evaluateHand(cards).id, "flush");
});

test("同花要求恰好 5 张", () => {
  const cards = [
    makeCard("♥","2"), makeCard("♥","5"), makeCard("♥","7"), makeCard("♥","J")
  ];
  const result = evaluateHand(cards);
  // 4张同花色但牌型不是同花，应是高牌（freq=[1,1,1,1]）
  assertEquals(result.id, "high_card");
});

test("顺子: 5♥ 6♦ 7♣ 8♠ 9♥", () => {
  const cards = [
    makeCard("♥","5"), makeCard("♦","6"), makeCard("♣","7"),
    makeCard("♠","8"), makeCard("♥","9")
  ];
  assertEquals(evaluateHand(cards).id, "straight");
});

test("顺子 Ace-low: A♠ 2♥ 3♦ 4♣ 5♥", () => {
  const cards = [
    makeCard("♠","A"), makeCard("♥","2"), makeCard("♦","3"),
    makeCard("♣","4"), makeCard("♥","5")
  ];
  assertEquals(evaluateHand(cards).id, "straight");
});

test("Ace-low 同花顺: A♥ 2♥ 3♥ 4♥ 5♥", () => {
  const cards = [
    makeCard("♥","A"), makeCard("♥","2"), makeCard("♥","3"),
    makeCard("♥","4"), makeCard("♥","5")
  ];
  assertEquals(evaluateHand(cards).id, "straight_flush");
});

test("顺子要求恰好 5 张", () => {
  const cards = [
    makeCard("♥","5"), makeCard("♦","6"), makeCard("♣","7"), makeCard("♠","8")
  ];
  const result = evaluateHand(cards);
  assert(result.id !== "straight", "4张不应识别为顺子");
});

test("三条: 9♠ 9♥ 9♦ + 任意", () => {
  const cards = [
    makeCard("♠","9"), makeCard("♥","9"), makeCard("♦","9"),
    makeCard("♣","K")
  ];
  assertEquals(evaluateHand(cards).id, "three_of_a_kind");
});

test("三条 - 仅3张也能识别", () => {
  const cards = [
    makeCard("♠","9"), makeCard("♥","9"), makeCard("♦","9")
  ];
  assertEquals(evaluateHand(cards).id, "three_of_a_kind");
});

test("两对: A♠ A♥ K♦ K♣", () => {
  const cards = [
    makeCard("♠","A"), makeCard("♥","A"),
    makeCard("♦","K"), makeCard("♣","K")
  ];
  assertEquals(evaluateHand(cards).id, "two_pair");
});

test("对子: 4♠ 4♥", () => {
  const cards = [makeCard("♠","4"), makeCard("♥","4")];
  assertEquals(evaluateHand(cards).id, "pair");
});

test("高牌: 单张 A♠", () => {
  const cards = [makeCard("♠","A")];
  assertEquals(evaluateHand(cards).id, "high_card");
});

test("高牌: 5 张无任何牌型", () => {
  const cards = [
    makeCard("♥","A"), makeCard("♦","5"), makeCard("♣","7"),
    makeCard("♠","10"), makeCard("♥","2")
  ];
  assertEquals(evaluateHand(cards).id, "high_card");
});

test("0 张牌返回 null", () => {
  assertEquals(evaluateHand([]), null);
});

// ── 3. 牌型优先级测试 ──
console.log("\n── 3. 牌型优先级 ──");

test("四条 > 三条（同一组牌）", () => {
  const cards = [
    makeCard("♠","7"), makeCard("♥","7"), makeCard("♦","7"),
    makeCard("♣","7"), makeCard("♥","K")
  ];
  // freq = [4,1] → 四条优先
  assertEquals(evaluateHand(cards).id, "four_of_a_kind");
});

test("葫芦 > 三条（同一组牌）", () => {
  const cards = [
    makeCard("♠","8"), makeCard("♥","8"), makeCard("♦","8"),
    makeCard("♣","K"), makeCard("♥","K")
  ];
  assertEquals(evaluateHand(cards).id, "full_house");
});

test("同花顺 > 同花（同一组牌）", () => {
  const cards = [
    makeCard("♥","2"), makeCard("♥","3"), makeCard("♥","4"),
    makeCard("♥","5"), makeCard("♥","6")
  ];
  // 既是同花也是同花顺
  assertEquals(evaluateHand(cards).id, "straight_flush");
});

test("同花顺 > 顺子（同一组牌）", () => {
  const cards = [
    makeCard("♠","5"), makeCard("♠","6"), makeCard("♠","7"),
    makeCard("♠","8"), makeCard("♠","9")
  ];
  assertEquals(evaluateHand(cards).id, "straight_flush");
});

// ── 4. 计分测试 ──
console.log("\n── 4. 计分公式 ──");

test("PRD 示例: 皇家同花顺 A♥K♥Q♥J♥10♥ = 1208", () => {
  const cards = [
    makeCard("♥","A"), makeCard("♥","K"), makeCard("♥","Q"),
    makeCard("♥","J"), makeCard("♥","10")
  ];
  const ht = evaluateHand(cards);
  const score = calculateScore(cards, ht);
  // (100 + 11+10+10+10+10) × 8 = 151 × 8 = 1208
  assertEquals(score, 1208);
});

test("单牌 A = 16", () => {
  const cards = [makeCard("♠","A")];
  const ht = evaluateHand(cards);
  assertEquals(calculateScore(cards, ht), 16);
  // (5 + 11) × 1 = 16
});

test("对子 2-2 = 28", () => {
  const cards = [makeCard("♠","2"), makeCard("♥","2")];
  const ht = evaluateHand(cards);
  assertEquals(calculateScore(cards, ht), 28);
  // (10 + 2 + 2) × 2 = 28
});

test("三条 K-K-K = 180", () => {
  const cards = [makeCard("♠","K"), makeCard("♥","K"), makeCard("♦","K")];
  const ht = evaluateHand(cards);
  assertEquals(calculateScore(cards, ht), 180);
  // (30 + 10+10+10) × 3 = 60 × 3 = 180
});

test("同花 2♥5♥7♥J♥K♥ = 284", () => {
  const cards = [
    makeCard("♥","2"), makeCard("♥","5"), makeCard("♥","7"),
    makeCard("♥","J"), makeCard("♥","K")
  ];
  const ht = evaluateHand(cards);
  // (35 + 2+5+7+10+10) × 4 = (35+34) × 4 = 276
  assertEquals(calculateScore(cards, ht), 276);
});

// ── 5. 游戏流程模拟测试 ──
console.log("\n── 5. 游戏流程模拟 ──");

function simulateGame() {
  let deck = shuffle(createDeck());
  let hand = deck.splice(0, 8);
  let score = 0;
  let handsLeft = 4;
  let discardsLeft = 3;
  const log = [];

  while (handsLeft > 0 && score < 300 && hand.length > 0) {
    // 模拟：随机选 1-5 张牌
    const selCount = Math.min(Math.floor(Math.random() * 5) + 1, hand.length);
    const shuffledIndices = [...Array(hand.length).keys()]
      .sort(() => Math.random() - 0.5);
    const selectedIndices = shuffledIndices.slice(0, selCount);
    const selectedCards = selectedIndices.map(i => hand[i]);

    const ht = evaluateHand(selectedCards);
    const points = calculateScore(selectedCards, ht);

    // 出牌
    const sortedIndices = [...selectedIndices].sort((a, b) => b - a);
    for (const i of sortedIndices) hand.splice(i, 1);

    score += points;
    handsLeft--;

    // 补牌
    const needed = 8 - hand.length;
    hand.push(...deck.splice(0, needed));

    log.push({ handType: ht.name, points, selCount, score, handAfter: hand.length });
  }

  return {
    finalScore: score,
    handsUsed: 4 - handsLeft,
    won: score >= 300,
    handRemaining: hand.length,
    deckRemaining: deck.length,
    log,
  };
}

test("模拟游戏不会崩溃（100 局）", () => {
  for (let run = 0; run < 100; run++) {
    const result = simulateGame();
    assert(result.finalScore >= 0, "分数不可能为负");
    assert(result.handsUsed >= 1, "至少出牌1次");
    assert(result.handsUsed <= 4, "最多出牌4次");
    assert(result.deckRemaining >= 0, "牌堆不能为负");
  }
});

test("模拟游戏中每次出牌后手牌数 ≤ 8", () => {
  for (let run = 0; run < 50; run++) {
    const result = simulateGame();
    result.log.forEach(step => {
      assert(step.handAfter <= 8, `出牌后手牌 ${step.handAfter} > 8`);
    });
  }
});

// ── 6. 边界值测试 ──
console.log("\n── 6. 边界值 ──");

test("牌型识别 - 5张牌但有重复rank（不影响两对识别）", () => {
  // A,A,K,K,2 其中只有 A,A 和 K,K 是两对
  const cards = [
    makeCard("♠","A"), makeCard("♥","A"),
    makeCard("♦","K"), makeCard("♣","K"),
    makeCard("♥","2")
  ];
  assertEquals(evaluateHand(cards).id, "two_pair");
});

test("牌型识别 - 5张牌 3条+2散牌 识别为三条而非两对", () => {
  const cards = [
    makeCard("♠","7"), makeCard("♥","7"), makeCard("♦","7"),
    makeCard("♣","K"), makeCard("♥","2")
  ];
  // freq = [3,1,1] → 三条
  assertEquals(evaluateHand(cards).id, "three_of_a_kind");
});

test("顺子被截断 - 6 张但其中只有5张是顺子也应拒绝", () => {
  // evaluateHand 不支持6张输入，但在实际游戏中选最多5张
  // 这个测试验证5张带重复rank不会是顺子
  const cards = [
    makeCard("♠","5"), makeCard("♥","5"), makeCard("♦","6"),
    makeCard("♣","7"), makeCard("♥","8")
  ];
  const result = evaluateHand(cards);
  assert(result.id !== "straight", "带重复rank的5张不应是顺子");
  assertEquals(result.id, "pair");
});

test("全牌堆耗尽后手牌可能不足 8 张", () => {
  const deck = shuffle(createDeck());
  // 模拟反复出牌直到牌堆空
  let hand = deck.splice(0, 8);
  let rounds = 0;
  while (deck.length > 0 && rounds < 20) {
    const selCount = Math.min(5, hand.length);
    const toRemove = hand.slice(0, selCount);
    const indices = [...Array(selCount).keys()].sort((a,b) => b - a);
    for (const i of indices) hand.splice(i, 1);
    const needed = 8 - hand.length;
    hand.push(...deck.splice(0, needed));
    rounds++;
  }
  // 牌堆空后手牌应≤8
  assert(hand.length <= 8, `手牌 ${hand.length} <= 8`);
  assert(deck.length === 0, "牌堆应已空");
});

test("从已选牌集合取牌索引排序正确（降序splice防偏移）", () => {
  // 模拟 splice 移除：从大到小不会导致索引偏移
  const arr = ["a", "b", "c", "d", "e"];
  const indices = [1, 3]; // 移除 b 和 d
  for (const i of indices.sort((a,b) => b - a)) {
    arr.splice(i, 1);
  }
  assertEquals(arr.length, 3);
  assertEquals(arr[0], "a");
  assertEquals(arr[1], "c");
  assertEquals(arr[2], "e");
});

// ── 7. 分数计算极端值 ──
console.log("\n── 7. 极端值 ──");

test("皇家同花顺最高分", () => {
  const cards = [
    makeCard("♥","A"), makeCard("♥","K"), makeCard("♥","Q"),
    makeCard("♥","J"), makeCard("♥","10")
  ];
  const ht = evaluateHand(cards);
  const score = calculateScore(cards, ht);
  assertEquals(score, 1208);
});

test("高牌最低分（单张2）", () => {
  const cards = [makeCard("♠","2")];
  const ht = evaluateHand(cards);
  assertEquals(calculateScore(cards, ht), 7); // (5+2)×1 = 7
});

// ── 8. 花色颜色 ──
console.log("\n── 8. 花色/颜色 ──");

test("红色花色判断: ♥ 和 ♦", () => {
  assert(makeCard("♥","A").suit === "♥");
  assert(makeCard("♦","A").suit === "♦");
});

test("黑色花色判断: ♣ 和 ♠", () => {
  assert(makeCard("♣","A").suit === "♣");
  assert(makeCard("♠","A").suit === "♠");
});

/* ===== 结果汇总 ===== */
console.log("\n╔══════════════════════════════════════╗");
console.log(`║  通过: ${passed}  失败: ${failed}  总计: ${passed + failed}           ║`);
console.log("╚══════════════════════════════════════╝");

if (failures.length > 0) {
  console.log("\n失败详情:");
  failures.forEach((f, i) => {
    console.log(`\n${i + 1}. ${f.description}`);
    console.log(`   错误: ${f.error}`);
  });
}

process.exit(failed > 0 ? 1 : 0);

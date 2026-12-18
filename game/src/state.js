// EMBER LEDGER engine: run state, battle rules, the burn-to-fuel hook.
// Core hook in one line: every card you burn adds +1 Fuel, and Fuel is
// spent automatically to strengthen the next card you play.
import { CARDS, KEEPERS, RELICS, byId, counters, starterDeck } from "./cards.js";

export function mulberry(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle(rng, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function newRun(seed) {
  const rng = mulberry(seed || 1);
  return {
    rng, seed: seed || 1, screen: "title", keeperIdx: 0,
    hp: 50, maxHp: 50, score: 0, deck: starterDeck(),
    relics: [RELICS[0], RELICS[2], RELICS[6]], log: [],
    stats: { played: 0, burned: 0, counters: 0, biggest: 0, turns: 0 },
    battle: null, draft: null, banner: "", muted: false,
  };
}

function enemyDeck(rng, keeper) {
  const pool = CARDS.filter((x) => x.suit === keeper.suit || x.suit === "star");
  const deck = [];
  for (let i = 0; i < 18; i++) deck.push(pool[Math.floor(rng() * pool.length)].id);
  return shuffle(rng, deck);
}

export function startBattle(run) {
  const keeper = KEEPERS[run.keeperIdx];
  const b = {
    keeper, turn: 1, phase: "player",
    me: { hp: run.hp, maxHp: run.maxHp, blk: 0, burn: 0, weak: 0 },
    foe: { hp: keeper.hp, maxHp: keeper.hp, blk: 0, burn: 0, weak: 0 },
    energy: 3, maxEnergy: 3, fuel: hasRelic(run, "Oil Lamp") ? 2 : 0,
    drawPile: shuffle(run.rng, run.deck), hand: [], discard: [], exhaust: [],
    foeDraw: enemyDeck(run.rng, keeper), foeHand: [], foeDiscard: [],
    chain: [], lastPlayed: null, intent: null, firstStrike: true, mirrorUsed: false,
  };
  run.battle = b; run.screen = "battle"; run.log = [];
  drawCards(run, 5 + (hasRelic(run, "Brass Telescope") ? 1 : 0));
  drawFoe(run, 5);
  if (hasRelic(run, "Borrowed Hour")) b.energy += 1;
  say(run, `⚔️ <b>${keeper.name}</b> — ${keeper.title}.`);
  say(run, `🔥 Burn a card (right-click or B) to light the next one.`);
  return b;
}
export function hasRelic(run, name) { return run.relics.some((r) => r.name === name); }
export function say(run, html) { run.log.unshift(html); run.log = run.log.slice(0, 9); }

export function drawCards(run, n) {
  const b = run.battle;
  for (let i = 0; i < n; i++) {
    if (!b.drawPile.length) { b.drawPile = shuffle(run.rng, b.discard); b.discard = []; }
    if (b.drawPile.length && b.hand.length < 9) b.hand.push(b.drawPile.pop());
  }
}
export function drawFoe(run, n) {
  const b = run.battle;
  for (let i = 0; i < n; i++) {
    if (!b.foeDraw.length) { b.foeDraw = shuffle(run.rng, b.foeDiscard); b.foeDiscard = []; }
    if (b.foeDraw.length && b.foeHand.length < 7) b.foeHand.push(b.foeDraw.pop());
  }
}

function hurt(target, amount) {
  const through = Math.max(0, amount - target.blk);
  target.blk = Math.max(0, target.blk - amount);
  target.hp -= through;
  return through;
}

// Play hand[index]. Fuel boosts damage/block/heal of this one card, then
// is spent. Countering the intent's suit halves it and feeds the flame.
export function playCard(run, index) {
  const b = run.battle;
  if (!b || b.phase !== "player") return null;
  const card = byId[b.hand[index]];
  if (!card || card.cost > b.energy) return null;
  b.hand.splice(index, 1);
  b.energy -= card.cost;
  const fuel = b.fuel; b.fuel = 0;
  const fx = card.fx, events = [];
  let boosted = 0;
  if (fx.dmg) {
    let dmg = fx.dmg + fuel + (card.suit === "star" && hasRelic(run, "Loaded Die") ? 3 : 0);
    if (b.firstStrike && hasRelic(run, "Pocket Fuse")) dmg += 4;
    b.firstStrike = false;
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) events.push({ type: "hit", who: "foe", amount: hurt(b.foe, dmg) });
    boosted = dmg; run.stats.biggest = Math.max(run.stats.biggest, dmg * hits);
  }
  if (fx.blk) { b.me.blk += fx.blk + (fx.dmg ? 0 : fuel); boosted = Math.max(boosted, fx.blk + fuel); }
  if (fx.heal) {
    const heal = fx.heal + (fx.dmg || fx.blk ? 0 : fuel) + (hasRelic(run, "Honey Jar") ? 2 : 0);
    b.me.hp = Math.min(b.me.maxHp, b.me.hp + heal); events.push({ type: "heal", amount: heal });
  }
  if (fx.burn) b.foe.burn += fx.burn;
  if (fx.weak) b.foe.weak += fx.weak;
  if (fx.fuel) b.fuel += fx.fuel;
  if (fx.energy) b.energy += fx.energy;
  if (fx.draw) drawCards(run, fx.draw);
  if (fx.cleanse) b.me.burn = 0;
  if (fx.self) b.me.hp -= fx.self;
  if (b.intent && (counters(card.suit, b.intent.suit) || card.suit === "star")) {
    if (!b.intent.countered) {
      b.intent.countered = true; run.stats.counters++;
      b.fuel += hasRelic(run, "Ember Magnet") ? 2 : 1;
      events.push({ type: "counter" });
      say(run, `🛡️ <b>Counter!</b> ${card.name} blunts the intent. +Fuel.`);
    }
  }
  b.chain.push(card.suit); if (b.chain.length > 5) b.chain.shift();
  b.lastPlayed = card; run.stats.played++;
  run.score += 5 + boosted;
  say(run, `${card.suit === "ember" ? "🔥" : card.suit === "tide" ? "🌊" : card.suit === "thorn" ? "🌿" : "✦"} You play <b>${card.name}</b>${fuel ? ` (+${fuel} fuel)` : ""}.`);
  if (fx.exhaust) { b.exhaust.push(card.id); if (hasRelic(run, "Ash Urn")) b.fuel += 1; }
  else b.discard.push(card.id);
  checkEnd(run);
  return events;
}

// The hook: burn a hand card into Fuel instead of playing it.
export function burnCard(run, index) {
  const b = run.battle;
  if (!b || b.phase !== "player" || !b.hand[index]) return false;
  const card = byId[b.hand.splice(index, 1)[0]];
  const gain = 1 + (hasRelic(run, "Asbestos Gloves") ? 1 : 0) + (card.rarity === "legend" ? 2 : card.rarity === "rare" ? 1 : 0);
  b.fuel += gain; b.exhaust.push(card.id); run.stats.burned++;
  b.lastPlayed = card;
  say(run, `♨️ You burn <b>${card.name}</b> — the flame grows by ${gain}.`);
  return true;
}

export function checkEnd(run) {
  const b = run.battle;
  if (!b || run.screen !== "battle") return;
  if (b.foe.hp <= 0) {
    run.hp = Math.max(1, b.me.hp);
    const gain = 300 + run.keeperIdx * 120 + Math.max(0, b.me.hp) * 4 +
      (hasRelic(run, "Ledger Key") ? 150 : 0) +
      (b.me.hp >= b.me.maxHp && hasRelic(run, "Moon Receipt") ? 500 : 0);
    run.score += gain;
    if (hasRelic(run, "Acorn Vault")) run.hp = Math.min(run.maxHp, run.hp + 4);
    if (run.keeperIdx >= KEEPERS.length - 1) { run.screen = "win"; return; }
    const pool = shuffle(run.rng, CARDS.filter((x) => x.rarity !== "common" || run.rng() < 0.5));
    run.draft = pool.slice(0, hasRelic(run, "Double Coin") ? 4 : 3).map((x) => x.id);
    run.screen = "draft"; run.lastGain = gain;
  } else if (b.me.hp <= 0) {
    run.hp = 0; run.screen = "loss";
  }
}

export function pickDraft(run, cardId) {
  if (cardId) run.deck.push(cardId);
  if ((run.keeperIdx + 1) % 3 === 0) {
    const fresh = RELICS.filter((r) => !run.relics.includes(r));
    if (fresh.length) run.relics.push(fresh[Math.floor(run.rng() * fresh.length)]);
  }
  run.keeperIdx++;
  run.hp = Math.min(run.maxHp, run.hp + 11);
  startBattle(run);
}

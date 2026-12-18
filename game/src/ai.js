// EMBER LEDGER keeper AI: a readable intent you can counter, then a
// turn that plays its face-up hand with simple, legible priorities.
import { byId, SUITS } from "./cards.js";
import { checkEnd, drawCards, drawFoe, hasRelic, say } from "./state.js";

function threat(card) {
  const fx = card.fx;
  return (fx.dmg || 0) * (fx.hits || 1) + (fx.burn || 0) * 2 + (fx.blk || 0) * 0.6 + (fx.heal || 0);
}

// The intent is the keeper's most dangerous affordable card, shown face-up
// so the player can counter its suit before it lands.
export function chooseIntent(run) {
  const b = run.battle;
  let best = null, bestScore = -1;
  b.foeHand.forEach((id, i) => {
    const card = byId[id], s = threat(card) - card.cost;
    if (s > bestScore) { bestScore = s; best = { index: i, card, suit: card.suit, countered: false }; }
  });
  b.intent = best;
  return best;
}
export function intentText(run) {
  const b = run.battle;
  if (!b.intent) return { big: "—", hint: "" };
  const card = b.intent.card, fx = card.fx, parts = [];
  if (fx.dmg) parts.push(`Strike ${fx.dmg * (fx.hits || 1)}`);
  if (fx.burn) parts.push(`Burn ${fx.burn}`);
  if (fx.blk) parts.push(`Block ${fx.blk}`);
  if (fx.heal) parts.push(`Heal ${fx.heal}`);
  if (fx.weak) parts.push(`Weaken you`);
  const counterSuit = Object.keys(SUITS).find((s) => SUITS[s].beats === card.suit);
  return {
    big: `${SUITS[card.suit].icon} ${card.name}: ${parts.join(" + ") || "scheming"}`,
    hint: b.intent.countered
      ? "Countered — this lands at half strength."
      : `Counter with ${SUITS[counterSuit].icon} ${SUITS[counterSuit].name} (or ✦ Star) to halve it and gain Fuel.`,
  };
}

function foeHurt(run, amount) {
  const b = run.battle;
  let dmg = amount;
  if (b.foe.weak > 0) dmg = Math.ceil(dmg * 0.7);
  if (hasRelic(run, "Mirror Shard") && !b.mirrorUsed && dmg > 0) { dmg = Math.ceil(dmg / 2); b.mirrorUsed = true; }
  const through = Math.max(0, dmg - b.me.blk);
  b.me.blk = Math.max(0, b.me.blk - dmg);
  b.me.hp -= through;
  return through;
}

// End of player turn: burn ticks, the keeper plays, a fresh hand is dealt.
export function endTurn(run) {
  const b = run.battle;
  if (!b || b.phase !== "player") return [];
  const events = [];
  b.phase = "foe"; run.stats.turns++;
  if (hasRelic(run, "Fair Scales") && b.me.blk >= 6) {
    b.foe.hp -= Math.floor(b.me.blk / 6);
    say(run, `⚖️ Fair Scales: your Block bites back.`);
  }
  tickBurn(run, "foe"); checkEnd(run);
  if (run.screen !== "battle") return events;

  let energy = 3 + (run.keeperIdx >= 8 ? 1 : 0);
  const order = b.foeHand.map((id, i) => i).sort((x, y) => {
    const intentFirst = (i) => (b.intent && i === b.intent.index ? 100 : 0);
    return intentFirst(y) + threat(byId[b.foeHand[y]]) - intentFirst(x) - threat(byId[b.foeHand[x]]);
  });
  const played = [];
  for (const i of order) {
    const card = byId[b.foeHand[i]];
    if (!card || card.cost > energy) continue;
    if (b.foe.hp < b.foe.maxHp * 0.35 && card.fx.dmg && !card.fx.heal && played.length) continue;
    energy -= card.cost; played.push(i);
    const halved = b.intent && i === b.intent.index && b.intent.countered;
    const fx = card.fx;
    if (fx.dmg) {
      const dmg = Math.ceil(fx.dmg * (halved ? 0.5 : 1));
      for (let h = 0; h < (fx.hits || 1); h++) events.push({ type: "hit", who: "me", amount: foeHurt(run, dmg) });
    }
    if (fx.burn) b.me.burn += halved ? Math.ceil(fx.burn / 2) : fx.burn;
    if (fx.blk) b.foe.blk += fx.blk;
    if (fx.heal) b.foe.hp = Math.min(b.foe.maxHp, b.foe.hp + fx.heal);
    if (fx.weak) b.me.weak += fx.weak;
    say(run, `${SUITS[card.suit].icon} ${b.keeper.name} plays <b>${card.name}</b>${halved ? " (countered)" : ""}.`);
    if (played.length >= 3) break;
  }
  played.sort((x, y) => y - x).forEach((i) => b.foeDiscard.push(b.foeHand.splice(i, 1)[0]));
  if (b.foe.weak > 0) b.foe.weak--;
  checkEnd(run);
  if (run.screen !== "battle") return events;

  tickBurn(run, "me"); checkEnd(run);
  if (run.screen !== "battle") return events;
  b.discard.push(...b.hand); b.hand = [];
  b.turn++; b.phase = "player"; b.firstStrike = true;
  b.energy = b.maxEnergy; b.me.blk = 0;
  if (hasRelic(run, "Tide Beads")) b.me.blk += 4;
  b.foe.blk = Math.floor(b.foe.blk / 2);
  drawCards(run, 5); drawFoe(run, 5 - b.foeHand.length);
  chooseIntent(run);
  return events;
}

function tickBurn(run, who) {
  const b = run.battle, t = b[who];
  if (t.burn > 0) {
    const dmg = t.burn + (who === "foe" && hasRelic(run, "Thorn Scarf") ? 1 : 0);
    t.hp -= dmg; t.burn = Math.max(0, t.burn - 1);
    say(run, `♨️ ${who === "foe" ? b.keeper.name : "You"} burn for <b>${dmg}</b>.`);
  }
}

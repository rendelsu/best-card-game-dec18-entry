// EMBER LEDGER rendering: title, battle table, draft, win and loss.
// DOM cards keep values and suits legible at thumbnail size.
import { CARDS, KEEPERS, SUITS, byId } from "./cards.js";
import { intentText } from "./ai.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
const fmt = (n) => n.toLocaleString("en-US");

export function cardHtml(card, opts) {
  const o = opts || {}, suit = SUITS[card.suit];
  const art = { ember: "🔥", tide: "🌊", thorn: "🌿", star: "✦" }[card.suit];
  return `<button class="card ${o.mini ? "mini" : ""} ${card.rarity} ${o.cls || ""}"
    data-act="${o.act || ""}" data-i="${o.i ?? ""}" title="${esc(card.name)} — ${esc(card.text)}">
    <span class="cost">${card.cost}</span>
    <span class="suit s-${card.suit}">${suit.shape}</span>
    <div class="name">${esc(card.name)}</div>
    <div class="art ${card.suit}">${art}</div>
    <div class="val s-${card.suit}">${card.val}</div>
    <div class="kind">${card.kind} · ${suit.name}</div>
    <div class="text">${esc(card.text)}</div>
  </button>`;
}
function topbar(run) {
  const b = run.battle;
  return `<div class="topbar">
    <div class="logo">🔥 EMBER LEDGER<small>burn a card to light the next</small></div>
    <span class="chip">Keeper <b>${run.keeperIdx + 1} / ${KEEPERS.length}</b></span>
    <span class="chip">✦ Score <b>${fmt(run.score)}</b></span>
    ${b ? `<span class="chip">Turn <b>${b.turn}</b></span>` : ""}
    <div class="spacer"></div>
    <button class="iconbtn" data-act="mute">${run.muted ? "🔇 Sound off" : "🔊 Sound"}</button>
    <button class="iconbtn" data-act="help">? How to play</button>
  </div>`;
}
function hpBar(cur, max, mine) {
  const pct = Math.max(0, Math.min(100, (cur / max) * 100));
  return `<div class="hpbar"><div class="hpfill ${mine ? "me" : ""}" style="width:${pct}%"></div>
    <div class="hptext">❤️ ${Math.max(0, cur)} / ${max}</div></div>`;
}

export function renderTitle(run) {
  const fan = ["Dragon's Tithe", "Leviathan's Due", "Phoenix Ledger", "Old Oak's Grudge", "Nova Confession"]
    .map((n) => cardHtml(CARDS.find((x) => x.name === n), {})).join("");
  return `${topbar(run)}<div class="screen">
    <div class="kicker">A duelling card game of debt and fire</div>
    <h1>EMBER <span class="thin">LEDGER</span></h1>
    <div class="hook">Every card you <b>burn</b> lights the next one you play.</div>
    <div class="fan">${fan}</div>
    <div class="chips">
      <span class="chip"><b>48</b> cards</span><span class="chip"><b>4</b> suits that counter</span>
      <span class="chip"><b>12</b> keepers</span><span class="chip"><b>18</b> relics</span>
      <span class="chip"><b>3</b> acts · draft after every duel</span>
    </div>
    <div><button class="bigbtn" data-act="start">▶ &nbsp;Sit at the table</button>
    <button class="ghostbtn" data-act="help">How to play</button></div>
    <div class="rules">
      <div class="rule"><span class="ric">♨️</span> <b>Burn to light.</b> Right-click a card (or press B, then click) to burn it into Fuel. Fuel strengthens your next card, then is spent.</div>
      <div class="rule"><span class="ric">👁️</span> <b>Read the intent.</b> The keeper's next move is face-up. Counter its suit — 🔥 burns 🌿, 🌿 drinks 🌊, 🌊 douses 🔥 — to halve it.</div>
      <div class="rule"><span class="ric">🏆</span> <b>Climb the ledger.</b> Beat 12 keepers, draft a card after each duel, collect relics, and face the Last Keeper.</div>
    </div>
  </div>`;
}

export function renderBattle(run) {
  const b = run.battle, k = b.keeper, intent = intentText(run);
  const foeHand = b.foeHand.map((id, i) =>
    cardHtml(byId[id], { mini: true, cls: b.intent && i === b.intent.index ? "intentcard" : "" })).join("");
  const hand = b.hand.map((id, i) => {
    const card = byId[id];
    return cardHtml(card, { act: "play", i, cls: card.cost > b.energy ? "unplayable" : "" });
  }).join("");
  const orbs = Array.from({ length: Math.max(b.maxEnergy, b.energy) }, (_, i) =>
    `<span class="orb ${i < b.energy ? "" : "off"}"></span>`).join("");
  const chain = b.chain.map((s) => `<span class="s-${s}" title="${SUITS[s].name}">${SUITS[s].shape}</span>`).join("");
  return `${topbar(run)}${run.banner ? `<div class="banner">${esc(run.banner)}</div>` : ""}
  <div class="table">
    <div class="side">
      <div class="panel">
        <div class="portrait">${k.face}</div>
        <div class="foename">${esc(k.name)}</div>
        <div class="foetitle">${esc(k.title)}</div>
        ${hpBar(b.foe.hp, b.foe.maxHp, false)}
        <div class="statrow">
          <span class="stat">🛡️ Block ${b.foe.blk}</span>
          <span class="stat">♨️ Burn ${b.foe.burn}</span>
          <span class="stat">${SUITS[k.suit].icon} ${SUITS[k.suit].name}</span>
        </div>
      </div>
      <div class="intent">
        <div class="lab">👁️ KEEPER'S INTENT — FACE-UP</div>
        <div class="big">${esc(intent.big)}</div>
        <div class="hint">${esc(intent.hint)}</div>
      </div>
      <div class="panel"><h3>Your relics</h3>
        <div class="relics">${run.relics.map((r) => `<span class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</span>`).join("")}</div>
      </div>
    </div>
    <div class="center">
      <div class="foehand">${foeHand}</div>
      <div class="mat">
        <div class="fuel">
          <div class="flame">🔥</div>
          <div class="fuelnum">+${b.fuel} FUEL</div>
          <div class="fuellab">burn a card to light the next</div>
        </div>
        ${chain ? `<div class="chain">${chain}</div>` : ""}
        ${b.lastPlayed ? `<div class="lastplayed">${SUITS[b.lastPlayed.suit].icon} Last: <b>${esc(b.lastPlayed.name)}</b> · ${esc(b.lastPlayed.text)}</div>` : ""}
      </div>
      <div class="mybar">
        <div style="min-width:230px">${hpBar(b.me.hp, b.me.maxHp, true)}
          <div class="statrow"><span class="stat">🛡️ Block ${b.me.blk}</span><span class="stat">♨️ Burn ${b.me.burn}</span></div>
        </div>
        <div class="energy">${orbs}<span>Energy ${b.energy}/${b.maxEnergy}</span></div>
        <div class="piles"><span class="chip">🂠 Deck ${b.drawPile.length}</span><span class="chip">♻️ Discard ${b.discard.length}</span></div>
        <button class="endturn" data-act="end">End turn ⏭</button>
      </div>
      <div class="hand">${hand}</div>
    </div>
    <div class="side">
      <div class="panel"><h3>Ledger of this duel</h3>
        <div class="statrow">
          <span class="stat">🃏 Played ${run.stats.played}</span>
          <span class="stat">♨️ Burned ${run.stats.burned}</span>
          <span class="stat">🛡️ Counters ${run.stats.counters}</span>
          <span class="stat">💥 Biggest hit ${run.stats.biggest}</span>
        </div>
      </div>
      <div class="panel log"><h3>Table talk</h3>${run.log.map((l) => `<div>${l}</div>`).join("")}</div>
      <div class="panel"><h3>Controls</h3>
        <div style="font-size:14px;line-height:1.55">🖱️ Click a card to play it<br>♨️ Right-click / B — burn for Fuel<br>⌨️ 1–9 play · Space ends turn</div>
      </div>
    </div>
  </div>`;
}

export function renderDraft(run) {
  const cards = (run.draft || []).map((id, i) => cardHtml(byId[id], { act: "draft", i })).join("");
  return `${topbar(run)}<div class="screen">
    <div class="kicker">Keeper ${run.keeperIdx + 1} of ${KEEPERS.length} defeated · +${fmt(run.lastGain || 0)} score</div>
    <h1 style="font-size:62px">TAKE ONE <span class="thin">CARD</span></h1>
    <div class="hook">The ledger offers. Choose what your fire becomes.</div>
    <div class="draft">${cards}</div>
    <button class="ghostbtn" data-act="skipdraft">Skip — keep the deck lean</button>
  </div>`;
}

function statsRow(run) {
  const s = run.stats;
  return `<div class="stats">
    <div class="statbox"><div class="n">${fmt(run.score)}</div><div class="l">Final score</div></div>
    <div class="statbox"><div class="n">${run.keeperIdx + (run.screen === "win" ? 1 : 0)} / ${KEEPERS.length}</div><div class="l">Keepers beaten</div></div>
    <div class="statbox"><div class="n">${s.burned}</div><div class="l">Cards burned</div></div>
    <div class="statbox"><div class="n">${s.counters}</div><div class="l">Intents countered</div></div>
    <div class="statbox"><div class="n">${s.biggest}</div><div class="l">Biggest hit</div></div>
  </div>`;
}
export function renderWin(run) {
  return `${topbar(run)}<div class="screen">
    <div class="trophy">🏆</div>
    <div class="kicker">The Last Keeper bows · the ledger is yours</div>
    <h1 style="font-size:84px">YOU <span class="thin">WIN</span></h1>
    <div class="hook">Twelve keepers, one flame — and every card you burned lit the way.</div>
    ${statsRow(run)}
    <div><button class="bigbtn" data-act="restart">▶ &nbsp;Play again</button>
    <button class="ghostbtn" data-act="title">Title screen</button></div>
  </div>`;
}
export function renderLoss(run) {
  const k = KEEPERS[run.keeperIdx];
  return `${topbar(run)}<div class="screen">
    <div class="ash">🕯️</div>
    <div class="kicker">${esc(k.name)} keeps your page of the ledger</div>
    <h1 style="font-size:84px">THE FLAME <span class="thin">DIES</span></h1>
    <div class="hook">You fell at keeper ${run.keeperIdx + 1} of ${KEEPERS.length} — burn bolder next time.</div>
    ${statsRow(run)}
    <div><button class="bigbtn" data-act="restart">↻ &nbsp;Light it again</button>
    <button class="ghostbtn" data-act="title">Title screen</button></div>
  </div>`;
}
export function render(run) {
  if (run.screen === "battle") return renderBattle(run);
  if (run.screen === "draft") return renderDraft(run);
  if (run.screen === "win") return renderWin(run);
  if (run.screen === "loss") return renderLoss(run);
  return renderTitle(run);
}

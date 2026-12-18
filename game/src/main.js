// EMBER LEDGER boot and input: mouse, keyboard, burn mode, shot staging.
import { byId } from "./cards.js";
import { burnCard, newRun, pickDraft, playCard, say, startBattle } from "./state.js";
import { chooseIntent, endTurn } from "./ai.js";
import { render } from "./render.js";
import { setMuted, sfx, unlockAudio } from "./audio.js";

const app = document.getElementById("app");
const params = new URLSearchParams(location.search);
const seed = parseInt(params.get("seed") || "7", 10) || 7;
let run = newRun(seed);
let burnMode = false;

function draw() { app.innerHTML = render(run); }
function sparks(x, y, n) {
  const fx = document.getElementById("fx");
  for (let i = 0; i < (n || 14); i++) {
    const s = document.createElement("span");
    s.className = "spark";
    s.style.left = x + "px"; s.style.top = y + "px";
    s.style.setProperty("--dx", (Math.random() * 160 - 80) + "px");
    fx.appendChild(s);
    setTimeout(() => s.remove(), 1250);
  }
}
function banner(text) {
  run.banner = text; draw();
  setTimeout(() => { if (run.banner === text) { run.banner = ""; draw(); } }, 1100);
}
function afterAction(events, ev) {
  if (events) for (const e of events) {
    if (e.type === "hit") { sfx.hit(); if (ev) sparks(ev.clientX, ev.clientY, 10); }
    if (e.type === "counter") sfx.counter();
    if (e.type === "heal") sfx.heal();
  }
  if (run.screen === "win") sfx.win();
  if (run.screen === "loss") sfx.lose();
  if (run.screen === "draft") banner("KEEPER DOWN!");
  draw();
}

function startRun() {
  const muted = run.muted;
  run = newRun((Math.random() * 1e9) | 0);
  run.muted = muted;
  startBattle(run); chooseIntent(run);
  banner("DUEL!");
}
app.addEventListener("click", (ev) => {
  unlockAudio();
  const el = ev.target.closest("[data-act]");
  if (!el) return;
  const act = el.dataset.act, i = parseInt(el.dataset.i || "-1", 10);
  if (act === "start" || act === "restart") { sfx.click(); startRun(); }
  else if (act === "title") { const m = run.muted; run = newRun(seed); run.muted = m; draw(); }
  else if (act === "help") { run.screen = "title"; draw(); window.scrollTo(0, 0); }
  else if (act === "mute") { run.muted = !run.muted; setMuted(run.muted); draw(); }
  else if (act === "play") {
    if (burnMode) {
      burnMode = false;
      if (burnCard(run, i)) { sfx.burn(); sparks(ev.clientX, ev.clientY, 18); }
      draw(); return;
    }
    const events = playCard(run, i);
    if (events) { sfx.play(); afterAction(events, ev); }
    else { el.classList.add("shake"); setTimeout(() => el.classList.remove("shake"), 400); }
  }
  else if (act === "end") { sfx.click(); afterAction(endTurn(run), ev); }
  else if (act === "draft") { sfx.counter(); pickDraft(run, run.draft[i]); chooseIntent(run); banner("NEXT KEEPER"); }
  else if (act === "skipdraft") { pickDraft(run, null); chooseIntent(run); banner("NEXT KEEPER"); }
});
app.addEventListener("contextmenu", (ev) => {
  const el = ev.target.closest('[data-act="play"]');
  if (!el) return;
  ev.preventDefault(); unlockAudio();
  if (burnCard(run, parseInt(el.dataset.i, 10))) { sfx.burn(); sparks(ev.clientX, ev.clientY, 18); }
  draw();
});
window.addEventListener("keydown", (ev) => {
  unlockAudio();
  if (ev.key === "b" || ev.key === "B") {
    burnMode = !burnMode;
    if (run.battle) say(run, burnMode ? "♨️ <b>Burn mode:</b> click a card to burn it." : "Burn mode off.");
    draw();
  } else if (ev.key === " " && run.screen === "battle") { ev.preventDefault(); afterAction(endTurn(run), null); }
  else if (/^[1-9]$/.test(ev.key) && run.screen === "battle") {
    const events = playCard(run, parseInt(ev.key, 10) - 1);
    if (events) { sfx.play(); afterAction(events, null); }
  } else if (ev.key === "Enter" && run.screen !== "battle") startRun();
});
window.addEventListener("error", () => { /* keep the table standing */ });

// Deterministic staged scenes for the entry screenshots (?shot=...&seed=7):
// real renders of this same code, mid-duel, title, win and loss.
function stageShot(kind) {
  run = newRun(seed);
  if (kind === "title") { run.screen = "title"; draw(); return; }
  run.keeperIdx = 3; run.score = 2480; run.hp = 36;
  run.stats = { played: 23, burned: 9, counters: 6, biggest: 19, turns: 14 };
  startBattle(run);
  const b = run.battle;
  b.turn = 6; b.fuel = 3; b.energy = 2; b.me.hp = 36; b.me.blk = 6; b.me.burn = 1;
  b.foe.hp = 38; b.foe.blk = 4; b.foe.burn = 3; b.foe.weak = 1;
  const find = (name) => Object.values(byId).find((x) => x.name === name).id;
  b.hand = ["Kindled Slash", "Tidal Wall", "Dragon's Tithe", "Briar Nick", "Comet's Tail"].map(find);
  b.foeHand = ["Coal Toss", "Hearth Guard", "Furnace Heart", "Stoke the Fire", "Wildfire Waltz"].map(find);
  b.chain = ["tide", "thorn", "ember"];
  b.lastPlayed = byId[find("Phoenix Ledger")];
  chooseIntent(run);
  run.log = [
    "🛡️ <b>Counter!</b> Tidal Wall blunts the intent. +Fuel.",
    "♨️ You burn <b>Cinder Jab</b> — the flame grows by 1.",
    "🔥 You play <b>Phoenix Ledger</b> (+3 fuel).",
    "🌊 The Ash Accountant plays <b>Coal Toss</b>.",
    "♨️ The Ash Accountant burns for <b>3</b>.",
  ];
  if (kind === "win") { run.keeperIdx = 11; run.score = 9640; run.screen = "win"; }
  if (kind === "loss") { run.keeperIdx = 6; run.score = 4120; run.screen = "loss"; }
  draw();
}
const shot = params.get("shot");
if (shot) stageShot(shot); else draw();

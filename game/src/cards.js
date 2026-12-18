// EMBER LEDGER card data: 48 cards in 4 suits, 12 keepers, 18 relics.
// Suits counter in a ring: Ember burns Thorn, Thorn drinks Tide,
// Tide douses Ember. Star is wild and feeds the flame.
export const SUITS = {
  ember: { name: "Ember", icon: "🔥", shape: "▲", beats: "thorn", word: "burns" },
  thorn: { name: "Thorn", icon: "🌿", shape: "◆", beats: "tide", word: "drinks" },
  tide:  { name: "Tide",  icon: "🌊", shape: "●", beats: "ember", word: "douses" },
  star:  { name: "Star",  icon: "✦",  shape: "✦", beats: null, word: "watches" },
};
export function counters(a, b) { return SUITS[a] && SUITS[a].beats === b; }

let seq = 0;
function c(suit, name, cost, kind, val, text, fx, rarity) {
  return { id: "c" + (seq++), suit, name, cost, kind, val, text, fx: fx || {}, rarity: rarity || "common" };
}

export const CARDS = [
  // ---- EMBER: damage and burn ----
  c("ember", "Cinder Jab", 0, "strike", 4, "Deal 4. Fuel adds to this.", { dmg: 4 }),
  c("ember", "Kindled Slash", 1, "strike", 7, "Deal 7.", { dmg: 7 }),
  c("ember", "Coal Toss", 1, "burn", 3, "Deal 3. Apply 2 Burn.", { dmg: 3, burn: 2 }),
  c("ember", "Hearth Guard", 1, "guard", 6, "Gain 6 Block.", { blk: 6 }),
  c("ember", "Stoke the Fire", 0, "fuel", 2, "Gain 2 Fuel. Draw 1.", { fuel: 2, draw: 1 }),
  c("ember", "Pyre Hymn", 2, "burn", 5, "Apply 5 Burn.", { burn: 5 }, "rare"),
  c("ember", "Furnace Heart", 2, "strike", 12, "Deal 12. Take 2.", { dmg: 12, self: 2 }),
  c("ember", "Ashen Veil", 1, "guard", 5, "Gain 5 Block. Gain 1 Fuel.", { blk: 5, fuel: 1 }),
  c("ember", "Wildfire Waltz", 2, "strike", 9, "Deal 9. Apply 2 Burn.", { dmg: 9, burn: 2 }, "rare"),
  c("ember", "Last Match", 0, "strike", 6, "Deal 6. Exhausts.", { dmg: 6, exhaust: 1 }),
  c("ember", "Dragon's Tithe", 3, "strike", 20, "Deal 20. Apply 3 Burn.", { dmg: 20, burn: 3 }, "legend"),
  c("ember", "Phoenix Ledger", 2, "heal", 7, "Heal 7. Gain 2 Fuel.", { heal: 7, fuel: 2 }, "rare"),
  // ---- TIDE: block, draw, douse ----
  c("tide", "Ripple Parry", 0, "guard", 5, "Gain 5 Block.", { blk: 5 }),
  c("tide", "Undertow", 1, "strike", 6, "Deal 6. Enemy Weak 1.", { dmg: 6, weak: 1 }),
  c("tide", "Cold Ledger", 1, "draw", 2, "Draw 2 cards.", { draw: 2 }),
  c("tide", "Tidal Wall", 2, "guard", 13, "Gain 13 Block.", { blk: 13 }),
  c("tide", "Moonlit Current", 1, "surge", 1, "Gain 1 Energy. Draw 1.", { energy: 1, draw: 1 }),
  c("tide", "Drowning Bell", 2, "strike", 10, "Deal 10. Enemy Weak 2.", { dmg: 10, weak: 2 }, "rare"),
  c("tide", "Second Breath", 1, "heal", 6, "Heal 6.", { heal: 6 }),
  c("tide", "Frost Seal", 1, "guard", 7, "Gain 7 Block. Clear your Burn.", { blk: 7, cleanse: 1 }),
  c("tide", "The Long Ebb", 2, "draw", 3, "Draw 3. Gain 1 Fuel.", { draw: 3, fuel: 1 }, "rare"),
  c("tide", "Harpoon Psalm", 2, "strike", 13, "Deal 13.", { dmg: 13 }),
  c("tide", "Leviathan's Due", 3, "strike", 18, "Deal 18. Gain 8 Block.", { dmg: 18, blk: 8 }, "legend"),
  c("tide", "Stillwater", 0, "guard", 4, "Gain 4 Block. Draw 1.", { blk: 4, draw: 1 }),
  // ---- THORN: poison, drain, grow ----
  c("thorn", "Briar Nick", 0, "venom", 3, "Deal 3. Apply 2 Venom.", { dmg: 3, burn: 2 }),
  c("thorn", "Root Snare", 1, "guard", 6, "Gain 6 Block. Enemy Weak 1.", { blk: 6, weak: 1 }),
  c("thorn", "Sap Tithe", 1, "drain", 5, "Deal 5. Heal 3.", { dmg: 5, heal: 3 }),
  c("thorn", "Overgrowth", 2, "guard", 11, "Gain 11 Block. Heal 3.", { blk: 11, heal: 3 }),
  c("thorn", "Widow's Garden", 2, "venom", 6, "Apply 6 Venom.", { burn: 6 }, "rare"),
  c("thorn", "Thornmail Oath", 1, "guard", 8, "Gain 8 Block.", { blk: 8 }),
  c("thorn", "Graft and Grow", 1, "fuel", 2, "Gain 2 Fuel. Heal 2.", { fuel: 2, heal: 2 }),
  c("thorn", "Hemlock Verse", 2, "strike", 9, "Deal 9. Apply 3 Venom.", { dmg: 9, burn: 3 }, "rare"),
  c("thorn", "Old Oak's Grudge", 3, "strike", 17, "Deal 17. Heal 5.", { dmg: 17, heal: 5 }, "legend"),
  c("thorn", "Seed Vault", 0, "draw", 1, "Draw 1. Gain 1 Fuel.", { draw: 1, fuel: 1 }),
  c("thorn", "Bramble Crown", 2, "strike", 11, "Deal 11. Gain 5 Block.", { dmg: 11, blk: 5 }),
  c("thorn", "Nightshade Kiss", 1, "venom", 4, "Deal 4. Enemy Weak 2.", { dmg: 4, weak: 2 }),
  // ---- STAR: wild, fuel, fate ----
  c("star", "Falling Star", 1, "strike", 8, "Deal 8. Counts as any suit.", { dmg: 8 }),
  c("star", "Omen Reading", 0, "draw", 2, "Draw 2. Exhausts.", { draw: 2, exhaust: 1 }),
  c("star", "Comet's Tail", 1, "fuel", 3, "Gain 3 Fuel.", { fuel: 3 }),
  c("star", "Astral Aegis", 2, "guard", 12, "Gain 12 Block.", { blk: 12 }),
  c("star", "Twin Eclipse", 2, "strike", 7, "Deal 7 twice.", { dmg: 7, hits: 2 }, "rare"),
  c("star", "Fate's Ledger", 1, "surge", 1, "Gain 1 Energy. Gain 1 Fuel.", { energy: 1, fuel: 1 }),
  c("star", "Nova Confession", 3, "strike", 22, "Deal 22. Take 3.", { dmg: 22, self: 3 }, "legend"),
  c("star", "Quiet Constellation", 1, "heal", 5, "Heal 5. Draw 1.", { heal: 5, draw: 1 }),
  c("star", "Meteor Tithe", 2, "burn", 4, "Deal 8. Apply 4 Burn.", { dmg: 8, burn: 4 }, "rare"),
  c("star", "Starlight Suture", 2, "heal", 10, "Heal 10.", { heal: 10 }),
  c("star", "The Ninth Bell", 2, "strike", 12, "Deal 12. Draw 1.", { dmg: 12, draw: 1 }, "rare"),
  c("star", "Wishing Ember", 0, "fuel", 1, "Gain 1 Fuel. Draw 1.", { fuel: 1, draw: 1 }),
];
export const byId = Object.fromEntries(CARDS.map((x) => [x.id, x]));
export function starterDeck() {
  const pick = (name, n) => Array.from({ length: n }, () => CARDS.find((x) => x.name === name).id);
  return [
    ...pick("Kindled Slash", 4), ...pick("Cinder Jab", 2), ...pick("Hearth Guard", 3),
    ...pick("Ripple Parry", 2), ...pick("Cold Ledger", 2), ...pick("Briar Nick", 2),
    ...pick("Falling Star", 1), ...pick("Stoke the Fire", 2), ...pick("Sap Tithe", 1),
    ...pick("Undertow", 1),
  ]; // 20 cards
}

export const KEEPERS = [
  ["Mabel the Matchgirl", "sells sparks by the dozen", "🕯️", 34, "ember"],
  ["Old Fenwick", "tide-worn ferryman of debts", "⚓", 40, "tide"],
  ["Sister Bramble", "gardener of sharp mercies", "🌹", 46, "thorn"],
  ["The Ash Accountant", "every ember entered twice", "🧮", 52, "ember"],
  ["Captain Lowwater", "never lost a wager at sea", "🧭", 58, "tide"],
  ["Mother Nightshade", "her tea is never just tea", "🍵", 64, "thorn"],
  ["The Gilded Croupier", "deals from a burning shoe", "🎩", 72, "star"],
  ["Vesper the Cartographer", "maps only roads that burn", "🗺️", 80, "star"],
  ["The Drowned King", "his crown still drips", "👑", 90, "tide"],
  ["Grandmother Pyre", "she lit the first ledger", "🔥", 100, "ember"],
  ["The Thorn Parliament", "a hundred roots, one vote", "🌳", 112, "thorn"],
  ["THE LAST KEEPER", "keeper of the final flame", "✦", 130, "star"],
].map(([name, title, face, hp, suit], i) => ({ name, title, face, hp, suit, tier: i + 1 }));

export const RELICS = [
  ["🪔", "Oil Lamp", "Start each battle with 2 Fuel."],
  ["🧤", "Asbestos Gloves", "Burning a card gives +1 extra Fuel."],
  ["📿", "Tide Beads", "Gain 4 Block at each turn start."],
  ["🌰", "Acorn Vault", "Heal 4 after every battle."],
  ["🔭", "Brass Telescope", "Draw 1 extra card on turn one."],
  ["🕰️", "Borrowed Hour", "+1 Energy on turn one."],
  ["🧲", "Ember Magnet", "Countering an intent gives 2 Fuel."],
  ["🪞", "Mirror Shard", "First damage each battle is halved."],
  ["🍯", "Honey Jar", "Healing cards heal +2."],
  ["🗝️", "Ledger Key", "+150 score after each keeper."],
  ["🎲", "Loaded Die", "Star cards deal +3."],
  ["🧣", "Thorn Scarf", "Venom and Burn tick +1."],
  ["🏺", "Ash Urn", "Exhausted cards give 1 Fuel."],
  ["🪙", "Double Coin", "Draft offers a 4th card."],
  ["🦉", "Night Owl", "See the keeper's whole hand."],
  ["⚖️", "Fair Scales", "Block also deals 1 per 6 at turn end."],
  ["🧨", "Pocket Fuse", "First strike each turn deals +4."],
  ["🌙", "Moon Receipt", "Win with full HP: +500 score."],
].map(([icon, name, text]) => ({ icon, name, text }));

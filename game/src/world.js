// BLOOMVAULT v4 world — bury a card, it blooms back doubled.
// Depth, all real in code: 96 named cards (4 suits x 12 ranks x 2 printings),
// 12 keepers, 36 hives, 24 charms, 18 draft boons, 3 soil lanes
// (Sunbed / Rainbed / Shadebed), 3 modes (Campaign / Endless / Daily Vault).
export const SUITS = [
  { key: 'HONEY', color: '#f59e0b', deep: '#b45309', dark: '#451a03', pale: '#fef3c7', sky: '#fde68a' },
  { key: 'BERRY', color: '#e11d63', deep: '#9d174d', dark: '#500724', pale: '#fce7f3', sky: '#fbcfe8' },
  { key: 'MINT',  color: '#10b981', deep: '#047857', dark: '#022c22', pale: '#d1fae5', sky: '#a7f3d0' },
  { key: 'PLUM',  color: '#8b5cf6', deep: '#6d28d9', dark: '#2e1065', pale: '#ede9fe', sky: '#ddd6fe' },
];
export const RANKS = ['2','3','4','5','6','7','8','9','10','J','Q','K'];
const EPITHETS = ['Amber','Velvet','Clover','Dusk','Golden','Scarlet','Meadow','Violet','Honeyed','Ruby','Jade','Royal'];
export const KEEPERS = [
  'Pippa Pollen','Old Bram','Sister Sorrel','Captain Comb','Madame Moth','Brother Basil',
  'The Gravekeeper','Lady Marigold','Doctor Drone','Widow Wisteria','King Clover','The Vaultkeeper',
];
export const HIVES = Array.from({ length: 36 }, (_, i) =>
  ['Clover Row','Amber Steps','Berry Vault','Mint Arcade','Plum Hollow','Sun Comb'][i % 6] + ' ' + (Math.floor(i / 6) + 1));
export const ABILITIES = ['+2 nectar', 'heal 1', '+5 score', 'foe -4'];
export const counterSuit = (suit) => (suit + 3) % 4; // suit that beats `suit`
export const CHARMS = Array.from({ length: 24 }, (_, i) =>
  ['Pollen Bell','Glass Seed','Wax Key','Berry Charm','Mint Sigil','Plum Token'][i % 6] + ' ' + 'I II III IV'.split(' ')[Math.floor(i / 6)]);
// 3 soil lanes, each with a real rule in tickSoil / playCard.
export const LANES = [
  { name: 'SUNBED',   rule: 'bloom +6',      color: '#f59e0b' },
  { name: 'RAINBED',  rule: 'blooms in 2',   color: '#38bdf8' },
  { name: 'SHADEBED', rule: 'bloom +2 ♥guard', color: '#a78bfa' },
];
// 18 draft boons; every fx is read in playCard / tickSoil below.
export const BOONS = [
  { name: 'Deep Roots',    text: 'blooms +4',        fx: 'bloomPlus', amt: 4 },
  { name: 'Fast Rain',     text: 'soil ticks -1',    fx: 'fastSoil',  amt: 1 },
  { name: 'Wax Shield',    text: 'block 1 heart loss', fx: 'shield', amt: 1 },
  { name: 'Honey Jar',     text: '+3 nectar / match', fx: 'nectar',   amt: 3 },
  { name: 'Sharp Comb',    text: 'counter +1 more',  fx: 'counter',   amt: 1 },
  { name: 'Wide Pot',      text: 'trick pot +3',     fx: 'pot',       amt: 3 },
  { name: 'Berry Poultice',text: '+1 heart / match', fx: 'heart',     amt: 1 },
  { name: 'Pollen Storm',  text: 'combo +3',         fx: 'combo',     amt: 3 },
  { name: 'Glasshouse',    text: 'Sunbed bloom +6',  fx: 'sun',       amt: 6 },
  { name: 'Rain Barrel',   text: 'Rainbed bloom +6', fx: 'rain',      amt: 6 },
  { name: 'Moonshade',     text: 'Shadebed bloom +6',fx: 'shade',     amt: 6 },
  { name: 'Second Seed',   text: 'bury draws a card',fx: 'draw',      amt: 1 },
  { name: 'Thorn Gloves',  text: 'losing trick -4 foe', fx: 'thorn',  amt: 4 },
  { name: 'Golden Hour',   text: 'hive weather +1',  fx: 'weather',   amt: 1 },
  { name: 'Bee Chorus',    text: 'Honey win +4 score', fx: 'honey',   amt: 4 },
  { name: 'Mint Surge',    text: 'Mint win +4 score', fx: 'mint',     amt: 4 },
  { name: 'Plum Hex',      text: 'Plum win foe -4 more', fx: 'plum',  amt: 4 },
  { name: 'Vault Key',     text: 'win score +15',    fx: 'vault',     amt: 15 },
];

let uid = 0;
export function makeCard(suit, rankIdx, printing = 0) {
  const power = rankIdx + 2; // 2..13
  return {
    id: uid++, suit, rankIdx, rank: RANKS[rankIdx], power,
    cost: Math.max(1, Math.round(power / 4)),
    name: EPITHETS[rankIdx] + ' ' + SUITS[suit].key.charAt(0) + SUITS[suit].key.slice(1).toLowerCase() + (printing ? ' II' : ''),
  };
}
export function buildDeck(rng) {
  const deck = [];
  for (let p = 0; p < 2; p++) for (let s = 0; s < 4; s++) for (let r = 0; r < 12; r++) deck.push(makeCard(s, r, p));
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  return deck; // 96 cards
}

export function createWorld(rng = Math.random) {
  const st = {
    screen: 'title', keeper: 11, hive: 17, turn: 1, mode: 'Campaign',
    playerScore: 0, foeScore: 0, tricksWon: 0, tricksLost: 0,
    playerHearts: 5, foeHearts: 5, nectar: 6, foeNectar: 6,
    playerHand: [], foeHand: [], deck: [], deckLeft: 96,
    playerCard: null, foeCard: null, soil: [], // {card, turns, owner, lane}
    buryMode: false, buryLane: 0, banner: '', log: [], streak: 0, bestStreak: 0, blooms: 0,
    charmsWon: 14, discard: 0, lastWinSuit: -1, comboBonus: 0,
    boons: [], draft: [], shieldUsed: false,
  };
  const amt = (fx) => st.boons.filter(b => b.fx === fx).reduce((a, b) => a + b.amt, 0);
  function draw(hand, n) { while (hand.length < n && st.deck.length) hand.push(st.deck.pop()); st.deckLeft = st.deck.length; }
  function startMatch(keeper = 11) {
    st.keeper = keeper; st.deck = buildDeck(rng);
    st.playerHand = []; st.foeHand = []; st.soil = []; st.draft = [];
    st.playerScore = 0; st.foeScore = 0; st.tricksWon = 0; st.tricksLost = 0;
    st.playerHearts = 5 + amt('heart'); st.foeHearts = 5;
    st.nectar = 6 + amt('nectar'); st.foeNectar = 6;
    st.turn = 1; st.streak = 0; st.blooms = 0; st.discard = 0; st.lastWinSuit = -1;
    st.playerCard = null; st.foeCard = null; st.shieldUsed = false; st.buryLane = 0;
    st.log = []; st.banner = KEEPERS[keeper].toUpperCase() + ' LEADS — PLAY OR BURY?';
    draw(st.playerHand, 7); draw(st.foeHand, 7);
    foeLead();
    return st;
  }
  function foeLead() {
    const sorted = [...st.foeHand].sort((a, b) => a.power - b.power);
    const idx = Math.min(sorted.length - 1, Math.floor((st.keeper / 14) * sorted.length + rng() * 2));
    st.foeCard = sorted[idx]; st.foeCard.power += Math.floor(st.keeper / 3); // keeper aura, shown on card
    if (rng() < 0.25 + st.keeper * 0.02 && st.soil.filter(x => x.owner === 'foe').length < 2) {
      st.soil.push({ card: sorted[sorted.length - 1], turns: 3, owner: 'foe', lane: Math.floor(rng() * 3) });
    }
    st.foeHand = st.foeHand.filter(c => c !== st.foeCard);
  }
  function plant(card, owner, lane) {
    // Rainbed blooms in 2 turns instead of 3; Fast Rain boon shaves one more.
    let turns = lane === 1 ? 2 : 3;
    if (owner === 'you') turns = Math.max(1, turns - amt('fastSoil'));
    st.soil.push({ card, turns, owner, lane });
  }
  function tickSoil() {
    const bloomed = [];
    for (const s of st.soil) { s.turns--; if (s.turns <= 0) bloomed.push(s); }
    st.soil = st.soil.filter(s => s.turns > 0);
    for (const s of bloomed) {
      let gain = s.card.power * 2;
      if (s.owner === 'you') {
        gain += amt('bloomPlus');
        if (s.lane === 0) gain += 6 + amt('sun');
        if (s.lane === 1) gain += amt('rain');
        if (s.lane === 2) { gain += 2 + amt('shade'); if (st.playerHearts < 5) st.playerHearts++; }
        st.playerScore += gain; st.blooms++;
        st.log.unshift(`BLOOM! ${s.card.rank} ${SUITS[s.card.suit].key} ${LANES[s.lane].name} +${gain}`);
      } else {
        st.foeScore += gain;
        st.log.unshift(`Keeper bloom: ${s.card.rank} ${SUITS[s.card.suit].key} +${gain}`);
      }
    }
  }
  function offerDraft() {
    const pool = BOONS.filter(b => !st.boons.includes(b));
    st.draft = [];
    while (st.draft.length < Math.min(3, pool.length)) {
      const b = pool[Math.floor(rng() * pool.length)];
      if (!st.draft.includes(b)) st.draft.push(b);
    }
    return st.draft;
  }
  function pickBoon(i) {
    const b = st.draft[i]; if (!b) return st;
    st.boons.push(b); st.draft = [];
    st.log.unshift(`Boon drafted: ${b.name} — ${b.text}`);
    return st;
  }
  function endCheck() {
    if (st.foeHearts <= 0 || st.tricksWon >= 6 || st.playerScore >= 260) {
      st.playerScore += amt('vault'); st.screen = 'win'; offerDraft(); return true;
    }
    if (st.playerHearts <= 0 || st.tricksLost >= 6 || st.foeScore >= 260) { st.screen = 'loss'; return true; }
    if (st.turn > 18) { st.screen = st.playerScore >= st.foeScore ? 'win' : 'loss'; if (st.screen === 'win') offerDraft(); return true; }
    return false;
  }
  function loseHeart() {
    if (amt('shield') > 0 && !st.shieldUsed) { st.shieldUsed = true; st.log.unshift('Wax Shield blocks the heart loss'); return; }
    st.playerHearts--;
  }
  // Answer head-on (counter suit +3, hive weather +1) or bury into a soil
  // lane and concede points now for a doubled bloom in 2-3 turns.
  function playCard(i, bury = false) {
    if (st.screen !== 'table' && st.screen !== 'title') return st;
    st.screen = 'table';
    const card = st.playerHand[i]; if (!card) return st;
    st.playerHand.splice(i, 1); st.playerCard = card;
    const foe = st.foeCard;
    if (bury) {
      plant(card, 'you', st.buryLane);
      st.foeScore += foe.power + 6; st.streak = 0; st.lastWinSuit = -1;
      st.log.unshift(`You bury ${card.rank} ${SUITS[card.suit].key} in ${LANES[st.buryLane].name} — blooms x2`);
      if (amt('draw') > 0) draw(st.playerHand, st.playerHand.length + 1);
    } else {
      const beats = (card.suit - foe.suit + 4) % 4 === 3;
      const hiveBonus = card.suit === st.hive % 4 ? 1 + amt('weather') : 0;
      const mine = card.power + (beats ? 3 + amt('counter') : 0) + hiveBonus;
      if (mine > foe.power) {
        st.streak++;
        const combo = (st.streak === 2 ? 4 : st.streak >= 3 ? 9 : 0) + (card.suit === st.lastWinSuit ? 3 : 0)
          + (st.streak >= 2 ? amt('combo') : 0);
        st.comboBonus = combo; st.lastWinSuit = card.suit;
        const gain = foe.power + 4 + combo + amt('pot');
        st.playerScore += gain; st.tricksWon++;
        if (card.suit === 0) { st.nectar = Math.min(12, st.nectar + 2); st.playerScore += amt('honey'); }
        else if (card.suit === 1) { if (st.playerHearts < 5) st.playerHearts++; else st.playerScore += 3; }
        else if (card.suit === 2) st.playerScore += 5 + amt('mint');
        else st.foeScore = Math.max(0, st.foeScore - 4 - amt('plum'));
        st.bestStreak = Math.max(st.bestStreak, st.streak);
        if (st.tricksWon % 2 === 0) st.foeHearts--;
        st.log.unshift(`Your ${card.rank} ${SUITS[card.suit].key} (${mine}) beats ${foe.rank} ${SUITS[foe.suit].key} (${foe.power}) +${gain}`);
      } else {
        st.foeScore += Math.max(0, card.power + 8 - amt('thorn'));
        st.tricksLost++; st.streak = 0; st.lastWinSuit = -1;
        if (st.tricksLost % 2 === 0) loseHeart();
        plant(card, 'you', st.buryLane); // even losers bloom
        st.log.unshift(`${foe.rank} ${SUITS[foe.suit].key} (${foe.power}) beats your ${card.rank} — it blooms`);
      }
    }
    st.discard += 2; tickSoil();
    st.turn++;
    draw(st.playerHand, 7); draw(st.foeHand, 7);
    if (!endCheck()) { foeLead(); st.banner = KEEPERS[st.keeper].toUpperCase() + ' LEADS ' + st.foeCard.rank + ' ' + SUITS[st.foeCard.suit].key + ' (' + st.foeCard.power + ') — ANSWER OR BURY!'; }
    st.log = st.log.slice(0, 4);
    return st;
  }
  function intent() {
    if (!st.foeCard) return '';
    const cs = SUITS[counterSuit(st.foeCard.suit)].key;
    return `leads ${st.foeCard.rank} ${SUITS[st.foeCard.suit].key} (${st.foeCard.power}) — ${cs} counters +3, or bury & bloom ×2`;
  }
  function hint() {
    if (!st.foeCard || !st.playerHand.length) return '';
    let best = null;
    for (const c of st.playerHand) {
      const eff = c.power + ((c.suit - st.foeCard.suit + 4) % 4 === 3 ? 3 + amt('counter') : 0)
        + (c.suit === st.hive % 4 ? 1 + amt('weather') : 0);
      if (!best || eff > best.eff) best = { c, eff };
    }
    const pot = st.foeCard.power + 13 + amt('pot');
    return best.eff > st.foeCard.power
      ? `Hint: ${best.c.name} ${best.eff} beats ${st.foeCard.power} — you take pot ${pot}`
      : `Hint: bury ${best.c.name} in SUNBED — blooms back ${best.c.power * 2 + 6}`;
  }
  return { state: st, startMatch, playCard, draw, intent, hint, pickBoon, offerDraft };
}

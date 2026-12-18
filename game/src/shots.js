import { makeCard, BOONS } from './world.js';
// Deterministic staged scenes from real game state + renderer.
const C = (suit, rankIdx) => makeCard(suit, rankIdx);
export function stageShot(name, world) {
  const st = world.state;
  world.startMatch(11); // The Vaultkeeper
  st.hive = 17; st.charmsWon = 14;
  st.boons = [BOONS[0], BOONS[4], BOONS[8]]; // Deep Roots, Sharp Comb, Glasshouse
  if (name === 'title') {
    st.screen = 'title'; st.turn = 5;
    st.playerScore = 86; st.foeScore = 64; st.tricksWon = 3; st.tricksLost = 1;
    st.playerHearts = 5; st.foeHearts = 4; st.nectar = 7; st.deckLeft = 61; st.discard = 14; st.blooms = 2;
    st.foeHand = [C(0,10), C(1,11), C(2,5), C(3,9), C(0,7), C(1,3), C(2,8)];
    st.playerHand = [C(1,9), C(0,11), C(2,10), C(3,6), C(1,4), C(0,5), C(3,10)];
    st.foeCard = C(3,10); st.playerCard = C(1,9);
    st.soil = [
      { card: C(0,11), turns: 1, owner: 'you', lane: 0 },
      { card: C(2,8), turns: 2, owner: 'you', lane: 1 },
      { card: C(1,6), turns: 3, owner: 'you', lane: 2 },
    ];
    st.log = ['BLOOM! Q HONEY SUNBED +32', 'You bury 10 MINT in RAINBED — blooms x2', 'Your J BERRY (14) beats 9 PLUM (11) +23'];
    st.banner = '';
  } else if (name === 'table') {
    st.screen = 'table'; st.turn = 8; st.buryMode = true; st.buryLane = 0;
    st.playerScore = 142; st.foeScore = 118; st.tricksWon = 4; st.tricksLost = 2;
    st.playerHearts = 4; st.foeHearts = 3; st.nectar = 5; st.deckLeft = 44; st.discard = 26; st.blooms = 3; st.streak = 2;
    st.foeHand = [C(3,11), C(0,9), C(1,4), C(2,10), C(3,5), C(0,2), C(1,7)];
    st.playerHand = [C(2,2), C(0,11), C(3,9), C(1,8), C(2,7), C(0,5), C(3,3)];
    st.foeCard = C(0,10); st.playerCard = null;
    st.soil = [
      { card: C(1,10), turns: 1, owner: 'you', lane: 0 },
      { card: C(3,8), turns: 2, owner: 'you', lane: 1 },
      { card: C(2,6), turns: 3, owner: 'you', lane: 2 },
    ];
    st.log = ['BLOOM! J BERRY SUNBED +30', 'You bury 10 PLUM in RAINBED — blooms x2', 'Your Q MINT (15) beats K HONEY (13) +28'];
    st.banner = 'VAULTKEEPER LEADS Q HONEY (12) — ANSWER OR BURY!';
  } else if (name === 'win') {
    st.screen = 'win'; st.turn = 11;
    st.playerScore = 238; st.foeScore = 149; st.tricksWon = 6; st.tricksLost = 3;
    st.playerHearts = 3; st.foeHearts = 0; st.nectar = 4; st.deckLeft = 29; st.discard = 38; st.blooms = 5; st.bestStreak = 4;
    st.foeHand = [C(1,10), C(3,4), C(0,6), C(2,9)];
    st.playerHand = [C(0,11), C(2,5), C(1,7), C(3,10), C(0,3)];
    st.foeCard = C(3,9); st.playerCard = C(0,8);
    st.soil = [{ card: C(1,11), turns: 1, owner: 'you', lane: 0 }];
    st.draft = [BOONS[1], BOONS[5], BOONS[13]];
    st.log = ['BLOOM! K BERRY SUNBED +32', 'Vaultkeeper hearts hit 0 — hive taken!'];
  } else if (name === 'loss') {
    st.screen = 'loss'; st.turn = 12;
    st.playerScore = 151; st.foeScore = 226; st.tricksWon = 3; st.tricksLost = 6;
    st.playerHearts = 0; st.foeHearts = 4; st.nectar = 2; st.deckLeft = 22; st.discard = 44; st.blooms = 3; st.bestStreak = 2;
    st.foeHand = [C(3,11), C(0,10), C(1,6), C(2,8), C(3,5)];
    st.playerHand = [C(1,4), C(2,10), C(0,7), C(3,2)];
    st.foeCard = C(3,8); st.playerCard = C(0,10);
    st.soil = [{ card: C(2,9), turns: 2, owner: 'you', lane: 2 }];
    st.log = ['K PLUM (13) beats your Q HONEY (12)', 'Your hearts hit 0 — vault wilted'];
  }
  return st;
}

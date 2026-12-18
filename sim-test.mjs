// Bot proof: greedy bury-aware bot vs keeper tiers, 1000 matches each.
// Bot uses the soil lanes too: big cards go to SUNBED (+6), mid to RAINBED.
import { createWorld } from './game/src/world.js';
function mulberry(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
for (const keeper of [2, 6, 11]) {
  let wins = 0, blooms = 0, score = 0;
  const N = 1000;
  for (let m = 0; m < N; m++) {
    const world = createWorld(mulberry(1000 + m * 7 + keeper));
    const st = world.startMatch(keeper); st.screen = 'table';
    let guard = 0;
    while (st.screen === 'table' && guard++ < 60) {
      const foe = st.foeCard.power;
      let best = -1, bestPow = 99;
      st.playerHand.forEach((c, i) => {
        const mine = c.power + (((c.suit - st.foeCard.suit + 4) % 4 === 3) ? 3 : 0)
          + (c.suit === st.hive % 4 ? 1 : 0);
        if (mine > foe && c.power < bestPow) { bestPow = c.power; best = i; }
      });
      if (best >= 0 && foe >= 6) world.playCard(best, false);
      else {
        let bi = 0; st.playerHand.forEach((c, i) => { if (c.power > st.playerHand[bi].power && c.power <= 11) bi = i; });
        st.buryLane = st.playerHand[bi].power >= 9 ? 0 : 1;
        world.playCard(bi, true);
      }
    }
    if (st.screen === 'win') wins++;
    blooms += st.blooms; score += st.playerScore;
  }
  console.log(`keeper ${keeper}: win ${(100 * wins / N).toFixed(1)}% avg blooms ${(blooms / N).toFixed(2)} avg score ${(score / N).toFixed(0)}`);
}

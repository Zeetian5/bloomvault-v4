// BLOOMVAULT v4 entry — requestAnimationFrame loop, hover/press tracking,
// card flights + bloom bursts fired into the renderer on real game events.
import { createWorld } from './world.js';
import { createRenderer } from './render.js';

const canvas = document.getElementById('game');
const world = createWorld();
const renderer = createRenderer(canvas);
const reduced = typeof matchMedia !== 'undefined'
  && matchMedia('(prefers-reduced-motion: reduce)').matches;
const ui = { hoverX: -99, hoverY: -99, press: false, selected: -1, reduced };
const now = () => performance.now() / 1000;

world.startMatch(11);
world.state.screen = 'title';
renderer.fx('deal', {}, now());
renderer.fx('bloom', { x: 620, y: 470, amt: 32 }, now() + 0.25);

function loop() {
  renderer.draw(world.state, { ...ui, t: now() });
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

function startNext() {
  const st = world.state;
  world.startMatch(st.screen === 'win' ? Math.min(11, st.keeper + 1) : st.keeper);
  st.screen = 'table';
  ui.selected = -1;
  renderer.fx('deal', {}, now());
}

function playAt(i) {
  const st = world.state;
  const card = st.playerHand[i];
  if (!card) return;
  const scoreBefore = st.playerScore, bloomsBefore = st.blooms;
  // ghost of the played card arcs into the clash zone (or the soil lane)
  renderer.fx('flight', {
    card, x: 252 + i * 112, y: 616,
    tx: st.buryMode ? 252 + st.buryLane * 268 + 84 : 706,
    ty: st.buryMode ? 302 : 416,
  }, now());
  world.playCard(i, st.buryMode);
  if (st.blooms > bloomsBefore) {
    renderer.fx('bloom', { x: 620, y: 470, amt: st.playerScore - scoreBefore }, now() + 0.3);
  }
  ui.selected = -1;
}

function act(x, y) {
  const st = world.state;
  if (st.screen === 'win' && st.draft.length && y > 460 && y < 544) {
    const i = Math.floor((x - 392) / 160);
    if (i >= 0 && i < st.draft.length && x - 392 - i * 160 <= 148) { world.pickBoon(i); return; }
  }
  if (st.screen === 'title' || st.screen === 'win' || st.screen === 'loss') {
    if ((x > 520 && x < 760 && y > 560 && y < 606) || (x > 845 && x < 1020 && y > 510 && y < 565)) startNext();
    return;
  }
  // click a soil lane to choose where buried cards go (keys 1/2/3 too)
  if (y >= 278 && y <= 404 && x >= 252 && x < 1056) {
    st.buryLane = Math.min(2, Math.floor((x - 252) / 268));
    st.buryMode = true; return;
  }
  if (y > 510 && y < 565 && x > 845 && x < 1020) { st.buryMode = !st.buryMode; return; }
  if (y >= 620 && y <= 790) {
    const i = Math.floor((x - 252) / 112);
    if (i >= 0 && i < st.playerHand.length && x - 252 - i * 112 <= 100) playAt(i);
  }
}

function toGame(ev) {
  const r = canvas.getBoundingClientRect();
  return [(ev.clientX - r.left) * 1280 / r.width, (ev.clientY - r.top) * 800 / r.height];
}
canvas.addEventListener('mousemove', (ev) => { [ui.hoverX, ui.hoverY] = toGame(ev); });
canvas.addEventListener('mouseleave', () => { ui.hoverX = -99; ui.hoverY = -99; ui.press = false; });
canvas.addEventListener('mousedown', () => { ui.press = true; });
window.addEventListener('mouseup', () => { ui.press = false; });
canvas.addEventListener('click', (ev) => { const [x, y] = toGame(ev); act(x, y); });

window.addEventListener('keydown', (ev) => {
  const st = world.state;
  if (ev.key >= '1' && ev.key <= '3') { st.buryLane = Number(ev.key) - 1; st.buryMode = true; }
  else if (ev.key === 'b' || ev.key === 'B') st.buryMode = !st.buryMode;
  else if (ev.key === 'ArrowRight' && st.screen === 'table')
    ui.selected = Math.min(st.playerHand.length - 1, ui.selected + 1);
  else if (ev.key === 'ArrowLeft' && st.screen === 'table')
    ui.selected = Math.max(0, ui.selected - 1);
  else if (ev.key === 'Enter' || ev.key === ' ') {
    if (st.screen === 'table' && ui.selected >= 0) playAt(ui.selected);
    else act(640, 585);
  }
  else if (st.screen === 'table' && ev.key >= '4' && ev.key <= '9') playAt(Number(ev.key) - 4);
});

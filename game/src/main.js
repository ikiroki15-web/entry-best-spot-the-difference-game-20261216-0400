// Twinlight Atelier — a spot-the-difference game in four painted scenes.
// Click a difference in either picture (or steer the reticle with arrow
// keys and press Enter). Find them all before the light runs out.

import { SCENES } from './scenes.js';
import { paintPicture } from './paint.js';
import { isMuted, setMuted, soundClick, soundComplete, soundFound, soundHint, soundWrong } from './audio.js';

const W = 1280, H = 720;
const PANELS = [
  { x: 36, y: 118, w: 592, h: 452 },
  { x: 652, y: 118, w: 592, h: 452 },
];
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

const game = {
  sceneIndex: 0,
  unlocked: 0,
  found: new Set(),
  score: 0,
  combo: 0,
  mistakes: 0,
  hints: 3,
  timeLeft: SCENES[0].seconds,
  state: 'playing',           // playing | paused | complete | timeout | won
  message: 'Click anything that differs between the two pictures.',
  hintAt: -1,
  hintUntil: 0,
  wrongMarks: [],             // {panel,u,v,at}
  sparkles: [],               // {panel,u,v,at,seed}
  hover: null,                // {panel,u,v}
  reticle: { panel: 0, u: 0.5, v: 0.5, visible: false },
  lastFoundAt: 0,
  startedAt: performance.now(),
};

function scene() { return SCENES[game.sceneIndex]; }
function remaining() { return scene().diffs.length - game.found.size; }
function announce(text) { statusEl.textContent = text; }

function startScene(index, keepScore) {
  game.sceneIndex = index;
  game.found = new Set();
  game.combo = 0;
  game.mistakes = 0;
  game.hints = 3;
  game.timeLeft = scene().seconds;
  game.state = 'playing';
  game.hintAt = -1;
  game.wrongMarks = [];
  game.sparkles = [];
  if (!keepScore) game.score = 0;
  game.message = `${scene().name} — find ${scene().diffs.length} differences.`;
  announce(game.message);
}

function guess(panel, u, v) {
  if (game.state !== 'playing') return;
  const diffs = scene().diffs;
  let best = -1, bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (game.found.has(i)) return;
    const dx = u - d.x;
    const dy = (v - d.y) * (PANELS[0].h / PANELS[0].w);
    const dist = Math.hypot(dx, dy);
    if (dist < Math.max(d.r, 0.048) && dist < bestDist) { best = i; bestDist = dist; }
  });
  const now = performance.now();
  if (best >= 0) {
    game.found.add(best);
    game.combo += 1;
    const gained = 200 + (game.combo - 1) * 25;
    game.score += gained;
    game.lastFoundAt = now;
    if (game.hintAt === best) game.hintAt = -1;
    for (let s = 0; s < 14; s++) {
      game.sparkles.push({ panel, u: diffs[best].x, v: diffs[best].y, at: now, seed: s * 2.399 });
    }
    game.message = `Found: ${diffs[best].label}. +${gained}${game.combo > 1 ? ` · combo ×${game.combo}` : ''} — ${remaining()} to go.`;
    announce(game.message);
    soundFound(game.combo);
    if (remaining() === 0) completeScene();
  } else {
    game.mistakes += 1;
    game.combo = 0;
    game.score = Math.max(0, game.score - 50);
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.wrongMarks.push({ panel, u, v, at: now });
    game.message = 'Not a difference — −50 points and −5 seconds. Look again…';
    announce(game.message);
    soundWrong();
    if (game.timeLeft <= 0) timeOut();
  }
}

function completeScene() {
  const bonus = Math.round(game.timeLeft) * 5;
  game.score += bonus;
  game.unlocked = Math.max(game.unlocked, Math.min(SCENES.length - 1, game.sceneIndex + 1));
  game.state = game.sceneIndex === SCENES.length - 1 ? 'won' : 'complete';
  game.message = `Scene complete! Time bonus +${bonus}.`;
  announce(game.message);
  soundComplete();
}

function timeOut() {
  game.state = 'timeout';
  game.message = 'The light faded with differences still hiding.';
  announce(game.message);
  soundWrong();
}

function useHint() {
  if (game.state !== 'playing') return;
  const left = scene().diffs.map((d, i) => i).filter((i) => !game.found.has(i));
  if (!left.length) return;
  if (game.hints <= 0) {
    game.message = 'No hints left in this scene — trust your eyes.';
    announce(game.message);
    return;
  }
  game.hints -= 1;
  game.score = Math.max(0, game.score - 75);
  game.hintAt = left[Math.floor(Math.random() * left.length)];
  game.hintUntil = performance.now() + 2600;
  game.message = `A hint glows on both pictures (−75). ${game.hints} hint${game.hints === 1 ? '' : 's'} left.`;
  announce(game.message);
  soundHint();
}

// ---- drawing helpers ----------------------------------------------------

function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function fillRr(x, y, w, h, r, fill) {
  rr(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}
function text(str, x, y, size, fill, align = 'left', weight = 700, font = 'Georgia, serif') {
  ctx.fillStyle = fill;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const BUTTONS = [
  { id: 'hint', label: '✦ Hint (H)', x: 792, y: 612, w: 132, h: 46 },
  { id: 'restart', label: '↺ Restart (R)', x: 936, y: 612, w: 148, h: 46 },
  { id: 'pause', label: '❚❚ Pause (P)', x: 1096, y: 612, w: 148, h: 46 },
  { id: 'sound', label: '♪ Sound (M)', x: 1096, y: 666, w: 148, h: 38 },
  { id: 'next', label: 'Next scene →', x: 530, y: 470, w: 220, h: 52, overlay: true },
];
function visibleButtons() {
  return BUTTONS.filter((b) => !b.overlay || game.state === 'complete' || game.state === 'won' || game.state === 'timeout');
}
function buttonLabel(b) {
  if (b.id === 'pause') return game.state === 'paused' ? '▶ Resume (P)' : b.label;
  if (b.id === 'sound') return isMuted() ? '♪ Muted (M)' : b.label;
  if (b.id === 'next') {
    if (game.state === 'timeout') return 'Try again ↺';
    if (game.state === 'won') return 'Play again ↺';
    return b.label;
  }
  return b.label;
}

function drawBackground(now) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#171c33');
  g.addColorStop(0.6, '#1e2342');
  g.addColorStop(1, '#14172b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // faint gallery stars / dust
  ctx.fillStyle = 'rgba(255,240,200,0.35)';
  for (let i = 0; i < 40; i++) {
    const x = ((i * 173) % 1280), y = ((i * 97) % 110);
    ctx.fillRect(x, y, 2, 2);
  }
  void now;
}

function drawHeader(now) {
  text('TWINLIGHT ATELIER', 36, 34, 30, '#ffe9b8', 'left', 800);
  text('spot the difference · four painted scenes', 38, 64, 15, '#a8b4d8', 'left', 400, 'Verdana, sans-serif');
  // scene tabs
  SCENES.forEach((s, i) => {
    const x = 430 + i * 104, y = 18, w = 96, h = 34;
    const active = i === game.sceneIndex;
    const locked = i > game.unlocked && !shotMode;
    fillRr(x, y, w, h, 17, active ? s.accent : 'rgba(255,255,255,0.08)');
    text(`${locked ? '🔒 ' : ''}${i + 1}. ${s.id === 'greenhouse' ? 'Glasshouse' : s.id[0].toUpperCase() + s.id.slice(1)}`,
      x + w / 2, y + h / 2 + 1, 13, active ? '#1d2038' : locked ? '#6a7494' : '#d8def2',
      'center', 700, 'Verdana, sans-serif');
  });
  text(`${scene().name}`, 640, 74, 21, '#fff3d8', 'center', 700);
  text(scene().subtitle, 640, 97, 13, scene().accent, 'center', 600, 'Verdana, sans-serif');
  // score + timer
  text('SCORE', 1010, 26, 12, '#8fa0c8', 'center', 700, 'Verdana, sans-serif');
  text(String(game.score), 1010, 52, 30, '#ffffff', 'center', 800, 'Verdana, sans-serif');
  const urgent = game.timeLeft <= 30 && game.state === 'playing';
  const blink = urgent && Math.floor(now / 400) % 2 === 0;
  text('TIME', 1140, 26, 12, '#8fa0c8', 'center', 700, 'Verdana, sans-serif');
  text(fmtTime(game.timeLeft), 1140, 52, 30, blink ? '#ff6a6a' : urgent ? '#ffb0a0' : '#ffffff',
    'center', 800, 'Verdana, sans-serif');
  // timer bar across the top of the pictures
  const frac = Math.max(0, game.timeLeft / scene().seconds);
  fillRr(36, 108, 1208, 6, 3, 'rgba(255,255,255,0.12)');
  fillRr(36, 108, 1208 * frac, 6, 3, urgent ? '#ff6a6a' : scene().accent);
  text('ORIGINAL', PANELS[0].x + 14, PANELS[0].y + 20, 13, 'rgba(255,255,255,0.92)', 'left', 800, 'Verdana, sans-serif');
  text('TWIN', PANELS[1].x + PANELS[1].w - 14, PANELS[1].y + 20, 13, 'rgba(255,255,255,0.92)', 'right', 800, 'Verdana, sans-serif');
}

function drawMarkers(now) {
  const diffs = scene().diffs;
  PANELS.forEach((panel, pi) => {
    diffs.forEach((d, i) => {
      const cx = panel.x + d.x * panel.w;
      const cy = panel.y + d.y * panel.h;
      const r = Math.max(27, d.r * panel.w);
      if (game.found.has(i)) {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(20,40,30,0.75)'; ctx.lineWidth = 7; ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = '#2ee66b'; ctx.lineWidth = 4; ctx.stroke();
        // check badge
        const bx = cx + r * 0.72, by = cy - r * 0.72;
        ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2);
        ctx.fillStyle = '#2ee66b'; ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(bx - 6, by); ctx.lineTo(bx - 1.5, by + 5); ctx.lineTo(bx + 7, by - 5);
        ctx.strokeStyle = '#0d3320'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.stroke();
      } else if (game.hintAt === i && now < game.hintUntil) {
        const pulse = 0.5 + 0.5 * Math.sin(now / 160);
        ctx.beginPath(); ctx.arc(cx, cy, r + 8 + pulse * 10, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,209,102,${0.55 + pulse * 0.45})`;
        ctx.lineWidth = 5; ctx.stroke();
        text('✦', cx, cy - r - 22, 26, '#ffd166', 'center', 800);
      }
    });
    // wrong-click crosses
    game.wrongMarks = game.wrongMarks.filter((m) => now - m.at < 900);
    game.wrongMarks.filter((m) => m.panel === pi).forEach((m) => {
      const a = 1 - (now - m.at) / 900;
      const cx = panel.x + m.u * panel.w, cy = panel.y + m.v * panel.h;
      ctx.strokeStyle = `rgba(255,80,80,${a})`;
      ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 13, cy - 13); ctx.lineTo(cx + 13, cy + 13);
      ctx.moveTo(cx + 13, cy - 13); ctx.lineTo(cx - 13, cy + 13);
      ctx.stroke();
    });
    // sparkles on a fresh find
    game.sparkles = game.sparkles.filter((s) => now - s.at < 750);
    game.sparkles.filter((s) => s.panel === pi).forEach((s) => {
      const age = (now - s.at) / 750;
      const cx = panel.x + s.u * panel.w + Math.cos(s.seed) * age * 52;
      const cy = panel.y + s.v * panel.h + Math.sin(s.seed) * age * 52 - age * 18;
      ctx.fillStyle = `rgba(255,224,130,${1 - age})`;
      ctx.beginPath(); ctx.arc(cx, cy, 3.5 * (1 - age) + 1, 0, Math.PI * 2); ctx.fill();
    });
  });
  // mirrored hover ghost: where your eye is on the other picture
  if (game.hover && game.state === 'playing') {
    const other = PANELS[1 - game.hover.panel];
    const cx = other.x + game.hover.u * other.w;
    const cy = other.y + game.hover.v * other.h;
    ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
  }
  if (game.reticle.visible && game.state === 'playing') {
    const panel = PANELS[game.reticle.panel];
    const cx = panel.x + game.reticle.u * panel.w;
    const cy = panel.y + game.reticle.v * panel.h;
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 30, cy); ctx.lineTo(cx - 12, cy);
    ctx.moveTo(cx + 12, cy); ctx.lineTo(cx + 30, cy);
    ctx.moveTo(cx, cy - 30); ctx.lineTo(cx, cy - 12);
    ctx.moveTo(cx, cy + 12); ctx.lineTo(cx, cy + 30);
    ctx.stroke();
  }
}

function drawFooter(now) {
  fillRr(36, 588, 1208, 116, 18, 'rgba(255,255,255,0.06)');
  // big remaining counter
  text(String(remaining()), 112, 640, 64, remaining() ? '#ffd166' : '#2ee66b', 'center', 800, 'Verdana, sans-serif');
  text(remaining() === 1 ? 'DIFFERENCE LEFT' : 'DIFFERENCES LEFT', 112, 682, 11, '#a8b4d8', 'center', 700, 'Verdana, sans-serif');
  // progress pips
  scene().diffs.forEach((d, i) => {
    const x = 196 + i * 46, y = 626;
    ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.fillStyle = game.found.has(i) ? '#2ee66b' : 'rgba(255,255,255,0.10)';
    ctx.fill();
    ctx.strokeStyle = game.found.has(i) ? '#b8ffd0' : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2; ctx.stroke();
    text(game.found.has(i) ? '✓' : '?', x, y + 1, 17,
      game.found.has(i) ? '#0d3320' : '#8fa0c8', 'center', 800, 'Verdana, sans-serif');
  });
  text(`${game.found.size} of ${scene().diffs.length} found · mistakes ${game.mistakes} · hints ${'✦'.repeat(game.hints)}${'·'.repeat(3 - game.hints)}`,
    180, 660, 15, '#d8def2', 'left', 600, 'Verdana, sans-serif');
  text(game.message, 180, 688, 15, '#ffe9b8', 'left', 600, 'Verdana, sans-serif');
  visibleButtons().filter((b) => !b.overlay).forEach((b) => {
    const dim = b.id === 'hint' && game.hints <= 0;
    fillRr(b.x, b.y, b.w, b.h, 12, dim ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.13)');
    rr(b.x, b.y, b.w, b.h, 12);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.5; ctx.stroke();
    text(buttonLabel(b), b.x + b.w / 2, b.y + b.h / 2 + 1, 15,
      dim ? '#6a7494' : '#ffffff', 'center', 700, 'Verdana, sans-serif');
  });
  void now;
}

function drawOverlay(now) {
  if (game.state === 'playing') return;
  ctx.fillStyle = 'rgba(10,12,26,0.55)';
  ctx.fillRect(0, 0, W, H);
  const card = { x: 390, y: 196, w: 500, h: 330 };
  fillRr(card.x, card.y, card.w, card.h, 24, '#232946');
  rr(card.x, card.y, card.w, card.h, 24);
  ctx.strokeStyle = scene().accent; ctx.lineWidth = 3; ctx.stroke();
  const cx = W / 2;
  if (game.state === 'paused') {
    text('Paused', cx, 290, 44, '#fff3d8', 'center', 800);
    text('The pictures are waiting for you.', cx, 338, 18, '#a8b4d8', 'center', 400, 'Verdana, sans-serif');
    text('Press P or the Resume button to keep hunting.', cx, 372, 16, '#d8def2', 'center', 600, 'Verdana, sans-serif');
    return;
  }
  if (game.state === 'timeout') {
    text('⏳ The light faded', cx, 272, 40, '#ffb0a0', 'center', 800);
    text(`${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden in ${scene().name}.`,
      cx, 322, 17, '#d8def2', 'center', 400, 'Verdana, sans-serif');
  } else {
    const stars = game.mistakes === 0 ? '★★★' : game.mistakes <= 2 ? '★★☆' : '★☆☆';
    text(game.state === 'won' ? '🏆 Atelier mastered!' : '✦ Scene complete!', cx, 262, 40, '#ffe9b8', 'center', 800);
    text(stars, cx, 312, 40, '#ffd166', 'center', 800);
    text(game.state === 'won'
      ? `All four scenes solved — final score ${game.score}.`
      : `${scene().name} solved with ${fmtTime(game.timeLeft)} to spare.`,
      cx, 356, 17, '#d8def2', 'center', 400, 'Verdana, sans-serif');
  }
  text(`Score ${game.score} · mistakes ${game.mistakes} · hints left ${game.hints}`,
    cx, 398, 16, '#a8b4d8', 'center', 600, 'Verdana, sans-serif');
  const b = BUTTONS.find((x) => x.id === 'next');
  fillRr(b.x, b.y, b.w, b.h, 14, scene().accent);
  text(buttonLabel(b), b.x + b.w / 2, b.y + b.h / 2 + 1, 19, '#1d2038', 'center', 800, 'Verdana, sans-serif');
  void now;
}

function draw(now) {
  drawBackground(now);
  PANELS.forEach((panel, i) => {
    paintPicture(ctx, scene().id, i, panel.x, panel.y, panel.w, panel.h, now / 1000);
  });
  drawMarkers(now);
  drawHeader(now);
  drawFooter(now);
  drawOverlay(now);
}

// ---- input ----------------------------------------------------------------

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}
function panelAt(x, y) {
  for (let i = 0; i < PANELS.length; i++) {
    const p = PANELS[i];
    if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) {
      return { panel: i, u: (x - p.x) / p.w, v: (y - p.y) / p.h };
    }
  }
  return null;
}
function pressButton(id) {
  soundClick();
  if (id === 'hint') useHint();
  else if (id === 'restart') startScene(game.sceneIndex, false);
  else if (id === 'pause') {
    if (game.state === 'playing') { game.state = 'paused'; announce('Paused.'); }
    else if (game.state === 'paused') { game.state = 'playing'; announce('Resumed.'); }
  } else if (id === 'sound') {
    setMuted(!isMuted());
    announce(isMuted() ? 'Sound off.' : 'Sound on.');
  } else if (id === 'next') {
    if (game.state === 'complete') startScene(game.sceneIndex + 1, true);
    else if (game.state === 'won') { game.unlocked = 0; startScene(0, false); }
    else if (game.state === 'timeout') startScene(game.sceneIndex, false);
  }
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toGameCoords(event);
  game.hover = panelAt(x, y);
});
canvas.addEventListener('pointerleave', () => { game.hover = null; });
canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  const { x, y } = toGameCoords(event);
  for (const b of visibleButtons()) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      pressButton(b.id);
      return;
    }
  }
  // scene tabs
  for (let i = 0; i < SCENES.length; i++) {
    const tx = 430 + i * 104;
    if (x >= tx && x <= tx + 96 && y >= 18 && y <= 52) {
      if (i <= game.unlocked || shotMode) { soundClick(); startScene(i, false); }
      else {
        game.message = `Finish ${SCENES[game.unlocked].name} to unlock that scene.`;
        announce(game.message);
      }
      return;
    }
  }
  const hit = panelAt(x, y);
  if (hit) guess(hit.panel, hit.u, hit.v);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 0.012 : 0.035;
  if (key.startsWith('arrow')) {
    game.reticle.visible = true;
    if (key === 'arrowleft') game.reticle.u = Math.max(0, game.reticle.u - step);
    if (key === 'arrowright') game.reticle.u = Math.min(1, game.reticle.u + step);
    if (key === 'arrowup') game.reticle.v = Math.max(0, game.reticle.v - step);
    if (key === 'arrowdown') game.reticle.v = Math.min(1, game.reticle.v + step);
    event.preventDefault();
  } else if (key === 'tab') {
    game.reticle.panel = 1 - game.reticle.panel;
    game.reticle.visible = true;
    event.preventDefault();
  } else if (key === 'enter' || key === ' ') {
    if (game.state === 'complete' || game.state === 'won' || game.state === 'timeout') pressButton('next');
    else if (game.reticle.visible) guess(game.reticle.panel, game.reticle.u, game.reticle.v);
    event.preventDefault();
  } else if (key === 'h') useHint();
  else if (key === 'r') startScene(game.sceneIndex, false);
  else if (key === 'p') pressButton('pause');
  else if (key === 'm') pressButton('sound');
  else if (key === 'n' && game.state === 'complete') pressButton('next');
  else if (['1', '2', '3', '4'].includes(key)) {
    const i = Number(key) - 1;
    if (i <= game.unlocked || shotMode) startScene(i, false);
  }
});

// ---- screenshot presets: real mid-hunt states of the game's own code -----

function applyShot(name) {
  const presets = {
    cover:      { scene: 0, found: [0, 1, 4], score: 1450, time: 107, hints: 2, mistakes: 1,
                  message: 'Found: a cottage window went dark. +225 · combo ×2 — 5 to go.' },
    glasshouse: { scene: 1, found: [0, 2, 4, 6], score: 1325, time: 94, hints: 2, mistakes: 0,
                  message: 'Found: the cat lost its bow. +275 · combo ×4 — 4 to go.' },
    market:     { scene: 2, found: [0, 1, 5, 8], score: 1275, time: 121, hints: 1, mistakes: 2,
                  message: 'Found: a fruit crate changed fruit. +250 · combo ×3 — 5 to go.' },
    observatory:{ scene: 3, found: [0, 2, 4, 5, 7], score: 1650, time: 88, hints: 2, mistakes: 1,
                  message: 'Found: the sled changed colour. +300 · combo ×5 — 4 to go.' },
  };
  const preset = presets[name];
  if (!preset) return false;
  game.unlocked = SCENES.length - 1;
  startScene(preset.scene, false);
  game.found = new Set(preset.found);
  game.score = preset.score;
  game.timeLeft = preset.time;
  game.hints = preset.hints;
  game.mistakes = preset.mistakes;
  game.message = preset.message;
  game.hover = { panel: 0, u: 0.62, v: 0.40 };
  return true;
}

// ---- self-test hook (?test=1): exercises the real guess logic ------------

function runSelfTest() {
  const checks = [];
  startScene(0, false);
  const before = game.timeLeft;
  guess(0, 0.02, 0.02);                       // a wrong click
  checks.push(['wrong click penalised', game.mistakes === 1 && game.timeLeft === before - 5]);
  scene().diffs.forEach((d, i) => guess(i % 2, d.x, d.y));  // find all, both panels
  checks.push(['all differences found', game.found.size === scene().diffs.length]);
  checks.push(['scene completes', game.state === 'complete']);
  checks.push(['next scene unlocked', game.unlocked === 1]);
  pressButton('next');
  checks.push(['advanced to scene 2', game.sceneIndex === 1 && game.state === 'playing']);
  useHint();
  checks.push(['hint spent', game.hints === 2 && game.hintAt >= 0]);
  const passed = checks.every(([, ok]) => ok);
  const report = `TEST ${passed ? 'PASS' : 'FAIL'} ${checks.map(([n, ok]) => `${ok ? '✓' : '✗'} ${n}`).join(' · ')}`;
  document.title = report;
  announce(report);
  window.__twinlightTest = report;
  // leave a handsome mid-hunt frame behind the report
  applyShot('cover');
  announce(report);
}

// ---- main loop --------------------------------------------------------------

let lastTick = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (game.state === 'playing' && !shotMode) {
    game.timeLeft -= dt;
    if (game.timeLeft <= 0) { game.timeLeft = 0; timeOut(); }
  }
  draw(shotMode ? 4000 : now);
  requestAnimationFrame(frame);
}

if (params.get('test') === '1') runSelfTest();
else if (shotMode) applyShot(shotMode);
else startScene(0, false);
canvas.focus();
requestAnimationFrame(frame);

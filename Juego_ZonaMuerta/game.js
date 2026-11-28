'use strict';
/* =========================================================
   ZONA MUERTA - LÓGICA DEL JUEGO
   Archivos: core.js · mapas.js · datos.js · audio.js · game.js · dibujo.js · ui.js
   ========================================================= */

const G = {
  state: 'menu', mode: 'campaign', level: 0, L: null, tier: 0, threat: 1, map: null, theme: null, mapCanvas: null, decal: null, dg: null, mini: null, mg: null,
  p: null, zombies: [], bullets: [], particles: [], pickups: [], allies: [], enemyShots: [], puddles: [],
  turrets: [], mines: [], barricades: [], barrels: [], survivors: [], props: [], vehicles: [], drones: [], lamps: [], hazards: [], blastDoors: [], zones: [], marks: [], drops: [],
  gen: null, heli: null, lever: null, driving: null, pendingBarrels: [],
  cam: { x: 0, y: 0 }, shake: 0, flash: 0, lightFlash: 0, intro: 0, time: 0, banner: null, toasts: [], hint: null,
  kills: 0, spawned: 0, spawnTimer: 0, score: 0, shots: 0, hits: 0, boss: null, phase: 'mission', heartT: 0, coinsLevel: 0,
  rescued: 0, defT: 0, wave: 0, waveLeft: 0, breakT: 0, keys: 0, order: 'follow', gadget: 0, gsel: 0, cine: null, lootT: 0,
  rain: [], lightning: 0, lightT: 8, dmgTaken: 0, bossNonPistol: false, achT: 1, eventT: 60, hordeLeft: 0, hordeT: 0, hordePos: null, pHidden: false,
  flow: null, flowFrom: -1, menuT: 0, target: null, targetT: 0, shopFrom: 'menu',
};
const keys = {};
const mouse = { x: 0, y: 0, down: false };

function audioInit() { const first = !Sfx.ctx; Sfx.init(); if (first && Sfx.ctx) { Sfx.applyVolumes(); Music.start(); } }

/* =========================================================
   PREPARAR NIVELES
   ========================================================= */
function loadLevelMap(L) {
  const th = THEMES[L.map], rng = mulberry32(L.seed);
  const m = finalizeMap(th.gen(rng));
  addVaults(m, rng, 3); addBreakables(m, rng, 10); addGates(m, rng, 2); addBlastSpots(m, rng, 2);
  G.map = m; G.theme = th; G.mapCanvas = renderMap(m, th, rng); G.mini = renderMini(m); G.mg = G.mini.getContext('2d');
  G.decal = document.createElement('canvas'); G.decal.width = m.pw; G.decal.height = m.ph; G.dg = G.decal.getContext('2d');
  G.flow = new Int32Array(m.w * m.h); G.flowFrom = -1;
}
function randomFloor(minDist, from, maxDist) {
  const m = G.map;
  for (let tries = 0; tries < 120; tries++) {
    const i = m.reach[Math.random() * m.reach.length | 0], x = (i % m.w + .5) * T, y = (((i / m.w) | 0) + .5) * T;
    const d = from ? Math.hypot(x - from.x, y - from.y) : 0;
    if (!from || (d > minDist && (!maxDist || d < maxDist))) return { x, y };
  }
  const i = m.reach[Math.random() * m.reach.length | 0]; return { x: (i % m.w + .5) * T, y: (((i / m.w) | 0) + .5) * T };
}
function openSpot(minDist) { // lugar con espacio libre alrededor (para vehículos)
  const m = G.map;
  for (let k = 0; k < 200; k++) {
    const c = randomFloor(minDist, G.p), tx = Math.floor(c.x / T), ty = Math.floor(c.y / T); let ok = true;
    for (let y = ty - 1; y <= ty + 1 && ok; y++) for (let x = tx - 1; x <= tx + 1; x++) if (getT(m, x, y) !== 0) { ok = false; break; }
    if (ok) return c;
  }
  return null;
}
function farthestFloor(from) { let far = null, fd = -1; for (let k = 0; k < 60; k++) { const c = randomFloor(0); const d = Math.hypot(c.x - from.x, c.y - from.y); if (d > fd) { fd = d; far = c; } } return far; }
function bestOwned() { return Math.max(...save.owned.filter(i => i < 7), 0); }
function makeAlly(cls, i, p) {
  const c = ALLY_CLASSES[cls], hp = c.hp * (1 + .25 * save.refuge.cuartel);
  return { kind: 'human', cls, c, name: c.name.split(' · ')[0], color: c.color, x: p.x + (i % 2 ? -34 : 34), y: p.y + 34, r: 14, hp, maxHp: hp, angle: 0, cool: 0, down: false, target: null, targetT: 0, walk: 0, regenT: 0, muzzle: 0, hurtT: 0, holdX: 0, holdY: 0, slot: i };
}
function makePet(kind, p) {
  const hp = kind === 'dog' ? DOG_INFO.hp * (1 + .25 * save.refuge.cuartel) : 1;
  const name = kind === 'dog' ? DOG_INFO.name : PETS[kind].name;
  return { kind, name, color: kind === 'dog' ? DOG_INFO.color : kind === 'cat' ? '#8a8a90' : '#8a6a4a', x: p.x, y: p.y + 40, r: kind === 'dog' ? 11 : 9, hp, maxHp: hp, angle: 0, cool: 0, down: false, target: null, targetT: 0, walk: 0, regenT: 0, hurtT: 0, holdX: 0, holdY: 0, orbit: Math.random() * TAU };
}
function makeVehicle(kind, pos) {
  const car = kind === 'car', tl = 1 + .3 * save.refuge.taller, hp = (car ? 420 : 220) * tl;
  return { kind, x: pos.x, y: pos.y, a: rand(0, TAU), v: 0, r: car ? 24 : 15, hp, maxHp: hp, gas: 100 * tl, maxGas: 100 * tl, max: car ? 380 : 470, acc: car ? 420 : 560, turn: car ? 2.8 : 4.2, color: car ? ['#a02a2a', '#2a5aa0', '#d0a020'][Math.random() * 3 | 0] : '#202020' };
}

function startLevel(idx) { G.mode = 'campaign'; G.level = idx; beginRun(LEVELS[idx], idx); }
function startSurvival() {
  const maps = Object.keys(THEMES), bossKeys = Object.keys(BOSSES), weathers = [null, null, 'rain', 'fog', 'storm'];
  const L = M({ map: maps[Math.random() * maps.length | 0], seed: (Math.random() * 1e6) | 0, title: 'Supervivencia', mix: { normal: 1 }, weather: weathers[Math.random() * weathers.length | 0], daynight: true, boss: bossKeys[0] });
  G.mode = 'survival'; beginRun(L, 0);
}
function beginRun(L0, tier) {
  audioInit();
  G.threat = threat();
  const L = Object.assign({}, L0); L.maxAlive = Math.round(L0.maxAlive * (1 + (G.threat - 1) * .5));
  G.L = L; G.tier = tier; loadLevelMap(L);
  const m = G.map, su = suit(), maxArmor = ARMORS[save.armorTier].max + (su === 'militar' ? 50 : 0), maxHp = 100 + save.hpUp * 25 + skill('vida') * 10;
  save.medkit = Math.max(save.medkit, save.refuge.enfermeria);
  G.p = {
    x: (m.sx + .5) * T, y: (m.sy + .5) * T, r: 16, hp: maxHp, maxHp, armor: maxArmor, maxArmor, stamina: 1, running: false,
    adrenT: 0, slowT: 0, acidT: 0, zapT: 0, fireT: 0, regenT: 0, angle: 0, wi: bestOwned(), cool: 0, reloading: 0, muzzle: 0, walk: 0, hurtT: 0, emptyClick: false,
    meleeCD: 0, swingT: 0, ammo: WEAPONS.map((w, i) => ({ mag: wMag(i), reserve: w.reserve === Infinity ? Infinity : Math.round(w.reserve * (1 + .25 * save.refuge.armeria)) })),
  };
  Object.assign(G, {
    zombies: [], bullets: [], particles: [], pickups: [], enemyShots: [], puddles: [], turrets: [], mines: [], barricades: [], barrels: [], survivors: [], pendingBarrels: [],
    props: [], vehicles: [], lamps: [], hazards: [], zones: [], marks: [], drops: [], driving: null, lever: null,
    gen: null, heli: null, kills: 0, spawned: 0, spawnTimer: 2, score: 0, shots: 0, hits: 0, time: 0, coinsLevel: 0, rescued: 0, defT: L.defend || 0,
    boss: null, phase: G.mode === 'survival' ? 'wave' : 'mission', banner: null, toasts: [], hint: null, flash: 0, shake: 0, intro: 3.2, keys: 0, cine: null, lootT: 0,
    dmgTaken: 0, bossNonPistol: false, lightning: 0, lightT: rand(6, 12), wave: 0, target: null, order: 'follow', eventT: rand(45, 70), hordeLeft: 0, pHidden: false,
  });
  G.allies = save.team.map((cls, i) => makeAlly(cls, i, G.p));
  if (save.dog) G.allies.push(makePet('dog', G.p)); if (save.pets.cat) G.allies.push(makePet('cat', G.p)); if (save.pets.owl) G.allies.push(makePet('owl', G.p));
  G.drones = []; for (let i = 0; i < save.drones; i++) G.drones.push({ a: i * Math.PI, x: G.p.x, y: G.p.y, cool: 0, target: null, tt: 0 });
  // objetos del mapa
  const P = G.p;
  for (let i = 0; i < 4; i++) { G.pickups.push(makePickup('health', randomFloor(300, P))); G.pickups.push(makePickup('ammo', randomFloor(300, P))); }
  G.pickups.push(makePickup('armor', randomFloor(300, P))); G.pickups.push(makePickup('adren', randomFloor(400, P)));
  for (let i = 0; i < 14; i++) { const b = randomFloor(260, P); G.barrels.push({ x: b.x, y: b.y, r: 14, hp: 25 }); }
  for (let i = 0; i < 16; i++) { const b = randomFloor(160, P), mach = i < 4; G.props.push({ x: b.x, y: b.y, r: mach ? 18 : 15, hp: mach ? 90 : 40, kind: mach ? 'machine' : 'crate' }); }
  m.vaults.forEach(v => { G.pickups.push(makePickup('chest', { x: v.cx, y: v.cy })); G.pickups.push(makePickup('key', randomFloor(500, P))); });
  if (['ciudad', 'aeropuerto', 'base', 'mall', 'bosque', 'cementerio'].includes(L.map)) {
    const a = openSpot(120), b = openSpot(200); if (a) G.vehicles.push(makeVehicle('car', a)); if (b) G.vehicles.push(makeVehicle('moto', b));
    for (let i = 0; i < 3; i++) G.pickups.push(makePickup('gas', randomFloor(300, P)));
  }
  if (G.theme.dark >= .4) for (let i = 0; i < 5; i++) { const l = randomFloor(250, P); G.lamps.push({ x: l.x, y: l.y, on: false }); }
  if (m.gates.length) { const l = randomFloor(300, P); G.lever = { x: l.x, y: l.y, pulled: false }; }
  for (let i = 0; i < 6; i++) { const h = randomFloor(280, P); G.hazards.push({ kind: i < 3 ? 'elec' : 'vent', x: h.x, y: h.y, r: i < 3 ? 42 : 34, ph: rand(0, 5) }); }
  G.blastDoors = m.blasts.map(i => ({ i, tx: i % m.w, ty: (i / m.w) | 0, open: true, t: rand(4, 9) }));
  if (L.mission === 'rescue') for (let i = 0; i < L.rescue; i++) { const s = randomFloor(700, P); G.survivors.push({ x: s.x, y: s.y, r: 14, t: Math.random() * 5, rescued: false }); }
  if (L.mission === 'defend') { const g = randomFloor(120, P, 320); G.gen = { x: g.x, y: g.y, r: 24, hp: 900, maxHp: 900 }; }
  if (G.mode === 'survival') startWave(1); else for (let i = 0; i < 3; i++) spawnZombie(pickType(L.mix));
  G.rain = []; for (let i = 0; i < 140; i++) G.rain.push({ x: Math.random(), y: Math.random(), s: rand(.8, 1.2) });
  if (L.weather === 'rain' || L.weather === 'storm') Sfx.startRain(L.weather === 'storm' ? 1.3 : 1); else Sfx.stopRain();
  Sfx.engine(false);
  G.cam.x = P.x - VW / 2 / Z; G.cam.y = P.y - VH / 2 / Z; touch.joy = touch.fire = null;
  G.state = 'play'; cv.classList.add('playing'); hideScreen();
}
function makePickup(type, pos, extra) { return Object.assign({ type, x: pos.x, y: pos.y, t: Math.random() * 3, life: Infinity, value: 0 }, extra || {}); }
function pickType(mix) { const tot = Object.values(mix).reduce((a, b) => a + b, 0); let r = Math.random() * tot, acc = 0; for (const k in mix) { acc += mix[k]; if (r < acc) return k; } return 'normal'; }
function spawnZombie(type, pos, bossKey) {
  const def = bossKey ? Object.assign({ coins: 250, score: 600, cd: 1.0 }, BOSSES[bossKey]) : ZTYPES[type];
  pos = pos || randomFloor(Math.max(650, Math.min(VW, VH) / Z * 0.7), G.p);
  const tier = G.tier, d = DIFF[settings.diff].hp * Math.pow(G.threat, .8);
  let hp = (bossKey ? def.hp * (1 + tier * .1) * (G.L.final ? 1.3 : 1) : def.hp * (1 + tier * .06)) * d;
  const golden = !bossKey && !def.dog && !def.fly && G.time > 15 && Math.random() < .035;
  let r = def.r; if (golden) { hp *= 5; r = Math.min(26, r * 1.35); }
  const z = {
    type: bossKey ? 'boss' : type, bossKey, t: def, x: pos.x, y: pos.y, r, cr: Math.min(r, 20), hp, maxHp: hp, speed: def.speed * (bossKey ? 1 : rand(.9, 1.1)) * (golden ? 1.1 : 1),
    angle: 0, walk: Math.random() * 10, seed: Math.random() * 10, atk: 0, hit: 0, kx: 0, ky: 0, groan: rand(1, 6), burn: 0, rage: 0, fuse: 0, frozen: 0, runT: 0, lastHit: 'bullet',
    state: null, stateT: 0, chargeCD: rand(2, 5), spitCD: rand(1.5, 3), sumCD: 6, screamCD: rand(3, 6), atkCD: 2.5, dashA: 0, dashHit: false, enraged: false, golden, air: 0, introScale: 1,
    objTarget: !!G.gen && Math.random() < .4, wander: Math.random() * TAU, wanderT: 0,
  };
  G.zombies.push(z); if (!bossKey) G.spawned++;
  if (golden) { toast('⚠ ¡Zombi dorado!', 'Es muy fuerte, pero suelta muchísimo botín', '#ffd34d'); petWarn(); }
  return z;
}
function spawnGroup(type) {
  if (type !== 'dog' && type !== 'crow') { spawnZombie(type); return 1; }
  const c = randomFloor(Math.max(650, Math.min(VW, VH) / Z * 0.7), G.p), n = type === 'crow' ? 4 : 2 + (Math.random() * 2 | 0);
  for (let i = 0; i < n; i++) { const z = spawnZombie(type, { x: c.x + rand(-25, 25), y: c.y + rand(-25, 25) }); if (type === 'dog') collide(z); }
  if (type === 'crow') petWarn();
  return n;
}
function petWarn() { if (G.allies.some(a => a.kind === 'owl')) Sfx.hoot(); }

/* =========================================================
   COLISIONES Y CAMINOS
   ========================================================= */
function solid(tx, ty) { return getT(G.map, tx, ty) !== 0; }
function collide(e) {
  const r = e.cr || e.r, x0 = Math.floor((e.x - r) / T), x1 = Math.floor((e.x + r) / T), y0 = Math.floor((e.y - r) / T), y1 = Math.floor((e.y + r) / T);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (!solid(tx, ty)) continue;
    const cx = clamp(e.x, tx * T, tx * T + T), cy = clamp(e.y, ty * T, ty * T + T);
    const dx = e.x - cx, dy = e.y - cy, d2 = dx * dx + dy * dy;
    if (d2 >= r * r) continue;
    if (d2 > 0.0001) { const d = Math.sqrt(d2); e.x += dx / d * (r - d); e.y += dy / d * (r - d); }
    else {
      const l = e.x - tx * T, rt = tx * T + T - e.x, u = e.y - ty * T, dn = ty * T + T - e.y, mn = Math.min(l, rt, u, dn);
      if (mn === l) e.x = tx * T - r; else if (mn === rt) e.x = tx * T + T + r; else if (mn === u) e.y = ty * T - r; else e.y = ty * T + T + r;
    }
  }
}
function pushCircles(e) {
  const list = [G.barricades, G.barrels, G.turrets, G.props]; if (G.gen) list.push([G.gen]);
  for (const v of G.vehicles) if (v !== e && v !== G.driving) list.push([v]);
  for (const arr of list) for (const o of arr) {
    const dx = e.x - o.x, dy = e.y - o.y, d = Math.hypot(dx, dy), min = (e.cr || e.r) + o.r;
    if (d < min && d > .01) { e.x += dx / d * (min - d); e.y += dy / d * (min - d); }
  }
}
function lineOfSight(x0, y0, x1, y1) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 16);
  for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (solid(Math.floor(x / T), Math.floor(y / T))) return false; }
  return true;
}
function computeFlow() {
  const m = G.map, p = G.p, start = Math.floor(p.y / T) * m.w + Math.floor(p.x / T);
  if (start === G.flowFrom) return; G.flowFrom = start;
  const f = G.flow; f.fill(-1); if (m.t[start] !== 0) return;
  const q = new Int32Array(m.w * m.h); let h = 0, tl = 0; q[tl++] = start; f[start] = 0;
  while (h < tl) {
    const i = q[h++], x = i % m.w, y = (i / m.w) | 0, d = f[i] + 1;
    const nb = [x > 0 ? i - 1 : -1, x < m.w - 1 ? i + 1 : -1, y > 0 ? i - m.w : -1, y < m.h - 1 ? i + m.w : -1];
    for (const ni of nb) if (ni >= 0 && passable(m.t[ni]) && f[ni] < 0) { f[ni] = d; q[tl++] = ni; }
  }
}
function flowTarget(z) {
  const m = G.map, tx = Math.floor(z.x / T), ty = Math.floor(z.y / T), cur = G.flow[ty * m.w + tx];
  if (cur === undefined || cur < 0) return null;
  let best = cur, bx = -1, by = -1;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue; const nx = tx + dx, ny = ty + dy;
    if (!passable(getT(m, nx, ny))) continue;
    if (dx && dy && (getT(m, tx + dx, ty) !== 0 || getT(m, tx, ty + dy) !== 0)) continue;
    const v = G.flow[ny * m.w + nx]; if (v >= 0 && v < best) { best = v; bx = nx; by = ny; }
  }
  return bx < 0 ? null : { x: (bx + .5) * T, y: (by + .5) * T };
}
function lineOfSightCached(z, v) { z.losT = (z.losT || 0) - 1; if (z.losT <= 0 || z.losV !== v) { z.los = lineOfSight(z.x, z.y, v.x, v.y); z.losT = 8; z.losV = v; } return z.los; }
function findTarget(from, range, noLos) {
  let best = null, bd = range;
  for (const z of G.zombies) { const d = Math.hypot(z.x - from.x, z.y - from.y) - z.r; if (d < bd && (noLos || z.t.fly || lineOfSight(from.x, from.y, z.x, z.y))) { bd = d; best = z; } }
  return best;
}

/* ---------- casillas especiales: tablas, puertas, rejas y compuertas ---------- */
function redrawTile(tx, ty) {
  const g = G.mapCanvas.getContext('2d'), v = getT(G.map, tx, ty), px = tx * T, py = ty * T;
  g.fillStyle = G.theme.floor; g.fillRect(px, py, T, T);
  if (v === 7) drawBlastTile(g, px, py, false); else if (G.blastDoors.some(b => b.tx === tx && b.ty === ty)) drawBlastTile(g, px, py, true);
  G.mg.fillStyle = v === 7 ? '#e0b020' : 'rgba(30,40,30,1)'; G.mg.fillRect(tx * MINI_S, ty * MINI_S, MINI_S, MINI_S);
}
function damageTile(tx, ty, d) {
  const m = G.map, v = getT(m, tx, ty); if (v !== 4 && v !== 5) return;
  const i = ty * m.w + tx; m.thp[i] -= d; Sfx.wood();
  for (let k = 0; k < 3; k++) G.particles.push({ x: (tx + .5) * T + rand(-15, 15), y: (ty + .5) * T + rand(-15, 15), vx: rand(-120, 120), vy: rand(-120, 120), life: .4, max: .4, color: v === 5 ? '#8a6236' : '#777', size: 3 });
  if (m.thp[i] <= 0) breakTile(tx, ty);
}
function breakTile(tx, ty, opened) {
  const m = G.map; m.t[ty * m.w + tx] = 0; redrawTile(tx, ty);
  if (!opened) { const g = G.mapCanvas.getContext('2d'); g.fillStyle = 'rgba(90,60,30,.6)'; for (let k = 0; k < 6; k++) g.fillRect(tx * T + rand(4, 40), ty * T + rand(4, 40), rand(6, 14), 3); }
  G.flowFrom = -1;
  if (!opened) for (let k = 0; k < 12; k++) G.particles.push({ x: (tx + .5) * T, y: (ty + .5) * T, vx: rand(-200, 200), vy: rand(-200, 200), life: .6, max: .6, color: '#8a6236', size: rand(2, 5) });
}

/* =========================================================
   ACCIONES DEL JUGADOR
   ========================================================= */
function screenToWorld() { return { x: mouse.x / Z + G.cam.x, y: mouse.y / Z + G.cam.y }; }
function aimPoint(dist) { const p = G.p; if (G.target) return { x: G.target.x, y: G.target.y }; if (!TOUCH) return screenToWorld(); return { x: p.x + Math.cos(p.angle) * dist, y: p.y + Math.sin(p.angle) * dist }; }
function spatial(x, y, range) { const dx = x - G.p.x, d = Math.hypot(dx, y - G.p.y); return { pan: clamp(dx / 700, -1, 1), vol: clamp(1 - d / (range || 1100), 0, 1) }; }
function blood(x, y, n, spd, col) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = rand(30, spd); G.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(.3, .7), max: .7, color: col || '#7a0a0a', size: rand(2, 4), stain: !col }); } }
function stain(x, y, r, col) { const g = G.dg; g.fillStyle = col || 'rgba(100,6,6,.6)'; for (let i = 0; i < 6; i++) circle(g, x + rand(-r, r) * .6, y + rand(-r, r) * .6, rand(r * .3, r * .7)); }
function crack(x, y, r) { const g = G.dg; g.strokeStyle = 'rgba(20,15,10,.7)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { const a = rand(0, TAU); let cx = x, cy = y; g.beginPath(); g.moveTo(cx, cy); for (let k = 0; k < 4; k++) { cx += Math.cos(a + rand(-.4, .4)) * r / 4; cy += Math.sin(a + rand(-.4, .4)) * r / 4; g.lineTo(cx, cy); } g.stroke(); } }
function ring(x, y, r, col) { G.particles.push({ x, y, vx: 0, vy: 0, life: .6, max: .6, color: col || 'rgba(255,200,120,.7)', size: 10, ring: true, rr: r }); }
function toast(title, sub, col) { G.toasts.push({ title, sub, col: col || '#fff', t: 3.5 }); if (G.toasts.length > 4) G.toasts.shift(); }

function tryShoot() {
  const p = G.p, wi = p.wi, w = WEAPONS[wi], a = p.ammo[wi];
  if (G.driving || p.reloading > 0 || p.cool > 0) return;
  if (a.mag <= 0) { if (!p.emptyClick) { Sfx.empty(); p.emptyClick = true; } startReload(); p.cool = .25; return; }
  if (G.phase === 'boss' && wi !== 0) G.bossNonPistol = true;
  a.mag--; p.cool = w.rate; p.muzzle = w.flame ? 0 : .06; G.shake = Math.max(G.shake, w.shake); if (!w.flame) G.lightFlash = .07;
  if (w.flame) Sfx.flame(); else if (w.grenade || w.bolt) Sfx.launch(); else if (w.laser) Sfx.laser(); else Sfx.shoot(w.id === 'sniper' ? 'shotgun' : w.id === 'minigun' ? 'rifle' : w.id);
  const ca = Math.cos(p.angle), sa = Math.sin(p.angle), tipX = p.x + ca * (p.r + w.len), tipY = p.y + sa * (p.r + w.len);
  for (let i = 0; i < w.pellets; i++) {
    const ang = p.angle + (Math.random() - .5) * w.spread * 2, sp = w.speed * rand(.92, 1.08);
    const b = { x: tipX, y: tipY, px: tipX, py: tipY, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, dmg: wDmg(wi), life: .6, knock: w.knock, kind: 'bullet', pierce: w.pierce || 0, hit: null, age: 0 };
    if (w.flame) { b.kind = 'flame'; b.life = rand(.32, .42); b.hit = new Set(); }
    if (w.laser) { b.kind = 'laser'; b.life = .25; }
    if (w.bolt) b.kind = 'bolt';
    if (w.grenade) { b.kind = 'grenade'; const t = aimPoint(420); b.life = clamp(Math.hypot(t.x - p.x, t.y - p.y) / sp, .2, 1.1); }
    if (b.pierce) b.hit = new Set();
    G.bullets.push(b); G.shots++;
  }
  if (!w.flame && !w.grenade && !w.laser && !w.bolt) { const sa2 = p.angle + Math.PI / 2; G.particles.push({ x: p.x, y: p.y, vx: Math.cos(sa2) * rand(80, 150), vy: Math.sin(sa2) * rand(80, 150), life: .8, max: .8, color: '#d9ab45', size: 3, shell: true }); }
  if (a.mag === 0) startReload();
}
function startReload() { const p = G.p, a = p.ammo[p.wi]; if (p.reloading > 0 || a.mag >= wMag(p.wi) || a.reserve <= 0) return; p.reloading = wReload(p.wi); p.reloadMax = p.reloading; Sfx.reload(p.reloading); }
function switchWeapon(i) { const p = G.p; if (!p || i === p.wi || i < 0 || i >= WEAPONS.length || !ownedWeapon(i)) return; p.wi = i; p.reloading = 0; p.cool = .25; Sfx.switchW(); }
function cycleWeapon(dir) { const n = WEAPONS.length; let i = G.p.wi; for (let k = 0; k < n; k++) { i = (i + (dir > 0 ? 1 : n - 1)) % n; if (ownedWeapon(i)) break; } switchWeapon(i); }
function toggleRun() { const p = G.p; if (!p || G.driving) return; if (!p.running && p.stamina < .1 && p.adrenT <= 0) return; p.running = !p.running; }
function useMedkit() { const p = G.p; if (!p || save.medkit <= 0 || p.hp >= p.maxHp) return; save.medkit--; p.hp = Math.min(p.maxHp, p.hp + 50); Sfx.pickup(); blood(p.x, p.y, 10, 120, '#ff7070'); }
function useAdren() { const p = G.p; if (!p || save.adren <= 0 || p.adrenT > 0) return; save.adren--; p.adrenT = 10; p.stamina = 1; p.hp = Math.min(p.maxHp, p.hp + 10); Sfx.adren(); }
function cycleGrenade() { G.gsel = (G.gsel + 1) % GRENADES.length; toast(GRENADE_ICON[GRENADES[G.gsel]] + ' ' + GRENADE_NAME[GRENADES[G.gsel]], 'Tienes ' + save[GRENADES[G.gsel]], '#9bd14b'); }
function throwGrenade() {
  const p = G.p, gk = GRENADES[G.gsel]; if (!p || G.driving || save[gk] <= 0) { if (p && save[gk] <= 0) G.hint = { text: 'No tienes ' + GRENADE_NAME[gk].toLowerCase() + 's (B para cambiar)', t: 1.5 }; return; }
  save[gk]--;
  const t = aimPoint(320), ang = Math.atan2(t.y - p.y, t.x - p.x), dist = clamp(Math.hypot(t.x - p.x, t.y - p.y), 80, 420);
  G.bullets.push({ x: p.x, y: p.y, px: p.x, py: p.y, vx: Math.cos(ang) * dist * 1.6, vy: Math.sin(ang) * dist * 1.6, dmg: 180, life: 1.2, knock: 0, kind: 'hand', gtype: gk, pierce: 0, hit: null, age: 0 });
  Sfx.swish();
}
function grenadeBurst(b) {
  const x = b.x, y = b.y;
  if (b.gtype === 'gFire') { G.zones.push({ kind: 'fire', x, y, r: 110, t: 6, max: 6 }); Sfx.whoosh(); for (let i = 0; i < 30; i++) { const a = rand(0, TAU), s = rand(40, 200); G.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: .6, max: .6, color: '#ff8a2a', size: rand(3, 6), glow: true }); } }
  else if (b.gtype === 'gIce') { Sfx.freeze(); ring(x, y, 140, 'rgba(150,220,255,.8)'); for (const z of G.zombies) if (Math.hypot(z.x - x, z.y - y) < 140 + z.r) { z.frozen = z.type === 'boss' ? 1.5 : 4; z.burn = 0; } for (let i = 0; i < 26; i++) { const a = rand(0, TAU), s = rand(60, 260); G.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: .7, max: .7, color: '#bfe8ff', size: rand(2, 5) }); } }
  else if (b.gtype === 'gSmoke') { G.zones.push({ kind: 'smoke', x, y, r: 150, t: 9, max: 9 }); Sfx.smoke(); }
  else explode(x, y, b.dmg, 120, false);
}
function melee() {
  const p = G.p; if (!p || G.driving || p.meleeCD > 0) return; p.meleeCD = .45; p.swingT = .2; Sfx.swish();
  const dmg = 55 * (suit() === 'ninja' ? 2 : 1); let hitAny = false;
  const inArc = (o, reach) => { const dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy); return d <= reach + o.r && Math.abs(angDiff(Math.atan2(dy, dx), p.angle)) <= 1.0; };
  for (const z of G.zombies) if (inArc(z, 72)) {
    hurtZombie(z, dmg, 'melee'); hitAny = true; blood(z.x, z.y, 8, 160);
    if (z.type !== 'boss') { const d = Math.hypot(z.x - p.x, z.y - p.y) || 1; z.kx += (z.x - p.x) / d * 320; z.ky += (z.y - p.y) / d * 320; }
  }
  for (const pr of G.props) if (inArc(pr, 60)) { damageProp(pr, 30); hitAny = true; }
  if (hitAny) G.shake = Math.max(G.shake, 4);
}
function placeGadget(kind) {
  const p = G.p; if (!p || G.driving || save[kind] <= 0) return;
  const x = p.x + Math.cos(p.angle) * 44, y = p.y + Math.sin(p.angle) * 44; if (solid(Math.floor(x / T), Math.floor(y / T))) return;
  save[kind]--; if (Sfx.ok()) Sfx.click(Sfx.ctx.currentTime, 1500, .6);
  if (kind === 'turrets') G.turrets.push({ x, y, r: 16, hp: 220, maxHp: 220, life: 60 + 20 * save.refuge.taller, maxLife: 60 + 20 * save.refuge.taller, cool: 0, angle: p.angle, target: null, tt: 0, isTurret: true });
  else if (kind === 'mines') G.mines.push({ x, y, arm: .6 });
  else G.barricades.push({ x, y, r: 24, hp: 320, maxHp: 320 });
  toast(GADGET_NAME[kind] + ' colocada', 'Te quedan ' + save[kind], '#9bd14b');
}
function cycleGadget() { G.gadget = (G.gadget + 1) % GADGETS.length; }
function cycleOrder() {
  const o = ['follow', 'hold', 'attack'], i = (o.indexOf(G.order) + 1) % 3; G.order = o[i];
  for (const a of G.allies) { a.holdX = a.x; a.holdY = a.y; }
  toast('Orden: ' + { follow: 'Síganme', hold: 'Quédense aquí', attack: '¡Ataquen!' }[G.order], '', '#7fd0ff');
}
function healTarget() { const p = G.p; let best = null, bd = 95; for (const a of G.allies) { if (a.kind !== 'human' && a.kind !== 'dog') continue; const d = Math.hypot(a.x - p.x, a.y - p.y); if (d < bd && (a.down || a.hp < a.maxHp)) { bd = d; best = a; } } return best; }
function healAlly() {
  const a = healTarget(); if (!a || G.driving) return;
  if (save.medkit <= 0) { G.hint = { text: 'Necesitas un botiquín 🩹 para curar a ' + a.name, t: 1.5 }; return; }
  save.medkit--; const pm = suit() === 'paramedico';
  if (a.down) { a.down = false; a.hp = a.maxHp * (pm ? .9 : .5); toast('⛑ ¡Reviviste a ' + a.name + '!', '', '#9bd14b'); }
  else a.hp = Math.min(a.maxHp, a.hp + (pm ? a.maxHp : 60));
  Sfx.pickup(); for (let k = 0; k < 14; k++) G.particles.push({ x: a.x + rand(-12, 12), y: a.y, vx: rand(-30, 30), vy: rand(-90, -30), life: .7, max: .7, color: '#7fff7f', size: 3 });
}
function nearVehicle() { const p = G.p; let best = null, bd = 1e9; for (const v of G.vehicles) { const d = Math.hypot(v.x - p.x, v.y - p.y); if (d < v.r + 46 && d < bd) { bd = d; best = v; } } return best; }
function toggleVehicle() {
  const p = G.p; if (!p) return;
  if (G.driving) {
    const v = G.driving; G.driving = null; Sfx.engine(false);
    for (const side of [1, -1]) { const a = v.a + side * Math.PI / 2; p.x = v.x + Math.cos(a) * (v.r + 22); p.y = v.y + Math.sin(a) * (v.r + 22); if (!solid(Math.floor(p.x / T), Math.floor(p.y / T))) break; }
    collide(p); return;
  }
  const v = nearVehicle(); if (!v) return;
  G.driving = v; p.running = false; Sfx.engine(true, 0); Sfx.clunk();
  toast(v.kind === 'car' ? '🚗 Conduciendo el auto' : '🏍 Conduciendo la moto', 'Atropella zombis · F o 🚗 para bajar', '#7fd0ff');
}
function finishLoot() { if (G.phase !== 'loot' || G.state !== 'play') return; if (G.L.escape) startEscape(); else levelComplete(); }

/* ---------- daño ---------- */
function damagePlayer(dmg, from, quiet) {
  const p = G.p; if (G.state !== 'play' || G.cine) return;
  dmg *= DIFF[settings.diff].dmg;
  if (G.driving) { const v = G.driving; v.hp -= dmg * .6; G.flash = Math.max(G.flash, .15); if (v.hp <= 0) destroyVehicle(v); return; }
  if (p.adrenT > 0) dmg *= .7; if (suit() === 'militar') dmg *= .9;
  if (p.armor > 0) { const ab = Math.min(p.armor, dmg * .7); p.armor -= ab; dmg -= ab; dmg *= 1 - (ARMORS[save.armorTier].reduce || 0); Sfx.armor(); }
  p.hp -= dmg; G.dmgTaken += dmg; p.hurtT = .3; p.regenT = 5; G.flash = Math.max(G.flash, quiet ? .25 : .55);
  if (TOUCH && settings.vibrate && navigator.vibrate) try { navigator.vibrate(quiet ? 25 : 70); } catch (e) { }
  if (!quiet) {
    G.shake = Math.max(G.shake, 9); Sfx.hurt(); blood(p.x, p.y, 10, 160); stain(p.x, p.y, 14);
    if (from) { const a = Math.atan2(p.y - from.y, p.x - from.x); p.x += Math.cos(a) * 10; p.y += Math.sin(a) * 10; collide(p); }
  }
  if (p.hp <= 0) { p.hp = 0; gameOver('¡TE ATRAPARON!'); }
}
function destroyVehicle(v) {
  const i = G.vehicles.indexOf(v); if (i >= 0) G.vehicles.splice(i, 1);
  if (G.driving === v) { G.driving = null; Sfx.engine(false); toast('💥 ¡El vehículo explotó!', '', '#ff8080'); }
  explode(v.x, v.y, 120, 110, true);
}
function damageAlly(a, dmg) {
  if (a.down || a.kind === 'cat' || a.kind === 'owl') return; a.hp -= dmg; a.hurtT = .25; a.regenT = 4; blood(a.x, a.y, 5, 120);
  if (a.hp <= 0) { a.down = true; a.hp = 0; stain(a.x, a.y, 16); toast('¡' + a.name + ' cayó!', 'Acércate y usa H / ➕ con un botiquín para revivir', '#ff8080'); Sfx.hurt(); }
}
function hitVictim(v, dmg, from) {
  if (v === G.p) damagePlayer(dmg, from);
  else if (v === G.gen) { G.gen.hp -= dmg; blood(v.x, v.y, 4, 100, '#ffd34d'); if (G.gen.hp <= 0) gameOver('¡DESTRUYERON EL GENERADOR!'); }
  else if (v.isTurret) v.hp -= dmg;
  else damageAlly(v, dmg);
}
function hurtZombie(z, dmg, kind) {
  if (z.t.armored && kind === 'bullet') dmg *= z.type === 'boss' ? .6 : .4;
  if (z.frozen > 0 && kind !== 'fire') dmg *= 1.3; // congelados reciben más daño
  z.hp -= dmg; z.hit = .08; z.lastHit = kind;
  if (z.type === 'boss' && !z.enraged && z.hp > 0 && z.hp < z.maxHp * .5) enrage(z);
}
function enrage(z) {
  z.enraged = true; z.speed *= 1.3; z.atkCD = .5;
  G.banner = { title: '¡' + z.t.name.toUpperCase() + ' ESTÁ FURIOSO!', sub: 'Fase 2: ataca más rápido', t: 2.2 };
  const s = spatial(z.x, z.y, 1600); Sfx.roar(s.pan, Math.max(.6, s.vol), z.t.voice || 1); G.shake = 14; ring(z.x, z.y, 200, 'rgba(255,40,20,.7)');
}
function damageProp(pr, d) {
  pr.hp -= d; Sfx.wood();
  if (pr.hp > 0) return;
  G.props.splice(G.props.indexOf(pr), 1);
  for (let k = 0; k < 14; k++) G.particles.push({ x: pr.x, y: pr.y, vx: rand(-200, 200), vy: rand(-200, 200), life: .6, max: .6, color: pr.kind === 'crate' ? '#8a6236' : '#6a7a8a', size: rand(2, 5) });
  const r = Math.random();
  if (pr.kind === 'machine') { for (let k = 0; k < 6; k++) G.pickups.push(makePickup('coin', { x: pr.x + rand(-16, 16), y: pr.y + rand(-16, 16) }, { value: 5, life: 30 })); G.pickups.push(makePickup(r < .5 ? 'health' : 'adren', pr, { life: 25 })); }
  else if (r < .4) for (let k = 0; k < 3; k++) G.pickups.push(makePickup('coin', { x: pr.x + rand(-12, 12), y: pr.y + rand(-12, 12) }, { value: 4, life: 30 }));
  else if (r < .75) G.pickups.push(makePickup('ammo', pr, { life: 25 }));
  else if (r < .9) G.pickups.push(makePickup('health', pr, { life: 25 }));
  else G.pickups.push(makePickup('grenade', pr, { life: 25 }));
}

/* ---------- ataques especiales ---------- */
function spit(z, v, n) {
  const s = spatial(z.x, z.y, 1300); Sfx.vomit(s.pan, s.vol);
  const lead = .35, tx = v.x + (v === G.p ? (G.p.lastVx || 0) * lead : 0), ty = v.y + (v === G.p ? (G.p.lastVy || 0) * lead : 0);
  const base = Math.atan2(ty - z.y, tx - z.x), dist = Math.min(520, Math.hypot(tx - z.x, ty - z.y));
  for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * .28, sp = 330; G.enemyShots.push({ x: z.x + Math.cos(a) * z.r, y: z.y + Math.sin(a) * z.r, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: dist / sp + .05, dmg: z.type === 'boss' ? 14 : 10, t: 0 }); }
}
function nova(z) {
  const n = z.enraged ? 18 : 14, s = spatial(z.x, z.y, 1300); Sfx.whoosh(); Sfx.vomit(s.pan, s.vol);
  for (let i = 0; i < n; i++) { const a = i / n * TAU + z.seed, sp = 250; G.enemyShots.push({ x: z.x + Math.cos(a) * z.r, y: z.y + Math.sin(a) * z.r, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 2.2, dmg: 12, t: 0, nova: true }); }
}
function scream(z) {
  const s = spatial(z.x, z.y, 1500); Sfx.shriek(s.pan, Math.max(.3, s.vol)); ring(z.x, z.y, 350, 'rgba(200,160,255,.5)');
  for (const o of G.zombies) if (Math.hypot(o.x - z.x, o.y - z.y) < 350) o.rage = 4;
  if (G.zombies.length < 34) for (let k = 0; k < 3; k++) { const n = spawnZombie('normal', { x: z.x + rand(-60, 60), y: z.y + rand(-60, 60) }); G.spawned--; collide(n); }
}
function shockwave(x, y, r, dmg, src) { // golpe al suelo de los jefes
  Sfx.slam(); G.shake = Math.max(G.shake, 18 * Math.max(.4, spatial(x, y, 1400).vol)); ring(x, y, r, 'rgba(255,120,60,.8)'); crack(x, y, r * .7);
  for (let i = 0; i < 24; i++) { const a = rand(0, TAU), s = rand(80, 300); G.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: .6, max: .6, color: 'rgba(120,100,80,.7)', size: rand(4, 8) }); }
  const p = G.p, d = Math.hypot(p.x - x, p.y - y);
  if (d < r + p.r) { damagePlayer(dmg, src); if (!G.driving) { const a = Math.atan2(p.y - y, p.x - x); p.x += Math.cos(a) * 50; p.y += Math.sin(a) * 50; collide(p); } }
  for (const a of G.allies) if (!a.down && Math.hypot(a.x - x, a.y - y) < r) damageAlly(a, dmg * .7);
  for (const b of G.barricades) if (Math.hypot(b.x - x, b.y - y) < r) b.hp -= dmg * 2;
}
function addPuddle(x, y, r) { G.puddles.push({ x, y, r: r || 42, life: 5, max: 5 }); }
function explode(x, y, dmg, radius, hurtsPlayer) {
  const s = spatial(x, y, 1600); Sfx.explode(Math.max(.4, s.vol)); G.shake = Math.max(G.shake, 14 * Math.max(.3, s.vol)); G.lightFlash = .15;
  for (let i = 0; i < 40; i++) { const a = Math.random() * TAU, sp = rand(60, 420); G.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(.3, .7), max: .7, color: ['#ffd27a', '#ff8a2a', '#ff4a1a', '#555'][i % 4], size: rand(3, 7), glow: true }); }
  const g = G.dg; g.fillStyle = 'rgba(20,15,10,.6)'; for (let i = 0; i < 8; i++) circle(g, x + rand(-30, 30), y + rand(-30, 30), rand(15, 35));
  let killed = 0;
  for (const z of G.zombies) {
    const d = Math.hypot(z.x - x, z.y - y); if (d > radius + z.r) continue;
    const k = 1 - Math.min(1, d / radius) * .6, was = z.hp > 0; hurtZombie(z, dmg * k, 'explosion'); G.hits++;
    if (was && z.hp <= 0) killed++;
    if (z.type !== 'boss') { const a = Math.atan2(z.y - y, z.x - x); z.kx += Math.cos(a) * 420 * k; z.ky += Math.sin(a) * 420 * k; }
  }
  if (killed >= 5) unlockAch('boom');
  for (const b of G.barrels) if (b.hp > 0 && Math.hypot(b.x - x, b.y - y) < radius + b.r) { b.hp = 0; G.pendingBarrels.push({ b, t: .12 }); }
  for (const pr of G.props.slice()) if (Math.hypot(pr.x - x, pr.y - y) < radius + pr.r) damageProp(pr, dmg);
  for (const t of G.turrets) if (Math.hypot(t.x - x, t.y - y) < radius) t.hp -= dmg * .3;
  for (const t of G.barricades) if (Math.hypot(t.x - x, t.y - y) < radius) t.hp -= dmg * .5;
  for (const v of G.vehicles) if (v !== G.driving && Math.hypot(v.x - x, v.y - y) < radius + v.r) v.hp -= dmg * .3;
  const r2 = Math.ceil(radius / T); for (let ty = Math.floor(y / T) - r2; ty <= Math.floor(y / T) + r2; ty++) for (let tx = Math.floor(x / T) - r2; tx <= Math.floor(x / T) + r2; tx++) if (Math.hypot((tx + .5) * T - x, (ty + .5) * T - y) < radius) damageTile(tx, ty, dmg);
  if (hurtsPlayer) { const p = G.p, d = Math.hypot(p.x - x, p.y - y); if (d < radius + p.r) damagePlayer(30 * (1 - d / (radius + p.r) * .6), { x, y }); for (const a of G.allies) if (!a.down && Math.hypot(a.x - x, a.y - y) < radius) damageAlly(a, 30); }
}

/* ---------- progreso ---------- */
function addCoins(v) { v = Math.round(v * DIFF[settings.diff].coins); save.coins += v; G.coinsLevel += v; save.stats.coinsTotal += v; }
function gainXP(v) { save.xp += v; while (save.xp >= xpNeed(save.xpLevel)) { save.xp -= xpNeed(save.xpLevel); save.xpLevel++; save.skillPts++; toast('⬆ ¡Nivel ' + save.xpLevel + '!', '+1 punto de habilidad (menú → Personaje)', '#7fd0ff'); Sfx.levelUp(); } }
function unlockAch(id) {
  if (save.ach[id]) return; const a = ACHIEVEMENTS.find(x => x.id === id); if (!a) return;
  save.ach[id] = true; save.coins += 50; save.stats.coinsTotal += 50;
  if (G.state === 'play') toast('🏆 ' + a.name, a.desc + ' (+50 🪙)', '#ffd34d'); Sfx.achievement(); persist();
}
function checkAch() { for (const a of ACHIEVEMENTS) if (!save.ach[a.id] && a.test(save.stats)) unlockAch(a.id); }
function addRecord(score, label) { if (score <= 0) return; save.records.push({ score, label, date: new Date().toLocaleDateString() }); save.records.sort((a, b) => b.score - a.score); save.records = save.records.slice(0, 10); }
function randomItem(pos) { const t = ['health', 'armor', 'adren', 'grenade', 'ammo'][Math.random() * 5 | 0]; G.pickups.push(makePickup(t, { x: pos.x + rand(-40, 40), y: pos.y + rand(-40, 40) }, { life: 40 })); }

function killZombie(z) {
  const s = spatial(z.x, z.y); Sfx.zdie(s.pan, s.vol);
  blood(z.x, z.y, 18, 220); stain(z.x, z.y, z.r * 1.6);
  if (!z.t.fly) { const g = G.dg; g.save(); g.translate(z.x, z.y); g.rotate(z.angle); g.fillStyle = z.t.dog ? 'rgba(50,35,25,.8)' : 'rgba(35,45,25,.8)'; g.beginPath(); g.ellipse(0, 0, z.r * 1.2, z.r * .8, 0, 0, TAU); g.fill(); g.restore(); }
  else for (let k = 0; k < 8; k++) G.particles.push({ x: z.x, y: z.y, vx: rand(-80, 80), vy: rand(-80, 80), life: 1, max: 1, color: '#111', size: 3 }); // plumas
  save.seen[z.type === 'boss' ? 'boss:' + z.bossKey : (z.golden ? 'golden' : z.type)] = true;
  G.score += z.t.score * (z.golden ? 5 : 1); gainXP(z.t.score * (z.golden ? 5 : 1));
  if (z.type === 'boss') {
    // el jefe suelta mucho botín
    for (let i = 0; i < 25; i++) G.pickups.push(makePickup('coin', { x: z.x + rand(-70, 70), y: z.y + rand(-70, 70) }, { value: 10, life: 60 }));
    for (let i = 0; i < 4; i++) randomItem(z);
    G.pickups.push(makePickup('bosschest', { x: z.x, y: z.y }));
    save.stats.bosses++; if (z.bossKey === 'rey') save.stats.king++;
    if (!G.bossNonPistol) unlockAch('pistol');
    const legends = [7, 8].filter(i => !ownedWeapon(i));
    if (legends.length && (z.bossKey === 'rey' || Math.random() < .4)) G.pickups.push(makePickup('legend', { x: z.x + 50, y: z.y }, { value: legends[Math.random() * legends.length | 0] }));
    if (G.boss === z) G.boss = null;
    G.shake = 25; crack(z.x, z.y, 90); for (let i = 0; i < 4; i++) stain(z.x + rand(-40, 40), z.y + rand(-40, 40), 40);
    if (G.mode === 'campaign') { G.phase = 'loot'; G.lootT = 25; G.banner = { title: '¡JEFE DERROTADO!', sub: 'Recoge el botín · ' + (TOUCH ? 'toca LISTO' : 'Enter') + ' cuando termines', t: 3 }; }
    checkAch(); return;
  }
  if (z.t.bomber) explode(z.x, z.y, 120, 95, true);
  if (z.type === 'spitter') addPuddle(z.x, z.y, 34);
  if (z.golden) { for (let i = 0; i < 8; i++) G.pickups.push(makePickup('coin', { x: z.x + rand(-30, 30), y: z.y + rand(-30, 30) }, { value: 10, life: 40 })); randomItem(z); randomItem(z); G.pickups.push(makePickup('chest', { x: z.x, y: z.y })); }
  const n = 1, val = z.t.coins;
  for (let i = 0; i < n; i++) G.pickups.push(makePickup('coin', { x: z.x, y: z.y }, { value: val, life: 30 }));
  G.kills++; save.stats.kills++; if (z.t.dog) save.stats.dogs++; if (z.lastHit === 'melee') save.stats.melee++;
  const r = Math.random() / (1 + .25 * skill('suerte'));
  if (r < .06) G.pickups.push(makePickup('health', z, { life: 20 }));
  else if (r < .16) G.pickups.push(makePickup('ammo', z, { life: 20 }));
  else if (r < .2) G.pickups.push(makePickup('armor', z, { life: 20 }));
  else if (r < .23) G.pickups.push(makePickup('adren', z, { life: 20 }));
  else if (r < .25) G.pickups.push(makePickup('grenade', z, { life: 20 }));
}

/* ---------- jefes, escape, oleadas y eventos ---------- */
function startBossPhase(key, cinematic = true) {
  if (G.mode === 'campaign') G.phase = 'boss';
  const pos = farthestFloor(G.p);
  G.boss = spawnZombie(null, pos, key);
  if (cinematic) G.cine = { t: 3.6, max: 3.6, boss: G.boss, name: BOSSES[key].name, roared: false, slammed: false };
  else Sfx.roar(0, 1, BOSSES[key].voice || 1);
  G.banner = null; petWarn();
}
function startEscape() { G.phase = 'escape'; const h = farthestFloor(G.p); G.heli = { x: h.x, y: h.y, t: 0 }; G.banner = { title: '¡CORRE AL HELICÓPTERO!', sub: 'Sigue la flecha amarilla', t: 3 }; }
function startWave(n) {
  const L = G.L; G.wave = n; G.phase = 'wave'; G.waveLeft = 6 + n * 4;
  L.maxAlive = Math.round(Math.min(30, 8 + n * 1.5) * (1 + (G.threat - 1) * .5)); L.rate = Math.max(.3, 1.3 - n * .06); G.tier = Math.min(14, n * .6);
  const mix = { normal: 1 }; if (n >= 2) mix.runner = .5; if (n >= 3) mix.dog = .35; if (n >= 3) mix.crow = .2; if (n >= 4) mix.bomber = .25; if (n >= 5) mix.spitter = .3; if (n >= 6) mix.tank = .2; if (n >= 7) mix.armored = .3; if (n >= 8) mix.screamer = .25;
  L.mix = mix; save.stats.bestWave = Math.max(save.stats.bestWave, n);
  G.banner = { title: 'OLEADA ' + n, sub: n % 5 === 0 ? '¡Viene un jefe!' : (n === 1 ? 'Sobrevive todo lo que puedas' : 'Prepárate'), t: 2.5 };
  if (n % 5 === 0) { const bk = Object.keys(BOSSES); startBossPhase(bk[(n / 5 - 1) % bk.length], n === 5); }
}
function startEvent() {
  const p = G.p, supply = Math.random() < .5 + .15 * save.refuge.radio;
  if (supply) {
    const d = randomFloor(220, p, 480); G.drops.push({ x: d.x, y: d.y, t: 3.2, max: 3.2 }); Sfx.plane();
    G.banner = { title: '✈ ¡SUMINISTROS!', sub: 'Busca la caja con humo verde', t: 2.5 };
  } else {
    G.hordeLeft = 10 + Math.round(G.tier * 1.5); G.hordeT = 1.5; G.hordePos = randomFloor(600, p); Sfx.siren();
    G.banner = { title: '🚨 ¡HORDA!', sub: 'Se acerca un grupo enorme de zombis', t: 2.5 };
  }
}

/* =========================================================
   ACTUALIZACIÓN
   ========================================================= */
function angDiff(a, b) { let d = a - b; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; }
function update(dt) {
  const p = G.p;
  G.time += dt; G.intro = Math.max(0, G.intro - dt); if (G.banner) { G.banner.t -= dt; if (G.banner.t <= 0) G.banner = null; }
  for (const t of G.toasts) t.t -= dt; G.toasts = G.toasts.filter(t => t.t > 0); if (G.hint) { G.hint.t -= dt; if (G.hint.t <= 0) G.hint = null; }
  G.achT -= dt; if (G.achT <= 0) { G.achT = 1; checkAch(); }
  let near = 0; for (const z of G.zombies) if (Math.hypot(z.x - p.x, z.y - p.y) < 450) near++;
  Music.setIntensity(G.boss || G.phase === 'escape' || G.hordeLeft > 0 ? 1 : near >= 8 ? .75 : near >= 3 ? .45 : .15);
  if (G.cine) { updateCine(dt); return; }
  updateWeather(dt);
  if (G.driving) updateVehicle(dt); else updatePlayer(dt);
  G.pHidden = !G.driving && G.zones.some(zn => zn.kind === 'smoke' && Math.hypot(zn.x - p.x, zn.y - p.y) < zn.r);
  computeFlow();
  updateSpawning(dt);
  updateMission(dt);
  if (G.state !== 'play') return;
  updateZombies(dt); if (G.state !== 'play') return;
  updateAllies(dt); updateDrones(dt); updateGadgets(dt); updateWorld(dt); if (G.state !== 'play') return;
  updateBullets(dt);
  for (let i = G.zombies.length - 1; i >= 0; i--) if (G.zombies[i].hp <= 0) { const z = G.zombies[i]; G.zombies.splice(i, 1); if (G.target === z) G.target = null; killZombie(z); if (G.state !== 'play') return; }
  updateEnemyShots(dt); if (G.state !== 'play') return;
  for (let i = G.pendingBarrels.length - 1; i >= 0; i--) { const pb = G.pendingBarrels[i]; pb.t -= dt; if (pb.t <= 0) { G.pendingBarrels.splice(i, 1); const k = G.barrels.indexOf(pb.b); if (k >= 0) { G.barrels.splice(k, 1); explode(pb.b.x, pb.b.y, 150, 110, true); if (G.state !== 'play') return; } } }
  for (let i = G.particles.length - 1; i >= 0; i--) {
    const q = G.particles[i]; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= Math.pow(.02, dt); q.vy *= Math.pow(.02, dt); q.life -= dt;
    if (q.life <= 0) { if (q.stain) { G.dg.fillStyle = 'rgba(100,6,6,.5)'; circle(G.dg, q.x, q.y, q.size); } if (q.shell) { G.dg.fillStyle = 'rgba(190,150,60,.7)'; G.dg.fillRect(q.x, q.y, 3, 2); } G.particles.splice(i, 1); }
  }
  updatePickups(dt); if (G.state !== 'play') return;
  for (let i = G.puddles.length - 1; i >= 0; i--) {
    const pu = G.puddles[i]; pu.life -= dt; if (pu.life <= 0) { G.puddles.splice(i, 1); continue; }
    if (!G.driving && Math.hypot(p.x - pu.x, p.y - pu.y) < pu.r + p.r * .5) { p.acidT += dt; p.slowT = Math.max(p.slowT, .3); if (p.acidT >= .5) { p.acidT = 0; damagePlayer(suit() === 'bombero' ? 3 : 6, null, true); if (G.state !== 'play') return; } }
    for (const a of G.allies) if (!a.down && Math.hypot(a.x - pu.x, a.y - pu.y) < pu.r) damageAlly(a, 10 * dt);
  }
  // regeneración (enfermería del refugio o traje de paramédico)
  const regen = .4 * save.refuge.enfermeria + (suit() === 'paramedico' ? 1.2 : 0); p.regenT -= dt;
  if (regen > 0 && p.regenT <= 0 && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + regen * dt);
  G.shake = Math.max(0, G.shake - dt * 30); G.flash = Math.max(0, G.flash - dt); G.lightFlash -= dt;
  updateCamera(dt);
}
function updateCine(dt) { // el jefe aparece, ruge y golpea el suelo para intimidar
  const c = G.cine, b = c.boss, p = G.p, vw = VW / Z, vh = VH / Z; c.t -= dt; const e = c.max - c.t;
  const focusBoss = e < 3.0, tx = (focusBoss ? b.x : p.x) - vw / 2, ty = (focusBoss ? b.y : p.y) - vh / 2;
  G.cam.x += (tx - G.cam.x) * Math.min(1, dt * 4); G.cam.y += (ty - G.cam.y) * Math.min(1, dt * 4);
  if (e >= 1 && !c.roared) { c.roared = true; Sfx.roar(0, 1.3, b.t.voice || 1); G.shake = 8; }
  if (e >= 2.2 && !c.slammed) { c.slammed = true; Sfx.slam(); G.shake = 28; ring(b.x, b.y, 260, 'rgba(255,90,40,.9)'); crack(b.x, b.y, 140); for (let i = 0; i < 40; i++) { const a = rand(0, TAU), s = rand(100, 380); G.particles.push({ x: b.x, y: b.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: .8, max: .8, color: 'rgba(110,90,70,.8)', size: rand(4, 9) }); } }
  b.introScale = 1 + (e > 1 && e < 2.2 ? .12 * Math.abs(Math.sin((e - 1) * 9)) : 0) + (e >= 2.2 && e < 2.5 ? .3 * (1 - (e - 2.2) / .3) : 0);
  b.angle += angDiff(Math.atan2(p.y - b.y, p.x - b.x), b.angle) * Math.min(1, dt * 5);
  for (let i = G.particles.length - 1; i >= 0; i--) { const q = G.particles[i]; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= Math.pow(.02, dt); q.vy *= Math.pow(.02, dt); q.life -= dt; if (q.life <= 0) G.particles.splice(i, 1); }
  G.shake = Math.max(0, G.shake - dt * 25);
  if (c.t <= 0) { G.cine = null; b.introScale = 1; }
}
function playerInput() {
  let dx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  let dy = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
  if (touch.joy) { const R = joyRadius(), jx = (touch.joy.x - touch.joy.ox) / R, jy = (touch.joy.y - touch.joy.oy) / R; if (Math.hypot(jx, jy) > .15) { dx = jx; dy = jy; } }
  let mv = Math.hypot(dx, dy); if (mv > 1) { dx /= mv; dy /= mv; mv = 1; }
  return { dx, dy, mv };
}
function updatePlayer(dt) {
  const p = G.p, { dx, dy, mv } = playerInput(), su = suit();
  const adren = p.adrenT > 0; if (adren) p.adrenT -= dt;
  if (p.running && mv > .1 && !adren) p.stamina -= .28 * (1 - .1 * skill('resistencia')) * (su === 'ninja' ? .7 : 1) * dt; else if (!p.running || mv <= .1) p.stamina = Math.min(1, p.stamina + .2 * dt);
  if (adren) p.stamina = 1;
  if (p.stamina <= 0) { p.stamina = 0; p.running = false; }
  p.slowT -= dt;
  const spd = 200 * (1 + .05 * skill('velocidad')) * (su === 'ninja' ? 1.15 : 1) * (p.running ? 1.6 : 1) * (adren ? 1.25 : 1) * (p.slowT > 0 ? .55 : 1);
  const ox0 = p.x, oy0 = p.y;
  p.x += dx * spd * dt; p.y += dy * spd * dt; collide(p); pushCircles(p);
  p.lastVx = (p.x - ox0) / dt; p.lastVy = (p.y - oy0) / dt;
  if (mv) p.walk += dt * (p.running ? 16 : 10);
  const ptx = Math.floor(p.x / T), pty = Math.floor(p.y / T);
  for (let ty = pty - 1; ty <= pty + 1; ty++) for (let tx = ptx - 1; tx <= ptx + 1; tx++) {
    const v = getT(G.map, tx, ty); if (v !== 4 && v !== 6) continue;
    const cx = clamp(p.x, tx * T, tx * T + T), cy = clamp(p.y, ty * T, ty * T + T);
    if (Math.hypot(p.x - cx, p.y - cy) < p.r + 6) {
      if (v === 4 && G.keys > 0) { G.keys--; breakTile(tx, ty, true); Sfx.unlock(); toast('🔓 Puerta abierta', 'Busca el cofre adentro', '#ffd34d'); }
      else if (!G.hint) G.hint = { text: v === 4 ? '🔒 Necesitas una llave 🔑 para abrir esta puerta' : '⛓ Esta reja se abre con una palanca en el mapa', t: 1.5 };
    }
  }
  G.targetT -= dt;
  if (G.targetT <= 0 || (G.target && G.target.hp <= 0)) { G.targetT = .1; G.target = settings.autoAim ? findTarget(p, Math.min(700, Math.max(VW, VH) / Z * .6)) : null; }
  const fireAim = touchAimAngle(); let desired;
  if (fireAim !== null) desired = fireAim;
  else if (G.target) desired = Math.atan2(G.target.y - p.y, G.target.x - p.x);
  else if (TOUCH) desired = mv ? Math.atan2(dy, dx) : p.angle;
  else { const mw = screenToWorld(); desired = Math.atan2(mw.y - p.y, mw.x - p.x); }
  if (TOUCH || G.target) p.angle += angDiff(desired, p.angle) * Math.min(1, dt * 20); else p.angle = desired;
  p.cool -= dt; p.muzzle -= dt; p.hurtT -= dt; p.meleeCD -= dt; p.swingT -= dt;
  if (p.reloading > 0) { p.reloading -= dt; if (p.reloading <= 0) { const a = p.ammo[p.wi], take = Math.min(wMag(p.wi) - a.mag, a.reserve); a.mag += take; a.reserve -= take; p.reloading = 0; } }
  if (mouse.down || touch.fire) tryShoot();
  if (p.hp < p.maxHp * .3) { G.heartT -= dt; if (G.heartT <= 0) { Sfx.heart(); G.heartT = .6 + p.hp / 60; } }
}
function updateVehicle(dt) {
  const v = G.driving, p = G.p, { dx, dy, mv } = playerInput();
  if (mv > .1 && v.gas > 0) { v.a += angDiff(Math.atan2(dy, dx), v.a) * Math.min(1, dt * v.turn); const target = v.max * mv; v.v += clamp(target - v.v, -v.acc * dt, v.acc * dt); }
  else v.v *= Math.pow(.3, dt);
  const ox = v.x, oy = v.y; v.x += Math.cos(v.a) * v.v * dt; v.y += Math.sin(v.a) * v.v * dt; collide(v); pushCircles(v);
  const moved = Math.hypot(v.x - ox, v.y - oy);
  if (v.v > 140 && moved < v.v * dt * .5) { v.hp -= v.v * .04; v.v *= -.25; Sfx.crash(); G.shake = Math.max(G.shake, 6); }
  v.gas = Math.max(0, v.gas - moved * (v.kind === 'car' ? .006 : .004));
  if (v.gas <= 0 && !v.warned) { v.warned = true; toast('⛽ ¡Sin gasolina!', 'Busca bidones rojos o bájate (F)', '#ff8080'); }
  for (const z of G.zombies) { // atropellar
    if (z.t.fly) continue; z.runT -= dt;
    if (Math.abs(v.v) > 70 && z.runT <= 0 && Math.hypot(z.x - v.x, z.y - v.y) < v.r + z.r) {
      z.runT = .35; hurtZombie(z, Math.abs(v.v) * (v.kind === 'car' ? .55 : .4) * (z.type === 'boss' ? .3 : 1), 'vehicle');
      blood(z.x, z.y, 12, 200); stain(z.x, z.y, z.r); Sfx.crash();
      if (z.type !== 'boss') { const a = v.a + (Math.random() < .5 ? 1 : -1) * .9; z.kx += Math.cos(a) * 500; z.ky += Math.sin(a) * 500; v.hp -= 3; } else { v.hp -= 25; v.v *= .3; }
    }
  }
  p.x = v.x; p.y = v.y; p.angle = v.a; p.lastVx = Math.cos(v.a) * v.v; p.lastVy = Math.sin(v.a) * v.v;
  Sfx.engine(true, Math.abs(v.v) / v.max);
  if (v.hp <= 0) destroyVehicle(v);
}
function updateSpawning(dt) {
  const L = G.L; G.spawnTimer -= dt;
  let cap = L.maxAlive, rate = L.rate, can = false;
  if (G.mode === 'survival') can = G.phase === 'wave' && G.waveLeft > 0;
  else if (G.phase === 'mission') can = L.mission === 'kill' ? G.spawned < L.goal : true;
  else if (G.phase === 'boss') { can = true; cap = Math.ceil(cap * .5); rate *= 1.6; }
  else if (G.phase === 'escape') { can = true; rate *= .6; }
  if (L.daynight && G.time > 100) rate *= .75;
  if (can && G.spawnTimer <= 0 && G.zombies.length < cap) { const n = spawnGroup(pickType(L.mix)); if (G.mode === 'survival') G.waveLeft -= n; G.spawnTimer = rate * rand(.6, 1.4); }
  // eventos sorpresa y hordas
  if (G.phase === 'mission' || G.phase === 'wave' || G.phase === 'escape') { G.eventT -= dt; if (G.eventT <= 0) { G.eventT = rand(55, 85) * (1 - .15 * save.refuge.radio); startEvent(); } }
  if (G.hordeLeft > 0) { G.hordeT -= dt; if (G.hordeT <= 0 && G.zombies.length < 42) { G.hordeT = .25; G.hordeLeft--; let tp = pickType(L.mix); if (tp === 'crow' || tp === 'dog') tp = 'runner'; const z = spawnZombie(tp, { x: G.hordePos.x + rand(-40, 40), y: G.hordePos.y + rand(-40, 40) }); G.spawned--; collide(z); z.rage = 3; } }
}
function updateMission(dt) {
  const L = G.L, p = G.p;
  if (G.mode === 'survival') {
    if (G.phase === 'wave' && G.waveLeft <= 0 && G.zombies.length === 0) { G.phase = 'break'; G.breakT = 7; const bonus = 20 + G.wave * 5; addCoins(bonus); G.banner = { title: '¡OLEADA ' + G.wave + ' SUPERADA!', sub: '+' + bonus + ' monedas', t: 2.5 }; }
    else if (G.phase === 'break') { G.breakT -= dt; if (G.breakT <= 0) startWave(G.wave + 1); }
    return;
  }
  if (G.phase === 'mission') {
    if (L.mission === 'kill' && G.kills >= L.goal) startBossPhase(L.boss);
    if (L.mission === 'rescue') {
      for (const s of G.survivors) if (!s.rescued && Math.hypot(s.x - p.x, s.y - p.y) < 38) {
        s.rescued = true; G.rescued++; save.stats.rescued++; addCoins(25); Sfx.rescue(); toast('🙋 ¡Sobreviviente rescatado!', G.rescued + ' de ' + L.rescue + ' (+25 🪙)', '#9bd14b');
        for (let k = 0; k < 12; k++) G.particles.push({ x: s.x, y: s.y, vx: rand(-90, 90), vy: rand(-140, -20), life: .8, max: .8, color: '#9bd14b', size: 3 });
      }
      if (G.rescued >= L.rescue) startBossPhase(L.boss);
    }
    if (L.mission === 'defend') { G.defT -= dt; if (G.defT <= 0) { G.defT = 0; addCoins(50); toast('⚡ ¡Generador a salvo!', '+50 🪙', '#ffd34d'); for (const z of G.zombies) z.objTarget = false; startBossPhase(L.boss); } }
  }
  if (G.phase === 'loot') { G.lootT -= dt; if (G.lootT <= 0) finishLoot(); }
  if (G.phase === 'escape' && G.heli) { G.heli.t += dt; if (Math.hypot(G.heli.x - p.x, G.heli.y - p.y) < 75) levelComplete(); }
  for (const s of G.survivors) s.t += dt;
}
function updateWeather(dt) {
  if (G.L.weather === 'storm') { G.lightT -= dt; if (G.lightT <= 0) { G.lightT = rand(6, 14); G.lightning = .3; Sfx.thunder(); } }
  G.lightning = Math.max(0, G.lightning - dt);
}
function bossAI(z, v, dist, dt) { // los jefes eligen entre varios ataques especiales
  z.atkCD -= dt; if (z.atkCD > 0) return;
  const los = lineOfSightCached(z, v), ab = z.t.abil;
  const opts = ab.filter(a => a === 'slam' ? dist < 220 : a === 'leap' ? dist > 170 && dist < 650 : a === 'charge' ? dist > 130 && dist < 480 && los : (a === 'spit' || a === 'nova') ? dist < 520 && los : a === 'scream' ? dist < 520 : G.zombies.length < 30);
  if (!opts.length) { z.atkCD = .5; return; }
  const a = opts[Math.random() * opts.length | 0], s = spatial(z.x, z.y, 1500);
  z.atkCD = rand(2.2, 3.6) * (z.enraged ? .6 : 1) * (G.L.final ? .85 : 1);
  if (a === 'charge') { z.state = 'wind'; z.stateT = .7; Sfx.charge(s.pan, s.vol); }
  else if (a === 'slam') { z.state = 'slamWind'; z.stateT = .8; G.marks.push({ x: z.x, y: z.y, r: 190, t: .8, max: .8, follow: z }); Sfx.roar(s.pan, s.vol * .7, z.t.voice || 1); }
  else if (a === 'leap') { z.state = 'leap'; z.stateT = 1; z.lx0 = z.x; z.ly0 = z.y; z.lx1 = v.x; z.ly1 = v.y; G.marks.push({ x: v.x, y: v.y, r: 125, t: 1, max: 1 }); }
  else if (a === 'nova') { z.state = 'novaWind'; z.stateT = .55; }
  else if (a === 'spit') spit(z, v, z.enraged ? 5 : 3);
  else if (a === 'scream') scream(z);
  else { Sfx.roar(s.pan, s.vol, z.t.voice || 1); const dog = a === 'summonDogs'; for (let k = 0; k < (z.enraged ? 4 : 3); k++) { const n = spawnZombie(dog ? 'dog' : 'runner', { x: z.x + rand(-50, 50), y: z.y + rand(-50, 50) }); G.spawned--; collide(n); } }
}
function updateZombies(dt) {
  const p = G.p, zs = G.zombies;
  for (const z of zs) {
    if (z.frozen > 0) { z.frozen -= dt; z.hit -= dt; continue; } // congelado
    let v = p, dist = Math.hypot(p.x - z.x, p.y - z.y);
    for (const a of G.allies) if (!a.down && (a.kind === 'human' || a.kind === 'dog')) { const d = Math.hypot(a.x - z.x, a.y - z.y); if (d < dist && d < T * 3.5) { dist = d; v = a; } }
    for (const t of G.turrets) { const d = Math.hypot(t.x - z.x, t.y - z.y); if (d < dist && d < T * 3.5) { dist = d; v = t; } }
    if (z.objTarget && G.gen && G.gen.hp > 0 && G.phase === 'mission' && Math.hypot(p.x - z.x, p.y - z.y) > 130) { const d = Math.hypot(G.gen.x - z.x, G.gen.y - z.y); if (d < 260 || lineOfSightCached(z, G.gen)) { v = G.gen; dist = d; } }
    const lost = v === p && G.pHidden && dist > 70 && z.type !== 'boss'; // dentro del humo no te ven
    if (z.burn > 0) { z.burn -= dt; z.hp -= 12 * dt; z.lastHit = 'fire'; if (Math.random() < dt * 12) G.particles.push({ x: z.x + rand(-z.r, z.r), y: z.y + rand(-z.r, z.r), vx: rand(-20, 20), vy: rand(-60, -20), life: .4, max: .4, color: '#ff8a2a', size: rand(3, 5), glow: true }); }
    z.hit -= dt; z.atk -= dt; z.rage -= dt; z.walk += dt * z.speed * .08;
    // cuervos: vuelan sobre todo
    if (z.t.fly) {
      z.retreat = (z.retreat || 0) - dt; let tx = v.x, ty = v.y; if (lost) { tx = z.x + Math.cos(z.wander) * 100; ty = z.y + Math.sin(z.wander) * 100; z.wander += dt; }
      let ang = Math.atan2(ty - z.y, tx - z.x) + Math.sin(G.time * 4 + z.seed) * .6; if (z.retreat > 0) ang += Math.PI;
      z.x += Math.cos(ang) * z.speed * dt; z.y += Math.sin(ang) * z.speed * dt; z.angle = ang;
      z.x = clamp(z.x, 0, G.map.pw); z.y = clamp(z.y, 0, G.map.ph);
      if (!lost && dist < z.r + v.r + 4 && z.atk <= 0) { z.atk = z.t.cd; z.retreat = .6; hitVictim(v, z.t.dmg, z); if (G.state !== 'play') return; }
      voiceTick(z, dt); continue;
    }
    if (z.t.bomber) {
      if (z.fuse > 0) { z.fuse -= dt; if (Math.random() < dt * 8) { const s = spatial(z.x, z.y); Sfx.beep(s.pan, s.vol * .6); } if (z.fuse <= 0) { z.hp = 0; continue; } }
      else if (!lost && dist < z.r + v.r + 30) z.fuse = .7;
    }
    if (z.state === 'wind') {
      z.stateT -= dt; z.angle += angDiff(Math.atan2(v.y - z.y, v.x - z.x), z.angle) * Math.min(1, dt * 6);
      if (z.stateT <= 0) { z.state = 'dash'; z.stateT = .75; z.dashA = Math.atan2(v.y - z.y, v.x - z.x); z.dashHit = false; }
    } else if (z.state === 'dash') {
      const sp = z.type === 'boss' ? 420 : 440, ex = Math.cos(z.dashA) * sp * dt, ey = Math.sin(z.dashA) * sp * dt, bx = z.x, by = z.y;
      z.x += ex; z.y += ey; collide(z); pushCircles(z); z.stateT -= dt; z.angle = z.dashA;
      if (Math.random() < .5) G.particles.push({ x: z.x, y: z.y, vx: -ex * 8, vy: -ey * 8, life: .3, max: .3, color: 'rgba(120,100,80,.6)', size: rand(4, 8) });
      if (!z.dashHit && Math.hypot(v.x - z.x, v.y - z.y) < z.r + v.r + 6) { z.dashHit = true; hitVictim(v, z.t.dmg * 1.4, z); if (G.state !== 'play') return; if (v === p && !G.driving) { p.x += Math.cos(z.dashA) * 40; p.y += Math.sin(z.dashA) * 40; collide(p); G.shake = 16; } }
      if (Math.hypot(z.x - bx, z.y - by) < sp * dt * .35) {
        const fx = Math.floor((z.x + Math.cos(z.dashA) * (z.cr + 8)) / T), fy = Math.floor((z.y + Math.sin(z.dashA) * (z.cr + 8)) / T), fv = getT(G.map, fx, fy);
        if (fv === 4 || fv === 5) breakTile(fx, fy);
        z.state = 'stun'; z.stateT = .8; if (spatial(z.x, z.y).vol > .4) G.shake = Math.max(G.shake, 6);
      } else if (z.stateT <= 0) z.state = null;
      continue;
    } else if (z.state === 'stun') { z.stateT -= dt; if (z.stateT <= 0) z.state = null; }
    else if (z.state === 'slamWind') { z.stateT -= dt; if (z.stateT <= 0) { z.state = null; shockwave(z.x, z.y, 190, z.t.dmg * .9, z); if (G.state !== 'play') return; } continue; }
    else if (z.state === 'leap') {
      z.stateT -= dt; const k = clamp(1 - z.stateT, 0, 1); z.x = z.lx0 + (z.lx1 - z.lx0) * k; z.y = z.ly0 + (z.ly1 - z.ly0) * k; z.air = Math.sin(k * Math.PI);
      if (z.stateT <= 0) { z.state = null; z.air = 0; collide(z); shockwave(z.x, z.y, 125, z.t.dmg * 1.1, z); if (G.state !== 'play') return; }
      continue;
    } else if (z.state === 'novaWind') { z.stateT -= dt; if (z.stateT <= 0) { z.state = null; nova(z); } continue; }
    else {
      let tx = v.x, ty = v.y;
      if (lost) { z.wanderT -= dt; if (z.wanderT <= 0) { z.wanderT = rand(1, 2.5); z.wander = rand(0, TAU); } tx = z.x + Math.cos(z.wander) * 60; ty = z.y + Math.sin(z.wander) * 60; }
      else if (v === p && dist > T * 2.2) { const ft = flowTarget(z); if (ft) { tx = ft.x; ty = ft.y; } }
      if (v === G.gen && !lineOfSightCached(z, G.gen)) { const ft = flowTarget(z); if (ft) { tx = ft.x; ty = ft.y; } }
      let vx = tx - z.x, vy = ty - z.y; const vl = Math.hypot(vx, vy) || 1; vx /= vl; vy /= vl;
      let speed = z.speed * (z.rage > 0 ? 1.4 : 1) * (z.fuse > 0 ? .3 : 1) * (lost ? .5 : 1);
      if (!lost && z.t.ranged && dist < 330 && lineOfSightCached(z, v)) { if (dist < 210) { vx = -vx; vy = -vy; speed *= .8; } else { const s = Math.sin(G.time + z.walk) > 0 ? 1 : -1; const ox = -vy * s, oy = vx * s; vx = ox * .5; vy = oy * .5; } }
      if (z.t.dog && dist < 140) speed *= 1.5;
      for (const o of zs) { if (o === z || o.t.fly) continue; const sx = z.x - o.x, sy = z.y - o.y, sd = Math.hypot(sx, sy), min = z.r + o.r; if (sd < min && sd > .01) { const push = (min - sd) / min; vx += sx / sd * push * 1.5; vy += sy / sd * push * 1.5; } }
      const bx = z.x, by = z.y;
      z.x += (vx * speed + z.kx) * dt; z.y += (vy * speed + z.ky) * dt; z.kx *= Math.pow(.002, dt); z.ky *= Math.pow(.002, dt);
      collide(z); pushCircles(z);
      if (z.atk <= 0 && Math.hypot(z.x - bx, z.y - by) < speed * dt * .3) {
        for (const b of G.barricades) if (Math.hypot(b.x - z.x, b.y - z.y) < b.r + z.r + 4) { b.hp -= z.t.dmg * 1.5 + 5; z.atk = z.t.cd; Sfx.wood(); break; }
        for (const pr of G.props) if (z.atk <= 0 && Math.hypot(pr.x - z.x, pr.y - z.y) < pr.r + z.r + 4) { damageProp(pr, 15); z.atk = z.t.cd; break; }
        if (z.atk <= 0) { const a = Math.atan2(vy, vx), fx = Math.floor((z.x + Math.cos(a) * (z.cr + 8)) / T), fy = Math.floor((z.y + Math.sin(a) * (z.cr + 8)) / T), fv = getT(G.map, fx, fy); if (fv === 4 || fv === 5) { damageTile(fx, fy, (z.t.dmg || 10) * (z.type === 'tank' || z.type === 'boss' ? 4 : 1.5)); z.atk = z.t.cd; } }
      }
      const face = !lost && z.t.ranged && dist < 330 ? Math.atan2(v.y - z.y, v.x - z.x) : Math.atan2(vy, vx);
      z.angle += angDiff(face, z.angle) * Math.min(1, dt * 8);
      if (!lost) {
        if (z.type === 'boss') bossAI(z, v, dist, dt);
        else {
          const ab = z.t.abil || [];
          if (ab.includes('charge')) { z.chargeCD -= dt; if (z.chargeCD <= 0 && dist > 130 && dist < 480 && lineOfSight(z.x, z.y, v.x, v.y)) { z.state = 'wind'; z.stateT = .6; z.chargeCD = rand(5, 8); const s = spatial(z.x, z.y, 1400); Sfx.charge(s.pan, s.vol); } }
          if (ab.includes('spit')) { z.spitCD -= dt; if (z.spitCD <= 0 && dist < 480 && lineOfSight(z.x, z.y, v.x, v.y)) { spit(z, v, 1); z.spitCD = rand(2.5, 3.5); } }
          if (ab.includes('scream')) { z.screamCD -= dt; if (z.screamCD <= 0 && dist < 520 && lineOfSightCached(z, v)) { scream(z); z.screamCD = rand(6, 9); } }
        }
        if (!z.t.bomber && dist < z.r + v.r + 5 && z.atk <= 0) { z.atk = z.t.cd; hitVictim(v, z.t.dmg * (z.golden ? 1.5 : 1), z); if (G.state !== 'play') return; }
      }
    }
    voiceTick(z, dt);
  }
}
function voiceTick(z, dt) { // cada tipo de zombi gruñe distinto
  z.groan -= dt; if (z.groan > 0) return;
  z.groan = z.t.dog || z.t.fly ? rand(2, 5) : rand(2.5, 7); const s = spatial(z.x, z.y, 1400);
  if (G.time - Sfx.lastGroan > .3 && s.vol > .04) { Sfx.lastGroan = G.time; Sfx.zvoice(z, s.pan, s.vol * 1.35); }
}
function updateAllies(dt) {
  const p = G.p;
  G.allies.forEach((a, i) => {
    if (a.down) return;
    a.walk += dt * 4;
    if (a.kind === 'owl') { a.orbit += dt * 1.2; a.x = p.x + Math.cos(a.orbit) * 46; a.y = p.y + Math.sin(a.orbit) * 30 - 26; a.angle = a.orbit + Math.PI / 2; return; }
    a.regenT -= dt; a.hurtT -= dt; a.muzzle = (a.muzzle || 0) - dt; if (a.regenT <= 0) a.hp = Math.min(a.maxHp, a.hp + 5 * dt);
    const dp = Math.hypot(a.x - p.x, a.y - p.y);
    if (dp > 750 && G.order !== 'hold') { const ang = rand(0, TAU); a.x = p.x + Math.cos(ang) * 40; a.y = p.y + Math.sin(ang) * 40; collide(a); }
    if (a.kind !== 'cat') { a.targetT -= dt; if (a.targetT <= 0 || (a.target && a.target.hp <= 0)) { a.targetT = .3; a.target = findTarget(a, a.kind === 'dog' ? 320 : G.order === 'attack' ? 650 : a.c.range); } }
    const offs = [2.2, -2.2, 2.75, -2.75, 3.1], dist0 = i < 2 ? 55 : 75, side = offs[i % offs.length];
    let tx = p.x + Math.cos(p.angle + side) * dist0, ty = p.y + Math.sin(p.angle + side) * dist0, move = Math.hypot(a.x - tx, a.y - ty) > 20, speedK = 1, fetch = null;
    if (a.kind === 'dog') {
      if (a.target) { tx = a.target.x; ty = a.target.y; move = true; speedK = 1.35; }
      else { for (const k of G.pickups) if (k.type === 'coin' && Math.hypot(k.x - a.x, k.y - a.y) < 260) { fetch = k; break; } if (fetch) { tx = fetch.x; ty = fetch.y; move = true; speedK = 1.2; } }
    } else if (a.kind === 'cat') {
      for (const k of G.pickups) if (k.type === 'key' && Math.hypot(k.x - a.x, k.y - a.y) < 280) { fetch = k; break; }
      if (fetch) { tx = fetch.x; ty = fetch.y; move = true; speedK = 1.3; }
    } else if (G.order === 'attack' && a.target) { const d = Math.hypot(a.target.x - a.x, a.target.y - a.y); tx = a.target.x; ty = a.target.y; move = d > a.c.range * .5; }
    if (G.order === 'hold' && a.kind === 'human') { tx = a.holdX; ty = a.holdY; move = Math.hypot(a.x - tx, a.y - ty) > 16; }
    let vx = 0, vy = 0;
    if (move) { if (Math.hypot(tx - a.x, ty - a.y) > T * 2.5 && !lineOfSight(a.x, a.y, tx, ty)) { const ft = flowTarget(a); if (ft) { tx = ft.x; ty = ft.y; } } vx = tx - a.x; vy = ty - a.y; const l = Math.hypot(vx, vy) || 1; vx /= l; vy /= l; }
    for (const o of [p, ...G.allies]) { if (o === a || o.down || o.kind === 'owl') continue; const sx = a.x - o.x, sy = a.y - o.y, sd = Math.hypot(sx, sy), min = a.r + o.r + 6; if (sd < min && sd > .01) { vx += sx / sd; vy += sy / sd; } }
    const spd = (a.kind === 'dog' || a.kind === 'cat' ? 280 : (p.running ? 310 : 220)) * speedK * (dp > 300 ? 1.3 : 1) * (G.driving ? 1.6 : 1);
    a.x += vx * spd * dt; a.y += vy * spd * dt; collide(a); pushCircles(a); if (move) a.walk += dt * 10;
    if (fetch && Math.hypot(fetch.x - a.x, fetch.y - a.y) < 22) {
      G.pickups.splice(G.pickups.indexOf(fetch), 1);
      if (fetch.type === 'coin') { addCoins(fetch.value); Sfx.coin(); } else { G.keys++; Sfx.meow(); toast('🐈 ¡Luna encontró una llave!', 'Abre una puerta dorada', '#ffd34d'); }
    }
    if (a.c && a.c.heal && dp < 130 && p.hp < p.maxHp) { p.hp = Math.min(p.maxHp, p.hp + 5 * dt); if (Math.random() < dt * 6) G.particles.push({ x: p.x + rand(-10, 10), y: p.y, vx: 0, vy: -50, life: .6, max: .6, color: '#7fff7f', size: 3 }); }
    if (a.kind === 'cat') { if (move) a.angle += angDiff(Math.atan2(vy, vx), a.angle) * Math.min(1, dt * 8); return; }
    if (a.target && a.target.hp > 0) {
      const want = Math.atan2(a.target.y - a.y, a.target.x - a.x), da = angDiff(want, a.angle); a.angle += da * Math.min(1, dt * 12); a.cool -= dt;
      if (a.kind === 'dog') { if (a.cool <= 0 && Math.hypot(a.target.x - a.x, a.target.y - a.y) < a.r + a.target.r + 6) { a.cool = DOG_INFO.rate; hurtZombie(a.target, DOG_INFO.dmg, 'melee'); blood(a.target.x, a.target.y, 6, 120); Sfx.bark(spatial(a.x, a.y).pan, .4); } }
      else if (a.cool <= 0 && Math.abs(da) < .3) {
        const c = a.c; a.cool = c.rate; a.muzzle = .05;
        for (let k = 0; k < c.pellets; k++) { const ang = a.angle + rand(-c.spread, c.spread), sp = 1400, tipX = a.x + Math.cos(a.angle) * 30, tipY = a.y + Math.sin(a.angle) * 30; G.bullets.push({ x: tipX, y: tipY, px: tipX, py: tipY, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, dmg: c.dmg, life: c.range / 1400 + .1, knock: 50, kind: 'bullet', ally: true, pierce: c.pierce || 0, hit: c.pierce ? new Set() : null, age: 0 }); }
        Sfx.allyShot(spatial(a.x, a.y).pan, a.cls === 'franco' ? 1.4 : 1);
      }
    } else if (move) a.angle += angDiff(Math.atan2(vy, vx), a.angle) * Math.min(1, dt * 8);
  });
}
function updateDrones(dt) {
  const p = G.p, dm = 1 + .2 * save.refuge.taller;
  G.drones.forEach((d, i) => {
    d.a += dt * 1.6; const tx = p.x + Math.cos(d.a) * 58, ty = p.y + Math.sin(d.a) * 42 - 12;
    d.x += (tx - d.x) * Math.min(1, dt * 6); d.y += (ty - d.y) * Math.min(1, dt * 6);
    d.cool -= dt; d.tt -= dt; if (d.tt <= 0 || (d.target && d.target.hp <= 0)) { d.tt = .3; d.target = findTarget(d, 400, true); }
    if (d.target && d.cool <= 0) {
      d.cool = .28; const ang = Math.atan2(d.target.y - d.y, d.target.x - d.x) + rand(-.05, .05);
      G.bullets.push({ x: d.x, y: d.y, px: d.x, py: d.y, vx: Math.cos(ang) * 1500, vy: Math.sin(ang) * 1500, dmg: 9 * dm, life: .3, knock: 20, kind: 'bullet', ally: true, pierce: 0, hit: null, age: 0, flying: true });
      Sfx.allyShot(0, .35);
    }
  });
}
function updateGadgets(dt) {
  for (let i = G.turrets.length - 1; i >= 0; i--) {
    const t = G.turrets[i]; t.life -= dt; t.cool -= dt; t.tt -= dt;
    if (t.life <= 0 || t.hp <= 0) { G.turrets.splice(i, 1); blood(t.x, t.y, 14, 160, '#999'); continue; }
    if (t.tt <= 0 || (t.target && t.target.hp <= 0)) { t.tt = .3; t.target = findTarget(t, 430); }
    if (t.target) {
      const want = Math.atan2(t.target.y - t.y, t.target.x - t.x), da = angDiff(want, t.angle); t.angle += da * Math.min(1, dt * 10);
      if (t.cool <= 0 && Math.abs(da) < .25) { t.cool = .15; const ang = t.angle + rand(-.05, .05), tx = t.x + Math.cos(t.angle) * 22, ty = t.y + Math.sin(t.angle) * 22; G.bullets.push({ x: tx, y: ty, px: tx, py: ty, vx: Math.cos(ang) * 1500, vy: Math.sin(ang) * 1500, dmg: 13 * (1 + .2 * save.refuge.taller), life: .35, knock: 40, kind: 'bullet', ally: true, pierce: 0, hit: null, age: 0 }); Sfx.allyShot(spatial(t.x, t.y).pan, .6); }
    }
  }
  for (let i = G.mines.length - 1; i >= 0; i--) { const m = G.mines[i]; m.arm -= dt; if (m.arm > 0) continue; if (G.zombies.some(z => !z.t.fly && Math.hypot(z.x - m.x, z.y - m.y) < 26 + z.r)) { G.mines.splice(i, 1); explode(m.x, m.y, 170, 95, false); } }
  for (let i = G.barricades.length - 1; i >= 0; i--) { const b = G.barricades[i]; if (b.hp <= 0) { G.barricades.splice(i, 1); blood(b.x, b.y, 16, 180, '#a89366'); Sfx.wood(); } }
}
function updateWorld(dt) { // interruptores, rejas, trampas, compuertas, fuego, humo y suministros
  const p = G.p, su = suit();
  for (const l of G.lamps) if (!l.on && Math.hypot(l.x - p.x, l.y - p.y) < 36) { l.on = true; Sfx.clunk(); toast('💡 Luz encendida', 'Ahora ves mejor esta zona', '#ffe680'); }
  if (G.lever && !G.lever.pulled && Math.hypot(G.lever.x - p.x, G.lever.y - p.y) < 36) {
    G.lever.pulled = true; Sfx.clunk(); Sfx.unlock(); toast('⛓ ¡Se abrieron las rejas!', 'Hay atajos nuevos en el mapa', '#9bd14b');
    for (const i of G.map.gates) breakTile(i % G.map.w, (i / G.map.w) | 0, true);
  }
  for (const h of G.hazards) {
    const cyc = h.kind === 'elec' ? 4 : 5, on = ((G.time + h.ph) % cyc) < (h.kind === 'elec' ? 1.8 : 1.4); h.on = on; if (!on) continue;
    const inside = !G.driving && Math.hypot(p.x - h.x, p.y - h.y) < h.r + p.r * .5;
    if (h.kind === 'elec') {
      if (Math.random() < dt * 10) { const s = spatial(h.x, h.y, 700); Sfx.zap(s.pan, s.vol); }
      if (inside) { p.zapT += dt; if (p.zapT >= .5) { p.zapT = 0; damagePlayer(8, null, true); if (G.state !== 'play') return; } }
      for (const z of G.zombies) if (!z.t.fly && Math.hypot(z.x - h.x, z.y - h.y) < h.r + z.r * .5) hurtZombie(z, 25 * dt, 'elec');
    } else {
      if (Math.random() < dt * 30) G.particles.push({ x: h.x + rand(-12, 12), y: h.y + rand(-12, 12), vx: rand(-20, 20), vy: rand(-140, -60), life: .5, max: .5, color: Math.random() < .5 ? '#ff8a2a' : '#ffd040', size: rand(4, 8), glow: true });
      if (inside && su !== 'bombero') { p.fireT += dt; if (p.fireT >= .5) { p.fireT = 0; damagePlayer(10, null, true); if (G.state !== 'play') return; } }
      for (const z of G.zombies) if (!z.t.fly && Math.hypot(z.x - h.x, z.y - h.y) < h.r + z.r * .5) z.burn = 1.5;
    }
  }
  for (const b of G.blastDoors) {
    b.t -= dt; if (b.t > 0) continue;
    b.open = !b.open; b.t = b.open ? rand(6, 9) : 4; G.map.t[b.i] = b.open ? 0 : 7; redrawTile(b.tx, b.ty); G.flowFrom = -1;
    const s = spatial((b.tx + .5) * T, (b.ty + .5) * T, 700); if (s.vol > .1) Sfx.clunk();
    if (!b.open) for (const e of [p, ...G.zombies, ...G.allies]) if (Math.floor(e.x / T) === b.tx && Math.floor(e.y / T) === b.ty) collide(e);
  }
  for (let i = G.zones.length - 1; i >= 0; i--) {
    const zn = G.zones[i]; zn.t -= dt; if (zn.t <= 0) { G.zones.splice(i, 1); continue; }
    if (zn.kind === 'fire') {
      if (Math.random() < dt * 25) G.particles.push({ x: zn.x + rand(-zn.r, zn.r) * .7, y: zn.y + rand(-zn.r, zn.r) * .7, vx: rand(-15, 15), vy: rand(-80, -30), life: .5, max: .5, color: Math.random() < .5 ? '#ff7020' : '#ffc040', size: rand(4, 9), glow: true });
      for (const z of G.zombies) if (Math.hypot(z.x - zn.x, z.y - zn.y) < zn.r) z.burn = 1.5;
      if (!G.driving && su !== 'bombero' && Math.hypot(p.x - zn.x, p.y - zn.y) < zn.r) { p.fireT += dt; if (p.fireT >= .5) { p.fireT = 0; damagePlayer(6, null, true); if (G.state !== 'play') return; } }
    }
  }
  for (const mk of G.marks) { mk.t -= dt; if (mk.follow) { mk.x = mk.follow.x; mk.y = mk.follow.y; } } G.marks = G.marks.filter(m => m.t > 0);
  for (let i = G.drops.length - 1; i >= 0; i--) {
    const d = G.drops[i]; d.t -= dt; if (d.t > 0) continue; G.drops.splice(i, 1);
    G.pickups.push(makePickup('supply', d)); Sfx.crash();
    for (let k = 0; k < 20; k++) G.particles.push({ x: d.x, y: d.y, vx: rand(-60, 60), vy: rand(-60, 60), life: 1.4, max: 1.4, color: 'rgba(120,255,120,.5)', size: rand(6, 12) });
  }
}
function updateBullets(dt) {
  const zs = G.zombies;
  for (let i = G.bullets.length - 1; i >= 0; i--) {
    const b = G.bullets[i]; b.px = b.x; b.py = b.y; b.life -= dt; b.age += dt;
    let dead = false;
    if (b.life <= 0) { if (b.kind === 'grenade') explode(b.x, b.y, b.dmg, 115, false); else if (b.kind === 'hand') grenadeBurst(b); G.bullets.splice(i, 1); continue; }
    if (b.kind === 'flame') { b.vx *= Math.pow(.25, dt); b.vy *= Math.pow(.25, dt); }
    if (b.kind === 'hand') { b.vx *= Math.pow(.15, dt); b.vy *= Math.pow(.15, dt); }
    const steps = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vy) * dt / 8));
    for (let s = 0; s < steps && !dead; s++) {
      b.x += b.vx * dt / steps; b.y += b.vy * dt / steps;
      const tx = Math.floor(b.x / T), ty = Math.floor(b.y / T);
      if (solid(tx, ty) && !b.flying) {
        if (b.kind === 'hand') { b.x -= b.vx * dt / steps; b.y -= b.vy * dt / steps; b.vx *= -.4; b.vy *= -.4; break; }
        dead = true;
        if (getT(G.map, tx, ty) === 5 && b.kind !== 'flame') damageTile(tx, ty, b.dmg);
        if (b.kind === 'grenade' || b.kind === 'bolt') explode(b.x - b.vx * dt / steps, b.y - b.vy * dt / steps, b.dmg, b.kind === 'bolt' ? 75 : 115, false);
        else if (b.kind === 'bullet' || b.kind === 'laser') for (let k = 0; k < 5; k++) { const a = Math.random() * TAU; G.particles.push({ x: b.x, y: b.y, vx: Math.cos(a) * rand(50, 200), vy: Math.sin(a) * rand(50, 200), life: .2, max: .2, color: b.kind === 'laser' ? '#70f0ff' : '#ffd27a', size: 2 }); }
        break;
      }
      if (b.kind !== 'hand' && b.kind !== 'flame') {
        for (const br of G.barrels) if (br.hp > 0 && (b.x - br.x) ** 2 + (b.y - br.y) ** 2 < br.r * br.r) { br.hp -= b.dmg; if (br.hp <= 0) G.pendingBarrels.push({ b: br, t: 0 }); dead = true; break; }
        if (!dead && !b.flying) for (const pr of G.props) if ((b.x - pr.x) ** 2 + (b.y - pr.y) ** 2 < pr.r * pr.r) { damageProp(pr, b.dmg); dead = true; break; }
      }
      if (dead || b.kind === 'hand') continue;
      for (const z of zs) {
        if (z.hp <= 0 || (b.hit && b.hit.has(z))) continue;
        const rr2 = b.kind === 'flame' ? z.r + 8 + b.age * 30 : z.r;
        if ((b.x - z.x) ** 2 + (b.y - z.y) ** 2 >= rr2 * rr2) continue;
        if (b.kind === 'grenade' || b.kind === 'bolt') { explode(b.x, b.y, b.dmg, b.kind === 'bolt' ? 75 : 115, false); dead = true; break; }
        hurtZombie(z, b.dmg, b.kind === 'flame' ? 'fire' : (b.pierce > 0 ? 'pierce' : 'bullet')); if (!b.ally) G.hits++;
        const sp = Math.hypot(b.vx, b.vy) || 1, kb = z.type === 'boss' ? .1 : z.type === 'tank' ? .35 : 1;
        z.kx += b.vx / sp * b.knock * kb; z.ky += b.vy / sp * b.knock * kb;
        if (b.kind === 'flame') { z.burn = 2.5; b.hit.add(z); continue; }
        blood(b.x, b.y, 5, 140); const s2 = spatial(z.x, z.y); Sfx.zhit(s2.pan, s2.vol * .7);
        if (b.pierce > 0) { b.hit.add(z); b.pierce--; b.dmg *= .85; continue; }
        dead = true; break;
      }
    }
    if (dead) G.bullets.splice(i, 1);
  }
}
function updateEnemyShots(dt) {
  const p = G.p;
  for (let i = G.enemyShots.length - 1; i >= 0; i--) {
    const s = G.enemyShots[i]; s.t += dt; s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt;
    let done = false;
    if (Math.hypot(p.x - s.x, p.y - s.y) < p.r + 9) { damagePlayer(s.dmg, s); if (G.state !== 'play') return; if (!s.nova) p.slowT = 1.5; G.flash = Math.max(G.flash, .35); done = true; }
    else for (const a of G.allies) if (!a.down && (a.kind === 'human' || a.kind === 'dog') && Math.hypot(a.x - s.x, a.y - s.y) < a.r + 9) { damageAlly(a, s.dmg); done = true; break; }
    if (!done && G.gen && Math.hypot(G.gen.x - s.x, G.gen.y - s.y) < G.gen.r + 8) { hitVictim(G.gen, s.dmg, s); if (G.state !== 'play') return; done = true; }
    const wall = solid(Math.floor(s.x / T), Math.floor(s.y / T));
    if (!done && (s.life <= 0 || wall)) done = true;
    if (done) { const bx = wall ? s.x - s.vx * .05 : s.x, by = wall ? s.y - s.vy * .05 : s.y; if (!s.nova) { addPuddle(bx, by, 38); blood(bx, by, 8, 120, '#9acd32'); } else blood(bx, by, 6, 100, '#c060ff'); G.enemyShots.splice(i, 1); }
  }
}
function updatePickups(dt) {
  const p = G.p, magnet = (120 + 30 * skill('iman')) * (G.phase === 'loot' ? 2.5 : 1);
  for (let i = G.pickups.length - 1; i >= 0; i--) {
    const k = G.pickups[i]; k.t += dt; k.life -= dt;
    if (k.life <= 0) { G.pickups.splice(i, 1); continue; }
    const d = Math.hypot(k.x - p.x, k.y - p.y);
    if (k.type === 'coin' && d < magnet) { const a = Math.atan2(p.y - k.y, p.x - k.x), s = 420 * (1 - d / (magnet + 20)) + (G.phase === 'loot' ? 120 : 0); k.x += Math.cos(a) * s * dt; k.y += Math.sin(a) * s * dt; }
    if (d >= (G.driving ? 46 : 34)) continue;
    switch (k.type) {
      case 'coin': addCoins(k.value); Sfx.coin(); G.pickups.splice(i, 1); continue;
      case 'health': if (p.hp >= p.maxHp) continue; p.hp = Math.min(p.maxHp, p.hp + 35); break;
      case 'armor': { const capA = Math.max(p.maxArmor, 50); if (p.armor >= capA) continue; p.armor = Math.min(capA, p.armor + 40); break; }
      case 'adren': if (save.adren >= 9) continue; save.adren++; break;
      case 'grenade': { const gk = GRENADES[Math.random() * GRENADES.length | 0]; save[gk] = Math.min(9, save[gk] + 1); toast(GRENADE_ICON[gk] + ' +1 ' + GRENADE_NAME[gk], '', '#9bd14b'); break; }
      case 'gas': for (const v of G.vehicles) { v.gas = Math.min(v.maxGas, v.gas + 50); v.warned = false; } toast('⛽ +50 de gasolina', 'Para todos los vehículos', '#ffb030'); break;
      case 'key': G.keys++; toast('🔑 ¡Encontraste una llave!', 'Abre una puerta dorada del mapa', '#ffd34d'); break;
      case 'chest': case 'bosschest': case 'supply': {
        const gifts = [['grenades', 2, '💣 2 granadas'], ['gFire', 1, '🔥 1 granada de fuego'], ['gIce', 1, '❄ 1 granada de hielo'], ['medkit', 1, '🩹 1 botiquín'], ['adren', 1, '⚡ 1 adrenalina'], ['mines', 2, '💥 2 minas'], ['turrets', 1, '🗼 1 torreta']];
        const n = k.type === 'chest' ? 1 : 2, got = [];
        for (let q = 0; q < n; q++) { const g = gifts[Math.random() * gifts.length | 0]; save[g[0]] += g[1]; got.push(g[2]); }
        const coins = (k.type === 'bosschest' ? 150 : k.type === 'supply' ? 40 : 60) + Math.round(G.tier * 10); addCoins(coins);
        if (k.type === 'supply') WEAPONS.forEach((w, wi) => { if (w.give) p.ammo[wi].reserve += w.give * 2; });
        if (k.type === 'chest') save.stats.chests++;
        toast(k.type === 'bosschest' ? '👑 ¡Cofre del jefe!' : k.type === 'supply' ? '✈ ¡Suministros!' : '📦 ¡Cofre abierto!', '+' + coins + ' 🪙 · ' + got.join(' · ') + (k.type === 'supply' ? ' · munición' : ''), '#ffd34d');
        Sfx.chest(); G.pickups.splice(i, 1); continue;
      }
      case 'legend': save.owned.push(k.value); persist(); toast('🌟 ¡ARMA LEGENDARIA!', WEAPONS[k.value].name + ' (tecla ' + (k.value + 1) + ')', '#d080ff'); Sfx.chest(); G.pickups.splice(i, 1); switchWeapon(k.value); continue;
      default: WEAPONS.forEach((w, wi) => { if (w.give) p.ammo[wi].reserve += w.give; });
    }
    Sfx.pickup(); G.pickups.splice(i, 1);
  }
}
function updateCamera(dt) {
  const p = G.p, m = G.map, vw = VW / Z, vh = VH / Z, dv = G.driving;
  const ox = dv ? Math.cos(dv.a) * dv.v * .35 : TOUCH ? Math.cos(p.angle) * 70 : (mouse.x - VW / 2) / Z * .18;
  const oy = dv ? Math.sin(dv.a) * dv.v * .35 : TOUCH ? Math.sin(p.angle) * 50 : (mouse.y - VH / 2) / Z * .18;
  const tx = p.x - vw / 2 + ox, ty = p.y - vh / 2 + oy;
  G.cam.x += (tx - G.cam.x) * Math.min(1, dt * 8); G.cam.y += (ty - G.cam.y) * Math.min(1, dt * 8);
  G.cam.x = m.pw > vw ? clamp(G.cam.x, 0, m.pw - vw) : (m.pw - vw) / 2;
  G.cam.y = m.ph > vh ? clamp(G.cam.y, 0, m.ph - vh) : (m.ph - vh) / 2;
}

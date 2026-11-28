'use strict';
/* =========================================================
   ZONA MUERTA - DIBUJO (zombis aterradores, jefes, vehículos, HUD)
   ========================================================= */
const lc = document.createElement('canvas'), lg = lc.getContext('2d');

/* ---------- zombis ---------- */
function drawDog(e, r, body, head, arm, hit, g, evil) {
  g = g || ctx; const step = Math.sin(e.walk * 1.6) * r * .35;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(3, 4, r * 1.5, r * .8, 0, 0, TAU); g.fill();
  g.fillStyle = arm;
  g.fillRect(r * .5 + step, -r * .85, r * .45, r * .3); g.fillRect(r * .5 - step, r * .55, r * .45, r * .3);
  g.fillRect(-r * .9 - step, -r * .85, r * .45, r * .3); g.fillRect(-r * .9 + step, r * .55, r * .45, r * .3);
  g.strokeStyle = body; g.lineWidth = r * .25; g.beginPath(); g.moveTo(-r * 1.2, 0); g.lineTo(-r * 1.8, Math.sin(e.walk * 2) * r * .4); g.stroke();
  g.fillStyle = hit ? '#fff' : body; g.beginPath(); g.ellipse(0, 0, r * 1.35, r * .7, 0, 0, TAU); g.fill();
  if (evil) { // costillas, espinazo y heridas
    g.strokeStyle = 'rgba(220,210,180,.55)'; g.lineWidth = Math.max(1, r * .08);
    for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * r * .25, -r * .6); g.lineTo(k * r * .25 + r * .05, -r * .25); g.moveTo(k * r * .25, r * .6); g.lineTo(k * r * .25 + r * .05, r * .25); g.stroke(); }
    g.fillStyle = '#3a0505'; g.beginPath(); g.ellipse(-r * .3, r * .15, r * .3, r * .2, 0, 0, TAU); g.fill();
    g.fillStyle = '#d8d0b8'; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(-r + k * r * .45, -r * .1); g.lineTo(-r * .8 + k * r * .45, 0); g.lineTo(-r + k * r * .45, r * .1); g.fill(); }
  }
  g.fillStyle = hit ? '#fff' : head; g.beginPath(); g.ellipse(r * 1.3, 0, r * .68, r * .55, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(r * 1.0, -r * .4); g.lineTo(r * .75, -r * .9); g.lineTo(r * 1.3, -r * .5); g.fill();
  g.beginPath(); g.moveTo(r * 1.0, r * .4); g.lineTo(r * .75, r * .9); g.lineTo(r * 1.3, r * .5); g.fill();
  g.fillStyle = '#2a1a14'; g.beginPath(); g.ellipse(r * 1.85, 0, r * .32, r * .26, 0, 0, TAU); g.fill();
  if (evil) { g.fillStyle = '#e8e0c8'; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(r * 1.6 + k * r * .12, s * r * .22); g.lineTo(r * 1.66 + k * r * .12, s * r * .05); g.lineTo(r * 1.72 + k * r * .12, s * r * .22); g.fill(); } }
}
function drawCrow(z, g) {
  g = g || ctx; const r = z.r, flap = Math.sin(G.time * 18 + z.seed * 5);
  g.save(); g.translate(z.x, z.y); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(10, 18, r, r * .5, 0, 0, TAU); g.fill(); g.rotate(z.angle);
  g.fillStyle = z.hit > 0 ? '#fff' : '#121216';
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-r * .2, 0); g.lineTo(-r * .9, s * r * (1.6 + flap * .9)); g.lineTo(r * .5, s * r * (1.2 + flap * .5)); g.lineTo(r * .4, s * r * .2); g.closePath(); g.fill(); }
  g.beginPath(); g.ellipse(0, 0, r * 1.1, r * .55, 0, 0, TAU); g.fill(); circle(g, r * .9, 0, r * .45);
  g.fillStyle = '#7a6a30'; g.beginPath(); g.moveTo(r * 1.25, -r * .15); g.lineTo(r * 1.8, 0); g.lineTo(r * 1.25, r * .15); g.fill();
  g.fillStyle = 'rgba(255,40,20,.5)'; circle(g, r * 1.05, -r * .2, r * .25); g.fillStyle = '#ff3020'; circle(g, r * 1.05, -r * .2, r * .12);
  g.restore();
}
function drawBossProp(z, g, r, br, hx, hr) {
  const t = z.t;
  g.fillStyle = '#2a1a1a'; // púas en la espalda
  for (let i = -3; i <= 3; i++) { const a = Math.PI + i * .3, x0 = Math.cos(a) * br * .85, y0 = Math.sin(a) * br * .85, x1 = Math.cos(a) * br * 1.45, y1 = Math.sin(a) * br * 1.45, px = -Math.sin(a) * br * .12, py = Math.cos(a) * br * .12; g.beginPath(); g.moveTo(x0 + px, y0 + py); g.lineTo(x1, y1); g.lineTo(x0 - px, y0 - py); g.fill(); }
  if (z.enraged) { g.strokeStyle = `rgba(255,40,20,${.5 + .4 * Math.sin(G.time * 10)})`; g.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + z.seed; g.beginPath(); g.moveTo(Math.cos(a) * br * .2, Math.sin(a) * br * .2); g.lineTo(Math.cos(a + .3) * br * .55, Math.sin(a + .3) * br * .55); g.lineTo(Math.cos(a) * br * .9, Math.sin(a) * br * .9); g.stroke(); } }
  const hand = { x: r * 1.4, y: r * .5 };
  switch (t.prop) {
    case 'cleaver': g.save(); g.translate(hand.x, hand.y); g.rotate(.5 + Math.sin(z.walk) * .2); g.fillStyle = '#4a3020'; g.fillRect(-4, -3, 14, 6); g.fillStyle = '#b8bcc0'; g.fillRect(8, -12, 26, 20); g.fillStyle = 'rgba(120,0,0,.8)'; g.fillRect(20, -12, 14, 10); g.restore(); break;
    case 'nurse': g.fillStyle = '#f0f0f0'; g.fillRect(hx - hr * .9, -hr * .5, hr * .55, hr); g.fillStyle = '#c01010'; g.fillRect(hx - hr * .75, -hr * .08, hr * .25, hr * .16); g.fillRect(hx - hr * .68, -hr * .25, hr * .1, hr * .5); break;
    case 'shield': g.fillStyle = 'rgba(30,40,70,.9)'; g.fillRect(r * 1.15, -r * .95, r * .28, r * 1.9); g.fillStyle = 'rgba(150,190,230,.5)'; g.fillRect(r * 1.18, -r * .6, r * .12, r * .5); break;
    case 'tubes': g.strokeStyle = '#6aff40'; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-br * .6, s * br * .4); g.quadraticCurveTo(-br * .1, s * br * .9, hx, s * hr * .6); g.stroke(); } g.fillStyle = `rgba(110,255,60,${.5 + .3 * Math.sin(G.time * 6)})`; circle(g, -br * .5, 0, br * .22); break;
    case 'cap': g.fillStyle = '#1a2a4a'; circle(g, hx - hr * .1, 0, hr * .78); g.fillRect(hx + hr * .2, -hr * .5, hr * .4, hr); g.fillStyle = '#d0b030'; g.fillRect(hx - hr * .2, -hr * .12, hr * .3, hr * .24); break;
    case 'helmet': g.fillStyle = '#3a4a20'; g.beginPath(); g.arc(hx - hr * .05, 0, hr * .82, Math.PI * .45, Math.PI * 1.55); g.fill(); g.fillStyle = '#2a3010'; g.fillRect(-br * .5, -br * .9, br * .25, br * 1.8); break;
    case 'goggles': g.fillStyle = '#5a3a1a'; g.fillRect(hx - hr * .1, -hr * .75, hr * .25, hr * 1.5); g.fillStyle = '#9ad'; circle(g, hx + hr * .25, -hr * .38, hr * .22); circle(g, hx + hr * .25, hr * .38, hr * .22); break;
    case 'shovel': g.save(); g.translate(hand.x, hand.y); g.rotate(.3); g.strokeStyle = '#5a4030'; g.lineWidth = 4; g.beginPath(); g.moveTo(-r * .8, 0); g.lineTo(r * .6, 0); g.stroke(); g.fillStyle = '#707478'; g.beginPath(); g.moveTo(r * .55, -9); g.lineTo(r * .95, -7); g.lineTo(r * 1.05, 0); g.lineTo(r * .95, 7); g.lineTo(r * .55, 9); g.fill(); g.restore(); break;
  }
  if (t.crown) { g.fillStyle = '#ffcc33'; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(hx - hr * .3, i * hr * .45 - 7); g.lineTo(hx - hr * .95, i * hr * .45); g.lineTo(hx - hr * .3, i * hr * .45 + 7); g.fill(); } g.fillStyle = '#e02040'; circle(g, hx - hr * .5, 0, 3.5); }
}
function drawZombie(z, g) {
  g = g || ctx; const t = z.t, boss = z.type === 'boss', sc = (z.introScale || 1) * (1 + (z.air || 0) * .35), r = z.r * sc, hit = z.hit > 0;
  const col = z.golden ? { body: '#b8901a', head: '#e0c040', arm: '#987008' } : { body: t.body, head: t.head, arm: t.arm };
  let ox = 0, oy = 0; if (['wind', 'slamWind', 'novaWind'].includes(z.state) || z.fuse > 0) { ox = rand(-2.5, 2.5); oy = rand(-2.5, 2.5); }
  if (z.air > 0) { g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(z.x, z.y, z.r * (1 - z.air * .3), z.r * .8 * (1 - z.air * .3), 0, 0, TAU); g.fill(); oy -= z.air * 60; }
  g.save(); g.translate(z.x + ox, z.y + oy); g.rotate(z.angle);
  if (boss) { const pul = .5 + .5 * Math.sin(G.time * 4), gr = g.createRadialGradient(0, 0, r * .5, 0, 0, r * 2.2); gr.addColorStop(0, `rgba(${z.enraged ? '255,30,10' : '110,0,0'},${.32 + pul * .15})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; circle(g, 0, 0, r * 2.2); }
  if (z.golden) { g.fillStyle = `rgba(255,210,60,${.22 + .1 * Math.sin(G.time * 6)})`; circle(g, 0, 0, r * 1.7); }
  if (z.state === 'wind' || z.state === 'dash') { g.fillStyle = 'rgba(255,40,20,.35)'; circle(g, 0, 0, r * 1.45); }
  if (z.state === 'novaWind') { g.fillStyle = `rgba(190,80,255,${.3 + Math.random() * .2})`; circle(g, 0, 0, r * 1.6); }
  if (z.burn > 0) { g.fillStyle = 'rgba(255,120,30,.3)'; circle(g, 0, 0, r * 1.3); }
  if (z.rage > 0) { g.strokeStyle = 'rgba(200,120,255,.6)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r + 4, 0, TAU); g.stroke(); }
  if (t.dog) { drawDog(z, r, col.body, col.head, col.arm, hit, g, true); g.fillStyle = 'rgba(255,40,20,.4)'; circle(g, r * 1.5, -r * .25, r * .26); circle(g, r * 1.5, r * .25, r * .26); g.fillStyle = '#ff3020'; circle(g, r * 1.5, -r * .25, r * .12); circle(g, r * 1.5, r * .25, r * .12); if (boss) { g.fillStyle = '#1a1008'; for (let i = -4; i <= 3; i++) { g.beginPath(); g.moveTo(i * r * .3, -r * .3); g.lineTo(i * r * .3 + r * .15, -r * 1.05); g.lineTo(i * r * .3 + r * .3, -r * .3); g.fill(); } } }
  else {
    const sway = Math.sin(z.walk) * r * .28, reach = z.type === 'runner' ? 1.55 : 1.35;
    if (t.prop === 'cape') { g.fillStyle = '#3a0a4a'; g.beginPath(); g.moveTo(r * .2, -r * 1.1); g.lineTo(-r * 2.1, -r * .9 + Math.sin(G.time * 3) * 6); g.lineTo(-r * 2.3, r * .9 + Math.sin(G.time * 3 + 1) * 6); g.lineTo(r * .2, r * 1.1); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(5, 6, r * 1.05, r * .95, 0, 0, TAU); g.fill();
    for (const s of [-1, 1]) { // brazos con garras
      const sy = s * r * .72, hy = s * r * .5 + (s < 0 ? sway : -sway), hx2 = r * reach;
      g.lineCap = 'round'; g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = r * .42; g.beginPath(); g.moveTo(0, sy); g.lineTo(hx2, hy); g.stroke();
      g.strokeStyle = hit ? '#fff' : col.arm; g.lineWidth = r * .3; g.beginPath(); g.moveTo(0, sy); g.lineTo(hx2, hy); g.stroke();
      g.strokeStyle = '#d8d0b0'; g.lineWidth = Math.max(1.2, r * .07); for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(hx2, hy + k * r * .1); g.lineTo(hx2 + r * .3, hy + k * r * .17); g.stroke(); }
    }
    const sw = z.fuse > 0 ? 1 + (.7 - z.fuse) * .5 : 1, br = (z.type === 'spitter' || t.bomber ? r * 1.1 : r) * sw;
    g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, k = 1 + .09 * Math.sin(i * 2.7 + z.seed * 3); g.lineTo(Math.cos(a) * br * k * (z.type === 'runner' ? .85 : 1), Math.sin(a) * br * k); } g.closePath();
    g.fillStyle = hit ? '#fff' : col.body; g.fill(); g.strokeStyle = 'rgba(0,0,0,.65)'; g.lineWidth = 2; g.stroke();
    g.fillStyle = 'rgba(15,15,20,.35)'; g.beginPath(); g.moveTo(-br * .9, -br * .4); g.lineTo(-br * .2, -br * .7); g.lineTo(-br * .35, -br * .1); g.lineTo(-br * .1, br * .6); g.lineTo(-br * .85, br * .45); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(230,220,190,.55)'; g.lineWidth = Math.max(1, r * .07); for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-br * .35 + k * br * .2, -br * .62); g.lineTo(-br * .25 + k * br * .2, -br * .32); g.stroke(); }
    g.fillStyle = '#3a0404'; circle(g, -br * .3, br * .35, br * .21); g.fillStyle = '#801010'; circle(g, -br * .28, br * .33, br * .12);
    if (z.type === 'spitter' || t.bomber) { const c = t.bomber ? (z.fuse > 0 && Math.floor(G.time * 12) % 2 ? '#ff3020' : '#ff9a30') : '#c8e040'; for (const [px, py, pr] of [[-.4, -.35, .28], [-.2, .45, .22], [-.6, .1, .2], [.05, -.5, .16]]) { g.fillStyle = 'rgba(0,0,0,.3)'; circle(g, px * br + 1, py * br + 1, pr * br); g.fillStyle = c; circle(g, px * br, py * br, pr * br); g.fillStyle = 'rgba(255,255,255,.35)'; circle(g, px * br - pr * br * .3, py * br - pr * br * .3, pr * br * .35); } }
    if (z.type === 'tank' || boss) { g.fillStyle = 'rgba(0,0,0,.3)'; circle(g, -br * .05, -br * .76, br * .36); circle(g, -br * .05, br * .76, br * .36); g.fillStyle = hit ? '#fff' : col.arm; circle(g, 0, -br * .72, br * .32); circle(g, 0, br * .72, br * .32); }
    const hx = r * .32, hr = r * (z.type === 'runner' ? .5 : .56);
    g.fillStyle = 'rgba(0,0,0,.4)'; circle(g, hx + 1, 1, hr * 1.06);
    g.fillStyle = hit ? '#fff' : col.head; circle(g, hx, 0, hr);
    g.fillStyle = 'rgba(0,0,0,.25)'; circle(g, hx - hr * .3, hr * .3, hr * .3);
    if (t.armored && !boss) { g.fillStyle = '#3a4550'; g.beginPath(); g.arc(hx - hr * .05, 0, hr * 1.08, Math.PI * .45, Math.PI * 1.55); g.fill(); g.fillStyle = '#8a959f'; g.fillRect(hx - hr * .3, -hr * .12, hr * .5, hr * .24); g.fillStyle = 'rgba(30,40,60,.8)'; g.fillRect(-br * .55, -br * .7, br * .5, br * 1.4); }
    const mw = z.type === 'screamer' ? hr * .55 : hr * .38;
    g.fillStyle = '#1a0000'; g.beginPath(); g.ellipse(hx + hr * .62, 0, hr * .24, mw, 0, 0, TAU); g.fill();
    g.fillStyle = '#e8e0c8'; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(hx + hr * .52, k * mw * .38 - mw * .12); g.lineTo(hx + hr * .76, k * mw * .38); g.lineTo(hx + hr * .52, k * mw * .38 + mw * .12); g.fill(); }
    const ec = z.golden ? '255,240,120' : boss ? (z.enraged ? '255,60,20' : '255,200,40') : '255,40,20', er = hr * (boss ? .22 : .18);
    for (const s of [-1, 1]) { g.fillStyle = `rgba(${ec},.35)`; circle(g, hx + hr * .3, s * hr * .42, er * 2.3); g.fillStyle = `rgb(${ec})`; circle(g, hx + hr * .3, s * hr * .42, er); }
    g.fillStyle = 'rgba(110,0,0,.85)'; circle(g, hx + hr * .86, hr * .22, hr * .1); circle(g, hx + hr * .96, -hr * .15, hr * .07);
    if (boss) drawBossProp(z, g, r, br, hx, hr);
  }
  if (z.frozen > 0) { g.fillStyle = 'rgba(150,215,255,.55)'; circle(g, 0, 0, r * 1.15); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * r * .3, Math.sin(a) * r * .3); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.stroke(); } }
  g.restore();
  if (z.hp < z.maxHp && !boss && g === ctx) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(z.x - r, z.y - r - 10, r * 2, 4); g.fillStyle = z.golden ? '#ffd34d' : '#e33'; g.fillRect(z.x - r, z.y - r - 10, r * 2 * Math.max(0, z.hp / z.maxHp), 4); }
}

/* ---------- jugador, compañeros, mascotas, vehículos y drones ---------- */
function drawSoldier(e, body, gunLen, gunW, label) {
  const r = e.r, step = Math.sin(e.walk) * 3;
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.angle);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; circle(ctx, 4, 4, r);
  ctx.fillStyle = '#222'; ctx.fillRect(r * .3, -3, r + gunLen, gunW);
  ctx.fillStyle = '#d9a77a'; circle(ctx, r * .9, -4 + step * .3, 4.5); circle(ctx, r * .5, 6, 4.5);
  ctx.fillStyle = e.hurtT > 0 ? '#ff6060' : body; circle(ctx, 0, 0, r);
  ctx.fillStyle = '#4d3a2a'; circle(ctx, -1, 0, r * .62);
  if (e.c && e.c.heal) { ctx.fillStyle = '#e02020'; ctx.fillRect(-3, -7, 6, 14); ctx.fillRect(-7, -3, 14, 6); }
  if (e.muzzle > 0) { const mx = r + gunLen + 6; ctx.fillStyle = '#fff3a0'; circle(ctx, mx, 0, 7); ctx.fillStyle = '#ffae30'; circle(ctx, mx, 0, 4); }
  ctx.restore();
  if (label) { ctx.font = 'bold 11px Segoe UI, Arial'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(label, e.x, e.y - r - 12); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(e.x - 16, e.y - r - 9, 32, 4); ctx.fillStyle = '#4fdf6f'; ctx.fillRect(e.x - 16, e.y - r - 9, 32 * e.hp / e.maxHp, 4); }
}
function drawAlly(a) {
  if (a.down) { // compañero caído (se puede revivir)
    ctx.save(); ctx.translate(a.x, a.y); ctx.globalAlpha = .75; ctx.fillStyle = '#555'; ctx.beginPath(); ctx.ellipse(0, 0, a.r * 1.3, a.r * .7, .4, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; ctx.restore();
    ctx.font = 'bold 16px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText('⛑', a.x, a.y - a.r - 6);
    if (Math.hypot(a.x - G.p.x, a.y - G.p.y) < 95) { ctx.font = 'bold 11px Segoe UI'; ctx.fillStyle = '#9bd14b'; ctx.fillText(TOUCH ? '➕ revivir' : 'H: revivir', a.x, a.y + a.r + 16); }
    return;
  }
  if (a.kind === 'dog') { ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(a.angle); drawDog(a, a.r, a.color, '#d8b070', '#a88050', a.hurtT > 0, ctx, false); ctx.fillStyle = '#d02020'; ctx.fillRect(a.r * .7, -a.r * .55, a.r * .2, a.r * 1.1); ctx.fillStyle = '#222'; circle(ctx, a.r * 1.45, -a.r * .22, a.r * .1); circle(ctx, a.r * 1.45, a.r * .22, a.r * .1); ctx.restore(); }
  else if (a.kind === 'cat') { ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(a.angle); const r = a.r; ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(3, 3, r * 1.3, r * .7, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = a.color; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(-r * 1.8, Math.sin(G.time * 3) * r, -r * 2, -r * .5); ctx.stroke(); ctx.fillStyle = a.color; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.1, r * .6, 0, 0, TAU); ctx.fill(); circle(ctx, r * .95, 0, r * .55); ctx.beginPath(); ctx.moveTo(r * .8, -r * .4); ctx.lineTo(r * .9, -r * .95); ctx.lineTo(r * 1.15, -r * .45); ctx.moveTo(r * .8, r * .4); ctx.lineTo(r * .9, r * .95); ctx.lineTo(r * 1.15, r * .45); ctx.fill(); ctx.fillStyle = '#7fff7f'; circle(ctx, r * 1.2, -r * .2, 1.8); circle(ctx, r * 1.2, r * .2, 1.8); ctx.restore(); }
  else if (a.kind === 'owl') { ctx.save(); ctx.translate(a.x, a.y); const f = Math.sin(G.time * 10) * .5; ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(8, 26, 10, 5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#7a5a3a'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 12, 0, 12, 6 + f * 3, s * .4, 0, TAU); ctx.fill(); } ctx.fillStyle = '#9a7a52'; circle(ctx, 0, 0, 10); ctx.fillStyle = '#fff'; circle(ctx, -4, -2, 4); circle(ctx, 4, -2, 4); ctx.fillStyle = '#ffb020'; circle(ctx, -4, -2, 2); circle(ctx, 4, -2, 2); ctx.restore(); }
  else drawSoldier(a, a.color, a.cls === 'franco' ? 32 : 22, a.cls === 'escopeta' ? 7 : 6, null);
  if (a.kind !== 'owl') { ctx.font = 'bold 11px Segoe UI, Arial'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(a.name, a.x, a.y - a.r - 12); if (a.kind !== 'cat') { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(a.x - 16, a.y - a.r - 9, 32, 4); ctx.fillStyle = '#4fdf6f'; ctx.fillRect(a.x - 16, a.y - a.r - 9, 32 * a.hp / a.maxHp, 4); } }
}
function drawPlayer() {
  const p = G.p, w = WEAPONS[p.wi], s = SUITS.find(x => x.id === suit()) || SUITS[0];
  if (p.adrenT > 0) { ctx.fillStyle = `rgba(255,220,60,${.18 + Math.sin(G.time * 10) * .08})`; circle(ctx, p.x, p.y, p.r + 10); }
  if (p.armor > 0) { ctx.strokeStyle = 'rgba(120,180,255,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 3, 0, TAU); ctx.stroke(); }
  if (G.pHidden) ctx.globalAlpha = .6;
  drawSoldier(p, s.color || skinColor(), w.len, ['shotgun', 'minigun', 'flame', 'laser'].includes(w.id) ? 8 : 6, null);
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle);
  if (s.hat) { // accesorio del traje
    if (s.id === 'ninja') { ctx.strokeStyle = s.hat; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-1, 0, p.r * .62, Math.PI * .6, Math.PI * 1.4); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-p.r * .6, 0); ctx.lineTo(-p.r * 1.3, -4 + Math.sin(G.time * 8) * 3); ctx.moveTo(-p.r * .6, 2); ctx.lineTo(-p.r * 1.25, 6 + Math.sin(G.time * 8 + 1) * 3); ctx.stroke(); }
    else if (s.id === 'paramedico') { ctx.fillStyle = s.hat; ctx.fillRect(-4, -8, 8, 16); ctx.fillRect(-8, -4, 16, 8); }
    else { ctx.fillStyle = s.hat; ctx.beginPath(); ctx.arc(-1, 0, p.r * .7, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-p.r * .5, -2, p.r * .9, 4); }
  }
  if (w.laser) { ctx.fillStyle = '#70f0ff'; ctx.fillRect(p.r + w.len - 4, -2, 6, 4); }
  if (p.muzzle > 0) { const mx = p.r + w.len + 6; ctx.fillStyle = w.laser ? '#a0f8ff' : '#fff3a0'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, rr2 = i % 2 ? 5 : 14; ctx.lineTo(mx + Math.cos(a) * rr2 * 1.3, Math.sin(a) * rr2 * .8); } ctx.fill(); }
  if (p.swingT > 0) { const k = 1 - p.swingT / .2, a = -1 + k * 2; ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 58, -1, a); ctx.stroke(); ctx.rotate(a); ctx.fillStyle = '#ccd'; ctx.fillRect(p.r, -2, 40, 5); ctx.fillStyle = '#4a2a1a'; ctx.fillRect(p.r - 6, -3, 10, 7); }
  ctx.restore(); ctx.globalAlpha = 1;
}
function drawVehicle(v) {
  ctx.save(); ctx.translate(v.x, v.y); ctx.rotate(v.a);
  if (v.kind === 'car') {
    ctx.fillStyle = 'rgba(0,0,0,.4)'; rr(ctx, -26, -13, 58, 32, 7); ctx.fill();
    ctx.fillStyle = '#111'; for (const [x, y] of [[-20, -17], [12, -17], [-20, 11], [12, 11]]) ctx.fillRect(x, y, 12, 6);
    ctx.fillStyle = v.color; rr(ctx, -29, -16, 58, 32, 7); ctx.fill();
    ctx.fillStyle = 'rgba(20,30,45,.9)'; ctx.fillRect(4, -12, 10, 24); ctx.fillRect(-20, -11, 8, 22);
    ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(-10, -14, 12, 28);
    ctx.fillStyle = '#fff6b0'; ctx.fillRect(25, -13, 4, 6); ctx.fillRect(25, 7, 4, 6); ctx.fillStyle = '#c02020'; ctx.fillRect(-29, -13, 3, 6); ctx.fillRect(-29, 7, 3, 6);
    if (G.driving === v) { ctx.fillStyle = skinColor(); circle(ctx, -2, -5, 6); ctx.fillStyle = '#4d3a2a'; circle(ctx, -2, -5, 4); }
  } else {
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(-16, -5, 36, 13);
    ctx.fillStyle = '#111'; circle(ctx, -14, 0, 6); circle(ctx, 14, 0, 6);
    ctx.fillStyle = v.color; rr(ctx, -12, -5, 26, 10, 4); ctx.fill(); ctx.fillStyle = '#b02020'; ctx.fillRect(-4, -6, 10, 12);
    ctx.fillStyle = '#888'; ctx.fillRect(10, -9, 3, 18); ctx.fillStyle = '#fff6b0'; ctx.fillRect(17, -2, 3, 4);
    if (G.driving === v) { ctx.fillStyle = skinColor(); circle(ctx, -2, 0, 8); ctx.fillStyle = '#4d3a2a'; circle(ctx, -3, 0, 5); }
  }
  ctx.restore();
  if (v.hp < v.maxHp * .35 && Math.random() < .3) G.particles.push({ x: v.x + rand(-8, 8), y: v.y + rand(-8, 8), vx: rand(-10, 10), vy: rand(-40, -15), life: .8, max: .8, color: 'rgba(60,60,60,.5)', size: rand(5, 9) });
  if (G.driving !== v && Math.hypot(v.x - G.p.x, v.y - G.p.y) < v.r + 46) { ctx.font = 'bold 12px Segoe UI'; ctx.textAlign = 'center'; ctx.fillStyle = '#7fd0ff'; ctx.fillText(TOUCH ? '🚗 subir' : 'F: subir', v.x, v.y - v.r - 8); }
  if (v.hp < v.maxHp || v.gas < v.maxGas) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(v.x - 20, v.y + v.r + 6, 40, 7); ctx.fillStyle = '#4fdf6f'; ctx.fillRect(v.x - 20, v.y + v.r + 6, 40 * v.hp / v.maxHp, 3); ctx.fillStyle = '#ffb030'; ctx.fillRect(v.x - 20, v.y + v.r + 10, 40 * v.gas / v.maxGas, 3); }
}
function drawDrone(d) {
  ctx.save(); ctx.translate(d.x, d.y); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(6, 20, 10, 4, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#333'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-9, -9); ctx.lineTo(9, 9); ctx.moveTo(9, -9); ctx.lineTo(-9, 9); ctx.stroke();
  ctx.fillStyle = 'rgba(200,200,200,.35)'; for (const [x, y] of [[-9, -9], [9, 9], [9, -9], [-9, 9]]) { ctx.beginPath(); ctx.ellipse(x, y, 6, 1.5, G.time * 30, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#4a5a6a'; circle(ctx, 0, 0, 5); ctx.fillStyle = Math.floor(G.time * 4) % 2 ? '#40c0ff' : '#ff4040'; circle(ctx, 0, 0, 2); ctx.restore();
}

/* ---------- objetos del mundo ---------- */
function drawPickup(k) {
  if (k.life < 5 && Math.floor(k.t * 8) % 2) return;
  const bob = Math.sin(k.t * 4) * 3, still = ['chest', 'bosschest', 'supply'].includes(k.type);
  ctx.save(); ctx.translate(k.x, k.y + (still ? 0 : bob));
  if (k.type === 'coin') { ctx.fillStyle = '#b8860b'; circle(ctx, 1, 1, 8); ctx.fillStyle = '#ffd34d'; circle(ctx, 0, 0, 8); ctx.fillStyle = '#fff6b0'; ctx.fillRect(-1.5, -5, 3, 10); ctx.restore(); return; }
  const glow = { health: 'rgba(255,80,80,.25)', ammo: 'rgba(255,220,80,.25)', armor: 'rgba(90,160,255,.3)', adren: 'rgba(255,240,80,.3)', grenade: 'rgba(120,200,80,.3)', key: 'rgba(255,210,60,.4)', chest: 'rgba(255,210,60,.25)', bosschest: 'rgba(255,180,40,.45)', supply: 'rgba(120,255,120,.35)', legend: 'rgba(210,120,255,.5)', gas: 'rgba(255,120,60,.3)' }[k.type];
  ctx.fillStyle = glow; circle(ctx, 0, 0, (k.type === 'legend' || k.type === 'bosschest' ? 32 : 22) + Math.sin(k.t * 6) * 3);
  if (k.type === 'health') { ctx.fillStyle = '#f2f2f2'; rr(ctx, -13, -11, 26, 22, 4); ctx.fill(); ctx.fillStyle = '#d42020'; ctx.fillRect(-3, -8, 6, 16); ctx.fillRect(-8, -3, 16, 6); }
  else if (k.type === 'armor') { ctx.fillStyle = '#3a6ab0'; ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(12, -8); ctx.lineTo(10, 6); ctx.lineTo(0, 14); ctx.lineTo(-10, 6); ctx.lineTo(-12, -8); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#9cc4ff'; ctx.fillRect(-2, -8, 4, 16); }
  else if (k.type === 'adren') { ctx.rotate(-.6); ctx.fillStyle = '#ddd'; ctx.fillRect(-12, -4, 18, 8); ctx.fillStyle = '#ffd400'; ctx.fillRect(-10, -3, 12, 6); ctx.fillStyle = '#999'; ctx.fillRect(6, -1, 8, 2); ctx.fillRect(-15, -5, 3, 10); }
  else if (k.type === 'grenade') { ctx.fillStyle = '#3a5a2a'; circle(ctx, 0, 2, 9); ctx.fillStyle = '#888'; ctx.fillRect(-3, -10, 6, 6); ctx.strokeStyle = '#ccc'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(5, -9, 4, 0, TAU); ctx.stroke(); }
  else if (k.type === 'gas') { ctx.fillStyle = '#c02a1a'; rr(ctx, -10, -12, 20, 24, 3); ctx.fill(); ctx.fillStyle = '#222'; ctx.fillRect(2, -16, 6, 5); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(-6, -8, 4, 16); }
  else if (k.type === 'key') { ctx.rotate(Math.sin(k.t * 2) * .3); ctx.fillStyle = '#ffcc33'; circle(ctx, -6, 0, 7); ctx.fillRect(-1, -2, 16, 4); ctx.fillRect(10, 0, 3, 6); ctx.fillRect(5, 0, 3, 5); ctx.fillStyle = '#7a5a00'; circle(ctx, -6, 0, 3); }
  else if (k.type === 'chest' || k.type === 'bosschest') { const s = k.type === 'bosschest' ? 1.5 : 1; ctx.scale(s, s); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-15, -8, 34, 24); ctx.fillStyle = k.type === 'bosschest' ? '#5a1a6a' : '#8a5a2a'; ctx.fillRect(-17, -11, 34, 24); ctx.fillStyle = k.type === 'bosschest' ? '#3a0a4a' : '#6a4220'; ctx.fillRect(-17, -11, 34, 8); ctx.fillStyle = '#ffcc33'; ctx.fillRect(-17, -4, 34, 3); ctx.fillRect(-3, -6, 6, 9); }
  else if (k.type === 'supply') { ctx.fillStyle = '#3a6a2a'; ctx.fillRect(-18, -18, 36, 36); ctx.strokeStyle = '#2a4a1a'; ctx.lineWidth = 3; ctx.strokeRect(-18, -18, 36, 36); ctx.beginPath(); ctx.moveTo(-18, -18); ctx.lineTo(18, 18); ctx.moveTo(18, -18); ctx.lineTo(-18, 18); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = 'bold 14px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText('✚', 0, 5); }
  else if (k.type === 'legend') { ctx.rotate(G.time); ctx.strokeStyle = '#e0a0ff'; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(22, 0); ctx.stroke(); } ctx.rotate(-G.time); ctx.fillStyle = '#fff'; ctx.font = 'bold 22px Segoe UI'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('★', 0, 1); ctx.textBaseline = 'alphabetic'; }
  else { ctx.fillStyle = '#4c5a2a'; rr(ctx, -14, -10, 28, 20, 3); ctx.fill(); ctx.fillStyle = '#e0b040'; for (let i = 0; i < 4; i++) ctx.fillRect(-10 + i * 6, -6, 4, 12); }
  ctx.restore();
}
function drawGroundStuff() { // cosas en el suelo: trampas, zonas, avisos de ataque
  for (const h of G.hazards) {
    if (h.kind === 'elec') { ctx.fillStyle = h.on ? 'rgba(80,160,255,.45)' : 'rgba(40,60,90,.45)'; circle(ctx, h.x, h.y, h.r); if (h.on) { ctx.strokeStyle = 'rgba(200,240,255,.9)'; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { ctx.beginPath(); let x = h.x + rand(-h.r, h.r) * .6, y = h.y + rand(-h.r, h.r) * .6; ctx.moveTo(x, y); for (let k = 0; k < 4; k++) { x += rand(-12, 12); y += rand(-12, 12); ctx.lineTo(x, y); } ctx.stroke(); } } ctx.fillStyle = '#ffd030'; ctx.font = 'bold 14px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText('⚡', h.x, h.y + 5); }
    else { ctx.fillStyle = '#3a3a3a'; ctx.fillRect(h.x - 22, h.y - 22, 44, 44); ctx.strokeStyle = '#222'; ctx.lineWidth = 3; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(h.x - 20, h.y + i * 12); ctx.lineTo(h.x + 20, h.y + i * 12); ctx.stroke(); } if (h.on) { ctx.fillStyle = 'rgba(255,120,30,.35)'; circle(ctx, h.x, h.y, h.r + 6); } else if (((G.time + h.ph) % 5) > 4.2) { ctx.fillStyle = 'rgba(255,60,30,.25)'; circle(ctx, h.x, h.y, h.r); } }
  }
  for (const b of G.blastDoors) if (b.open && b.t < 1.5 && Math.floor(G.time * 6) % 2) { ctx.fillStyle = 'rgba(255,60,30,.4)'; ctx.fillRect(b.tx * T, b.ty * T, T, T); }
  for (const zn of G.zones) {
    const a = Math.min(1, zn.t / 1.2);
    if (zn.kind === 'fire') { ctx.fillStyle = `rgba(255,100,20,${.25 * a + Math.random() * .08})`; circle(ctx, zn.x, zn.y, zn.r); ctx.fillStyle = `rgba(30,15,5,${.3 * a})`; circle(ctx, zn.x, zn.y, zn.r * .7); }
  }
  for (const mk of G.marks) { const k = 1 - mk.t / mk.max; ctx.fillStyle = `rgba(255,30,20,${.12 + k * .3})`; circle(ctx, mk.x, mk.y, mk.r * k); ctx.strokeStyle = `rgba(255,60,40,${.6 + .4 * Math.sin(G.time * 20)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mk.x, mk.y, mk.r, 0, TAU); ctx.stroke(); }
  for (const l of G.lamps) { ctx.fillStyle = 'rgba(0,0,0,.35)'; circle(ctx, l.x + 4, l.y + 4, 9); ctx.fillStyle = '#4a4a50'; circle(ctx, l.x, l.y, 9); ctx.fillStyle = l.on ? '#fff6b0' : '#5a5a40'; circle(ctx, l.x, l.y, 5); if (!l.on) { ctx.font = '13px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText('💡', l.x, l.y - 14); } }
  if (G.lever) { const l = G.lever; ctx.fillStyle = '#4a4a50'; ctx.fillRect(l.x - 12, l.y - 8, 24, 16); ctx.strokeStyle = l.pulled ? '#40c040' : '#e04040'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(l.x + (l.pulled ? 12 : -12), l.y - 16); ctx.stroke(); ctx.fillStyle = l.pulled ? '#40c040' : '#e04040'; circle(ctx, l.x + (l.pulled ? 12 : -12), l.y - 16, 4); if (!l.pulled) { ctx.font = '12px Segoe UI'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('⛓ palanca', l.x, l.y + 22); } }
}
function drawWorldObjects() {
  for (const b of G.barrels) { ctx.fillStyle = 'rgba(0,0,0,.35)'; circle(ctx, b.x + 4, b.y + 4, b.r); ctx.fillStyle = '#b02a1a'; circle(ctx, b.x, b.y, b.r); ctx.strokeStyle = '#701a10'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * .65, 0, TAU); ctx.stroke(); ctx.fillStyle = '#ffd030'; ctx.font = 'bold 12px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText('⚠', b.x, b.y + 4); }
  for (const pr of G.props) {
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(pr.x - pr.r + 4, pr.y - pr.r + 4, pr.r * 2, pr.r * 2);
    if (pr.kind === 'crate') { ctx.fillStyle = '#9a6a36'; ctx.fillRect(pr.x - pr.r, pr.y - pr.r, pr.r * 2, pr.r * 2); ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 3; ctx.strokeRect(pr.x - pr.r + 1.5, pr.y - pr.r + 1.5, pr.r * 2 - 3, pr.r * 2 - 3); ctx.beginPath(); ctx.moveTo(pr.x - pr.r, pr.y - pr.r); ctx.lineTo(pr.x + pr.r, pr.y + pr.r); ctx.moveTo(pr.x + pr.r, pr.y - pr.r); ctx.lineTo(pr.x - pr.r, pr.y + pr.r); ctx.stroke(); }
    else { ctx.fillStyle = '#2a5a9a'; ctx.fillRect(pr.x - pr.r, pr.y - pr.r, pr.r * 2, pr.r * 2); ctx.fillStyle = 'rgba(200,230,255,.6)'; ctx.fillRect(pr.x - pr.r + 4, pr.y - pr.r + 4, pr.r * 1.2, pr.r * 1.3); ctx.fillStyle = ['#f44', '#4f4', '#ff4'][Math.floor(G.time * 2) % 3]; circle(ctx, pr.x + pr.r * .6, pr.y - pr.r * .5, 2.5); }
  }
  for (const m of G.mines) { ctx.fillStyle = '#3a3a2a'; circle(ctx, m.x, m.y, 9); ctx.fillStyle = m.arm <= 0 && Math.floor(G.time * 3) % 2 ? '#ff3020' : '#602010'; circle(ctx, m.x, m.y, 3); }
  for (const b of G.barricades) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ctx.fillStyle = 'rgba(0,0,0,.3)'; circle(ctx, b.x + Math.cos(a) * 13 + 3, b.y + Math.sin(a) * 13 + 3, 10); ctx.fillStyle = '#a89366'; circle(ctx, b.x + Math.cos(a) * 13, b.y + Math.sin(a) * 13, 10); } ctx.fillStyle = '#8a7a50'; circle(ctx, b.x, b.y, 11); if (b.hp < b.maxHp) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(b.x - 18, b.y - 32, 36, 4); ctx.fillStyle = '#d0b060'; ctx.fillRect(b.x - 18, b.y - 32, 36 * b.hp / b.maxHp, 4); } }
  for (const t of G.turrets) { ctx.fillStyle = 'rgba(0,0,0,.35)'; circle(ctx, t.x + 3, t.y + 3, t.r); ctx.fillStyle = '#555c62'; circle(ctx, t.x, t.y, t.r); ctx.save(); ctx.translate(t.x, t.y); ctx.rotate(t.angle); ctx.fillStyle = '#2a2e32'; ctx.fillRect(0, -4, 24, 8); ctx.restore(); ctx.fillStyle = '#7fd0ff'; circle(ctx, t.x, t.y, 5); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(t.x - 16, t.y - 26, 32, 3); ctx.fillStyle = '#7fd0ff'; ctx.fillRect(t.x - 16, t.y - 26, 32 * t.life / t.maxLife, 3); }
  for (const s of G.survivors) if (!s.rescued) {
    ctx.fillStyle = 'rgba(155,209,75,.25)'; circle(ctx, s.x, s.y, 26 + Math.sin(s.t * 5) * 4);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; circle(ctx, s.x + 3, s.y + 3, 13); ctx.fillStyle = '#d9a77a'; circle(ctx, s.x - 12, s.y - 6 + Math.sin(s.t * 8) * 3, 4); circle(ctx, s.x + 12, s.y - 6 - Math.sin(s.t * 8) * 3, 4);
    ctx.fillStyle = '#c8b040'; circle(ctx, s.x, s.y, 13); ctx.fillStyle = '#5a3a20'; circle(ctx, s.x, s.y, 8);
    ctx.fillStyle = '#ffd34d'; ctx.font = 'bold 18px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText('!', s.x, s.y - 20 + Math.sin(s.t * 4) * 3);
  }
  if (G.gen) { const g = G.gen; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(g.x - 20, g.y - 16, 46, 38); ctx.fillStyle = '#c8a020'; ctx.fillRect(g.x - 24, g.y - 20, 48, 40); ctx.fillStyle = '#2a2a2a'; ctx.fillRect(g.x - 18, g.y - 14, 36, 10); ctx.fillStyle = '#fff'; ctx.font = 'bold 18px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText('⚡', g.x, g.y + 14); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(g.x - 28, g.y - 32, 56, 6); ctx.fillStyle = g.hp > g.maxHp * .3 ? '#ffd34d' : '#e33'; ctx.fillRect(g.x - 28, g.y - 32, 56 * Math.max(0, g.hp) / g.maxHp, 6); }
  if (G.heli) {
    const h = G.heli; ctx.strokeStyle = 'rgba(255,220,60,.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(h.x, h.y, 60, 0, TAU); ctx.stroke(); ctx.fillStyle = 'rgba(255,220,60,.8)'; ctx.font = 'bold 40px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText('H', h.x, h.y + 14);
    ctx.save(); ctx.translate(h.x, h.y - 6); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(8, 10, 34, 18, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#3a5a3a'; ctx.beginPath(); ctx.ellipse(0, 0, 32, 16, 0, 0, TAU); ctx.fill(); ctx.fillRect(-60, -4, 34, 8); ctx.fillStyle = '#9ac'; ctx.beginPath(); ctx.ellipse(18, 0, 10, 10, 0, 0, TAU); ctx.fill();
    ctx.rotate(h.t * 25); ctx.fillStyle = 'rgba(30,30,30,.7)'; ctx.fillRect(-60, -3, 120, 6); ctx.fillRect(-3, -60, 6, 120); ctx.restore();
  }
}
function drawAirStuff() { // humo y suministros cayendo (encima de todo)
  for (const zn of G.zones) if (zn.kind === 'smoke') { const a = Math.min(1, zn.t / 1.5); for (let i = 0; i < 9; i++) { const ang = i / 9 * TAU + G.time * .2, d = zn.r * .55; ctx.fillStyle = `rgba(170,175,180,${.35 * a})`; circle(ctx, zn.x + Math.cos(ang) * d, zn.y + Math.sin(ang) * d, zn.r * .55); } }
  for (const d of G.drops) { const k = d.t / d.max; ctx.fillStyle = 'rgba(0,0,0,.35)'; circle(ctx, d.x, d.y, 22 * (1 - k * .6)); ctx.save(); ctx.translate(d.x, d.y - k * 220); ctx.strokeStyle = '#ddd'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-14, -12); ctx.lineTo(-26, -46); ctx.moveTo(14, -12); ctx.lineTo(26, -46); ctx.stroke(); ctx.fillStyle = '#e8e8e8'; ctx.beginPath(); ctx.ellipse(0, -50, 34, 14, 0, Math.PI, TAU); ctx.fill(); ctx.fillStyle = '#3a6a2a'; ctx.fillRect(-15, -15, 30, 30); ctx.restore(); }
}
function drawTargetMark(z) {
  const r = z.r + 8, a = G.time * 3, k = 7;
  ctx.save(); ctx.translate(z.x, z.y - (z.air || 0) * 60); ctx.rotate(a); ctx.strokeStyle = 'rgba(255,60,60,.9)'; ctx.lineWidth = 2.5;
  for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(r - k, -r); ctx.lineTo(r, -r); ctx.lineTo(r, -r + k); ctx.stroke(); }
  ctx.restore();
}

/* ---------- luz, clima y HUD ---------- */
function curDark() {
  if (!G.theme) return 0; let d = G.theme.dark;
  if (G.L && G.L.daynight) { const k = clamp(G.time / 150, 0, 1); d = d * .4 + (Math.min(.88, d + .35) - d * .4) * k; }
  if (G.L && G.L.weather === 'storm') d = Math.min(.9, d + .12);
  if (G.lightning > 0) d *= .15;
  return d;
}
function drawDarkness(dark, sx, sy, angle) {
  if (dark <= 0) return;
  if (lc.width !== VW || lc.height !== VH) { lc.width = VW; lc.height = VH; }
  lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, VW, VH);
  lg.fillStyle = `rgba(0,0,10,${dark})`; lg.fillRect(0, 0, VW, VH);
  if (sx !== undefined) {
    lg.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a) => { const gr = lg.createRadialGradient(x, y, 5, x, y, r); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); lg.fillStyle = gr; lg.beginPath(); lg.arc(x, y, r, 0, TAU); lg.fill(); };
    hole(sx, sy, 180 * Z, 1);
    const R2 = 580 * Z, gr = lg.createRadialGradient(sx, sy, 20, sx, sy, R2); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.65, 'rgba(0,0,0,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    lg.fillStyle = gr; lg.beginPath(); lg.moveTo(sx, sy); lg.arc(sx, sy, R2, angle - (G.driving ? .35 : .45), angle + (G.driving ? .35 : .45)); lg.closePath(); lg.fill();
    if (G.lightFlash > 0) hole(sx, sy, 450 * Z, .9);
    for (const l of G.lamps) if (l.on) hole((l.x - G.cam.x) * Z, (l.y - G.cam.y) * Z, 270 * Z, 1);
    for (const q of G.particles) if (q.glow) hole((q.x - G.cam.x) * Z, (q.y - G.cam.y) * Z, 30 * Z, .25);
    for (const zn of G.zones) if (zn.kind === 'fire') hole((zn.x - G.cam.x) * Z, (zn.y - G.cam.y) * Z, zn.r * 1.6 * Z, .7);
    lg.globalCompositeOperation = 'source-over';
  }
  ctx.drawImage(lc, 0, 0);
}
function drawWeather(sx, sy) {
  const w = G.L && G.L.weather; if (!w) return;
  if (w === 'fog') { const gr = ctx.createRadialGradient(sx, sy, 120 * Z, sx, sy, Math.max(VW, VH) * .6); gr.addColorStop(0, 'rgba(190,200,205,0)'); gr.addColorStop(1, 'rgba(190,200,205,.62)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH); }
  if (w === 'rain' || w === 'storm') { ctx.strokeStyle = 'rgba(170,190,230,.45)'; ctx.lineWidth = 1.2; ctx.beginPath(); const t = G.time; for (const d of G.rain) { const x = ((d.x * VW + t * 160 * d.s) % (VW + 40)) - 20, y = ((d.y * VH + t * 900 * d.s) % (VH + 40)) - 20; ctx.moveTo(x, y); ctx.lineTo(x - 5, y - 16); } ctx.stroke(); }
  if (G.lightning > 0) { ctx.fillStyle = `rgba(230,235,255,${G.lightning * 1.6})`; ctx.fillRect(0, 0, VW, VH); }
}
function bar(x, y, w, h, frac, col, label) {
  ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4); ctx.fillStyle = '#300'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = col; ctx.fillRect(x, y, w * clamp(frac, 0, 1), h);
  if (label) { ctx.fillStyle = '#fff'; ctx.font = `bold ${h >= 18 ? 14 : 11}px Segoe UI, Arial`; ctx.textAlign = 'left'; ctx.fillText(label, x + 6, y + h - (h >= 18 ? 5 : 2)); }
}
function objectiveText() {
  const L = G.L;
  if (G.mode === 'survival') return G.phase === 'break' ? 'Siguiente oleada en ' + Math.ceil(G.breakT) + ' s' : (G.boss ? '¡Derrota a ' + G.boss.t.name + '!' : 'Zombis restantes: ' + (G.waveLeft + G.zombies.length));
  if (G.phase === 'loot') return '💰 Recoge el botín: ' + Math.ceil(G.lootT) + ' s';
  if (G.phase === 'boss') return G.boss ? '¡Derrota a ' + G.boss.t.name + '!' : '¡Jefe derrotado!';
  if (G.phase === 'escape') return '🚁 ¡Corre al helicóptero!';
  if (L.mission === 'rescue') return '🙋 Rescata sobrevivientes: ' + G.rescued + ' / ' + L.rescue;
  if (L.mission === 'defend') { const s = Math.ceil(G.defT); return '⚡ Defiende el generador: ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  return 'Zombis antes del jefe: ' + Math.max(0, L.goal - G.kills);
}
function drawArrow(tx, ty, col, small) {
  const sx = (tx - G.cam.x) * Z, sy = (ty - G.cam.y) * Z, m = small ? 40 : 60;
  if (sx > m && sx < VW - m && sy > m && sy < VH - m) return;
  const cx = VW / 2, cy = VH / 2, a = Math.atan2(sy - cy, sx - cx), k = Math.min((VW / 2 - m) / Math.abs(Math.cos(a) || 1e-3), (VH / 2 - m) / Math.abs(Math.sin(a) || 1e-3));
  ctx.save(); ctx.translate(cx + Math.cos(a) * k, cy + Math.sin(a) * k); ctx.rotate(a); if (small) ctx.scale(.55, .55);
  ctx.fillStyle = col; ctx.globalAlpha = small ? .75 : .7 + Math.sin(G.time * 6) * .3; ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-10, -12); ctx.lineTo(-4, 0); ctx.lineTo(-10, 12); ctx.closePath(); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
}
function drawHUD() {
  const p = G.p, L = G.L, w = WEAPONS[p.wi], a = p.ammo[p.wi], dv = G.driving;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(0, 0, VW, 4); ctx.fillStyle = '#7fd0ff'; ctx.fillRect(0, 0, VW * save.xp / xpNeed(save.xpLevel), 4);
  const hw = TOUCH ? 180 : 260, showArmor = p.maxArmor > 0 || p.armor > 0;
  let y = TOUCH ? 12 : VH - (showArmor ? 92 : 64);
  bar(20, y, hw, TOUCH ? 18 : 22, p.hp / p.maxHp, p.hp > p.maxHp * .3 ? '#3fbf3f' : '#e03030', 'VIDA ' + Math.ceil(p.hp)); y += TOUCH ? 24 : 28;
  if (showArmor) { bar(20, y, hw, 12, p.armor / Math.max(p.maxArmor, 50), '#5a9ae0', 'ARMADURA ' + Math.ceil(p.armor)); y += 18; }
  bar(20, y, hw, 8, p.stamina, p.adrenT > 0 ? '#ffd400' : '#3fa0e0'); y += 14;
  ctx.textAlign = 'left'; ctx.font = 'bold 12px Segoe UI, Arial';
  const runCol = p.adrenT > 0 ? '#ffd400' : p.running ? '#7fd0ff' : '#aaa', runTxt = p.adrenT > 0 ? '⚡ ADRENALINA ' + Math.ceil(p.adrenT) + 's' : p.running ? '» CORRIENDO' : 'Caminando (Shift: correr)';
  const gk = GRENADES[G.gsel];
  if (!TOUCH) {
    ctx.fillStyle = runCol; ctx.fillText(runTxt, 20 + hw + 10, y - 6);
    ctx.fillStyle = '#ddd'; ctx.font = '13px Segoe UI, Arial';
    ctx.fillText(`[Q]🩹${save.medkit}  [E]⚡${save.adren}  [G]${GRENADE_ICON[gk]}${save[gk]} [B]⟳  [V]🔪  [C]🗼${save.turrets}  [X]💥${save.mines}  [Z]🧱${save.barricades}` + (G.keys ? `  🔑${G.keys}` : ''), 20, VH - (showArmor ? 100 : 72));
  }
  const ty0 = TOUCH ? y + 14 : 32;
  ctx.fillStyle = '#ddd'; ctx.font = '16px Segoe UI, Arial'; ctx.fillText('Puntos: ' + G.score, 20, ty0);
  ctx.fillStyle = '#ffd34d'; ctx.font = 'bold 16px Segoe UI, Arial'; ctx.fillText('🪙 ' + save.coins, 140, ty0);
  ctx.fillStyle = '#7fd0ff'; ctx.font = 'bold 13px Segoe UI, Arial'; ctx.fillText('Nv ' + save.xpLevel, TOUCH ? 215 : 230, ty0);
  if (G.threat > 1.01) { ctx.fillStyle = '#ff7070'; ctx.fillText('☠×' + G.threat.toFixed(2), TOUCH ? 255 : 275, ty0); }
  ctx.fillStyle = settings.autoAim ? '#9bd14b' : '#888'; ctx.font = '13px Segoe UI, Arial'; ctx.fillText('Autoapuntado: ' + (settings.autoAim ? 'SÍ' : 'NO') + (TOUCH ? '' : ' (T)'), 20, ty0 + 18);
  let ly = ty0 + 36;
  if (TOUCH && G.keys) { ctx.fillStyle = '#ffd34d'; ctx.fillText('🔑 ' + G.keys, 20, ly); ly += 16; }
  if (TOUCH && p.adrenT > 0) { ctx.fillStyle = runCol; ctx.font = 'bold 12px Segoe UI, Arial'; ctx.fillText(runTxt, 20, ly); ly += 16; }
  if (G.pHidden) { ctx.fillStyle = '#c8c8d0'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('💨 Oculto en el humo', 20, ly); ly += 16; }
  if (Sfx.muted) { ctx.fillStyle = '#ff8080'; ctx.font = '13px Segoe UI, Arial'; ctx.fillText('🔇 Sonido apagado (M)', 20, ly); ly += 16; }
  const team = G.allies.filter(x => x.kind === 'human' || x.kind === 'dog');
  if (team.length) {
    ctx.font = '12px Segoe UI, Arial';
    team.forEach((al, i) => { ctx.fillStyle = al.down ? '#f66' : '#9f9'; ctx.fillText(`${al.name}: ${al.down ? 'caído' : Math.ceil(al.hp)}`, TOUCH ? 135 + (i % 3) * 62 : 20, TOUCH ? ty0 + 18 + Math.floor(i / 3) * 14 : 70 + i * 16); });
    if (!TOUCH) { ctx.fillStyle = '#7fd0ff'; ctx.fillText('[O] Orden: ' + { follow: 'Síganme', hold: 'Quietos', attack: 'Ataquen' }[G.order], 20, 70 + team.length * 16); }
  }
  // arma / vehículo
  const BL = btnLayout(), ay = TOUCH ? Math.min(BL.swap.y, BL.run.y) - BL.swap.r - 14 : VH - 30;
  if (dv) {
    ctx.textAlign = 'right'; ctx.fillStyle = '#fff'; ctx.font = 'bold 20px Segoe UI'; ctx.fillText(dv.kind === 'car' ? '🚗 AUTO' : '🏍 MOTO', VW - 24, ay - 34);
    bar(VW - 204, ay - 26, 180, 10, dv.hp / dv.maxHp, '#4fdf6f', 'RESISTENCIA'); bar(VW - 204, ay - 10, 180, 10, dv.gas / dv.maxGas, '#ffb030', 'GASOLINA');
  } else {
    ctx.textAlign = 'right'; ctx.fillStyle = '#fff'; ctx.font = `bold ${TOUCH ? 26 : 34}px Segoe UI, Arial`; ctx.fillText(a.mag + ' / ' + (a.reserve === Infinity ? '∞' : a.reserve), VW - 24, ay);
    ctx.font = '16px Segoe UI, Arial'; ctx.fillStyle = w.legend ? '#d080ff' : '#ccc'; ctx.fillText(w.name, VW - 24, ay - (TOUCH ? 30 : 40));
    const msg = p.reloading > 0 ? ['RECARGANDO...', '#ffd34d'] : (a.mag === 0 && a.reserve <= 0) ? ['SIN BALAS - cambia de arma', '#ff5050'] : null;
    if (msg) { ctx.fillStyle = msg[1]; ctx.font = 'bold 18px Segoe UI, Arial'; if (TOUCH) { ctx.textAlign = 'center'; ctx.fillText(msg[0], VW / 2, VH - 18); } else ctx.fillText(msg[0], VW - 24, ay - 62); }
    if (p.reloading > 0 && !TOUCH) bar(VW - 184, VH - 20, 160, 6, 1 - p.reloading / (p.reloadMax || 1), '#ffd34d');
    if (!TOUCH) { const own = save.owned.slice().sort((x, y2) => x - y2); own.forEach((wi, k) => { const x = VW - 24 - (own.length - k) * 46, yy = VH - 150; ctx.fillStyle = wi === p.wi ? 'rgba(155,209,75,.85)' : WEAPONS[wi].legend ? 'rgba(120,40,160,.7)' : 'rgba(0,0,0,.55)'; ctx.fillRect(x, yy, 40, 36); ctx.fillStyle = '#fff'; ctx.font = 'bold 16px Segoe UI, Arial'; ctx.textAlign = 'center'; ctx.fillText(String(wi + 1), x + 20, yy + 24); }); }
  }
  // título y objetivo
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = 'bold 20px Segoe UI, Arial';
  const icon = (L.weather === 'rain' ? '🌧 ' : L.weather === 'storm' ? '⛈ ' : L.weather === 'fog' ? '🌫 ' : '') + (L.daynight ? (G.time > 100 ? '🌙 ' : '☀ ') : '');
  ctx.fillText(icon + (G.mode === 'survival' ? 'Supervivencia · Oleada ' + G.wave : 'Nivel ' + (G.level + 1) + ' - ' + G.theme.name), VW / 2, 32);
  ctx.font = '17px Segoe UI, Arial'; ctx.fillStyle = '#ffd34d'; ctx.fillText(objectiveText(), VW / 2, 56);
  if (G.boss) { const bw = Math.max(200, Math.min(600, VW - 2 * (G.mini.width * (TOUCH ? .7 : 1) + 40))); bar(VW / 2 - bw / 2, 70, bw, 18, G.boss.hp / G.boss.maxHp, G.boss.enraged ? '#e03030' : '#a040c0', G.boss.t.name.toUpperCase() + (G.boss.enraged ? ' · FURIOSO' : '')); }
  if (G.phase === 'loot' && !TOUCH) { ctx.font = 'bold 14px Segoe UI'; ctx.fillStyle = '#9bd14b'; ctx.fillText('Presiona Enter para terminar el nivel', VW / 2, 78); }
  // avisos
  G.toasts.forEach((t, i) => {
    const yy = (G.boss ? 110 : G.phase === 'loot' ? 120 : 84) + i * 44, al = Math.min(1, t.t);
    ctx.globalAlpha = al; ctx.font = '12px Segoe UI, Arial'; const tw = Math.max(260, ctx.measureText(t.sub).width + 40); ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillRect(VW / 2 - tw / 2, yy - 4, tw, 40);
    ctx.fillStyle = t.col; ctx.font = 'bold 15px Segoe UI, Arial'; ctx.textAlign = 'center'; ctx.fillText(t.title, VW / 2, yy + 13);
    ctx.fillStyle = '#ddd'; ctx.font = '12px Segoe UI, Arial'; ctx.fillText(t.sub, VW / 2, yy + 30); ctx.globalAlpha = 1;
  });
  let hint = G.hint && G.hint.text;
  if (!hint && !TOUCH) { const ht = healTarget(); if (dv) hint = 'F: bajar del vehículo'; else if (ht && save.medkit > 0) hint = (ht.down ? 'H: revivir a ' : 'H: curar a ') + ht.name + ' (usa 🩹)'; else if (nearVehicle()) hint = 'F: subir al vehículo'; }
  if (hint) { ctx.font = 'bold 14px Segoe UI'; const tw = ctx.measureText(hint).width + 30; ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(VW / 2 - tw / 2, VH - 140, tw, 30); ctx.fillStyle = '#ffd34d'; ctx.textAlign = 'center'; ctx.fillText(hint, VW / 2, VH - 120); }
  // flechas: objetivos, búho (zombis fuera de pantalla) y gata (llaves)
  for (const s of G.survivors) if (!s.rescued) drawArrow(s.x, s.y, '#9bd14b');
  if (G.heli) drawArrow(G.heli.x, G.heli.y, '#ffd34d');
  if (G.gen && G.phase === 'mission') drawArrow(G.gen.x, G.gen.y, '#ffb030');
  if (G.allies.some(x => x.kind === 'owl')) { let n = 0; for (const z of G.zombies) { if (n > 12) break; if (Math.hypot(z.x - p.x, z.y - p.y) < 900) { drawArrow(z.x, z.y, z.golden ? '#ffd34d' : z.type === 'boss' ? '#d050ff' : '#ff4040', true); n++; } } }
  if (G.allies.some(x => x.kind === 'cat')) { let best = null, bd = 1e9; for (const k of G.pickups) if (k.type === 'key' || k.type === 'chest') { const d = Math.hypot(k.x - p.x, k.y - p.y); if (d < bd) { bd = d; best = k; } } if (best) drawArrow(best.x, best.y, '#ff80c0'); }
  // minimapa
  const mm = G.mini, ms = TOUCH ? .7 : 1, mmw = mm.width * ms, mmh = mm.height * ms, mx = VW - mmw - 16, my = 16, s = mmw / G.map.w / T;
  ctx.globalAlpha = .85; ctx.drawImage(mm, mx, my, mmw, mmh); ctx.globalAlpha = 1; ctx.strokeStyle = '#5f8a2e'; ctx.lineWidth = 2; ctx.strokeRect(mx, my, mmw, mmh);
  for (const z of G.zombies) { ctx.fillStyle = z.type === 'boss' ? '#d050ff' : z.golden ? '#ffd34d' : '#ff3030'; const sz = z.type === 'boss' ? 6 : 3; ctx.fillRect(mx + z.x * s - sz / 2, my + z.y * s - sz / 2, sz, sz); }
  for (const k of G.pickups) if (k.type !== 'coin') { ctx.fillStyle = k.type === 'health' ? '#fff' : ['key', 'chest', 'bosschest'].includes(k.type) ? '#ffcc33' : k.type === 'legend' ? '#d080ff' : k.type === 'supply' ? '#60ff60' : '#ffd34d'; ctx.fillRect(mx + k.x * s - 1, my + k.y * s - 1, 3, 3); }
  for (const v of G.vehicles) { ctx.fillStyle = '#7fd0ff'; ctx.fillRect(mx + v.x * s - 2, my + v.y * s - 2, 4, 4); }
  if (G.lever && !G.lever.pulled) { ctx.fillStyle = '#e04040'; ctx.fillRect(mx + G.lever.x * s - 2, my + G.lever.y * s - 2, 4, 4); }
  for (const sv of G.survivors) if (!sv.rescued) { ctx.fillStyle = '#9bd14b'; ctx.fillRect(mx + sv.x * s - 2, my + sv.y * s - 2, 5, 5); }
  if (G.heli) { ctx.fillStyle = '#ffd34d'; circle(ctx, mx + G.heli.x * s, my + G.heli.y * s, 4); }
  if (G.gen) { ctx.fillStyle = '#ffb030'; ctx.fillRect(mx + G.gen.x * s - 3, my + G.gen.y * s - 3, 6, 6); }
  for (const al of G.allies) if (!al.down) { ctx.fillStyle = '#60c0ff'; circle(ctx, mx + al.x * s, my + al.y * s, 2); }
  ctx.fillStyle = '#40ff60'; circle(ctx, mx + p.x * s, my + p.y * s, 3);
  // títulos grandes
  const big = (title, sub, sub2, alpha, col) => {
    ctx.globalAlpha = alpha; ctx.textAlign = 'center';
    ctx.fillStyle = col; ctx.font = `bold ${TOUCH ? 38 : 52}px Segoe UI, Arial`; ctx.fillText(title, VW / 2, VH / 2 - 50);
    ctx.fillStyle = '#fff'; ctx.font = `bold ${TOUCH ? 22 : 30}px Segoe UI, Arial`; ctx.fillText(sub, VW / 2, VH / 2 - 12);
    if (sub2) { ctx.font = '18px Segoe UI, Arial'; ctx.fillStyle = '#ccc'; ctx.fillText(sub2, VW / 2, VH / 2 + 18); }
    ctx.globalAlpha = 1;
  };
  if (G.intro > 0 && G.mode === 'campaign') {
    const goal = L.mission === 'rescue' ? `Rescata a ${L.rescue} sobrevivientes` : L.mission === 'defend' ? `Defiende el generador ${L.defend} segundos` : `Elimina ${L.goal} zombis`;
    big('NIVEL ' + (G.level + 1), L.title, goal + ' y vence al jefe: ' + BOSSES[L.boss].name, Math.min(1, G.intro), '#9bd14b');
  } else if (G.banner) big(G.banner.title, G.banner.sub, null, Math.min(1, G.banner.t), '#e04040');
}
function drawCrosshair() {
  if (G.driving) return;
  const x = mouse.x, y = mouse.y, p = G.p, w = WEAPONS[p.wi], gap = 6 + w.spread * 60 + (p.cool > 0 ? 4 : 0);
  ctx.strokeStyle = p.reloading > 0 ? '#ffd34d' : '#fff'; ctx.lineWidth = 2; ctx.beginPath();
  ctx.moveTo(x - gap - 8, y); ctx.lineTo(x - gap, y); ctx.moveTo(x + gap, y); ctx.lineTo(x + gap + 8, y);
  ctx.moveTo(x, y - gap - 8); ctx.lineTo(x, y - gap); ctx.moveTo(x, y + gap); ctx.lineTo(x, y + gap + 8);
  ctx.stroke(); ctx.fillStyle = '#ff4040'; ctx.fillRect(x - 1, y - 1, 2, 2);
}
function render() {
  if (!VW || !VH) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH);
  if (!G.map) return;
  const shx = (Math.random() - .5) * G.shake, shy = (Math.random() - .5) * G.shake, cx = Math.round(G.cam.x + shx), cy = Math.round(G.cam.y + shy);
  ctx.save(); ctx.scale(Z, Z); ctx.translate(-cx, -cy);
  const sx = Math.max(0, cx), sy = Math.max(0, cy), sw = Math.min(Math.ceil(VW / Z) + 2, G.map.pw - sx), sh = Math.min(Math.ceil(VH / Z) + 2, G.map.ph - sy);
  if (sw > 0 && sh > 0) { ctx.drawImage(G.mapCanvas, sx, sy, sw, sh, sx, sy, sw, sh); ctx.drawImage(G.decal, sx, sy, sw, sh, sx, sy, sw, sh); }
  for (const pu of G.puddles) { const al = Math.min(1, pu.life / 1.2); ctx.fillStyle = `rgba(130,200,30,${.4 * al})`; circle(ctx, pu.x, pu.y, pu.r); ctx.fillStyle = `rgba(190,240,60,${.5 * al})`; for (let i = 0; i < 3; i++) { const a = G.time * 2 + i * 2.1, rr2 = pu.r * .5; circle(ctx, pu.x + Math.cos(a) * rr2, pu.y + Math.sin(a * 1.3) * rr2, 3 + Math.sin(G.time * 5 + i) * 2); } }
  drawGroundStuff();
  for (const k of G.pickups) drawPickup(k);
  drawWorldObjects();
  for (const q of G.particles) { ctx.globalAlpha = q.shell ? 1 : clamp(q.life / q.max * 1.5, 0, 1); ctx.fillStyle = q.color; if (q.ring) { ctx.strokeStyle = q.color; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(q.x, q.y, (q.rr || 350) * (1 - q.life / q.max), 0, TAU); ctx.stroke(); } else if (q.shell) ctx.fillRect(q.x, q.y, 4, 2); else circle(ctx, q.x, q.y, q.size); }
  ctx.globalAlpha = 1;
  for (const v of G.vehicles) drawVehicle(v);
  for (const z of G.zombies) if (!z.t.fly) drawZombie(z);
  if (G.target && G.state === 'play') drawTargetMark(G.target);
  for (const al of G.allies) if (al.kind !== 'owl') drawAlly(al);
  if (G.p && G.state !== 'menu' && !G.driving) drawPlayer();
  ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = 2.5; ctx.beginPath(); for (const b of G.bullets) if (b.kind === 'bullet') { ctx.moveTo(b.px, b.py); ctx.lineTo(b.x, b.y); } ctx.stroke();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(90,230,255,.9)'; ctx.lineWidth = 5; ctx.beginPath(); for (const b of G.bullets) if (b.kind === 'laser') { ctx.moveTo(b.px - b.vx * .02, b.py - b.vy * .02); ctx.lineTo(b.x, b.y); } ctx.stroke();
  for (const b of G.bullets) if (b.kind === 'flame') { const k = b.age / .4, r = 6 + k * 18; ctx.fillStyle = `rgba(255,${Math.round(200 - k * 150)},${Math.round(60 - k * 60)},${.55 * (1 - k * .7)})`; circle(ctx, b.x, b.y, r); }
  ctx.globalCompositeOperation = 'source-over';
  for (const b of G.bullets) {
    if (b.kind === 'grenade' || b.kind === 'hand') { const c = { gFire: '#a03010', gIce: '#3080c0', gSmoke: '#777' }[b.gtype] || '#2e3a1e'; ctx.fillStyle = c; circle(ctx, b.x, b.y, b.kind === 'hand' ? 7 : 6); ctx.fillStyle = Math.floor(b.life * 10) % 2 ? '#ff5030' : '#600'; circle(ctx, b.x, b.y, 2.5); }
    if (b.kind === 'bolt') { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx)); ctx.fillStyle = '#6a4a2a'; ctx.fillRect(-14, -1.5, 18, 3); ctx.fillStyle = '#ff6030'; circle(ctx, 4, 0, 3.5); ctx.restore(); }
  }
  for (const s of G.enemyShots) { const nv = s.nova; ctx.fillStyle = nv ? 'rgba(190,80,255,.35)' : 'rgba(150,210,40,.35)'; circle(ctx, s.x - s.vx * .03, s.y - s.vy * .03, 7); ctx.fillStyle = nv ? '#c060ff' : '#a6d83a'; circle(ctx, s.x, s.y, 8 + Math.sin(s.t * 20) * 1.5); ctx.fillStyle = nv ? '#f0c0ff' : '#d8ff70'; circle(ctx, s.x - 2, s.y - 2, 3); }
  for (const z of G.zombies) if (z.t.fly) drawCrow(z);
  for (const d of G.drones) drawDrone(d);
  for (const al of G.allies) if (al.kind === 'owl') drawAlly(al);
  drawAirStuff();
  ctx.restore();
  if (G.state === 'menu') { drawDarkness(.55); return; }
  const psx = (G.p.x - cx) * Z, psy = (G.p.y - cy) * Z;
  drawDarkness(curDark(), psx, psy, G.p.angle);
  drawWeather(psx, psy);
  if (G.flash > 0) { const gr = ctx.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * .25, VW / 2, VH / 2, Math.max(VW, VH) * .7); gr.addColorStop(0, 'rgba(255,0,0,0)'); gr.addColorStop(1, `rgba(200,0,0,${G.flash})`); ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH); }
  if (G.p.slowT > 0) { ctx.fillStyle = 'rgba(120,200,30,.12)'; ctx.fillRect(0, 0, VW, VH); }
  if (G.p.hp < G.p.maxHp * .3) { ctx.fillStyle = `rgba(120,0,0,${.12 + Math.sin(G.time * 6) * .06})`; ctx.fillRect(0, 0, VW, VH); }
  if (G.cine) {
    const c = G.cine, e = c.max - c.t, k = Math.min(1, e * 3, c.t * 3), bh = VH * .13 * k;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, bh); ctx.fillRect(0, VH - bh, VW, bh);
    if (c.slammed && e < 2.7) { ctx.fillStyle = `rgba(255,80,30,${(2.7 - e) * .5})`; ctx.fillRect(0, 0, VW, VH); }
    ctx.globalAlpha = k; ctx.textAlign = 'center';
    if (e > 1 && e < 2.2) { ctx.fillStyle = '#ff4030'; ctx.font = `bold ${TOUCH ? 40 : 60}px Segoe UI`; ctx.fillText('¡GRRRAAAH!', VW / 2 + rand(-4, 4), VH * .3 + rand(-4, 4)); }
    if (c.slammed && e < 3.2) { ctx.fillStyle = '#ffd030'; ctx.font = `bold ${TOUCH ? 26 : 34}px Segoe UI`; ctx.fillText('💥 ¡GOLPE CRÍTICO!', VW / 2, VH * .3); }
    ctx.fillStyle = '#e04040'; ctx.font = `bold ${TOUCH ? 22 : 28}px Segoe UI`; ctx.fillText(G.L.final && G.mode === 'campaign' ? '¡JEFE FINAL!' : '¡APARECIÓ EL JEFE!', VW / 2, VH - bh - 60);
    ctx.fillStyle = '#fff'; ctx.font = `bold ${TOUCH ? 34 : 48}px Segoe UI`; ctx.fillText(c.name.toUpperCase(), VW / 2, VH - bh - 18); ctx.globalAlpha = 1;
    return;
  }
  drawHUD();
  if (G.state === 'play') { if (TOUCH) drawTouch(); else drawCrosshair(); }
}

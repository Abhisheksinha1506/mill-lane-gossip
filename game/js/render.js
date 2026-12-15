'use strict';
/* Mill Lane Gossip renderer: a small town lane that changes with the season,
   above a notebook where each affair is written up. Reads the simulation
   state and draws it; it never changes the rules. */
const RENDER = (() => {
  const VW = 960, VH = 640;            // canvas size game.js starts with
  const SW = 1280, SH = 800;           // stage size
  const HORIZON = 360;                 // bottom of the town picture
  const { TAU, rnd } = FX;
  const INK = '#2b1d14';
  const SERIF = "Georgia,'Times New Roman',serif";
  const HAND = "'Trebuchet MS','Segoe UI',sans-serif";
  const SEASON = [
    { sky: ['#9fd8ff', '#d8f1ff'], hill: ['#8fd07a', '#6fb85c'], tree: ['#f8bbd0', '#ffd1e0', '#9ccc65'], ground: '#c9b59a', mote: '#ffd1e6', snow: false },
    { sky: ['#5fb6ff', '#bfe6ff'], hill: ['#6cbf4f', '#4f9e3b'], tree: ['#43a047', '#66bb6a', '#2e7d32'], ground: '#d2bc96', mote: '#fff59d', snow: false },
    { sky: ['#f6b26b', '#fde2c2'], hill: ['#c99a4a', '#a8772f'], tree: ['#ef6c00', '#ffb300', '#d84315'], ground: '#bfa27c', mote: '#ff8f00', snow: false },
    { sky: ['#8aa0c4', '#dfe8f5'], hill: ['#eef3fa', '#d3deec'], tree: ['#e3ecf7', '#ffffff', '#b0bccd'], ground: '#e6ecf3', mote: '#ffffff', snow: true },
  ];
  const look = { phase: '', season: -1, score: 0, karma: 0, task: -1, plot: -1, walkers: null };

  // ---------- town picture (cached per season and window size) ----------
  function house(g, x, w, h, wall, roof, n) {
    const y = HORIZON - 30;
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 6, y - h + 8, w, h);
    g.fillStyle = wall; g.fillRect(x, y - h, w, h);
    g.strokeStyle = INK; g.lineWidth = 2.5; g.strokeRect(x, y - h, w, h);
    g.fillStyle = roof; FX.poly(g, [x - 10, y - h, x + w / 2, y - h - w * 0.55, x + w + 10, y - h]); g.fill(); g.stroke();
    g.fillStyle = '#6d4c41'; g.fillRect(x + w * 0.68, y - h - w * 0.5, 12, 26); g.strokeRect(x + w * 0.68, y - h - w * 0.5, 12, 26);
    for (let r = 0; r < Math.floor(h / 48); r++) for (let c = 0; c < 2; c++) {
      const wx = x + 12 + c * (w - 44), wy = y - h + 14 + r * 46;
      g.fillStyle = rnd(n + r * 3 + c) < 0.5 ? '#ffe7a3' : '#a7c7e7'; g.fillRect(wx, wy, 20, 24); g.strokeRect(wx, wy, 20, 24);
      g.beginPath(); g.moveTo(wx + 10, wy); g.lineTo(wx + 10, wy + 24); g.moveTo(wx, wy + 12); g.lineTo(wx + 20, wy + 12); g.stroke();
    }
    g.fillStyle = '#7b4a2a'; g.fillRect(x + w / 2 - 11, y - 34, 22, 34); g.strokeRect(x + w / 2 - 11, y - 34, 22, 34);
  }
  function tree(g, x, y, s, col) {
    g.fillStyle = '#6d4c41'; g.fillRect(x - 5 * s, y - 40 * s, 10 * s, 40 * s);
    for (let i = 0; i < 5; i++) {
      const bx = x + (rnd(x + i) - 0.5) * 50 * s, by = y - 60 * s - rnd(x + i + 9) * 40 * s, r = (20 + rnd(x + i + 4) * 12) * s;
      g.fillStyle = col[i % 3]; FX.disc(g, bx, by, r); g.fill();
    }
  }
  function paintTown(g, z, v) {
    const se = SEASON[z];
    g.fillStyle = FX.fade(g, 0, v.y, 0, HORIZON, se.sky); g.fillRect(v.x, v.y, v.w, HORIZON - v.y + 2);
    g.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i < 6; i++) { const cx = v.x + rnd(i + 11) * v.w, cy = 60 + rnd(i + 21) * 90; for (let k = 0; k < 4; k++) { FX.disc(g, cx + k * 26, cy - (k % 2) * 10, 22); g.fill(); } }
    for (let row = 0; row < 2; row++) {
      g.fillStyle = se.hill[row];
      g.beginPath(); g.moveTo(v.x, HORIZON);
      for (let x = v.x; x <= v.x + v.w + 40; x += 40) g.lineTo(x, 210 + row * 50 + Math.sin(x * 0.005 + row * 3) * 30);
      g.lineTo(v.x + v.w, HORIZON); g.fill();
    }
    const walls = ['#f2d7b6', '#e8c4c4', '#c9dbe8', '#efe3b0', '#d6e6c3'], roofs = ['#b5523b', '#6d4c8a', '#3d6a8a', '#8a5a2b', '#a33d5a'];
    let x = 40, i = 0;
    while (x < 900) {
      const w = 90 + rnd(i + 70) * 50, h = 110 + rnd(i + 80) * 70;
      tree(g, x - 12, HORIZON - 28, 0.7, se.tree);
      house(g, x, w, h, walls[i % 5], roofs[(i + 2) % 5], i * 7);
      if (se.snow) { g.fillStyle = '#ffffff'; FX.poly(g, [x - 10, HORIZON - 30 - h, x + w / 2, HORIZON - 30 - h - w * 0.55, x + w + 10, HORIZON - 30 - h, x + w / 2, HORIZON - 30 - h - w * 0.4]); g.fill(); }
      x += w + 34; i++;
    }
    // the mill
    const mx = 1010, my = HORIZON - 30;
    g.fillStyle = '#9e8d7a'; g.fillRect(mx, my - 190, 150, 190); g.strokeStyle = INK; g.lineWidth = 2.5; g.strokeRect(mx, my - 190, 150, 190);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 5; c++) { g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = 1; g.strokeRect(mx + c * 30 + (r % 2) * 15, my - 190 + r * 24, 30, 24); }
    g.fillStyle = '#5d4037'; g.strokeStyle = INK; g.lineWidth = 2.5; FX.poly(g, [mx - 14, my - 190, mx + 75, my - 260, mx + 164, my - 190]); g.fill(); g.stroke();
    if (se.snow) { g.fillStyle = '#fff'; FX.poly(g, [mx - 14, my - 190, mx + 75, my - 260, mx + 164, my - 190, mx + 75, my - 236]); g.fill(); }
    g.fillStyle = '#ffe7a3'; g.fillRect(mx + 30, my - 150, 24, 30); g.strokeRect(mx + 30, my - 150, 24, 30);
    g.fillStyle = '#2b3a4f'; g.fillRect(mx + 160, my - 20, v.x + v.w - mx - 160, 30);
    g.font = `700 17px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    FX.box(g, mx + 8, my - 92, 100, 28, 4); g.fillStyle = '#4e342e'; g.fill(); g.fillStyle = '#fff8e1'; g.fillText('THE MILL', mx + 58, my - 77);
    // cobbled lane
    g.fillStyle = se.ground; g.fillRect(v.x, HORIZON - 34, v.w, 40);
    for (let k = 0; k < 220; k++) { g.fillStyle = 'rgba(0,0,0,.12)'; FX.disc(g, v.x + rnd(k + 900) * v.w, HORIZON - 30 + rnd(k + 950) * 32, 6, 3); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(v.x, HORIZON + 4, v.w, 3);
  }
  function wheel(ctx, t) {
    const x = 1190, y = HORIZON - 70;
    ctx.save(); ctx.translate(x, y); ctx.rotate(FX.view.calm ? 0 : t * 0.6);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillStyle = '#795548';
    FX.disc(ctx, 0, 0, 62); ctx.stroke();
    for (let i = 0; i < 10; i++) { const a = i * TAU / 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 62, Math.sin(a) * 62); ctx.stroke(); ctx.save(); ctx.rotate(a); ctx.fillRect(56, -6, 16, 12); ctx.strokeRect(56, -6, 16, 12); ctx.restore(); }
    FX.disc(ctx, 0, 0, 9); FX.ink(ctx, '#5d4037', 2.5, INK);
    ctx.restore();
  }
  function walkers(ctx, t, season) {
    if (!look.walkers) look.walkers = [0, 1, 2, 3, 4].map(i => ({ x: rnd(i + 5) * SW, sp: (rnd(i + 7) - 0.5) * 70 || 30, c: ['#c0392b', '#2e86c1', '#8e44ad', '#27ae60', '#d35400'][i] }));
    for (const w of look.walkers) {
      if (!FX.view.calm) w.x += w.sp * FX.view.dt;
      if (w.x < -40) w.x = SW + 40; if (w.x > SW + 40) w.x = -40;
      const y = HORIZON - 16, step = Math.sin(t * 8 + w.x * 0.05) * 3, dir = w.sp < 0 ? -1 : 1;
      ctx.save(); ctx.translate(w.x, y); ctx.scale(dir, 1);
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(-4 - step, 14); ctx.moveTo(3, 0); ctx.lineTo(4 + step, 14); ctx.stroke();
      FX.box(ctx, -8, -24, 16, 26, 6); FX.ink(ctx, w.c, 2, INK);
      FX.disc(ctx, 0, -32, 8); FX.ink(ctx, '#f1c27d', 2, INK);
      if (season === 3) { ctx.fillStyle = '#e53935'; ctx.fillRect(-8, -26, 16, 5); }
      ctx.restore();
    }
  }
  function town(ctx, z, v, t) {
    const c = FX.layer('town' + z, v.w, v.h, g => { g.translate(-v.x, -v.y); paintTown(g, z, v); });
    ctx.drawImage(c, v.x, v.y, v.w, v.h);
    wheel(ctx, t);
    // chimney smoke
    if (!v.calm && Math.random() < 0.25) FX.emit({ x: 120 + Math.floor(Math.random() * 6) * 150, y: HORIZON - 230, vx: 10, vy: -20, life: 3, size: 8, grow: 10, color: '#ffffff', kind: 'smoke', alpha: 0.25 });
    walkers(ctx, t, z);
    const se = SEASON[z];
    if (!v.calm && Math.random() < (se.snow ? 0.9 : 0.35)) {
      FX.emit({ x: v.x + Math.random() * v.w, y: v.y - 10, vx: se.snow ? (Math.random() - 0.5) * 20 : 30 + Math.random() * 30, vy: 30 + Math.random() * 40, life: 9, size: se.snow ? 2.5 : 4, color: se.mote, kind: se.snow ? 'dot' : 'chunk', spin: 3 });
    }
  }

  // ---------- notebook ----------
  function lines(ctx, str, maxW, size, font) {
    ctx.font = `${font && font.w || 400} ${size}px ${font && font.f || SERIF}`;
    const out = []; let line = '';
    for (const w of str.split(' ')) { const test = line ? line + ' ' + w : w; if (ctx.measureText(test).width > maxW && line) { out.push(line); line = w; } else line = test; }
    if (line) out.push(line);
    return out;
  }
  function para(ctx, str, x, y, maxW, size, color, align, lh) {
    const ls = lines(ctx, str, maxW, size);
    ls.forEach((l, i) => FX.text(ctx, l, x, y + i * (lh || size * 1.45), { size, color, align: align || 'left', font: SERIF, weight: 400 }));
    return ls.length * (lh || size * 1.45);
  }
  function notebook(ctx, y, h) {
    const x = 60, w = SW - 120;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; FX.box(ctx, x + 10, y + 14, w, h, 14); ctx.fill();
    FX.box(ctx, x, y, w, h, 14); FX.ink(ctx, FX.fade(ctx, 0, y, 0, y + h, ['#fffaf0', '#f6ecd6']), 3, '#7a5a3a');
    ctx.save(); FX.box(ctx, x, y, w, h, 14); ctx.clip();
    ctx.strokeStyle = 'rgba(80,120,190,.18)'; ctx.lineWidth = 1.5;
    for (let ly = y + 56; ly < y + h; ly += 30) { ctx.beginPath(); ctx.moveTo(x, ly); ctx.lineTo(x + w, ly); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(210,60,60,.4)'; ctx.beginPath(); ctx.moveTo(x + 70, y); ctx.lineTo(x + 70, y + h); ctx.stroke();
    ctx.restore();
    for (let i = 0; i < 22; i++) { const rx = x + 40 + i * (w - 80) / 21; ctx.strokeStyle = '#8d8d8d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(rx, y, 6, 12, 0, 0, TAU); ctx.stroke(); }
  }
  function card(ctx, x, y, w, h, n, label, hot) {
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(((n % 2) ? 1 : -1) * 0.012);
    ctx.fillStyle = 'rgba(0,0,0,.18)'; FX.box(ctx, -w / 2 + 5, -h / 2 + 7, w, h, 10); ctx.fill();
    FX.box(ctx, -w / 2, -h / 2, w, h, 10); FX.ink(ctx, hot ? '#fff3c4' : '#ffffff', 2, '#8a6a4a');
    FX.disc(ctx, -w / 2 + 30, -h / 2 + 30, 19); FX.ink(ctx, '#b5523b', 2, INK);
    FX.text(ctx, `${n + 1}`, -w / 2 + 30, -h / 2 + 31, { size: 22, weight: 900, color: '#fff' });
    const ls = lines(ctx, label, w - 80, 21);
    ls.slice(0, 3).forEach((l, i) => FX.text(ctx, l, -w / 2 + 62, -h / 2 + 30 + i * 28, { size: 21, align: 'left', color: INK, font: SERIF, weight: 400 }));
    ctx.restore();
  }
  function watchFace(ctx, x, y, frac, secs, t) {
    const low = frac < 0.3;
    FX.disc(ctx, x, y, 44); FX.ink(ctx, '#c9a23a', 4, INK);
    FX.disc(ctx, x, y, 36); FX.ink(ctx, '#fffaf0', 2, INK);
    ctx.fillStyle = low ? 'rgba(229,57,53,.35)' : 'rgba(102,187,106,.35)';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 34, -Math.PI / 2, -Math.PI / 2 + TAU * frac); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30); ctx.lineTo(x + Math.cos(a) * 35, y + Math.sin(a) * 35); ctx.stroke(); }
    const a = -Math.PI / 2 + TAU * frac;
    ctx.strokeStyle = low ? '#c62828' : INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 28, y + Math.sin(a) * 28); ctx.stroke();
    FX.disc(ctx, x, y - 48, 7); FX.ink(ctx, '#c9a23a', 2, INK);
    const shake = low && !FX.view.calm ? Math.sin(t * 40) * 1.5 : 0;
    FX.text(ctx, `${Math.ceil(secs)}s`, x + shake, y + 62, { size: 22, weight: 900, color: low ? '#c62828' : INK });
  }

  // ---------- HUD ----------
  function hud(ctx, s) {
    const v = FX.view, top = Math.max(v.y + 14, 10);
    FX.box(ctx, 24, top, 290, 70, 14); FX.ink(ctx, 'rgba(43,29,20,.82)', 2, 'rgba(255,240,200,.4)');
    FX.text(ctx, DATA.seasons[s.season], 44, top + 26, { size: 26, align: 'left', font: SERIF, weight: 700, color: '#fff8e1' });
    FX.text(ctx, `Affair ${s.plot + 1} of ${DATA.plots.length}`, 44, top + 54, { size: 17, align: 'left', color: '#e6d2b0' });
    const bx = SW - 444;
    FX.box(ctx, bx, top, 420, 86, 14); FX.ink(ctx, 'rgba(43,29,20,.82)', 2, 'rgba(255,240,200,.4)');
    FX.text(ctx, SIM.statusName(s.karma), bx + 20, top + 26, { size: 24, align: 'left', font: SERIF, weight: 700, color: '#ffe082' });
    FX.text(ctx, `${s.score}`, bx + 400, top + 26, { size: 28, align: 'right', weight: 900, color: '#fff8e1' });
    // karma scale from -20 to +20
    const kx = bx + 20, kw = 380, ky = top + 58;
    ctx.fillStyle = FX.fade(ctx, kx, 0, kx + kw, 0, ['#c62828', '#9e9e9e', '#2e7d32']); FX.box(ctx, kx, ky - 6, kw, 12, 6); ctx.fill();
    look.karma += (s.karma - look.karma) * FX.ease(6);
    const mx = kx + (look.karma + 20) / 40 * kw;
    FX.disc(ctx, mx, ky, 10); FX.ink(ctx, '#fff8e1', 2.5, INK);
    FX.text(ctx, `${s.karma >= 0 ? '+' : ''}${s.karma}`, mx, ky + 1, { size: 10, weight: 900, color: INK });
    FX.text(ctx, 'karma', kx, ky + 20, { size: 13, align: 'left', color: '#e6d2b0' });
  }
  function gossipBubble(ctx, s) {
    if (!s.gossip) return;
    const a = Math.min(1, s.gossipT * 2), x = 360, y = 120, w = 560;
    const ls = lines(ctx, s.gossip, w - 60, 21);
    const h = 46 + ls.length * 28;
    ctx.globalAlpha = a;
    FX.box(ctx, x, y, w, h, 18); FX.ink(ctx, '#fffde7', 3, INK);
    FX.poly(ctx, [x + 90, y + h - 2, x + 70, y + h + 36, x + 130, y + h - 2]); FX.ink(ctx, '#fffde7', 0); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 90, y + h); ctx.lineTo(x + 70, y + h + 36); ctx.lineTo(x + 130, y + h); ctx.stroke();
    FX.text(ctx, 'Psst… did you hear?', x + 30, y + 24, { size: 16, align: 'left', color: '#b5523b', weight: 900 });
    ls.forEach((l, i) => FX.text(ctx, l, x + 30, y + 52 + i * 28, { size: 21, align: 'left', color: INK, font: SERIF, weight: 400 }));
    ctx.globalAlpha = 1;
  }

  // ---------- screens ----------
  function drawTitle(ctx) {
    const v = FX.begin(ctx, SW, SH), t = v.t;
    ctx.fillStyle = '#2b1d14'; ctx.fillRect(v.x, v.y, v.w, v.h);
    town(ctx, 0, v, t);
    FX.particles(ctx);
    ctx.fillStyle = FX.fade(ctx, 0, HORIZON - 40, 0, SH, ['rgba(43,29,20,0)', 'rgba(43,29,20,.92)']); ctx.fillRect(v.x, HORIZON - 40, v.w, v.y + v.h - HORIZON + 40);
    notebook(ctx, 420, 340);
    FX.text(ctx, 'Mill Lane Gossip', SW / 2, 500, { size: 78, font: SERIF, weight: 700, color: '#7a2e1d' });
    FX.text(ctx, 'Everybody knows. Nobody says.', SW / 2, 560, { size: 28, font: SERIF, color: INK, weight: 400 });
    FX.text(ctx, 'You are Millbrook’s busiest busybody. Resolve three town affairs.', SW / 2, 612, { size: 22, font: SERIF, color: '#5d4037', weight: 400 });
    FX.text(ctx, 'Press 1, 2 or 3 to choose · Enter to continue · beat each task’s clock', SW / 2, 652, { size: 20, color: '#5d4037', weight: 700 });
    ctx.globalAlpha = v.calm ? 1 : 0.7 + Math.sin(t * 3) * 0.3;
    FX.text(ctx, 'Press Enter to open the notebook', SW / 2, 712, { size: 32, font: SERIF, weight: 700, color: '#b5523b' });
    ctx.globalAlpha = 1;
  }
  function drawWin(ctx, s) {
    const v = FX.begin(ctx, SW, SH), t = v.t;
    ctx.fillStyle = '#2b1d14'; ctx.fillRect(v.x, v.y, v.w, v.h);
    town(ctx, s.season, v, t);
    FX.particles(ctx);
    if (!v.calm && Math.random() < 0.4) FX.emit({ x: Math.random() * SW, y: -10, vx: (Math.random() - 0.5) * 40, vy: 80, life: 6, size: 5, color: ['#e53935', '#fdd835', '#1e88e5', '#43a047'][Math.floor(Math.random() * 4)], kind: 'chunk', g: 30 });
    notebook(ctx, 400, 360);
    FX.text(ctx, 'Millbrook Is Yours', SW / 2, 484, { size: 70, font: SERIF, weight: 700, color: '#7a2e1d' });
    FX.text(ctx, `Final score ${s.score} · karma ${s.karma >= 0 ? '+' : ''}${s.karma} · ${SIM.statusName(s.karma)}`, SW / 2, 556, { size: 28, font: SERIF, color: INK, weight: 400 });
    FX.text(ctx, `${s.log.length} decisions noted in the book`, SW / 2, 600, { size: 22, font: SERIF, color: '#5d4037', weight: 400 });
    FX.text(ctx, 'Press any key for the title screen', SW / 2, 680, { size: 26, font: SERIF, weight: 700, color: '#b5523b' });
  }
  function watch(s) {
    if (look.phase !== s.phase) {
      if (s.phase === 'intro' && look.phase === 'title') FX.clear();
      look.phase = s.phase; look.enter = 0;
    }
    look.enter = Math.min(1, (look.enter || 0) + FX.view.dt * 3);
    if (s.score !== look.score) {
      const d = s.score - look.score;
      if (d && s.phase !== 'intro') FX.emit({ x: SW - 60, y: 120, vy: -40, life: 1.2, size: 24, color: d > 0 ? '#a5d6a7' : '#ff8a80', kind: 'text', str: `${d > 0 ? '+' : ''}${d}` });
      look.score = s.score;
    }
  }

  function draw(ctx, s) {
    if (s.phase === 'title') { look.phase = s.phase; drawTitle(ctx); return; }
    if (s.phase === 'win') { look.phase = s.phase; drawWin(ctx, s); return; }
    const v = FX.begin(ctx, SW, SH), t = v.t;
    watch(s);
    ctx.fillStyle = '#2b1d14'; ctx.fillRect(v.x, v.y, v.w, v.h);
    town(ctx, s.season, v, t);
    ctx.fillStyle = FX.fade(ctx, 0, HORIZON, 0, SH, ['rgba(43,29,20,.2)', 'rgba(43,29,20,.95)']); ctx.fillRect(v.x, HORIZON + 6, v.w, v.y + v.h - HORIZON);
    FX.particles(ctx);
    hud(ctx, s);
    const slide = (1 - look.enter) * 40, ny = 396 + slide, nh = SH - 396 - 20;
    ctx.globalAlpha = look.enter;
    notebook(ctx, ny, nh);
    const L = 150, R = SW - 100;
    if (s.phase === 'intro' || s.phase === 'plotend') {
      const plot = DATA.plots[s.plot];
      FX.text(ctx, `Affair ${plot.id}`, L, ny + 44, { size: 20, align: 'left', color: '#b5523b', weight: 900 });
      FX.text(ctx, plot.title, L, ny + 84, { size: 40, align: 'left', font: SERIF, weight: 700, color: '#7a2e1d', fit: R - L });
      para(ctx, s.phase === 'intro' ? plot.intro : plot.passText, L, ny + 140, R - L, 24, INK, 'left', 30);
      if (s.phase === 'intro') FX.text(ctx, 'Press Enter to begin', SW / 2, ny + nh - 34, { size: 28, font: SERIF, weight: 700, color: '#b5523b' });
      else {
        FX.text(ctx, 'Affair closed. The next one is coming…', SW / 2, ny + nh - 34, { size: 26, font: SERIF, weight: 700, color: '#2e7d32' });
        ctx.save(); ctx.translate(R - 70, ny + 70); ctx.rotate(-0.25);
        FX.box(ctx, -80, -30, 160, 60, 8); ctx.strokeStyle = 'rgba(46,125,50,.8)'; ctx.lineWidth = 5; ctx.stroke();
        FX.text(ctx, 'RESOLVED', 0, 1, { size: 28, weight: 900, color: 'rgba(46,125,50,.85)' });
        ctx.restore();
      }
    } else if (s.phase === 'choice') {
      const last = s.log[s.log.length - 1];
      FX.text(ctx, 'Decision noted', L, ny + 60, { size: 36, align: 'left', font: SERIF, weight: 700, color: '#7a2e1d' });
      if (last) {
        para(ctx, `“${last.choice}”`, L, ny + 116, R - L, 26, INK, 'left', 32);
        FX.text(ctx, `karma ${last.karma >= 0 ? '+' : ''}${last.karma}   ·   score ${last.score >= 0 ? '+' : ''}${last.score}`, L, ny + 200, { size: 22, align: 'left', color: last.karma >= 0 ? '#2e7d32' : '#c62828', weight: 800 });
      }
      FX.text(ctx, 'Press Enter for the next task', SW / 2, ny + nh - 34, { size: 28, font: SERIF, weight: 700, color: '#b5523b' });
    } else {
      const task = SIM.currentTask(s);
      if (task) {
        FX.text(ctx, task.title, L, ny + 50, { size: 34, align: 'left', font: SERIF, weight: 700, color: '#7a2e1d', fit: R - L - 140 });
        para(ctx, task.text, L, ny + 96, R - L - 150, 21, INK, 'left', 28);
        watchFace(ctx, R - 50, ny + 78, Math.max(0, s.timer / task.timer), s.timer, t);
        const n = task.choices.length, gap = 18, cw = (R - L + 40 - gap * (n - 1)) / n;
        task.choices.forEach((c, i) => card(ctx, L - 40 + i * (cw + gap), ny + 196, cw, 136, i, c.label, false));
      }
    }
    ctx.globalAlpha = 1;
    gossipBubble(ctx, s);
    if (s.msgT > 0 && s.phase !== 'plotend') {
      ctx.globalAlpha = Math.min(1, s.msgT * 2);
      FX.box(ctx, SW / 2 - 330, HORIZON - 4, 660, 36, 18); FX.ink(ctx, 'rgba(43,29,20,.9)', 2, 'rgba(255,240,200,.5)');
      FX.text(ctx, s.msg, SW / 2, HORIZON + 14, { size: 18, color: '#fff8e1', weight: 800, fit: 620 });
      ctx.globalAlpha = 1;
    }
    FX.vignette(ctx, 0.35);
  }
  return { draw, VW, VH };
})();

'use strict';
// Mill Lane Gossip — canvas renderer. Isometric storybook town with
// season-aware palettes (spring/summer/autumn/winter), animated
// villagers, the old mill, pond, fences and weather; notebook-styled
// story panel with pinned choice cards.
const RENDER = (() => {
  const VW = 960, VH = 640;

  // ---------- season palettes ----------
  const SEASONS = [
    { name: 'Spring', sky0: '#7fb8e0', sky1: '#d8ecf5', grass0: '#79b45e', grass1: '#8cc573', tree: '#5da24a', tree2: '#7cc46a', accent: '#f0a8c0',
      tint: 'rgba(255,200,220,0.05)', weather: 'petals', ground2: '#9ccf7d' },
    { name: 'Summer', sky0: '#5ea0e0', sky1: '#cfe6f8', grass0: '#5f9e4a', grass1: '#74b45c', tree: '#3e7d38', tree2: '#55a047', accent: '#ffe082',
      tint: 'rgba(255,240,180,0.06)', weather: 'pollen', ground2: '#83c467' },
    { name: 'Autumn', sky0: '#c89878', sky1: '#ecd8b8', grass0: '#a8843f', grass1: '#c09a52', tree: '#d07030', tree2: '#e09040', accent: '#c05028',
      tint: 'rgba(220,140,50,0.07)', weather: 'leaves', ground2: '#cfa860' },
    { name: 'Winter', sky0: '#8aa8c8', sky1: '#dde8f2', grass0: '#dfe8ee', grass1: '#cfdce6', tree: '#6a5a50', tree2: '#8a7a68', accent: '#b0d0f0',
      tint: 'rgba(200,225,255,0.08)', weather: 'snow', ground2: '#e8f0f5' },
  ];

  function hash(i, j, salt) {
    let h = (i * 374761393 + j * 668265263 + salt * 1442695041) | 0;
    h = (h ^ (h >> 13)) * 1274126177;
    return ((h ^ (h >> 16)) >>> 0) / 4294967296;
  }

  // ---------- town ----------
  function drawTown(ctx, s, t) {
    const pal = SEASONS[s.season % 4];
    const tt = s.time || 0;
    // sky
    const sky = ctx.createLinearGradient(0, 0, 0, VH * 0.55);
    sky.addColorStop(0, pal.sky0); sky.addColorStop(1, pal.sky1);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, VW, VH * 0.55);
    // sun / moon
    const sunX = VW - 130, sunY = 78;
    const sg = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 80);
    sg.addColorStop(0, 'rgba(255,244,180,0.7)'); sg.addColorStop(1, 'rgba(255,244,180,0)');
    ctx.fillStyle = sg; ctx.fillRect(sunX - 80, sunY - 80, 160, 160);
    ctx.fillStyle = s.season % 4 === 3 ? '#e8f0f8' : '#fff3b0';
    ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, 7); ctx.fill();
    // clouds
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 4; i++) {
      const cx = ((tt * (10 + i * 4) + i * 300) % (VW + 260)) - 130;
      const cy = 36 + i * 30 + Math.sin(tt + i) * 4;
      ctx.beginPath(); ctx.ellipse(cx, cy, 64 + i * 12, 13 + i * 3, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 46, cy + 5, 44, 10, 0, 0, 7); ctx.fill();
    }
    // distant hills
    ctx.fillStyle = pal.season % 4 === 3 ? '#c8d8e4' : '#7fae6a';
    ctx.beginPath(); ctx.moveTo(0, VH * 0.52);
    for (let x = 0; x <= VW; x += 40) ctx.lineTo(x, VH * 0.52 - 20 - Math.sin(x * 0.01 + 2) * 22 - hash(x | 0, 0, 5) * 14);
    ctx.lineTo(VW, VH * 0.55); ctx.lineTo(0, VH * 0.55); ctx.fill();

    // ground base
    ctx.fillStyle = pal.ground2; ctx.fillRect(0, VH * 0.46, VW, VH * 0.54);
    // isometric plot grid
    const tw = 66, th = 33;
    for (let i = -6; i < 16; i++) for (let j = 0; j < 8; j++) {
      const cx = 80 + i * tw + j * tw * 0.5;
      const cy = VH * 0.48 + j * th - i * th * 0.18;
      if (cx < -90 || cx > VW + 90 || cy < VH * 0.44 || cy > VH * 0.95) continue;
      const h1 = hash(i, j, s.plot * 7 + s.season);
      const grass = h1 < 0.5 ? pal.grass0 : pal.grass1;
      // tile diamond with top-face shading
      ctx.fillStyle = 'rgba(0,0,0,0.10)';
      ctx.beginPath(); ctx.moveTo(cx, cy - th / 2 + 3); ctx.lineTo(cx + tw / 2, cy + 3); ctx.lineTo(cx, cy + th / 2 + 3); ctx.lineTo(cx - tw / 2, cy + 3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = grass;
      ctx.beginPath(); ctx.moveTo(cx, cy - th / 2); ctx.lineTo(cx + tw / 2, cy); ctx.lineTo(cx, cy + th / 2); ctx.lineTo(cx - tw / 2, cy); ctx.closePath(); ctx.fill();
      // tile detail: path / flowers / tufts
      const d = hash(i, j, 99);
      if (d < 0.06) { // dirt path patch
        ctx.fillStyle = 'rgba(160,130,80,0.55)';
        ctx.beginPath(); ctx.ellipse(cx, cy, tw * 0.22, th * 0.3, 0, 0, 7); ctx.fill();
      } else if (d < 0.12 && pal.weather !== 'snow') {
        ctx.fillStyle = pal.accent;
        for (let f = 0; f < 3; f++) { ctx.beginPath(); ctx.arc(cx - 10 + f * 10, cy - 4 + (f % 2) * 6, 2, 0, 7); ctx.fill(); }
      } else if (pal.weather === 'snow' && d < 0.3) {
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.beginPath(); ctx.ellipse(cx, cy, tw * 0.3, th * 0.32, 0, 0, 7); ctx.fill();
      }
      // houses on some plots
      if ((i * 13 + j * 7 + s.plot) % 11 === 0) drawHouse(ctx, cx, cy, i, j, s, pal);
      // trees
      if ((i * 5 + j * 11) % 9 === 0) drawTree(ctx, cx, cy, i, j, s, pal, tt);
      // fences along some edges
      if (j % 3 === 1 && (i * 3 + j) % 4 === 0) drawFence(ctx, cx, cy, tw, th);
    }
    // the old mill — landmark on the right
    drawMill(ctx, s, pal, tt);
    // pond bottom-left
    drawPond(ctx, s, pal, tt);
    // season weather particles
    drawWeather(ctx, s, pal, tt);
    // season tint
    ctx.fillStyle = pal.tint; ctx.fillRect(0, 0, VW, VH);
  }

  function drawHouse(ctx, cx, cy, i, j, s, pal) {
    const h1 = hash(i, j, 7);
    const wall = ['#b08a5a', '#9a7a52', '#c09a68', '#8a7a6a'][Math.floor(h1 * 4) % 4];
    const roof = ['#8a4a3a', '#5a5a68', '#6a5a48', '#7a4a52'][Math.floor(h1 * 4) % 4];
    const w = 44, h = 30, rh = 20;
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath(); ctx.ellipse(cx, cy + 4, w * 0.7, 10, 0, 0, 7); ctx.fill();
    // walls (front face)
    ctx.fillStyle = wall;
    ctx.fillRect(cx - w / 2, cy - h / 2 + 4, w, h);
    // side face for pseudo-3d
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath(); ctx.moveTo(cx + w / 2, cy - h / 2 + 4); ctx.lineTo(cx + w / 2 + 10, cy - h / 2 - 2); ctx.lineTo(cx + w / 2 + 10, cy + h / 2 + 2); ctx.lineTo(cx + w / 2, cy + h / 2 + 4); ctx.closePath(); ctx.fill();
    // roof
    ctx.fillStyle = roof;
    ctx.beginPath(); ctx.moveTo(cx - w / 2 - 4, cy - h / 2 + 6); ctx.lineTo(cx, cy - h / 2 - rh); ctx.lineTo(cx + w / 2 + 14, cy - h / 2 - 2); ctx.lineTo(cx + w / 2 + 4, cy - h / 2 + 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath(); ctx.moveTo(cx - w / 2 - 4, cy - h / 2 + 6); ctx.lineTo(cx, cy - h / 2 - rh); ctx.lineTo(cx + 8, cy - h / 2 - rh + 6); ctx.closePath(); ctx.fill();
    // window (lit at dusk-ish)
    const lit = hash(i, j, 21) < 0.4;
    ctx.fillStyle = lit ? '#ffd98a' : '#3a4a5a';
    ctx.fillRect(cx - 8, cy - h / 2 + 12, 10, 10);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1;
    ctx.strokeRect(cx - 8, cy - h / 2 + 12, 10, 10);
    ctx.beginPath(); ctx.moveTo(cx - 3, cy - h / 2 + 12); ctx.lineTo(cx - 3, cy - h / 2 + 22); ctx.stroke();
    // door
    ctx.fillStyle = '#4a3020'; ctx.fillRect(cx + 8, cy - 2, 9, 16);
    // chimney + smoke
    ctx.fillStyle = '#6a5a50'; ctx.fillRect(cx + 12, cy - h / 2 - rh + 8, 7, 12);
    const puff = (s.time * 0.7 + i + j) % 3;
    ctx.fillStyle = 'rgba(200,200,200,0.35)';
    ctx.beginPath(); ctx.arc(cx + 15 + puff * 4, cy - h / 2 - rh - puff * 10, 3 + puff * 2, 0, 7); ctx.fill();
  }

  function drawTree(ctx, cx, cy, i, j, s, pal, tt) {
    const h1 = hash(i, j, 31);
    const sway = Math.sin(tt * 1.2 + i * 0.8 + j) * 2;
    const winter = pal.weather === 'snow';
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath(); ctx.ellipse(cx, cy + 6, 16, 6, 0, 0, 7); ctx.fill();
    // trunk
    ctx.fillStyle = '#5a4028';
    ctx.fillRect(cx - 3, cy - 16, 6, 18);
    if (winter) {
      // bare branches
      ctx.strokeStyle = '#4a3a2c'; ctx.lineWidth = 2;
      for (let b = -2; b <= 2; b++) {
        ctx.beginPath(); ctx.moveTo(cx, cy - 14);
        ctx.lineTo(cx + b * 7 + sway, cy - 26 - Math.abs(b) * -2);
        ctx.stroke();
      }
    } else {
      // canopy blobs
      const cols = [pal.tree, pal.tree2, shade(pal.tree, -30)];
      for (let b = 0; b < 3; b++) {
        ctx.fillStyle = cols[b];
        ctx.beginPath();
        ctx.arc(cx + (b - 1) * 9 + sway * (b === 1 ? 1 : 0.4), cy - 20 - b * 7 + h1 * 4, 10 - b * 1.5, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.beginPath(); ctx.arc(cx - 4 + sway, cy - 28, 5, 0, 7); ctx.fill();
    }
    // snow cap
    if (winter) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.ellipse(cx + sway * 0.5, cy - 26, 8, 4, 0, 0, 7); ctx.fill();
    }
  }

  function drawFence(ctx, cx, cy, tw, th) {
    ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 2;
    for (let k = -1; k <= 1; k++) {
      const fx = cx + k * tw * 0.25, fy = cy + k * th * 0.12;
      ctx.beginPath(); ctx.moveTo(fx, fy - 8); ctx.lineTo(fx, fy + 8); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(cx - tw * 0.3, cy - 4); ctx.lineTo(cx + tw * 0.3, cy - 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - tw * 0.3, cy + 2); ctx.lineTo(cx + tw * 0.3, cy + 2); ctx.stroke();
  }

  function drawMill(ctx, s, pal, tt) {
    const mx = VW - 150, my = VH * 0.62;
    // mill body
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath(); ctx.ellipse(mx, my + 26, 60, 14, 0, 0, 7); ctx.fill();
    const mg = ctx.createLinearGradient(mx - 40, 0, mx + 40, 0);
    mg.addColorStop(0, '#7a5a40'); mg.addColorStop(0.5, '#9a7a55'); mg.addColorStop(1, '#6a4a32');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.moveTo(mx - 42, my + 24); ctx.lineTo(mx - 34, my - 40); ctx.lineTo(mx + 34, my - 40); ctx.lineTo(mx + 42, my + 24); ctx.closePath(); ctx.fill();
    // roof
    ctx.fillStyle = '#4a3a30';
    ctx.beginPath(); ctx.moveTo(mx - 44, my - 40); ctx.lineTo(mx, my - 78); ctx.lineTo(mx + 44, my - 40); ctx.closePath(); ctx.fill();
    // water wheel (left side) rotating
    ctx.save(); ctx.translate(mx - 48, my + 6); ctx.rotate(tt * 0.8);
    ctx.strokeStyle = '#5a4028'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -24); ctx.stroke();
      ctx.fillStyle = '#6a4a30'; ctx.fillRect(-5, -26, 10, 6);
    }
    ctx.restore();
    // door + window
    ctx.fillStyle = '#3a2a1c'; ctx.fillRect(mx - 10, my + 2, 20, 24);
    ctx.fillStyle = pal.weather === 'snow' ? '#ffe9a8' : '#ffd98a';
    ctx.beginPath(); ctx.arc(mx + 22, my - 16, 6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#4a3420'; ctx.lineWidth = 1.5; ctx.stroke();
    // ghost light at dusk — flicker when plot 3
    if (s.plot === 2) {
      const fl = 0.5 + Math.sin(tt * 9) * 0.3 + Math.sin(tt * 23) * 0.15;
      const lg = ctx.createRadialGradient(mx + 22, my - 16, 0, mx + 22, my - 16, 40);
      lg.addColorStop(0, `rgba(255,200,90,${0.5 * fl})`); lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lg; ctx.fillRect(mx - 20, my - 60, 90, 80);
    }
    // mill sign
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(mx - 30, my - 92, 60, 16);
    ctx.fillStyle = '#e8d8a0'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
    ctx.fillText('OLD MILL', mx, my - 81);
  }

  function drawPond(ctx, s, pal, tt) {
    const px = 90, py = VH * 0.82;
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath(); ctx.ellipse(px, py + 4, 90, 26, 0, 0, 7); ctx.fill();
    const pg = ctx.createLinearGradient(px - 90, py - 26, px + 90, py + 26);
    pg.addColorStop(0, pal.weather === 'snow' ? '#b8d4e8' : '#5a9ac8');
    pg.addColorStop(1, pal.weather === 'snow' ? '#dcecf5' : '#3a6a9a');
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.ellipse(px, py, 86, 24, 0, 0, 7); ctx.fill();
    // shimmer
    ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      const yy = py - 14 + i * 8 + Math.sin(tt * 1.5 + i) * 1.5;
      ctx.beginPath(); ctx.moveTo(px - 50 + i * 8, yy); ctx.quadraticCurveTo(px, yy - 3, px + 50 - i * 8, yy); ctx.stroke();
    }
    // lily pads in summer
    if (s.season === 1) {
      ctx.fillStyle = '#4a8a3a';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.ellipse(px - 40 + i * 26, py - 8 + (i % 2) * 10, 7, 4, i, 0, 7); ctx.fill();
      }
    }
    // ducks
    const dx = px + Math.sin(tt * 0.4) * 30, dy = py + Math.cos(tt * 0.7) * 8;
    ctx.fillStyle = '#f0e8d8'; ctx.beginPath(); ctx.ellipse(dx, dy, 6, 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8a030'; ctx.beginPath(); ctx.arc(dx + 6, dy - 3, 2.5, 0, 7); ctx.fill();
  }

  function drawWeather(ctx, s, pal, tt) {
    ctx.save();
    if (pal.weather === 'snow') {
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      for (let i = 0; i < 70; i++) {
        const fx = (hash(i, 0, 1) * VW + tt * (12 + hash(i, 1, 1) * 20)) % VW;
        const fy = (hash(i, 2, 1) * VH + tt * (18 + hash(i, 3, 1) * 22)) % VH;
        ctx.globalAlpha = 0.4 + hash(i, 4, 1) * 0.5;
        ctx.beginPath(); ctx.arc(fx, fy, 1 + hash(i, 5, 1) * 2, 0, 7); ctx.fill();
      }
    } else if (pal.weather === 'leaves' || pal.weather === 'petals' || pal.weather === 'pollen') {
      const col = pal.weather === 'leaves' ? 'rgba(210,110,40,0.7)' : pal.weather === 'petals' ? 'rgba(240,170,200,0.8)' : 'rgba(255,240,150,0.6)';
      ctx.fillStyle = col;
      const n = pal.weather === 'pollen' ? 40 : 55;
      for (let i = 0; i < n; i++) {
        const fx = (hash(i, 10, 2) * VW - tt * (15 + hash(i, 11, 2) * 25) + VH * 3) % VW;
        const fy = (hash(i, 12, 2) * VH + Math.sin(tt * 2 + i) * 30 + tt * 12) % VH;
        ctx.globalAlpha = 0.5 + hash(i, 13, 2) * 0.4;
        ctx.save(); ctx.translate(fx, fy); ctx.rotate(tt * 2 + i);
        ctx.fillRect(-2, -1, 4, 2);
        ctx.restore();
      }
    }
    ctx.restore(); ctx.globalAlpha = 1;
  }

  // wandering villagers
  function drawVillagers(ctx, s, tt) {
    for (let i = 0; i < 6; i++) {
      const vx = (hash(i, 0, 42) * VW + Math.sin(tt * 0.3 + i * 2) * 60 + tt * (4 + i)) % VW;
      const vy = VH * 0.6 + hash(i, 1, 42) * VH * 0.25 + Math.cos(tt * 0.5 + i) * 12;
      const bob = Math.abs(Math.sin(tt * 6 + i)) * 2;
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.beginPath(); ctx.ellipse(vx, vy + 6, 6, 2.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = ['#7a5a8a', '#4a7a9a', '#9a7a4a', '#6a8a5a', '#8a5a5a', '#5a6a8a'][i];
      ctx.beginPath(); ctx.arc(vx, vy - 8 - bob, 5, 0, 7); ctx.fill();
      ctx.fillStyle = '#e8c49a'; ctx.beginPath(); ctx.arc(vx, vy - 14 - bob, 3.5, 0, 7); ctx.fill();
      // tiny legs
      ctx.strokeStyle = '#3a3230'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(vx - 2, vy - 4); ctx.lineTo(vx - 2 + Math.sin(tt * 6 + i) * 3, vy + 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(vx + 2, vy - 4); ctx.lineTo(vx + 2 - Math.sin(tt * 6 + i) * 3, vy + 4); ctx.stroke();
    }
  }

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, Math.max(0, (n >> 16) + amt)), g = Math.min(255, Math.max(0, ((n >> 8) & 255) + amt)), b = Math.min(255, Math.max(0, (n & 255) + amt));
    return `rgb(${r},${g},${b})`;
  }

  // ---------- HUD / panels ----------
  function panel(ctx, x, y, w, h, color, fill) {
    ctx.fillStyle = fill || 'rgba(14,18,28,0.94)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = color || '#ffd54f'; ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    // corner rivets
    ctx.fillStyle = color || '#ffd54f';
    for (const [cx, cy] of [[x + 6, y + 6], [x + w - 6, y + 6], [x + 6, y + h - 6], [x + w - 6, y + h - 6]]) {
      ctx.beginPath(); ctx.arc(cx, cy, 2, 0, 7); ctx.fill();
    }
  }

  function draw(ctx, s) {
    const tt = s.time || 0;
    if (s.phase === 'title') return drawTitle(ctx, s, tt);
    if (s.phase === 'win') return drawEnd(ctx, s, true, tt);
    drawTown(ctx, s, tt);
    drawVillagers(ctx, s, tt);

    // season label top-left
    const pal = SEASONS[s.season % 4];
    panel(ctx, 14, 14, 190, 46, '#7ec8ff', 'rgba(10,16,28,0.8)');
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 15px monospace'; ctx.textAlign = 'left';
    ctx.fillText(`${pal.name.toUpperCase()} · PLOT ${s.plot + 1}/3`, 26, 34);
    ctx.fillStyle = '#90caf9'; ctx.font = '11px monospace';
    ctx.fillText(`Plot ${s.plot + 1} — ${DATA.plots[s.plot].title}`, 26, 50);

    // karma/status/score top-right
    panel(ctx, VW - 306, 14, 292, 78, '#ffd54f', 'rgba(14,18,28,0.85)');
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'left';
    ctx.fillText(`KARMA ${s.karma >= 0 ? '+' : ''}${s.karma}`, VW - 294, 36);
    ctx.fillStyle = '#90caf9'; ctx.font = '11px monospace';
    ctx.fillText(`STATUS: ${SIM.statusName(s.karma).toUpperCase()}`, VW - 294, 55);
    ctx.fillStyle = '#a5d6a7'; ctx.font = 'bold 12px monospace';
    ctx.fillText(`SCORE ${s.score}`, VW - 294, 74);
    // karma meter
    const km = (s.karma + 20) / 40;
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(VW - 294, 80, 260, 6);
    const kg = ctx.createLinearGradient(VW - 294, 0, VW - 34, 0);
    kg.addColorStop(0, '#ef5350'); kg.addColorStop(0.5, '#ffd54f'); kg.addColorStop(1, '#66bb6a');
    ctx.fillStyle = kg; ctx.fillRect(VW - 294, 80, 260 * km, 6);

    // story panel — bottom third, notebook style
    const py = VH * 0.55;
    const pw = VW - 60, ph = VH - py - 26;
    // paper card
    ctx.fillStyle = '#f4ecd8'; ctx.fillRect(34, py, pw, ph);
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3; ctx.strokeRect(34, py, pw, ph);
    ctx.strokeStyle = 'rgba(138,106,58,0.4)'; ctx.lineWidth = 1;
    ctx.strokeRect(40, py + 6, pw - 12, ph - 12);
    // tape strips
    ctx.fillStyle = 'rgba(220,200,140,0.7)';
    ctx.save(); ctx.translate(90, py); ctx.rotate(-0.06); ctx.fillRect(-28, -8, 56, 16); ctx.restore();
    ctx.save(); ctx.translate(VW - 120, py); ctx.rotate(0.05); ctx.fillRect(-28, -8, 56, 16); ctx.restore();

    if (s.phase === 'intro' || s.phase === 'plotend') {
      const plot = DATA.plots[s.plot];
      ctx.fillStyle = '#7a3a20'; ctx.font = 'bold 30px monospace'; ctx.textAlign = 'center';
      ctx.fillText(`PLOT ${plot.id}: ${plot.title.toUpperCase()}`, VW / 2, py + 52);
      ctx.fillStyle = '#4a3a28'; ctx.font = 'italic 16px monospace';
      wrap(ctx, plot.intro || plot.passText, VW / 2, py + 104, VW - 200, 24);
      ctx.fillStyle = s.phase === 'plotend' ? '#2a6a3a' : '#8a4a10';
      ctx.font = 'bold 16px monospace';
      const prompt = s.phase === 'intro' ? '— PRESS ENTER TO BEGIN —' : '— NEXT PLOT INCOMING —';
      ctx.fillText(prompt, VW / 2, VH - 48);
      return;
    }
    if (s.phase === 'choice') {
      ctx.fillStyle = '#7a3a20'; ctx.font = 'bold 26px monospace'; ctx.textAlign = 'center';
      ctx.fillText('AFFAIR RESOLVED — FOR NOW', VW / 2, py + 50);
      ctx.fillStyle = '#4a3a28'; ctx.font = 'italic 15px monospace';
      const last = s.log[s.log.length - 1];
      if (last) wrap(ctx, `"${last.choice}" — karma ${last.karma >= 0 ? '+' : ''}${last.karma}, score +${last.score}`, VW / 2, py + 96, VW - 240, 22);
      ctx.fillStyle = '#8a4a10'; ctx.font = 'bold 15px monospace';
      ctx.fillText('— PRESS ENTER FOR NEXT TASK —', VW / 2, VH - 48);
      return;
    }
    // task phase
    const t = SIM.currentTask(s);
    if (!t) return;
    ctx.fillStyle = '#7a3a20'; ctx.font = 'bold 24px monospace'; ctx.textAlign = 'center';
    ctx.fillText(t.title.toUpperCase(), VW / 2, py + 46);
    ctx.fillStyle = '#4a3a28'; ctx.font = '14px monospace';
    wrap(ctx, t.text, VW / 2, py + 82, VW - 180, 21);
    // timer — pocket-watch style bar
    const frac = Math.max(0, s.timer / t.timer);
    ctx.fillStyle = '#2a2018'; ctx.fillRect(VW / 2 - 170, py + 132, 340, 14);
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1.5; ctx.strokeRect(VW / 2 - 170.5, py + 131.5, 341, 15);
    const tg = ctx.createLinearGradient(VW / 2 - 170, 0, VW / 2 + 170, 0);
    tg.addColorStop(0, frac > 0.4 ? '#66bb6a' : '#ef5350'); tg.addColorStop(1, frac > 0.4 ? '#43a047' : '#c62828');
    ctx.fillStyle = tg; ctx.fillRect(VW / 2 - 168, py + 134, 336 * frac, 10);
    ctx.fillStyle = '#7a3a20'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
    ctx.fillText(`time left: ${Math.ceil(s.timer)}s`, VW / 2, py + 162);
    // choice cards — pinned notes
    const cw = (VW - 140) / t.choices.length;
    t.choices.forEach((c, i) => {
      const cx = 70 + cw * i + cw / 2;
      const ch2 = VH - py - 178 - 48;
      const cy = py + 184;
      // note card
      ctx.fillStyle = i % 2 ? '#fdf6e0' : '#f8ecd0';
      ctx.fillRect(cx - cw / 2 + 10, cy, cw - 20, ch2);
      ctx.strokeStyle = '#a8885a'; ctx.lineWidth = 1.5;
      ctx.strokeRect(cx - cw / 2 + 10.5, cy + 0.5, cw - 21, ch2 - 1);
      // pin
      ctx.fillStyle = i === 0 ? '#c05040' : i === 1 ? '#4060c0' : '#50a060';
      ctx.beginPath(); ctx.arc(cx, cy + 4, 5, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.arc(cx - 1.5, cy + 2.5, 1.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#7a3a20'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'center';
      ctx.fillText(`[${i + 1}]`, cx, cy + 26);
      ctx.fillStyle = '#4a3a28'; ctx.font = '12px monospace';
      wrap(ctx, c.label, cx, cy + 48, cw - 30, 18);
      // karma hint
      ctx.fillStyle = c.karma >= 0 ? '#3a7a3a' : '#a03a2a'; ctx.font = 'bold 11px monospace';
      ctx.fillText(`karma ${c.karma >= 0 ? '+' : ''}${c.karma}`, cx, cy + ch2 - 14);
    });
    // gossip ticker — speech bubble
    if (s.gossip) {
      ctx.fillStyle = '#fff8e0';
      ctx.beginPath();
      ctx.moveTo(50, py - 40);
      ctx.lineTo(VW - 50, py - 40); ctx.lineTo(VW - 70, py - 12); ctx.lineTo(VW - 90, py - 40);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#5a4020'; ctx.font = 'italic bold 13px monospace'; ctx.textAlign = 'center';
      wrap(ctx, `GOSSIP: ${s.gossip}`, VW / 2, py - 22, VW - 160, 17);
    }
    // toast
    if (s.msgT > 0) {
      ctx.fillStyle = '#fff'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'center';
      ctx.shadowColor = '#000'; ctx.shadowBlur = 5;
      ctx.fillText(s.msg, VW / 2, 66); ctx.shadowBlur = 0;
    }
  }

  function wrap(ctx, text, cx, y, maxW, lh) {
    const words = text.split(' '); let line = '', yy = y;
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, cx, yy); line = w; yy += lh; }
      else line = test;
    }
    if (line) ctx.fillText(line, cx, yy);
  }

  function drawTitle(ctx, s, tt) {
    drawTown(ctx, s, tt);
    ctx.fillStyle = 'rgba(10,14,20,0.7)'; ctx.fillRect(0, 0, VW, VH);
    ctx.textAlign = 'center';
    // gossip bubbles decoration
    ctx.fillStyle = 'rgba(255,248,224,0.9)';
    ctx.beginPath(); ctx.ellipse(VW / 2 - 200, VH / 2 - 130, 46, 30, -0.1, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(VW / 2 - 220, VH / 2 - 108); ctx.lineTo(VW / 2 - 200, VH / 2 - 92); ctx.lineTo(VW / 2 - 180, VH / 2 - 106); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(VW / 2 + 200, VH / 2 - 100, 38, 26, 0.12, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(VW / 2 + 182, VH / 2 - 80); ctx.lineTo(VW / 2 + 200, VH / 2 - 66); ctx.lineTo(VW / 2 + 218, VH / 2 - 78); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 54px monospace';
    ctx.fillText('MILL LANE GOSSIP', VW / 2, VH / 2 - 60);
    ctx.fillStyle = '#90caf9'; ctx.font = 'bold 21px monospace';
    ctx.fillText('Three small-town scandals', VW / 2, VH / 2 - 28);
    ctx.fillStyle = '#ccc'; ctx.font = '14px monospace';
    ctx.fillText('Everybody knows. Nobody says.', VW / 2, VH / 2 + 4);
    ctx.fillStyle = '#9ab'; ctx.font = '13px monospace';
    ctx.fillText('you are Millbrook\u2019s busiest busybody — resolve 3 town affairs', VW / 2, VH / 2 + 30);
    ctx.fillText('1/2/3 choose · ENTER advance · beat each task timer', VW / 2, VH / 2 + 54);
    const pulse = 0.6 + Math.sin(tt * 3) * 0.4;
    ctx.fillStyle = `rgba(255,213,79,${pulse})`; ctx.font = 'bold 19px monospace';
    ctx.fillText('— PRESS ENTER —', VW / 2, VH / 2 + 112);
  }

  function drawEnd(ctx, s, win, tt) {
    drawTown(ctx, s, tt);
    ctx.fillStyle = 'rgba(8,10,16,0.8)'; ctx.fillRect(0, 0, VW, VH);
    ctx.textAlign = 'center';
    ctx.fillStyle = win ? '#ffd54f' : '#ef5350'; ctx.font = 'bold 48px monospace';
    ctx.fillText(win ? 'MILLBROOK IS YOURS' : 'THE AFFAIRS FADE', VW / 2, VH / 2 - 40);
    ctx.fillStyle = '#fff'; ctx.font = '19px monospace';
    ctx.fillText(`FINAL SCORE ${s.score} · KARMA ${s.karma >= 0 ? '+' : ''}${s.karma}`, VW / 2, VH / 2);
    ctx.fillStyle = '#9ab'; ctx.font = '14px monospace';
    ctx.fillText(`${s.log.length} decisions logged`, VW / 2, VH / 2 + 30);
    const pulse = 0.6 + Math.sin(tt * 3) * 0.4;
    ctx.fillStyle = `rgba(255,213,79,${pulse})`; ctx.font = 'bold 16px monospace';
    ctx.fillText('— ENTER FOR TITLE —', VW / 2, VH / 2 + 80);
  }

  return { draw, VW, VH };
})();
if (typeof module !== 'undefined') module.exports = RENDER;

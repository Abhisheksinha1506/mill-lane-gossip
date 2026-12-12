'use strict';
const RENDER = (() => {
  const VW = 960, VH = 640;
  // isometric diamond tiles for backdrop
  function isoTile(ctx, cx, cy, w, h, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - h / 2); ctx.lineTo(cx + w / 2, cy); ctx.lineTo(cx, cy + h / 2); ctx.lineTo(cx - w / 2, cy);
    ctx.closePath(); ctx.fill();
  }
  function drawTown(ctx, s, t) {
    // sky
    const sky = ctx.createLinearGradient(0, 0, 0, VH * 0.55);
    sky.addColorStop(0, '#87b5d9'); sky.addColorStop(1, '#d9e8f0');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, VW, VH * 0.55);
    // sun
    ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(VW - 120, 80, 34, 0, 7); ctx.fill();
    // ground
    ctx.fillStyle = '#7fae5a'; ctx.fillRect(0, VH * 0.45, VW, VH * 0.55);
    // isometric grid of plots
    const tw = 64, th = 32;
    for (let i = -6; i < 16; i++) for (let j = 0; j < 8; j++) {
      const cx = 80 + i * tw + j * tw * 0.5;
      const cy = VH * 0.47 + j * th - i * th * 0.18;
      if (cx < -80 || cx > VW + 80) continue;
      const shade = ((i + j) % 3 === 0) ? '#8fbc66' : ((i * 7 + j * 3) % 5 === 0 ? '#a3c97b' : '#86b25e');
      isoTile(ctx, cx, cy, tw, th, shade);
      // little house on some plots
      if ((i * 13 + j * 7) % 11 === 0) {
        ctx.fillStyle = '#8d6e63';
        ctx.fillRect(cx - 14, cy - 22, 28, 20);
        ctx.fillStyle = '#5d4037';
        ctx.beginPath(); ctx.moveTo(cx - 18, cy - 22); ctx.lineTo(cx, cy - 34); ctx.lineTo(cx + 18, cy - 22); ctx.fill();
        ctx.fillStyle = '#ffe082'; ctx.fillRect(cx - 4, cy - 14, 8, 8);
      }
    }
    // season tint overlay
    const tints = ['rgba(120,200,255,0.08)', 'rgba(255,220,120,0.10)', 'rgba(230,140,60,0.10)', 'rgba(200,220,255,0.14)'];
    ctx.fillStyle = tints[t % 4]; ctx.fillRect(0, 0, VW, VH);
    // season label
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(12, 12, 130, 30);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px monospace'; ctx.textAlign = 'left';
    ctx.fillText(`${DATA.seasons[t]} · Plot ${s.plot + 1}/3`, 22, 32);
  }
  function draw(ctx, s) {
    ctx.fillStyle = '#0b0e14'; ctx.fillRect(0, 0, VW, VH);
    if (s.phase === 'title') return drawTitle(ctx, s);
    if (s.phase === 'win') return drawEnd(ctx, s, true);
    drawTown(ctx, s, s.season);
    // HUD top-right: karma/status/score
    ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(VW - 300, 12, 288, 74);
    ctx.font = 'bold 13px monospace'; ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd54f'; ctx.fillText(`KARMA ${s.karma >= 0 ? '+' : ''}${s.karma}`, VW - 288, 34);
    ctx.fillStyle = '#90caf9'; ctx.fillText(`STATUS: ${SIM.statusName(s.karma).toUpperCase()}`, VW - 288, 54);
    ctx.fillStyle = '#a5d6a7'; ctx.fillText(`SCORE ${s.score}`, VW - 288, 74);
    // affair panel
    const py = VH * 0.55;
    ctx.fillStyle = 'rgba(20,24,34,0.96)'; ctx.fillRect(30, py, VW - 60, VH - py - 30);
    ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2; ctx.strokeRect(30, py, VW - 60, VH - py - 30);
    if (s.phase === 'intro' || s.phase === 'plotend') {
      const plot = DATA.plots[s.phase === 'intro' ? s.plot : s.plot];
      ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 26px monospace'; ctx.textAlign = 'center';
      ctx.fillText(`PLOT ${plot.id}: ${plot.title.toUpperCase()}`, VW / 2, py + 44);
      ctx.fillStyle = '#eee'; ctx.font = '15px monospace';
      wrap(ctx, plot.intro || plot.passText, VW / 2, py + 90, VW - 160, 22);
      ctx.fillStyle = s.phase === 'plotend' ? '#a5d6a7' : '#ffd54f';
      ctx.font = 'bold 15px monospace';
      ctx.fillText(s.phase === 'intro' ? '— PRESS ENTER TO BEGIN —' : '— NEXT PLOT INCOMING —', VW / 2, VH - 52);
      return;
    }
    if (s.phase === 'choice') {
      ctx.fillStyle = '#a5d6a7'; ctx.font = 'bold 22px monospace'; ctx.textAlign = 'center';
      ctx.fillText('AFFAIR RESOLVED — FOR NOW', VW / 2, py + 50);
      ctx.fillStyle = '#ccc'; ctx.font = '14px monospace';
      const last = s.log[s.log.length - 1];
      if (last) wrap(ctx, `"${last.choice}" — karma ${last.karma >= 0 ? '+' : ''}${last.karma}, score +${last.score}`, VW / 2, py + 90, VW - 200, 22);
      ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 15px monospace';
      ctx.fillText('— PRESS ENTER FOR NEXT TASK —', VW / 2, VH - 52);
      return;
    }
    // task phase
    const t = SIM.currentTask(s);
    if (!t) return;
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 22px monospace'; ctx.textAlign = 'center';
    ctx.fillText(t.title.toUpperCase(), VW / 2, py + 42);
    ctx.fillStyle = '#ddd'; ctx.font = '14px monospace';
    wrap(ctx, t.text, VW / 2, py + 78, VW - 140, 22);
    // timer bar
    const frac = Math.max(0, s.timer / t.timer);
    ctx.fillStyle = '#000'; ctx.fillRect(VW / 2 - 160, py + 130, 320, 14);
    ctx.fillStyle = frac > 0.4 ? '#66bb6a' : '#ef5350'; ctx.fillRect(VW / 2 - 158, py + 132, 316 * frac, 10);
    ctx.fillStyle = '#999'; ctx.font = '11px monospace'; ctx.textAlign = 'center';
    ctx.fillText(`time left: ${Math.ceil(s.timer)}s`, VW / 2, py + 160);
    // choices
    const cw = (VW - 120) / t.choices.length;
    t.choices.forEach((c, i) => {
      const cx = 60 + cw * i + cw / 2;
      ctx.fillStyle = i % 2 ? '#2c3a52' : '#243246';
      ctx.fillRect(cx - cw / 2 + 8, py + 178, cw - 16, VH - py - 178 - 52);
      ctx.strokeStyle = '#546e7a'; ctx.strokeRect(cx - cw / 2 + 8, py + 178, cw - 16, VH - py - 178 - 52);
      ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center';
      ctx.fillText(`[${i + 1}]`, cx, py + 200);
      ctx.fillStyle = '#eee'; ctx.font = '12px monospace';
      wrap(ctx, c.label, cx, py + 222, cw - 24, 18);
    });
    // gossip ticker
    if (s.gossip) {
      ctx.fillStyle = 'rgba(255,183,77,0.95)'; ctx.fillRect(30, py - 34, VW - 60, 28);
      ctx.fillStyle = '#3e2723'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center';
      ctx.fillText(`GOSSIP: ${s.gossip}`, VW / 2, py - 15);
    }
    // toast
    if (s.msgT > 0) { ctx.fillStyle = '#fff'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'center'; ctx.fillText(s.msg, VW / 2, 66); }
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
  function drawTitle(ctx, s) {
    drawTown(ctx, s, 0);
    ctx.fillStyle = 'rgba(10,14,20,0.72)'; ctx.fillRect(0, 0, VW, VH);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 52px monospace';
    ctx.fillText('MILL LANE GOSSIP', VW / 2, VH / 2 - 80);
    ctx.fillStyle = '#90caf9'; ctx.font = 'bold 20px monospace';
    ctx.fillText('Three small-town scandals', VW / 2, VH / 2 - 50);
    ctx.fillStyle = '#bbb'; ctx.font = '14px monospace';
    ctx.fillText('Everybody knows. Nobody says.', VW / 2, VH / 2 - 18);
    ctx.fillText('you are Millbrook\u2019s busiest busybody — resolve 3 town affairs', VW / 2, VH / 2 + 8);
    ctx.fillText('1/2/3 choose · ENTER advance · beat each task timer', VW / 2, VH / 2 + 34);
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 18px monospace';
    ctx.fillText('— PRESS ENTER —', VW / 2, VH / 2 + 90);
  }
  function drawEnd(ctx, s, win) {
    ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillRect(0, 0, VW, VH);
    ctx.textAlign = 'center';
    ctx.fillStyle = win ? '#ffd54f' : '#ef5350';
    ctx.font = 'bold 44px monospace';
    ctx.fillText(win ? 'MILLBROOK IS YOURS' : 'THE AFFAIRS FADE', VW / 2, VH / 2 - 40);
    ctx.fillStyle = '#fff'; ctx.font = '19px monospace';
    ctx.fillText(`FINAL SCORE ${s.score} · KARMA ${s.karma >= 0 ? '+' : ''}${s.karma}`, VW / 2, VH / 2);
    ctx.fillText(`${s.log.length} decisions logged`, VW / 2, VH / 2 + 30);
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 16px monospace';
    ctx.fillText('— ENTER FOR TITLE —', VW / 2, VH / 2 + 80);
  }
  return { draw, VW, VH };
})();

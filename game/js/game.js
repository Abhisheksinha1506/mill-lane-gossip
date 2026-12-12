'use strict';
(function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  canvas.width = RENDER.VW; canvas.height = RENDER.VH;
  const s = SIM.create();
  const keys = {}; let last = 0;
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if ([' '].includes(k)) e.preventDefault();
    if (!keys[k]) {
      if (s.phase === 'title' && (k === 'enter' || k === ' ')) SIM.start(s);
      else if (s.phase === 'intro' || s.phase === 'choice') { if (k === 'enter' || k === ' ') SIM.advance(s); }
      else if (s.phase === 'task') {
        const n = k === '1' ? 0 : k === '2' ? 1 : k === '3' ? 2 : k === '4' ? 3 : -1;
        if (n >= 0) SIM.choose(s, n);
      } else if (s.phase === 'win') { s.phase = 'title'; s.score = 0; }
    }
    keys[k] = true;
  });
  addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
  function frame(ts) {
    requestAnimationFrame(frame);
    if (!last) last = ts;
    const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
    if (['intro','task','choice','plotend','win'].includes(s.phase)) SIM.step(s, dt);
    RENDER.draw(ctx, s);
  }
  requestAnimationFrame(frame);
})();

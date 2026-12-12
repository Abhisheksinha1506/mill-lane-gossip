'use strict';
// Scenario engine modeled on the recovered COMPILE.C vocabulary:
// PLOT -> TASK chain with FATHER/SON branching, KARMA/STATUS/SEASON/
// SCORE modifiers, per-task TIMER, and GOSSIP interstitials.
const SIM = (() => {
  function create() {
    return { phase: 'title', plot: 0, task: 0, karma: 0, score: 0, season: 0,
      status: 2, timer: 0, time: 0, msg: '', msgT: 0, gossip: null, gossipT: 0,
      log: [], overT: 0 };
  }
  function toast(s, m) { s.msg = m; s.msgT = 2.0; }
  function statusName(k) {
    if (k <= -8) return DATA.statusNames[0];
    if (k <= -3) return DATA.statusNames[1];
    if (k <= 3) return DATA.statusNames[2];
    if (k <= 8) return DATA.statusNames[3];
    return DATA.statusNames[4];
  }
  function startPlot(s, pi) {
    s.plot = pi; s.task = 0; s.karma = 0; s.score = 0; s.season = DATA.plots[pi].season;
    s.status = 2; s.gossip = null; s.overT = 0;
    s.phase = 'intro';
  }
  function start(s) { startPlot(s, 0); }
  function currentTask(s) { return DATA.plots[s.plot].tasks[s.task]; }
  function beginTask(s) {
    const t = currentTask(s);
    s.timer = t.timer;
    s.phase = 'task';
    toast(s, `TASK: ${t.title}`);
  }
  function advance(s) {
    if (s.phase === 'intro' || s.phase === 'choice') beginTask(s);
  }
  function choose(s, idx) {
    if (s.phase !== 'task') return false;
    const t = currentTask(s);
    const c = t.choices[idx];
    if (!c) return false;
    s.karma = Math.max(-20, Math.min(20, s.karma + c.karma));
    s.score += c.score;
    if (c.season !== undefined) s.season = (s.season + c.season) % DATA.seasons.length;
    s.status = Math.max(0, Math.min(4, 2 + Math.floor(s.karma / 6)));
    s.log.push({ task: t.title, choice: c.label, karma: c.karma, score: c.score });
    if (c.gossip) { s.gossip = c.gossip; s.gossipT = 4.5; }
    s.task = c.next;
    if (s.task < 0) {
      s.score += 200 + Math.max(0, s.karma) * 15;
      s.phase = 'plotend'; s.overT = 0;
      toast(s, DATA.plots[s.plot].passText);
    } else {
      s.phase = 'choice';
      toast(s, c.label.toUpperCase().slice(0, 60));
    }
    return true;
  }
  function step(s, dt) {
    s.time += dt;
    if (s.msgT > 0) s.msgT -= dt;
    if (s.gossipT > 0) { s.gossipT -= dt; if (s.gossipT <= 0) s.gossip = null; }
    if (s.phase === 'plotend') {
      s.overT += dt;
      if (s.overT > 3.0) {
        if (s.plot + 1 >= DATA.plots.length) { s.phase = 'win'; s.overT = 0; }
        else startPlot(s, s.plot + 1);
      }
      return;
    }
    if (s.phase !== 'task') return;
    s.timer -= dt;
    if (s.timer <= 0) {
      s.timer = 0;
      s.karma = Math.max(-20, s.karma - 3);
      s.score = Math.max(0, s.score - 25);
      s.log.push({ task: currentTask(s).title, choice: '(ran out of time)', karma: -3, score: -25 });
      const last = currentTask(s).choices[currentTask(s).choices.length - 1];
      s.task = last ? last.next : -1;
      if (s.task < 0) { s.phase = 'plotend'; s.overT = 0; }
      else s.phase = 'choice';
      toast(s, 'OUT OF TIME — the affair slipped away');
    }
  }
  return { create, start, step, choose, advance, currentTask, statusName };
})();
if (typeof module !== 'undefined') module.exports = SIM;

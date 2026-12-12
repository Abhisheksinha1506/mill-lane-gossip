'use strict';
const path = require('path');
global.DATA = require(path.join(__dirname, '..', 'js', 'data.js'));
const SIM = require(path.join(__dirname, '..', 'js', 'sim.js'));
let pass = 0, fail = 0;
const ok = (c, n) => { if (c) { pass++; } else { fail++; console.log('FAIL:', n); } };
function stepN(s, secs) { const n = Math.round(secs / 0.016); for (let i = 0; i < n; i++) SIM.step(s, 0.016); }

ok(DATA.plots.length === 3, '3 plots');
ok(DATA.plots.every(p => p.tasks.length === 4), '4 tasks each');
ok(DATA.statusNames.length === 5, 'status tiers');

const s = SIM.create();
ok(s.phase === 'title', 'title');
SIM.start(s);
ok(s.phase === 'intro', 'intro');
ok(s.season === 0, 'spring start');
SIM.advance(s);
ok(s.phase === 'task', 'task begins');
const t0 = SIM.currentTask(s);
ok(t0.timer === 30, 'timer set');

// choose first option
const karma0 = s.karma, score0 = s.score;
ok(SIM.choose(s, 0), 'choice accepted');
ok(s.karma !== karma0 || s.score !== score0, 'effects applied');
ok(s.phase === 'choice', '-> choice interstitial');
SIM.advance(s);
ok(s.phase === 'task', 'next task');
ok(SIM.currentTask(s).title === DATA.plots[0].tasks[1].title, 'routed to task 1');

// invalid choice rejected
ok(!SIM.choose(s, 99), 'bad index rejected');

// timer expiry -> forced fail
const s2 = SIM.create(); SIM.start(s2); SIM.advance(s2);
const k0 = s2.karma, sc0 = s2.score;
stepN(s2, 31);
ok(s2.phase !== 'task' || s2.timer === 0, 'timer expired');
ok(s2.karma < k0 || s2.score < sc0, 'timeout penalty applied');
ok(s2.phase === 'choice' || s2.phase === 'plotend', 'timeout advances');

// full playthrough all 3 plots, always pick choice 0
const s3 = SIM.create(); SIM.start(s3);
let guard = 0;
while (s3.phase !== 'win' && guard++ < 5000) {
  if (s3.phase === 'intro' || s3.phase === 'choice') SIM.advance(s3);
  else if (s3.phase === 'task') SIM.choose(s3, 0);
  else if (s3.phase === 'plotend') { SIM.step(s3, 3.1); }
  else break;
}
ok(s3.phase === 'win', 'win after 3 plots: ' + s3.phase);
ok(s3.score > 0, 'score accumulated: ' + s3.score);
ok(s3.log.length >= 10, 'decisions logged: ' + s3.log.length);

// alternative path: last choices
const s4 = SIM.create(); SIM.start(s4);
guard = 0;
while (s4.phase !== 'win' && guard++ < 5000) {
  if (s4.phase === 'intro' || s4.phase === 'choice') SIM.advance(s4);
  else if (s4.phase === 'task') SIM.choose(s4, SIM.currentTask(s4).choices.length - 1);
  else if (s4.phase === 'plotend') SIM.step(s4, 3.1);
  else break;
}
ok(s4.phase === 'win', 'alt path wins too');
ok(s4.score !== s3.score || s4.karma !== s3.karma, 'paths diverge');

// status name function
ok(SIM.statusName(-10) === 'Scandal', 'status low');
ok(SIM.statusName(10) === 'Town Legend', 'status high');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

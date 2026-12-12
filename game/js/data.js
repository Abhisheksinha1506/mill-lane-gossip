'use strict';
// defines PLOTs of TASKs with FATHER/SON links, STATUS, SEASON, KARMA,
// SCORE, TIMER, CAST scripts, GOSSIP entries, EVENTS, and TASKBUILD
// building placements. Isometric town sim, v1.0J demo, unfinished UI.
const DATA = {
  seasons: ['Spring', 'Summer', 'Autumn', 'Winter'],
  // status band names by karma tier
  statusNames: ['Scandal', 'Whispered', 'Noticed', 'Talked About', 'Town Legend'],
  plots: [
    {
      id: 1, title: 'The Baker\u2019s Missing Flour', season: 0,
      intro: 'Half the town swears Marla\u2019s bakery is haunted. The other half swears she\u2019s skimming the till. As Millbrook\u2019s premier busybody, the affair is yours.',
      tasks: [
        { title: 'The Quiet Morning', text: 'You arrive at Marla\u2019s before dawn. The ovens are cold — no bread today — yet a fresh loaf sits on the counter. She won\u2019t meet your eye.',
          timer: 30, karma: 0, score: 0, season: 0,
          choices: [
            { label: 'Press her gently about the loaf', karma: 2, score: 30, season: 0, gossip: 'Someone saw you cozying up to Marla at dawn.', next: 1 },
            { label: 'Sneak a peek at the flour sacks', karma: -1, score: 10, season: 0, gossip: 'Marla claims someone rifled her storeroom in the night.', next: 2 },
            { label: 'Buy a pastry and play dumb', karma: 1, score: 15, season: 0, next: 3 },
          ] },
        { title: 'The Night Baker', text: 'A neighbor swears she saw Marla\u2019s windows lit at 3 AM, flour on her apron, muttering about "the real recipe."',
          timer: 30, karma: 0, score: 0, season: 0,
          choices: [
            { label: 'Confront her about night baking', karma: 3, score: 40, season: 0, gossip: 'Marla admitted she bakes for the night-shift workers.', next: 2 },
            { label: 'Spread the rumor yourself', karma: -3, score: 60, season: 1, gossip: 'The whole street now believes Marla deals with ghosts.', next: 2 },
            { label: 'Investigate the night crowd', karma: 2, score: 35, season: 0, gossip: 'You found three mill workers buying bread at dawn.', next: 2 },
          ] },
        { title: 'The Storeroom', text: 'The flour sacks are half-empty but the books balance perfectly. Someone is buying flour — and it isn\u2019t for bread.',
          timer: 35, karma: 0, score: 0, season: 0,
          choices: [
            { label: 'Follow the flour trail', karma: 2, score: 45, season: 0, next: 3 },
            { label: 'Accuse the neighbor\u2019s kid', karma: -4, score: 50, season: 0, gossip: 'The kid\u2019s parents are furious; the truth is still out there.', next: 3 },
          ] },
        { title: 'The Reveal', text: 'It\u2019s the night-shift mill workers — Marla bakes for them at cost because the company canteen closed. The "haunting" is just dough at 3 AM.',
          timer: 25, karma: 0, score: 0, season: 0,
          choices: [
            { label: 'Write the heartwarming exposé', karma: 5, score: 80, season: 2, gossip: 'Marla\u2019s night bakery is now the talk of Millbrook — in a good way.', next: -1 },
            { label: 'Sell it as a ghost story', karma: -2, score: 90, season: 2, gossip: 'Tourists now flock to photograph Marla\u2019s "haunted" bakery.', next: -1 },
          ] },
      ],
      passText: 'The affair resolves — one way or another, Millbrook will never forget it.',
    },
    {
      id: 2, title: 'The Mayor\u2019s Midlife Crisis', season: 1,
      intro: 'Mayor Tansley bought a motorcycle. Then a boat. Then a suspiciously large telescope pointed at the neighbor\u2019s garden. Town council is in an uproar — and you hold the only notebook.',
      tasks: [
        { title: 'The Motorcycle', text: 'The mayor roared through the square at dawn, helmet-less, waving at everyone. Half the town cheered; the other half called the police.',
          timer: 30, karma: 0, score: 0, season: 1,
          choices: [
            { label: 'Champion his youthful spark', karma: 3, score: 35, season: 1, gossip: 'Kids now think the mayor is the coolest grandpa alive.', next: 1 },
            { label: 'Demand he act his age', karma: -2, score: 20, season: 1, next: 2 },
          ] },
        { title: 'The Boat', text: 'A speedboat now sits in the mayor\u2019s yard — on a town with no lake bigger than a pond. The paperwork says "coastal patrol vessel."',
          timer: 35, karma: 0, score: 0, season: 1,
          choices: [
            { label: 'Audit the purchase records', karma: 2, score: 50, season: 1, gossip: 'The boat was bought with "infrastructure funds." Awkward.', next: 2 },
            { label: 'Report it as an eyesore', karma: -1, score: 25, season: 1, next: 2 },
          ] },
        { title: 'The Telescope', text: 'Every night at 9 PM the telescope swings toward Councilman Vane\u2019s garden. He\u2019s been "coincidentally" mowing at that hour for weeks.',
          timer: 35, karma: 0, score: 0, season: 1,
          choices: [
            { label: 'Confront the mayor directly', karma: 4, score: 70, season: 2, gossip: 'The telescope was for watching the sunrise. The boat was for Vane\u2019s grudges. Everyone\u2019s secrets are out.', next: 3 },
            { label: 'Blackmail him into fixing the bridge', karma: -5, score: 95, season: 2, gossip: 'The bridge got fixed overnight — at suspicious cost.', next: 3 },
          ] },
        { title: 'The Vote', text: 'Council votes on whether the mayor serves out his term. The whole town is watching YOUR reporting.',
          timer: 30, karma: 0, score: 0, season: 2,
          choices: [
            { label: 'Defend him — town needs his energy', karma: 4, score: 60, season: 2, next: -1 },
            { label: 'Call for his resignation', karma: -4, score: 85, season: 2, gossip: 'The mayor resigned "to spend more time with his boat."', next: -1 },
          ] },
      ],
      passText: 'The council chamber empties. Whatever happens next, it happened because of you.',
    },
    {
      id: 3, title: 'The Ghost of Mill Lane', season: 2,
      intro: 'Every autumn the old mill on Mill Lane "haunts" — lights flicker, bells ring, and someone leaves fresh flowers on the doorstep. This year, you decide to solve it once and for all.',
      tasks: [
        { title: 'The Lights', text: 'At midnight the mill windows glow amber. The power company swears the line was cut years ago.',
          timer: 30, karma: 0, score: 0, season: 2,
          choices: [
            { label: 'Stake out the mill', karma: 3, score: 40, season: 2, next: 1 },
            { label: 'Declare it atmospheric and move on', karma: -1, score: 15, season: 2, next: 2 },
          ] },
        { title: 'The Flowers', text: 'Fresh zinnias appear every Sunday on the mill steps. Nobody admits planting them — except old Tomas, who "just likes flowers."',
          timer: 30, karma: 0, score: 0, season: 2,
          choices: [
            { label: 'Thank Tomas publicly', karma: 5, score: 55, season: 3, gossip: 'The "ghost" is just Tomas remembering his late wife. The town cries happy tears.', next: 3 },
            { label: 'Expose him as a fraud', karma: -6, score: 80, season: 3, gossip: 'Tomas stopped leaving flowers. The mill feels lonelier now.', next: 3 },
          ] },
        { title: 'The Bell', text: 'The mill bell rings at dusk — though it was removed in 1974. Someone is ringing it from inside.',
          timer: 35, karma: 0, score: 0, season: 2,
          choices: [
            { label: 'Join the vigil and listen', karma: 2, score: 35, season: 2, next: 3 },
            { label: 'Report a hazard to the county', karma: -2, score: 30, season: 2, gossip: 'County inspectors found nothing but dust and Tomas\u2019s radio.', next: 3 },
          ] },
        { title: 'The Last Light', text: 'One more autumn dusk. The lights flicker — and this time you know who\u2019s inside.',
          timer: 25, karma: 0, score: 0, season: 3,
          choices: [
            { label: 'Let the ghost keep its peace', karma: 4, score: 70, season: 3, gossip: 'Millbrook agrees: some ghosts are just people keeping watch.', next: -1 },
            { label: 'Demand answers one final time', karma: -3, score: 60, season: 3, gossip: 'The mill goes dark for good. Whether that\u2019s sadder or better, nobody says.', next: -1 },
          ] },
      ],
      passText: 'The affair is closed. The file goes in the drawer — but the town never quite forgets.',
    },
  ],
};
if (typeof module !== 'undefined') module.exports = DATA;

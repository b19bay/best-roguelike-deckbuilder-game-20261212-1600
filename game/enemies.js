// HIVEFALL — the raiders. Every enemy telegraphs its next move as an intent
// badge, and the badge never lies: what it says is what it does.
(function (root) {
  'use strict';

  // Move kinds: hit (damage), hits (damage x times), armour (block),
  // buff (strength), steal (honey), summon (call an ally), weaken (queen
  // gains less Wax), chill (less smoke next turn), mark-strip is not a thing:
  // pheromone only fades when its bearer dies.
  const ENEMIES = [
    // ---- ring 1: the outer comb ------------------------------------------
    { id: 'scout-hornet', name: 'Scout Hornet', act: 1, hp: 19, art: 'hornet', hue: '#d97b29',
      blurb: 'It found the comb. It will tell the others.',
      moves: [
        { kind: 'hit', n: 5, label: 'Sting 5' },
        { kind: 'hit', n: 4, label: 'Jab 4' },
        { kind: 'buff', n: 2, label: 'Frenzy +2' }
      ] },
    { id: 'wasp-raider', name: 'Wasp Raider', act: 1, hp: 24, art: 'wasp', hue: '#c9a227',
      blurb: 'Here for the honey, happy to fight for it.',
      moves: [
        { kind: 'steal', n: 12, label: 'Steal 12 honey' },
        { kind: 'hit', n: 6, label: 'Slash 6' },
        { kind: 'hit', n: 5, label: 'Slash 5' }
      ] },
    { id: 'robber-fly', name: 'Robber Fly', act: 1, hp: 16, art: 'fly', hue: '#7a6a4f',
      blurb: 'Fast, rude, and gone before the guard arrives.',
      moves: [
        { kind: 'hits', n: 3, times: 3, label: 'Dart 3x3' },
        { kind: 'hit', n: 5, label: 'Bite 5' }
      ] },
    { id: 'ant-column', name: 'Ant Column', act: 1, hp: 30, art: 'ants', hue: '#8a4b2a',
      blurb: 'Not one enemy. A road that bites.',
      moves: [
        { kind: 'hits', n: 2, times: 4, label: 'Swarm 2x4' },
        { kind: 'armour', n: 8, label: 'Pile up 8' },
        { kind: 'hit', n: 8, label: 'Surge 8' }
      ] },

    // ---- ring 2: the brood chambers ---------------------------------------
    { id: 'paper-wasp', name: 'Paper Wasp', act: 2, hp: 42, art: 'wasp', hue: '#b08968',
      blurb: 'Builds its own comb from your dead.',
      moves: [
        { kind: 'hit', n: 11, label: 'Sting 11' },
        { kind: 'armour', n: 12, label: 'Paper wall 12' },
        { kind: 'hits', n: 4, times: 3, label: 'Rake 4x3' }
      ] },
    { id: 'bee-wolf', name: 'Bee Wolf', act: 2, hp: 46, art: 'wolf', hue: '#5d6b8a',
      blurb: 'It does not want honey. It wants bees.',
      moves: [
        { kind: 'hit', n: 13, label: 'Maul 13' },
        { kind: 'weaken', n: 2, label: 'Crush wax' },
        { kind: 'hit', n: 9, label: 'Snap 9' }
      ] },
    { id: 'mantis', name: 'Mantis', act: 2, hp: 40, art: 'mantis', hue: '#5f8f4e',
      blurb: 'Still as a stem. Then not still at all.',
      moves: [
        { kind: 'buff', n: 3, label: 'Coil +3' },
        { kind: 'hit', n: 16, label: 'Scythe 16' },
        { kind: 'hit', n: 8, label: 'Clip 8' }
      ] },
    { id: 'orb-weaver', name: 'Orb Weaver', act: 2, hp: 44, art: 'spider', hue: '#4a4a68',
      blurb: 'The web was strung across the flight path days ago.',
      moves: [
        { kind: 'weaken', n: 2, label: 'Web the comb' },
        { kind: 'hit', n: 10, label: 'Fangs 10' },
        { kind: 'hits', n: 3, times: 4, label: 'Pluck 3x4' }
      ] },

    // ---- ring 3: the winter dark ------------------------------------------
    { id: 'frost-mite', name: 'Frost Mite', act: 3, hp: 38, art: 'mite', hue: '#7fb3c8',
      blurb: 'Winter, arriving one mite at a time.',
      moves: [
        { kind: 'chill', n: 1, label: 'Chill: -1 smoke' },
        { kind: 'hit', n: 10, label: 'Bite 10' },
        { kind: 'hits', n: 4, times: 3, label: 'Gnaw 4x3' }
      ] },
    { id: 'starling', name: 'Starling', act: 3, hp: 58, art: 'bird', hue: '#3e4a5a',
      blurb: 'A beak like a spear, and the whole sky behind it.',
      moves: [
        { kind: 'hit', n: 15, label: 'Spear 15' },
        { kind: 'hits', n: 5, times: 3, label: 'Peck 5x3' },
        { kind: 'buff', n: 2, label: 'Screech +2' }
      ] },
    { id: 'wax-moth', name: 'Wax Moth', act: 3, hp: 52, art: 'moth', hue: '#9a8a6a',
      blurb: 'It eats the walls and lays eggs in the ruins.',
      moves: [
        { kind: 'steal', n: 20, label: 'Eat 20 honey' },
        { kind: 'armour', n: 14, label: 'Silk 14' },
        { kind: 'hit', n: 12, label: 'Gnaw 12' }
      ] },

    // ---- bosses: one at the heart of each ring ----------------------------
    { id: 'hornet-queen', name: 'The Hornet Queen', act: 1, hp: 72, art: 'hornet-queen', hue: '#e08a1e', boss: true,
      blurb: 'She wants this comb for her own brood.',
      moves: [
        { kind: 'summon', summon: 'scout-hornet', label: 'Call a scout' },
        { kind: 'hit', n: 11, label: 'Royal sting 11' },
        { kind: 'hits', n: 4, times: 3, label: 'Wingbeat 4x3' },
        { kind: 'buff', n: 2, label: 'Command +2' }
      ] },
    { id: 'honey-badger', name: 'The Honey Badger', act: 2, hp: 122, art: 'badger', hue: '#6b6b6b', boss: true,
      blurb: 'It has eaten a hundred hives. Yours smells sweet.',
      moves: [
        { kind: 'hit', n: 16, label: 'Claw 16' },
        { kind: 'steal', n: 30, label: 'Gorge 30 honey' },
        { kind: 'hits', n: 6, times: 3, label: 'Maul 6x3' },
        { kind: 'armour', n: 16, label: 'Thick hide 16' }
      ] },
    { id: 'first-frost', name: 'The First Frost', act: 3, hp: 156, art: 'frost', hue: '#a8d4e6', boss: true,
      blurb: 'Not a creature. The season itself, come early.',
      moves: [
        { kind: 'chill', n: 1, label: 'Deep chill: -1 smoke' },
        { kind: 'hit', n: 18, label: 'Freeze 18' },
        { kind: 'hits', n: 6, times: 3, label: 'Hail 6x3' },
        { kind: 'weaken', n: 2, label: 'Brittle wax' },
        { kind: 'buff', n: 2, label: 'Colder +2' }
      ] }
  ];

  const byId = {};
  for (const e of ENEMIES) byId[e.id] = e;

  // Encounter tables per ring: [enemyIds, weight]. Elites hit harder and
  // pay in relics; the boss cell always holds that ring's boss.
  const ENCOUNTERS = {
    1: [
      { foes: ['scout-hornet'], weight: 3 },
      { foes: ['wasp-raider'], weight: 3 },
      { foes: ['robber-fly', 'robber-fly'], weight: 2 },
      { foes: ['ant-column'], weight: 2 },
      { foes: ['scout-hornet', 'robber-fly'], weight: 2 }
    ],
    2: [
      { foes: ['paper-wasp'], weight: 3 },
      { foes: ['bee-wolf'], weight: 3 },
      { foes: ['mantis'], weight: 2 },
      { foes: ['orb-weaver'], weight: 2 },
      { foes: ['paper-wasp', 'scout-hornet'], weight: 2 },
      { foes: ['bee-wolf', 'robber-fly'], weight: 1 }
    ],
    3: [
      { foes: ['frost-mite', 'frost-mite'], weight: 3 },
      { foes: ['starling'], weight: 3 },
      { foes: ['wax-moth'], weight: 2 },
      { foes: ['frost-mite', 'wax-moth'], weight: 2 },
      { foes: ['starling', 'frost-mite'], weight: 1 }
    ]
  };

  const ELITES = {
    1: [{ foes: ['ant-column', 'wasp-raider'], weight: 1 }, { foes: ['scout-hornet', 'scout-hornet'], weight: 1 }],
    2: [{ foes: ['mantis', 'bee-wolf'], weight: 1 }, { foes: ['orb-weaver', 'paper-wasp'], weight: 1 }],
    3: [{ foes: ['starling', 'wax-moth'], weight: 1 }, { foes: ['frost-mite', 'frost-mite', 'frost-mite'], weight: 1 }]
  };

  const BOSSES = { 1: 'hornet-queen', 2: 'honey-badger', 3: 'first-frost' };
  const ACT_NAMES = { 1: 'Ring I — The Outer Comb', 2: 'Ring II — The Brood Chambers', 3: 'Ring III — The Winter Dark' };

  function pickEncounter(rng, act, elite) {
    const table = elite ? ELITES[act] : ENCOUNTERS[act];
    return rng.weighted(table.map(function (row) {
      return { item: row.foes, weight: row.weight };
    })).slice();
  }

  root.HF = root.HF || {};
  root.HF.ENEMIES = ENEMIES;
  root.HF.enemyById = byId;
  root.HF.BOSSES = BOSSES;
  root.HF.ACT_NAMES = ACT_NAMES;
  root.HF.pickEncounter = pickEncounter;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ENEMIES: ENEMIES, enemyById: byId, BOSSES: BOSSES, ACT_NAMES: ACT_NAMES, pickEncounter: pickEncounter, ENCOUNTERS: ENCOUNTERS, ELITES: ELITES };
  }
})(typeof window !== 'undefined' ? window : globalThis);

// HIVEFALL — the 42 bee cards. Five families, one signal colour each:
// sting (red) hits hard and the bee dies, leaving your deck for the run;
// wax (gold) is block; smoke (grey-blue) is energy and draw;
// brood (green) hatches new bees; pheromone (violet) marks and rallies.
(function (root) {
  'use strict';

  // cost = smoke. sting:true means the bee dies when played: the card is
  // removed from the deck for the rest of the run, not just the fight.
  const CARDS = [
    // ---- sting: the deck you spend to live -------------------------------
    { id: 'worker-sting', name: 'Worker Sting', family: 'sting', cost: 1, rarity: 'starter', dmg: 8, sting: true,
      text: 'Deal 8. This bee dies.' },
    { id: 'guard-sting', name: 'Guard Sting', family: 'sting', cost: 1, rarity: 'common', dmg: 10, sting: true,
      text: 'Deal 10. This bee dies.' },
    { id: 'sacrificial-dive', name: 'Sacrificial Dive', family: 'sting', cost: 0, rarity: 'common', dmg: 8, sting: true,
      text: 'Deal 8. This bee dies.' },
    { id: 'barbed-sting', name: 'Barbed Sting', family: 'sting', cost: 1, rarity: 'common', dmg: 8, mark: 2, sting: true,
      text: 'Deal 8. Apply 2 Mark. This bee dies.' },
    { id: 'drone-charge', name: 'Drone Charge', family: 'sting', cost: 1, rarity: 'common', dmg: 6, draw: 1, sting: true,
      text: 'Deal 6. Draw 1. This bee dies.' },
    { id: 'twin-sting', name: 'Twin Sting', family: 'sting', cost: 2, rarity: 'uncommon', dmg: 7, hits: 2, sting: true,
      text: 'Deal 7 twice. This bee dies.' },
    { id: 'venom-sac', name: 'Venom Sac', family: 'sting', cost: 2, rarity: 'uncommon', dmg: 17, sting: true,
      text: 'Deal 17. This bee dies.' },
    { id: 'swarm-sting', name: 'Swarm Sting', family: 'sting', cost: 2, rarity: 'uncommon', dmgAll: 7, sting: true,
      text: 'Deal 7 to ALL raiders. This bee dies.' },
    { id: 'queen-guard', name: "Queen's Guard", family: 'sting', cost: 2, rarity: 'uncommon', dmg: 13, block: 7, sting: true,
      text: 'Deal 13. Gain 7 Wax. This bee dies.' },
    { id: 'sting-of-the-hive', name: 'Sting of the Hive', family: 'sting', cost: 2, rarity: 'rare', dmg: 10, dmgPerStung: 2, sting: true,
      text: 'Deal 10, +2 for each bee stung this run. This bee dies.' },
    { id: 'last-stand', name: 'Last Stand', family: 'sting', cost: 3, rarity: 'rare', dmg: 27, sting: true,
      text: 'Deal 27. This bee dies a legend.' },

    // ---- wax: the wall between the queen and the winter ------------------
    { id: 'nurse-bee', name: 'Nurse Bee', family: 'wax', cost: 1, rarity: 'starter', block: 8, dmg: 2,
      text: 'Gain 8 Wax. Bite for 2.' },
    { id: 'resin-coat', name: 'Resin Coat', family: 'wax', cost: 0, rarity: 'common', block: 4,
      text: 'Gain 4 Wax.' },
    { id: 'wax-wall', name: 'Wax Wall', family: 'wax', cost: 1, rarity: 'common', block: 10,
      text: 'Gain 10 Wax.' },
    { id: 'sealed-comb', name: 'Sealed Comb', family: 'wax', cost: 1, rarity: 'common', block: 8, retain: true,
      text: 'Retain. Gain 8 Wax.' },
    { id: 'honeycomb-plate', name: 'Honeycomb Plate', family: 'wax', cost: 1, rarity: 'common', block: 6, thorns: 3,
      text: 'Gain 6 Wax. Attackers take 3.' },
    { id: 'propolis-seal', name: 'Propolis Seal', family: 'wax', cost: 2, rarity: 'uncommon', block: 15,
      text: 'Gain 15 Wax.' },
    { id: 'guard-formation', name: 'Guard Formation', family: 'wax', cost: 2, rarity: 'uncommon', block: 9, strength: 1,
      text: 'Gain 9 Wax. Bees deal +1.' },
    { id: 'amber-prison', name: 'Amber Prison', family: 'wax', cost: 2, rarity: 'uncommon', block: 10, weak: 2,
      text: 'Gain 10 Wax. Raider deals 25% less for 2 turns.' },
    { id: 'waxen-dome', name: 'Waxen Dome', family: 'wax', cost: 3, rarity: 'rare', block: 24, thorns: 4,
      text: 'Gain 24 Wax. Attackers take 4.' },

    // ---- smoke: energy, draw, and a calmer hive --------------------------
    { id: 'forager', name: 'Forager', family: 'smoke', cost: 1, rarity: 'starter', draw: 1, honey: 4, dmg: 2,
      text: 'Bite for 2. Draw 1. Gather 4 honey.' },
    { id: 'puff-of-smoke', name: 'Puff of Smoke', family: 'smoke', cost: 0, rarity: 'common', energy: 1, exhaust: true,
      text: 'Gain 1 smoke. Exhaust.' },
    { id: 'calm-the-hive', name: 'Calm the Hive', family: 'smoke', cost: 1, rarity: 'common', draw: 3,
      text: 'Draw 3.' },
    { id: 'scent-mask', name: 'Scent Mask', family: 'smoke', cost: 1, rarity: 'common', weakAll: 2,
      text: 'ALL raiders deal 25% less for 2 turns.' },
    { id: 'drifting-smoke', name: 'Drifting Smoke', family: 'smoke', cost: 0, rarity: 'common', draw: 2, exhaust: true,
      text: 'Draw 2. Exhaust.' },
    { id: 'thick-smoke', name: 'Thick Smoke', family: 'smoke', cost: 1, rarity: 'uncommon', energy: 2,
      text: 'Gain 2 smoke.' },
    { id: 'smoker-bellows', name: 'Smoker Bellows', family: 'smoke', cost: 2, rarity: 'uncommon', energy: 2, draw: 2,
      text: 'Gain 2 smoke. Draw 2.' },
    { id: 'second-wind', name: 'Second Wind', family: 'smoke', cost: 1, rarity: 'uncommon', energy: 1, heal: 4,
      text: 'Gain 1 smoke. The queen heals 4.' },

    // ---- brood: how a spent hive grows back ------------------------------
    { id: 'hatchling', name: 'Hatchling', family: 'brood', cost: 0, rarity: 'common', dmg: 4, sting: true,
      text: 'Deal 4. This bee dies.' },
    { id: 'brood-cell', name: 'Brood Cell', family: 'brood', cost: 1, rarity: 'common', hatch: ['worker-sting', 'worker-sting'],
      text: 'Hatch 2 Worker Stings into your discard.' },
    { id: 'larva-guard', name: 'Larva Guard', family: 'brood', cost: 1, rarity: 'common', block: 5, hatch: ['forager'],
      text: 'Gain 5 Wax. Hatch a Forager into your discard.' },
    { id: 'nurse-swarm', name: 'Nurse Swarm', family: 'brood', cost: 2, rarity: 'uncommon', hatchHand: ['nurse-bee', 'nurse-bee'],
      text: 'Hatch 2 Nurse Bees into your hand.' },
    { id: 'brood-mother', name: 'Brood Mother', family: 'brood', cost: 2, rarity: 'uncommon', draw: 2, hatch: ['nurse-bee', 'nurse-bee'],
      text: 'Draw 2. Hatch 2 Nurse Bees into your discard.' },
    { id: 'spring-hatch', name: 'Spring Hatch', family: 'brood', cost: 1, rarity: 'uncommon', hatchHand: ['hatchling', 'hatchling', 'hatchling'],
      text: 'Hatch 3 Hatchlings into your hand.' },
    { id: 'royal-jelly-feast', name: 'Royal Jelly Feast', family: 'brood', cost: 2, rarity: 'rare', heal: 9, hatch: ['queen-guard'],
      text: 'The queen heals 9. Hatch a Queen\'s Guard into your discard.' },
    { id: 'queen-cell', name: 'Queen Cell', family: 'brood', cost: 3, rarity: 'rare', hatchHand: ['queen-guard'], strength: 2,
      text: 'Hatch a Queen\'s Guard into your hand. Bees deal +2.' },

    // ---- pheromone: mark them, then the hive knows where to sting --------
    { id: 'mark-the-raider', name: 'Mark the Raider', family: 'pheromone', cost: 0, rarity: 'common', mark: 3,
      text: 'Apply 3 Mark. Stings deal +2 per Mark.' },
    { id: 'alarm-pheromone', name: 'Alarm Pheromone', family: 'pheromone', cost: 1, rarity: 'common', mark: 4, draw: 1,
      text: 'Apply 4 Mark. Draw 1.' },
    { id: 'rally-scent', name: 'Rally Scent', family: 'pheromone', cost: 1, rarity: 'common', strength: 2,
      text: 'Bees deal +2 this fight.' },
    { id: 'pheromone-trail', name: 'Pheromone Trail', family: 'pheromone', cost: 1, rarity: 'uncommon', markAll: 3,
      text: 'Apply 3 Mark to ALL raiders.' },
    { id: 'death-scent', name: 'Death Scent', family: 'pheromone', cost: 1, rarity: 'uncommon', mark: 5, weak: 1,
      text: 'Apply 5 Mark. Raider deals 25% less for 1 turn.' },
    { id: 'frenzy-scent', name: 'Frenzy Scent', family: 'pheromone', cost: 2, rarity: 'uncommon', draw: 2, strength: 1,
      text: 'Draw 2. Bees deal +1 this fight.' },
    { id: 'queens-command', name: "Queen's Command", family: 'pheromone', cost: 2, rarity: 'rare', strength: 3, draw: 1,
      text: 'Bees deal +3 this fight. Draw 1.' }
  ];

  const byId = {};
  for (const card of CARDS) byId[card.id] = card;

  const STARTER_DECK = [
    'worker-sting', 'worker-sting', 'worker-sting', 'worker-sting', 'worker-sting',
    'nurse-bee', 'nurse-bee', 'nurse-bee', 'nurse-bee',
    'forager', 'forager'
  ];

  const FAMILY = {
    sting:    { label: 'Sting',     color: '#c63a2e', soft: '#f6d9d2' },
    wax:      { label: 'Wax',       color: '#b97e10', soft: '#f7e8c3' },
    smoke:    { label: 'Smoke',     color: '#4d6b7a', soft: '#d8e4ea' },
    brood:    { label: 'Brood',     color: '#4a7c3a', soft: '#ddeccf' },
    pheromone:{ label: 'Pheromone', color: '#6d4a9e', soft: '#e6dcf5' }
  };

  // One-of-three draft after a fight, rarity-weighted. Never offers the
  // three starter cards; a hive grows stranger, not just bigger. One slot
  // is always a sting or brood card, so the colony can always regrow teeth.
  function draftChoices(rng, count, luckBonus) {
    const pool = CARDS.filter(function (c) { return c.rarity !== 'starter'; });
    const weights = { common: 62, uncommon: 30, rare: 8 + (luckBonus || 0) };
    const chosen = [];
    const seen = {};
    const teeth = pool.filter(function (c) {
      return c.family === 'sting' || c.family === 'brood';
    });
    const first = rng.weighted(teeth.map(function (c) {
      return { item: c, weight: weights[c.rarity] };
    }));
    chosen.push(first);
    seen[first.id] = true;
    let guard = 0;
    while (chosen.length < count && guard++ < 200) {
      const card = rng.weighted(pool.map(function (c) {
        return { item: c, weight: weights[c.rarity] };
      }));
      if (seen[card.id]) continue;
      seen[card.id] = true;
      chosen.push(card);
    }
    return rng.shuffle(chosen);
  }

  root.HF = root.HF || {};
  root.HF.CARDS = CARDS;
  root.HF.cardById = byId;
  root.HF.STARTER_DECK = STARTER_DECK;
  root.HF.FAMILY = FAMILY;
  root.HF.draftChoices = draftChoices;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CARDS: CARDS, cardById: byId, STARTER_DECK: STARTER_DECK, FAMILY: FAMILY, draftChoices: draftChoices };
  }
})(typeof window !== 'undefined' ? window : globalThis);

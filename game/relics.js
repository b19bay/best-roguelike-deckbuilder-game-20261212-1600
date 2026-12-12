// HIVEFALL — the 12 honey relics. Won from elites and bosses, bought with
// honey at the comb shop. Each one bends a rule the sting economy relies on.
(function (root) {
  'use strict';

  const RELICS = [
    { id: 'smokers-bell', name: "Smoker's Bell", icon: 'bell',
      text: 'Start each fight with +1 smoke.',
      hook: 'combatStart', smoke: 1 },
    { id: 'royal-jelly', name: 'Royal Jelly', icon: 'jar',
      text: 'The queen heals 8 after each boss.',
      hook: 'bossWin', heal: 8 },
    { id: 'golden-comb', name: 'Golden Comb', icon: 'comb',
      text: 'Gain 25% more honey from fights.',
      hook: 'honeyGain', honeyPct: 25 },
    { id: 'barbed-crown', name: 'Barbed Crown', icon: 'crown',
      text: 'Stings deal +3.',
      hook: 'stingDamage', stingBonus: 3 },
    { id: 'wax-seal', name: 'Wax Seal', icon: 'seal',
      text: 'Start each fight with 8 Wax.',
      hook: 'combatStart', block: 8 },
    { id: 'brood-warmer', name: 'Brood Warmer', icon: 'egg',
      text: 'Hatch a Worker Sting into your deck after each fight.',
      hook: 'fightWin', hatchDeck: 'worker-sting' },
    { id: 'pheromone-vial', name: 'Pheromone Vial', icon: 'vial',
      text: 'Raiders start each fight with 2 Mark.',
      hook: 'combatStart', markAll: 2 },
    { id: 'thick-hide', name: 'Thick Hide', icon: 'shield',
      text: 'The queen takes 2 less from every hit.',
      hook: 'damageTaken', flatReduce: 2 },
    { id: 'foragers-map', name: "Forager's Map", icon: 'map',
      text: 'Draft choices after fights: 4 cards instead of 3.',
      hook: 'draft', draftCount: 4 },
    { id: 'amber-heart', name: 'Amber Heart', icon: 'heart',
      text: 'The queen has +12 max health, and heals 12 now.',
      hook: 'pickup', maxHp: 12 },
    { id: 'winter-stores', name: 'Winter Stores', icon: 'pot',
      text: 'Brood-rests heal twice as much.',
      hook: 'rest', restHealPct: 200 },
    { id: 'last-bees-promise', name: "Last Bee's Promise", icon: 'wing',
      text: 'The first sting each fight does not kill the bee.',
      hook: 'stingDeath', spareFirstSting: true }
  ];

  const byId = {};
  for (const r of RELICS) byId[r.id] = r;

  // Relics the hive does not own yet, shuffled for elite/boss/shop offers.
  function unownedRelics(rng, ownedIds) {
    const owned = {};
    for (const id of ownedIds) owned[id] = true;
    return rng.shuffle(RELICS.filter(function (r) { return !owned[r.id]; }));
  }

  root.HF = root.HF || {};
  root.HF.RELICS = RELICS;
  root.HF.relicById = byId;
  root.HF.unownedRelics = unownedRelics;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { RELICS: RELICS, relicById: byId, unownedRelics: unownedRelics };
  }
})(typeof window !== 'undefined' ? window : globalThis);

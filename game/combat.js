// HIVEFALL — the turn engine. Smoke is energy, wax is block, the queen is
// health, and a sting card is a bee that does not come home. Intents are
// chosen before your turn and executed exactly as shown.
(function (root) {
  'use strict';

  const HF = root.HF;

  function makeEnemy(defId, rng) {
    const def = HF.enemyById[defId];
    return {
      defId: defId, name: def.name, art: def.art, hue: def.hue,
      hp: def.hp, maxHp: def.hp, block: 0, strength: 0,
      mark: 0, weak: 0, boss: !!def.boss,
      moveIndex: rng.int(def.moves.length), intent: null
    };
  }

  function chooseIntent(enemy) {
    const def = HF.enemyById[enemy.defId];
    enemy.intent = def.moves[enemy.moveIndex % def.moves.length];
    enemy.moveIndex++;
    return enemy.intent;
  }

  // What the badge says, with strength folded in. The badge never lies.
  function intentLabel(enemy) {
    const move = enemy.intent;
    if (!move) return '';
    if (move.kind === 'hit') return '⚔ ' + (move.n + enemy.strength);
    if (move.kind === 'hits') return '⚔ ' + (move.n + enemy.strength) + '×' + move.times;
    if (move.kind === 'armour') return '🛡 ' + move.n;
    if (move.kind === 'buff') return '⬆ +' + move.n;
    if (move.kind === 'steal') return '🍯 steal ' + move.n;
    if (move.kind === 'summon') return '✦ summon';
    if (move.kind === 'weaken') return '🕸 weaken';
    if (move.kind === 'chill') return '❄ chill';
    return move.label;
  }

  function hasRelic(run, id) { return run.relics.indexOf(id) >= 0; }

  function startCombat(run, foeIds, rng) {
    const state = {
      run: run, rng: rng, turn: 0, over: false, won: false,
      queen: {
        hp: run.hp, maxHp: run.maxHp, block: 0, thorns: 0,
        strength: 0, weakWax: 0
      },
      smoke: 0, smokeMax: 4, chillNext: 0,
      piles: HF.makePiles(run.deck, rng),
      enemies: foeIds.map(function (id) { return makeEnemy(id, rng); }),
      stungThisFight: 0, firstStingSpared: false,
      events: []
    };
    if (hasRelic(run, 'wax-seal')) state.queen.block += 8;
    if (hasRelic(run, 'pheromone-vial')) {
      for (const e of state.enemies) e.mark += 2;
    }
    for (const e of state.enemies) chooseIntent(e);
    beginPlayerTurn(state, true);
    return state;
  }

  function beginPlayerTurn(state, first) {
    state.turn++;
    // The cold creeps in: from turn 11 the queen takes growing damage, so
    // a hive that has spent every sting cannot stall forever.
    if (state.turn > 10 && !state.over) {
      const cold = (state.turn - 10) * 2;
      state.queen.hp -= cold;
      state.events.push({ type: 'queenDamage', amount: cold, dealt: cold, blocked: 0 });
      if (state.queen.hp <= 0) {
        state.queen.hp = 0;
        state.over = true;
        state.won = false;
        state.events.push({ type: 'defeat' });
        return;
      }
    }
    state.queen.block = 0;
    state.queen.thorns = 0;
    let smoke = state.smokeMax - state.chillNext;
    state.chillNext = 0;
    if (first && hasRelic(state.run, 'smokers-bell')) smoke += 1;
    state.smoke = Math.max(0, smoke);
    HF.drawCards(state.piles, state.rng, 5, 10);
    state.events.push({ type: 'turn', turn: state.turn });
  }

  function livingEnemies(state) {
    return state.enemies.filter(function (e) { return e.hp > 0; });
  }

  function needsTarget(card) {
    return !!(card.dmg || card.mark || card.weak);
  }

  function canPlay(state, card) {
    return !state.over && card.cost <= state.smoke;
  }

  // Damage to a raider: wax first, then flesh. Mark makes stings bite
  // deeper; strength makes every bee bite deeper.
  function damageEnemy(state, enemy, base, isSting) {
    let amount = base + state.queen.strength;
    if (isSting) {
      amount += enemy.mark * 2;
      if (hasRelic(state.run, 'barbed-crown')) amount += 3;
    }
    const blocked = Math.min(enemy.block, amount);
    enemy.block -= blocked;
    const dealt = amount - blocked;
    enemy.hp -= dealt;
    state.events.push({ type: 'damage', target: enemy, amount: amount, dealt: dealt, blocked: blocked });
    if (enemy.hp <= 0) {
      enemy.hp = 0;
      state.events.push({ type: 'enemyDown', target: enemy });
    }
    return dealt;
  }

  function damageQueen(state, base, attacker) {
    let amount = base + (attacker ? attacker.strength : 0);
    if (attacker && attacker.weak > 0) amount = Math.floor(amount * 0.75);
    if (hasRelic(state.run, 'thick-hide')) amount = Math.max(0, amount - 2);
    const blocked = Math.min(state.queen.block, amount);
    state.queen.block -= blocked;
    const dealt = amount - blocked;
    state.queen.hp -= dealt;
    state.events.push({ type: 'queenDamage', amount: amount, dealt: dealt, blocked: blocked });
    if (attacker && state.queen.thorns > 0 && attacker.hp > 0) {
      attacker.hp -= state.queen.thorns;
      state.events.push({ type: 'thorns', target: attacker, amount: state.queen.thorns });
      if (attacker.hp <= 0) {
        attacker.hp = 0;
        state.events.push({ type: 'enemyDown', target: attacker });
      }
    }
    if (state.queen.hp <= 0) {
      state.queen.hp = 0;
      state.over = true;
      state.won = false;
      state.events.push({ type: 'defeat' });
    }
  }

  function gainBlock(state, amount) {
    let gain = amount;
    if (state.queen.weakWax > 0) gain = Math.floor(gain * 0.75);
    state.queen.block += gain;
    state.events.push({ type: 'block', amount: gain });
  }

  // Play a card from hand. targetIndex picks the raider for targeted cards;
  // untargeted cards ignore it. Returns true if the card was played.
  function playCard(state, uid, targetIndex) {
    if (state.over) return false;
    const piles = state.piles;
    const slot = piles.hand.findIndex(function (c) { return c.uid === uid; });
    if (slot < 0) return false;
    const instance = piles.hand[slot];
    const card = HF.cardById[instance.cardId];
    if (!canPlay(state, card)) return false;
    const target = livingEnemies(state)[targetIndex || 0] || livingEnemies(state)[0];
    if (needsTarget(card) && !target) return false;

    piles.hand.splice(slot, 1);
    state.smoke -= card.cost;
    state.events.push({ type: 'play', card: card, instance: instance });

    if (card.dmgAll) {
      for (const enemy of livingEnemies(state)) {
        damageEnemy(state, enemy, card.dmgAll, !!card.sting);
      }
    }
    if (card.dmg && target) {
      let base = card.dmg;
      if (card.dmgPerStung) base += card.dmgPerStung * state.run.stungTotal;
      const hits = card.hits || 1;
      for (let h = 0; h < hits && target.hp > 0; h++) {
        damageEnemy(state, target, base, !!card.sting);
      }
    }
    if (card.mark && target) {
      target.mark += card.mark;
      state.events.push({ type: 'mark', target: target, amount: card.mark });
    }
    if (card.markAll) {
      for (const enemy of livingEnemies(state)) enemy.mark += card.markAll;
      state.events.push({ type: 'markAll', amount: card.markAll });
    }
    if (card.weak && target) target.weak += card.weak;
    if (card.weakAll) for (const enemy of livingEnemies(state)) enemy.weak += card.weakAll;
    if (card.block) gainBlock(state, card.block);
    if (card.thorns) state.queen.thorns += card.thorns;
    if (card.strength) state.queen.strength += card.strength;
    if (card.energy) state.smoke += card.energy;
    if (card.honey) state.run.honey += card.honey;
    if (card.heal) {
      state.queen.hp = Math.min(state.queen.maxHp, state.queen.hp + card.heal);
      state.events.push({ type: 'heal', amount: card.heal });
    }
    if (card.hatch) {
      for (const id of card.hatch) piles.discard.push(HF.makeCard(id));
      state.events.push({ type: 'hatch', count: card.hatch.length });
    }
    if (card.hatchHand) {
      for (const id of card.hatchHand) {
        if (piles.hand.length < 10) piles.hand.push(HF.makeCard(id));
        else piles.discard.push(HF.makeCard(id));
      }
      state.events.push({ type: 'hatch', count: card.hatchHand.length });
    }
    if (card.draw) HF.drawCards(piles, state.rng, card.draw, 10);

    // Where the bee ends up: stung bees are gone for the run (unless the
    // Last Bee's Promise spares the first), exhausted cards rest for the
    // fight, everything else goes to discard and will fly again.
    if (card.sting) {
      const spared = hasRelic(state.run, 'last-bees-promise') && !state.firstStingSpared;
      if (spared) {
        state.firstStingSpared = true;
        piles.discard.push(instance);
        state.events.push({ type: 'spared', card: card });
      } else {
        piles.stung.push(instance);
        state.stungThisFight++;
        state.run.stungTotal++;
        state.events.push({ type: 'beeDied', card: card });
      }
    } else if (card.exhaust) {
      piles.exhausted.push(instance);
    } else {
      piles.discard.push(instance);
    }

    checkVictory(state);
    return true;
  }

  function checkVictory(state) {
    if (!state.over && livingEnemies(state).length === 0) {
      state.over = true;
      state.won = true;
      state.events.push({ type: 'victory' });
    }
  }

  // End the player's turn: hand to discard, then every living raider does
  // exactly what its intent badge promised, then a fresh turn begins.
  function endTurn(state) {
    if (state.over) return;
    HF.discardHand(state.piles, HF.cardById);
    state.events.push({ type: 'endTurn' });
    for (const enemy of livingEnemies(state)) {
      if (state.over) break;
      executeIntent(state, enemy);
      if (enemy.weak > 0) enemy.weak--;
    }
    if (state.queen.weakWax > 0) state.queen.weakWax--;
    checkVictory(state);
    if (state.over) return;
    for (const enemy of livingEnemies(state)) {
      enemy.block = 0;
      chooseIntent(enemy);
    }
    beginPlayerTurn(state, false);
  }

  function executeIntent(state, enemy) {
    const move = enemy.intent;
    if (!move || enemy.hp <= 0) return;
    state.events.push({ type: 'enemyAct', enemy: enemy, move: move });
    if (move.kind === 'hit') {
      damageQueen(state, move.n, enemy);
    } else if (move.kind === 'hits') {
      for (let i = 0; i < move.times && !state.over; i++) {
        damageQueen(state, move.n, enemy);
        if (enemy.hp <= 0) break; // thorns may end the argument early
      }
    } else if (move.kind === 'armour') {
      enemy.block += move.n;
    } else if (move.kind === 'buff') {
      enemy.strength += move.n;
    } else if (move.kind === 'steal') {
      const taken = Math.min(state.run.honey, move.n);
      state.run.honey -= taken;
      state.events.push({ type: 'steal', amount: taken });
    } else if (move.kind === 'summon') {
      if (livingEnemies(state).length < 4) {
        const ally = makeEnemy(move.summon, state.rng);
        chooseIntent(ally);
        state.enemies.push(ally);
        state.events.push({ type: 'summon', enemy: ally });
      }
    } else if (move.kind === 'weaken') {
      state.queen.weakWax += move.n;
    } else if (move.kind === 'chill') {
      state.chillNext += move.n;
    }
  }

  // Honey paid for a won fight, before the Golden Comb's cut.
  function fightHoney(rng, act, elite, boss) {
    if (boss) return rng.range(55, 75);
    if (elite) return rng.range(38, 52);
    return rng.range(16, 26) + act * 4;
  }

  HF.startCombat = startCombat;
  HF.playCard = playCard;
  HF.endTurn = endTurn;
  HF.canPlay = canPlay;
  HF.needsTarget = needsTarget;
  HF.livingEnemies = livingEnemies;
  HF.intentLabel = intentLabel;
  HF.fightHoney = fightHoney;
  HF.hasRelic = hasRelic;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      startCombat: startCombat, playCard: playCard, endTurn: endTurn,
      canPlay: canPlay, needsTarget: needsTarget, livingEnemies: livingEnemies,
      intentLabel: intentLabel, fightHoney: fightHoney, hasRelic: hasRelic
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);

// HIVEFALL — the run itself. Title → comb map → combat → draft → deeper
// rings → the First Frost. This file owns state; render.js draws it and
// combat.js referees the fights.
(function (root) {
  'use strict';

  const HF = root.HF;
  const stage = document.getElementById('stage');

  const EVENTS = [
    {
      id: 'wandering-drone', title: 'A wandering drone',
      text: 'A drone from a dead hive begs at the entrance. He is strong, ' +
        'and he is hungry, and winter does not care about either.',
      choices: [
        { label: 'Feed him and take him in', hint: 'Pay 15 honey. Hatch a Guard Sting into the deck.',
          apply: function (run) {
            if (run.honey < 15) return 'Not enough honey.';
            run.honey -= 15;
            run.deck.push(HF.makeCard('guard-sting'));
            return 'He eats, then takes his post at the gate.';
          } },
        { label: 'Drive him off', hint: 'Nothing happens. The comb stays closed.',
          apply: function () { return 'He goes. The entrance stays shut.'; } }
      ]
    },
    {
      id: 'cracked-cell', title: 'A cracked cell',
      text: 'Behind a cracked wall: last summer\'s honey, sealed and ' +
        'forgotten. Something has been nesting in the dark beside it.',
      choices: [
        { label: 'Break it open', hint: 'Gain 35 honey. The queen takes 6 damage from the fall.',
          apply: function (run) {
            run.honey += 35;
            run.hp = Math.max(1, run.hp - 6);
            return 'Sweet, and worth the bruise. Probably.';
          } },
        { label: 'Leave it sealed', hint: 'Heal the queen 5 in the quiet.',
          apply: function (run) {
            run.hp = Math.min(run.maxHp, run.hp + 5);
            return 'Some doors stay shut. The hive rests.';
          } }
      ]
    },
    {
      id: 'old-queen', title: 'The old queen\'s cell',
      text: 'The cell where the last queen died is still warm. The brood ' +
        'inside has been waiting for a sign.',
      choices: [
        { label: 'Wake the brood', hint: 'Hatch a Brood Mother and a Nurse Bee into the deck.',
          apply: function (run) {
            run.deck.push(HF.makeCard('brood-mother'));
            run.deck.push(HF.makeCard('nurse-bee'));
            return 'Wings, everywhere, all at once.';
          } },
        { label: 'Take the royal jelly', hint: 'Heal the queen 12.',
          apply: function (run) {
            run.hp = Math.min(run.maxHp, run.hp + 12);
            return 'It tastes of every summer the hive remembers.';
          } }
      ]
    },
    {
      id: 'smoke-drift', title: 'Smoke on the wind',
      text: 'A beekeeper\'s smoker, far below. The hive goes drowsy and ' +
        'gentle — and for once, nobody wants to sting anything.',
      choices: [
        { label: 'Breathe it in', hint: 'Gain a Puff of Smoke and a Thick Smoke.',
          apply: function (run) {
            run.deck.push(HF.makeCard('puff-of-smoke'));
            run.deck.push(HF.makeCard('thick-smoke'));
            return 'Calm, bottled for later.';
          } },
        { label: 'Seal the entrance', hint: 'Gain 20 honey from the undisturbed stores.',
          apply: function (run) {
            run.honey += 20;
            return 'The smoke passes. The stores stay full.';
          } }
      ]
    }
  ];

  const app = {
    screen: 'title',
    seedText: 'hivefall',
    run: null,
    comb: null,
    currentNodeId: null,
    combat: null,
    selectedUid: null,
    reward: null,
    shop: null,
    event: null,
    modal: null,
    message: ''
  };

  function newRun(seedText) {
    const rng = HF.makeRng(HF.hashSeed(seedText || 'hivefall'));
    HF.resetUids();
    app.run = {
      rng: rng, seedText: seedText,
      hp: 75, maxHp: 75, honey: 40,
      deck: HF.STARTER_DECK.map(function (id) { return HF.makeCard(id); }),
      relics: [], act: 1, stungTotal: 0, fightsWon: 0
    };
    app.comb = HF.generateComb(rng, 1);
    app.currentNodeId = null;
    app.combat = null;
    app.screen = 'map';
    app.message = '';
  }

  function enterNode(nodeId) {
    const run = app.run;
    const node = app.comb.nodes[nodeId];
    if (!node) return;
    const available = HF.availableCells(app.comb, app.currentNodeId);
    if (available.indexOf(nodeId) < 0) return;
    node.visited = true;
    app.currentNodeId = nodeId;
    HF.sfx.click();
    if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
      const foes = node.type === 'boss'
        ? [HF.BOSSES[run.act]]
        : HF.pickEncounter(run.rng, run.act, node.type === 'elite');
      app.combat = HF.startCombat(run, foes, run.rng);
      app.combat.nodeType = node.type;
      app.selectedUid = null;
      app.screen = 'combat';
      drainEvents();
    } else if (node.type === 'rest') {
      app.screen = 'rest';
    } else if (node.type === 'shop') {
      app.shop = makeShopStock(run);
      app.screen = 'shop';
    } else if (node.type === 'event') {
      app.event = run.rng.pick(EVENTS);
      app.screen = 'event';
    }
    draw();
  }

  function makeShopStock(run) {
    const cards = HF.draftChoices(run.rng, 3, 4).map(function (card) {
      const base = { common: 45, uncommon: 70, rare: 110 }[card.rarity] || 60;
      return { card: card, price: base + run.rng.range(-8, 12), sold: false };
    });
    const relics = HF.unownedRelics(run.rng, run.relics).slice(0, 2).map(function (relic) {
      return { relic: relic, price: 130 + run.rng.range(-15, 25), sold: false };
    });
    return { cards: cards, relics: relics };
  }

  function finishNode() {
    const node = app.comb.nodes[app.currentNodeId];
    if (node) node.cleared = true;
    app.combat = null;
    app.reward = null;
    app.shop = null;
    app.event = null;
    if (node && node.type === 'boss') {
      if (app.run.act >= 3) {
        app.screen = 'summary';
        app.wonRun = true;
        HF.sfx.victory();
        draw();
        return;
      }
      app.run.act++;
      if (HF.hasRelic(app.run, 'royal-jelly')) {
        app.run.hp = Math.min(app.run.maxHp, app.run.hp + 8);
      }
      app.comb = HF.generateComb(app.run.rng, app.run.act);
      app.currentNodeId = null;
      app.message = HF.ACT_NAMES[app.run.act];
    }
    app.screen = 'map';
    draw();
  }

  function combatWon() {
    const run = app.run;
    const state = app.combat;
    run.hp = state.queen.hp;
    run.deck = HF.survivors(state.piles);
    run.fightsWon++;
    // The hive tends its queen between raids.
    run.hp = Math.min(run.maxHp, run.hp + 5);
    // The brood cells never quite empty: one replacement hatches after
    // every fight, so a sting spent is a debt, not a death spiral.
    run.deck.push(HF.makeCard('worker-sting'));
    if (HF.hasRelic(run, 'brood-warmer')) run.deck.push(HF.makeCard('worker-sting'));
    let honey = HF.fightHoney(run.rng, run.act, state.nodeType === 'elite', state.nodeType === 'boss');
    if (HF.hasRelic(run, 'golden-comb')) honey = Math.round(honey * 1.25);
    run.honey += honey;
    let relicOffer = null;
    if (state.nodeType === 'elite' || state.nodeType === 'boss') {
      const pool = HF.unownedRelics(run.rng, run.relics);
      if (pool.length) {
        relicOffer = pool[0];
        run.relics.push(relicOffer.id);
        if (relicOffer.id === 'amber-heart') {
          run.maxHp += 12;
          run.hp = Math.min(run.maxHp, run.hp + 12);
        }
      }
    }
    const draftCount = HF.hasRelic(run, 'foragers-map') ? 4 : 3;
    app.reward = {
      choices: HF.draftChoices(run.rng, draftCount, state.nodeType === 'boss' ? 10 : 0),
      honey: honey, relic: relicOffer
    };
    app.screen = 'reward';
    HF.sfx.victory();
    HF.sfx.coin();
    draw();
  }

  function combatLost() {
    app.run.hp = 0;
    app.screen = 'summary';
    app.wonRun = false;
    HF.sfx.defeat();
    draw();
  }

  // Turn combat events into floating numbers and noises, then re-draw.
  function drainEvents() {
    const state = app.combat;
    if (!state) return;
    const events = state.events.splice(0, state.events.length);
    for (const ev of events) {
      if (ev.type === 'damage' && ev.dealt > 0) floatText('-' + ev.dealt, 'dmg', ev.target);
      if (ev.type === 'damage' && ev.dealt === 0) floatText('blocked', 'block-float', ev.target);
      if (ev.type === 'queenDamage' && ev.dealt > 0) { floatText('-' + ev.dealt, 'queen-dmg'); HF.sfx.hurt(); }
      if (ev.type === 'block') floatText('+' + ev.amount + ' wax', 'block-float');
      if (ev.type === 'heal') floatText('+' + ev.amount + ' 👑', 'heal-float');
      if (ev.type === 'beeDied') floatText('✝ bee died', 'died-float');
      if (ev.type === 'enemyDown') HF.sfx.enemyDown();
      if (ev.type === 'steal' && ev.amount > 0) floatText('-' + ev.amount + ' 🍯', 'dmg');
    }
    const danger = state.queen.hp / state.queen.maxHp < 0.35 ? 1 : 0.25;
    HF.setHumDanger(danger);
  }

  function floatText(text, cls, enemy) {
    const layer = stage.querySelector('.float-layer');
    if (!layer) return;
    const el = document.createElement('div');
    el.className = 'floater ' + cls;
    el.textContent = text;
    let left = 18 + Math.random() * 8;
    let top = 30;
    if (enemy && app.combat) {
      const idx = app.combat.enemies.indexOf(enemy);
      const node = stage.querySelector('[data-enemy="' + idx + '"]');
      if (node) {
        const stageRect = stage.getBoundingClientRect();
        const rect = node.getBoundingClientRect();
        left = (rect.left - stageRect.left + rect.width / 2) / stageRect.width * 100;
        top = (rect.top - stageRect.top) / stageRect.height * 100;
      }
    }
    el.style.left = left + '%';
    el.style.top = top + '%';
    layer.appendChild(el);
    setTimeout(function () { el.remove(); }, 1150);
  }

  function draw() {
    let html = '';
    if (app.screen === 'title') {
      html = HF.titleHtml(app.seedText);
    } else {
      html = HF.topBarHtml(app.run, app.screen);
      if (app.message) html += '<div class="toast">' + HF.esc(app.message) + '</div>';
      if (app.screen === 'map') html += HF.mapHtml(app.run, app.comb, app.currentNodeId);
      else if (app.screen === 'combat') html += HF.combatHtml(app.run, app.combat, app.selectedUid);
      else if (app.screen === 'reward') {
        html += HF.rewardHtml(app.run, app.reward.choices, app.reward.honey, app.reward.relic);
      } else if (app.screen === 'shop') html += HF.shopHtml(app.run, app.shop);
      else if (app.screen === 'rest') {
        const heal = Math.round(app.run.maxHp * 0.3) *
          (HF.hasRelic(app.run, 'winter-stores') ? 2 : 1);
        html += HF.restHtml(app.run, Math.min(heal, app.run.maxHp - app.run.hp));
      } else if (app.screen === 'event') html += HF.eventHtml(app.event);
      else if (app.screen === 'summary') html += HF.summaryHtml(app.run, app.wonRun);
    }
    if (app.modal === 'help') html += HF.helpHtml();
    if (app.modal === 'deck' && app.run) html += HF.deckViewHtml(app.run);
    stage.innerHTML = html;
    const seedInput = document.getElementById('seed-input');
    if (seedInput) {
      seedInput.addEventListener('input', function () { app.seedText = seedInput.value; });
    }
  }

  function playSelected(targetIndex) {
    const state = app.combat;
    if (!state || app.selectedUid === null) return;
    const card = state.piles.hand.filter(function (c) { return c.uid === app.selectedUid; })[0];
    if (!card) { app.selectedUid = null; return; }
    const def = HF.cardById[card.cardId];
    if (HF.playCard(state, app.selectedUid, targetIndex)) {
      if (def.family === 'sting') HF.sfx.sting();
      else if (def.family === 'wax') HF.sfx.wax();
      else if (def.family === 'smoke') HF.sfx.smoke();
      else if (def.family === 'brood') HF.sfx.hatch();
      else HF.sfx.cardPlay();
      app.selectedUid = null;
      draw();
      drainEvents();
      afterCombatAction();
    }
  }

  function afterCombatAction() {
    const state = app.combat;
    if (!state || !state.over) return;
    setTimeout(function () {
      if (state.won) combatWon();
      else combatLost();
    }, 650);
  }

  function onCardClicked(uid) {
    const state = app.combat;
    if (!state || state.over) return;
    const instance = state.piles.hand.filter(function (c) { return c.uid === uid; })[0];
    if (!instance) return;
    const card = HF.cardById[instance.cardId];
    if (!HF.canPlay(state, card)) {
      floatText('not enough smoke', 'block-float');
      return;
    }
    app.selectedUid = uid;
    if (!HF.needsTarget(card) || HF.livingEnemies(state).length === 1) {
      playSelected(0);
    } else {
      HF.sfx.click();
      draw();
    }
  }

  stage.addEventListener('click', function (event) {
    const target = event.target;
    HF.startHum();
    const actionEl = target.closest('[data-action]');
    const action = actionEl ? actionEl.getAttribute('data-action') : null;

    if (action === 'start-run') {
      const input = document.getElementById('seed-input');
      newRun(input ? input.value : app.seedText);
      HF.sfx.click();
      draw();
      return;
    }
    if (action === 'help') { app.modal = 'help'; draw(); return; }
    if (action === 'view-deck') { app.modal = 'deck'; draw(); return; }
    if (action === 'close-modal') { app.modal = null; draw(); return; }
    if (action === 'mute') { HF.toggleMute(); draw(); return; }
    if (action === 'end-turn' && app.screen === 'combat') {
      app.selectedUid = null;
      HF.endTurn(app.combat);
      HF.sfx.endTurn();
      draw();
      drainEvents();
      afterCombatAction();
      return;
    }
    if (action === 'skip-reward') { finishNode(); return; }
    if (action === 'leave-shop') { finishNode(); return; }
    if (action === 'rest-heal') {
      const heal = Math.round(app.run.maxHp * 0.3) *
        (HF.hasRelic(app.run, 'winter-stores') ? 2 : 1);
      app.run.hp = Math.min(app.run.maxHp, app.run.hp + heal);
      HF.sfx.hatch();
      finishNode();
      return;
    }
    if (action === 'rest-hatch') {
      app.run.deck.push(HF.makeCard('worker-sting'));
      app.run.deck.push(HF.makeCard('worker-sting'));
      app.run.deck.push(HF.makeCard('nurse-bee'));
      HF.sfx.hatch();
      finishNode();
      return;
    }

    const hex = target.closest('[data-node]');
    if (hex && app.screen === 'map') { enterNode(hex.getAttribute('data-node')); return; }

    const enemyEl = target.closest('[data-enemy]');
    if (enemyEl && app.screen === 'combat' && app.selectedUid !== null) {
      const living = HF.livingEnemies(app.combat);
      const clicked = app.combat.enemies[Number(enemyEl.getAttribute('data-enemy'))];
      const idx = living.indexOf(clicked);
      if (idx >= 0) playSelected(idx);
      return;
    }

    const cardEl = target.closest('[data-card]');
    if (cardEl && app.screen === 'combat' && cardEl.hasAttribute('data-uid')) {
      onCardClicked(Number(cardEl.getAttribute('data-uid')));
      return;
    }
    if (cardEl && app.screen === 'reward') {
      app.run.deck.push(HF.makeCard(cardEl.getAttribute('data-card')));
      HF.sfx.hatch();
      finishNode();
      return;
    }

    const buyCard = target.closest('[data-buy-card]');
    if (buyCard && !buyCard.disabled) {
      const price = Number(buyCard.getAttribute('data-price'));
      app.run.honey -= price;
      app.run.deck.push(HF.makeCard(buyCard.getAttribute('data-buy-card')));
      for (const item of app.shop.cards) {
        if (item.card.id === buyCard.getAttribute('data-buy-card')) item.sold = true;
      }
      HF.sfx.coin();
      draw();
      return;
    }
    const buyRelic = target.closest('[data-buy-relic]');
    if (buyRelic && !buyRelic.disabled) {
      const price = Number(buyRelic.getAttribute('data-price'));
      const relicId = buyRelic.getAttribute('data-buy-relic');
      app.run.honey -= price;
      app.run.relics.push(relicId);
      if (relicId === 'amber-heart') {
        app.run.maxHp += 12;
        app.run.hp = Math.min(app.run.maxHp, app.run.hp + 12);
      }
      for (const item of app.shop.relics) if (item.relic.id === relicId) item.sold = true;
      HF.sfx.coin();
      draw();
      return;
    }

    const eventChoice = target.closest('[data-event-choice]');
    if (eventChoice && app.screen === 'event') {
      const choice = app.event.choices[Number(eventChoice.getAttribute('data-event-choice'))];
      app.message = choice.apply(app.run);
      HF.sfx.click();
      finishNode();
      return;
    }
  });

  document.addEventListener('keydown', function (event) {
    if (app.modal) {
      if (event.key === 'Escape') { app.modal = null; draw(); }
      return;
    }
    if (app.screen === 'combat' && app.combat && !app.combat.over) {
      if (event.key >= '1' && event.key <= '9') {
        const instance = app.combat.piles.hand[Number(event.key) - 1];
        if (instance) onCardClicked(instance.uid);
      } else if (event.key === 'e' || event.key === 'E' || event.key === ' ') {
        event.preventDefault();
        app.selectedUid = null;
        HF.endTurn(app.combat);
        HF.sfx.endTurn();
        draw();
        drainEvents();
        afterCombatAction();
      } else if (event.key === 'Escape') {
        app.selectedUid = null;
        draw();
      }
    }
    if (event.key === 'm' || event.key === 'M') {
      if (app.screen === 'combat') { app.modal = 'deck'; draw(); }
    }
  });

  // A small handle for automated playtests and screenshot capture: the same
  // actions a player can take, nothing a player cannot.
  root.hivefall = {
    app: app,
    startRun: function (seed) { newRun(seed || 'hivefall'); draw(); },
    enterNode: enterNode,
    available: function () { return HF.availableCells(app.comb, app.currentNodeId); },
    playCardAt: function (handIndex, targetIndex) {
      const instance = app.combat.piles.hand[handIndex];
      if (!instance) return false;
      app.selectedUid = instance.uid;
      playSelected(targetIndex || 0);
      return true;
    },
    endTurn: function () {
      HF.endTurn(app.combat);
      draw();
      drainEvents();
      afterCombatAction();
    },
    draw: draw
  };

  draw();
})(typeof window !== 'undefined' ? window : globalThis);

// HIVEFALL — rendering. Screens are built as HTML strings and swapped into
// the stage; main.js owns state and wires the clicks. The combat screen is
// the cover shot: hand fanned at the bottom, raiders with intent badges,
// smoke counter, deck/discard/stung piles, queen health and wax.
(function (root) {
  'use strict';

  const HF = root.HF;

  function esc(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  }

  function cardHtml(card, opts) {
    opts = opts || {};
    const family = HF.FAMILY[card.family];
    const classes = ['card', 'family-' + card.family];
    if (opts.playable) classes.push('playable');
    if (opts.selected) classes.push('selected');
    if (opts.dim) classes.push('dim');
    if (opts.small) classes.push('small');
    const uid = opts.uid !== undefined ? ' data-uid="' + opts.uid + '"' : '';
    const idAttr = ' data-card="' + card.id + '"';
    return '<div class="' + classes.join(' ') + '"' + uid + idAttr +
      (opts.style ? ' style="' + opts.style + '"' : '') + '>' +
      '<div class="card-cost" title="Smoke cost">' + card.cost + '</div>' +
      '<div class="card-name">' + esc(card.name) + '</div>' +
      HF.cardArt(card, family) +
      '<div class="card-family" style="color:' + family.color + '">' + family.label +
      (card.sting ? ' · dies' : '') + '</div>' +
      '<div class="card-text">' + esc(card.text) + '</div>' +
      '</div>';
  }

  function relicHtml(relic, opts) {
    opts = opts || {};
    return '<div class="relic' + (opts.pickable ? ' pickable' : '') + '" data-relic="' + relic.id +
      '" title="' + esc(relic.name + ' — ' + relic.text) + '">' +
      '<div class="relic-icon">' + relicIcon(relic.icon) + '</div>' +
      (opts.label ? '<div class="relic-name">' + esc(relic.name) + '</div>' +
        '<div class="relic-text">' + esc(relic.text) + '</div>' : '') +
      '</div>';
  }

  function relicIcon(icon) {
    const icons = {
      bell: '🔔', jar: '🍯', comb: '⬡', crown: '👑', seal: '🛡', egg: '🥚',
      vial: '🧪', shield: '🛡', map: '🗺', heart: '🧡', pot: '🏺', wing: '🪽'
    };
    return icons[icon] || '⬡';
  }

  function topBarHtml(run, screen) {
    const relics = run.relics.map(function (id) {
      return relicHtml(HF.relicById[id]);
    }).join('');
    return '<div class="topbar">' +
      '<div class="brand">⬡ HIVEFALL</div>' +
      '<div class="stat queen-stat" title="Queen health">👑 <b>' + run.hp + '/' + run.maxHp + '</b></div>' +
      '<div class="stat" title="Honey">🍯 <b>' + run.honey + '</b></div>' +
      '<div class="stat" title="Deck size">🂠 <b>' + run.deck.length + ' bees</b></div>' +
      '<div class="stat stung-stat" title="Bees stung this run">✝ <b>' + run.stungTotal + ' stung</b></div>' +
      '<div class="stat act-stat">' + esc(HF.ACT_NAMES[run.act]) + '</div>' +
      '<div class="relic-row">' + relics + '</div>' +
      '<button class="icon-btn" data-action="view-deck" title="View deck">Deck</button>' +
      '<button class="icon-btn" data-action="help" title="How to play">?</button>' +
      '<button class="icon-btn" data-action="mute" title="Sound on/off">' + (HF.isMuted() ? '🔇' : '🔊') + '</button>' +
      '</div>';
  }

  function titleHtml(seedText) {
    return '<div class="screen title-screen">' +
      '<div class="title-comb">' + HF.combStrip(14, 3, 34, '#f7c948', '#b97e10') + '</div>' +
      '<h1 class="game-title">HIVEFALL</h1>' +
      '<p class="tagline">Defend the last honeycomb with a deck of bees.<br>' +
      'Sting cards hit hard — and the bee dies, leaving your deck for the run.</p>' +
      '<div class="title-bees">' + HF.beeArt('#c63a2e', false) + HF.beeArt('#b97e10', true) + '</div>' +
      '<div class="title-actions">' +
      '<button class="big-btn" data-action="start-run">▶ Guard the comb</button>' +
      '<label class="seed-label">Seed <input id="seed-input" type="text" value="' + esc(seedText) +
      '" maxlength="24" spellcheck="false"></label>' +
      '<button class="ghost-btn" data-action="help">How to play</button>' +
      '</div>' +
      '<p class="title-foot">43 bee cards · 3 comb rings · 12 honey relics · 3 bosses<br>' +
      'Smoke is energy. Wax is block. The queen is health. Winter is coming.</p>' +
      '</div>';
  }

  function helpHtml() {
    return '<div class="modal-backdrop" data-action="close-modal"><div class="modal help-modal">' +
      '<h2>How to guard the comb</h2>' +
      '<p><b>You are the hive.</b> Your deck is your bees, smoke is your energy ' +
      '(4 a turn), wax is your block, and the queen\'s health is the run. ' +
      'Cross three rings of honeycomb and stop the First Frost.</p>' +
      '<ul>' +
      '<li><b>Sting cards</b> (red) hit hardest — and the bee <b>dies</b>. It leaves ' +
      'your deck for the rest of the run. Spend bees to win fights; hatch more to survive the winter.</li>' +
      '<li><b>Wax</b> (gold) blocks damage. <b>Smoke</b> (grey-blue) gives energy and draw. ' +
      '<b>Brood</b> (green) hatches new bees. <b>Pheromone</b> (violet) marks raiders: stings deal +2 per Mark.</li>' +
      '<li>Raiders telegraph their next move in the badge above them. It never lies — plan around it.</li>' +
      '<li>After each fight, draft 1 of 3 cards. Elites and bosses pay honey relics. ' +
      'Brood-rests heal the queen or hatch bees. The honey shop sells cards and relics.</li>' +
      '<li>Click a card, then click a raider to sting it. Number keys 1–9 play hand slots. ' +
      'E ends the turn. M shows the comb map.</li>' +
      '</ul>' +
      '<button class="big-btn" data-action="close-modal">Back to the hive</button>' +
      '</div></div>';
  }

  function deckViewHtml(run) {
    const counts = {};
    for (const c of run.deck) counts[c.cardId] = (counts[c.cardId] || 0) + 1;
    const ids = Object.keys(counts).sort(function (a, b) {
      return HF.cardById[a].name < HF.cardById[b].name ? -1 : 1;
    });
    const cards = ids.map(function (id) {
      return '<div class="deck-view-cell">' + cardHtml(HF.cardById[id], { small: true }) +
        '<div class="deck-count">×' + counts[id] + '</div></div>';
    }).join('');
    return '<div class="modal-backdrop" data-action="close-modal"><div class="modal deck-modal">' +
      '<h2>The colony — ' + run.deck.length + ' bees (' + run.stungTotal + ' stung this run)</h2>' +
      '<div class="deck-grid">' + cards + '</div>' +
      '<button class="big-btn" data-action="close-modal">Close</button>' +
      '</div></div>';
  }

  // ---- the honeycomb map ---------------------------------------------------
  function mapHtml(run, comb, currentId) {
    const width = 1180, height = 540, size = 50;
    const available = {};
    for (const id of HF.availableCells(comb, currentId)) available[id] = true;
    let roads = '';
    let cells = '';
    const centers = {};
    for (const column of comb.columns) {
      for (const node of column) {
        centers[node.id] = HF.hexCenter(node.col, node.row, column.length, size, width, height);
      }
    }
    for (const column of comb.columns) {
      for (const node of column) {
        for (const nextId of node.next) {
          const a = centers[node.id], b = centers[nextId];
          const walked = node.cleared && comb.nodes[nextId].visited;
          roads += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y +
            '" class="road' + (walked ? ' walked' : '') + '"/>';
        }
      }
    }
    const icons = { fight: '⚔', elite: '💀', rest: '🥚', shop: '🍯', event: '✦', boss: '👑' };
    for (const column of comb.columns) {
      for (const node of column) {
        const c = centers[node.id];
        const isHere = node.id === currentId;
        const canGo = !!available[node.id] && !node.cleared;
        const cls = ['hex-cell', 'kind-' + node.type];
        if (node.cleared) cls.push('cleared');
        if (isHere) cls.push('here');
        if (canGo) cls.push('available');
        cells += '<g class="' + cls.join(' ') + '" data-node="' + node.id + '">' +
          '<polygon points="' + HF.hexPoints(c.x, c.y, size) + '"/>' +
          '<text x="' + c.x + '" y="' + (c.y + 8) + '" class="hex-icon">' + icons[node.type] + '</text>' +
          (isHere ? '<text x="' + c.x + '" y="' + (c.y - size - 8) + '" class="hex-here">🐝 you</text>' : '') +
          '</g>';
      }
    }
    const legend = Object.keys(HF.NODE_KINDS).map(function (kind) {
      return '<span class="legend-item kind-' + kind + '">' + icons[kind] + ' ' +
        HF.NODE_KINDS[kind].label + '</span>';
    }).join('');
    return '<div class="screen map-screen">' +
      '<h2 class="screen-title">' + esc(HF.ACT_NAMES[run.act]) + '</h2>' +
      '<p class="screen-sub">Choose the next cell. Every road ends at the boss.</p>' +
      '<svg class="comb-map" viewBox="0 0 ' + width + ' ' + height + '">' + roads + cells + '</svg>' +
      '<div class="map-legend">' + legend + '</div>' +
      '</div>';
  }

  // ---- combat ---------------------------------------------------------------
  function enemyHtml(enemy, index, targetable) {
    const hpPct = Math.max(0, Math.round(enemy.hp / enemy.maxHp * 100));
    const badges = [];
    if (enemy.block > 0) badges.push('<span class="badge block-badge">🛡 ' + enemy.block + '</span>');
    if (enemy.mark > 0) badges.push('<span class="badge mark-badge">◉ Mark ' + enemy.mark + '</span>');
    if (enemy.strength > 0) badges.push('<span class="badge buff-badge">⬆ +' + enemy.strength + '</span>');
    if (enemy.weak > 0) badges.push('<span class="badge weak-badge">weak ' + enemy.weak + '</span>');
    return '<div class="enemy' + (enemy.boss ? ' boss' : '') + (targetable ? ' targetable' : '') +
      (enemy.hp <= 0 ? ' dead' : '') + '" data-enemy="' + index + '">' +
      '<div class="intent-badge" title="' + esc(enemy.intent ? enemy.intent.label : '') + '">' +
      esc(HF.intentLabel(enemy)) + '</div>' +
      '<div class="enemy-art">' + HF.enemyArt(enemy.art, enemy.hue) + '</div>' +
      '<div class="enemy-name">' + esc(enemy.name) + '</div>' +
      '<div class="hp-bar"><div class="hp-fill" style="width:' + hpPct + '%"></div>' +
      '<span class="hp-text">' + enemy.hp + '/' + enemy.maxHp + '</span></div>' +
      '<div class="enemy-badges">' + badges.join('') + '</div>' +
      '</div>';
  }

  function combatHtml(run, state, selectedUid) {
    const counts = HF.pileCounts(state.piles);
    const selected = state.piles.hand.filter(function (c) { return c.uid === selectedUid; })[0];
    const targeting = selected && HF.needsTarget(HF.cardById[selected.cardId]);
    const enemies = state.enemies.map(function (enemy, i) {
      return enemyHtml(enemy, i, targeting && enemy.hp > 0);
    }).join('');
    const hand = state.piles.hand.map(function (instance, i) {
      const card = HF.cardById[instance.cardId];
      const playable = HF.canPlay(state, card);
      const fan = (i - (state.piles.hand.length - 1) / 2) * 3.2;
      const lift = Math.abs(i - (state.piles.hand.length - 1) / 2) * 5;
      return cardHtml(card, {
        uid: instance.uid, playable: playable, dim: !playable,
        selected: instance.uid === selectedUid,
        style: 'transform: rotate(' + fan.toFixed(1) + 'deg) translateY(' + lift + 'px); z-index:' + (10 + i)
      });
    }).join('');
    const smokePips = [];
    for (let i = 0; i < Math.max(state.smokeMax, state.smoke); i++) {
      smokePips.push('<span class="smoke-pip' + (i < state.smoke ? ' lit' : '') + '">💨</span>');
    }
    const queen = state.queen;
    return '<div class="screen combat-screen">' +
      '<div class="combat-top">' +
      '<div class="queen-panel">' +
      '<div class="queen-art">' + HF.beeArt('#b97e10', false) + '</div>' +
      '<div class="queen-name">The Queen</div>' +
      '<div class="hp-bar queen-hp"><div class="hp-fill" style="width:' +
      Math.round(queen.hp / queen.maxHp * 100) + '%"></div>' +
      '<span class="hp-text">👑 ' + queen.hp + '/' + queen.maxHp + '</span></div>' +
      '<div class="queen-badges">' +
      (queen.block > 0 ? '<span class="badge block-badge">🛡 Wax ' + queen.block + '</span>' : '') +
      (queen.thorns > 0 ? '<span class="badge thorn-badge">🌵 ' + queen.thorns + '</span>' : '') +
      (queen.strength > 0 ? '<span class="badge buff-badge">⬆ bees +' + queen.strength + '</span>' : '') +
      (queen.weakWax > 0 ? '<span class="badge weak-badge">brittle wax</span>' : '') +
      '</div></div>' +
      '<div class="enemy-row">' + enemies + '</div>' +
      '</div>' +
      '<div class="combat-mid">' +
      '<div class="smoke-counter" title="Smoke (energy)"><div class="smoke-label">SMOKE</div>' +
      '<div class="smoke-pips">' + smokePips.join('') + '</div>' +
      '<div class="smoke-num">' + state.smoke + '/' + state.smokeMax + '</div></div>' +
      '<div class="combat-hint">' + (targeting ? 'Choose a raider to sting.' :
        'Click a card to play it. Turn ' + state.turn + '.') + '</div>' +
      '<button class="end-turn-btn" data-action="end-turn">End turn ⏭</button>' +
      '</div>' +
      '<div class="hand-row">' +
      '<div class="pile deck-pile" title="Draw pile"><div class="pile-icon">🂠</div>' +
      '<div class="pile-count">' + counts.draw + '</div><div class="pile-label">deck</div></div>' +
      '<div class="hand">' + hand + '</div>' +
      '<div class="pile-stack">' +
      '<div class="pile discard-pile" title="Discard pile"><div class="pile-icon">♻</div>' +
      '<div class="pile-count">' + counts.discard + '</div><div class="pile-label">discard</div></div>' +
      '<div class="pile stung-pile" title="Bees that stung and died"><div class="pile-icon">✝</div>' +
      '<div class="pile-count">' + counts.stung + '</div><div class="pile-label">stung</div></div>' +
      '</div></div>' +
      '<div class="float-layer"></div>' +
      '</div>';
  }

  // ---- reward / shop / rest / event / summary -------------------------------
  function rewardHtml(run, choices, honeyWon, relicOffer) {
    const cards = choices.map(function (card) {
      return '<div class="reward-cell">' + cardHtml(card, { playable: true }) + '</div>';
    }).join('');
    return '<div class="screen reward-screen">' +
      '<h2 class="screen-title">The raiders are driven off</h2>' +
      '<p class="screen-sub">+' + honeyWon + ' honey gathered. Draft a bee into the colony — or skip.</p>' +
      (relicOffer ? '<div class="relic-offer"><div class="relic-offer-title">Honey relic won</div>' +
        relicHtml(relicOffer, { label: true }) + '</div>' : '') +
      '<div class="reward-row">' + cards + '</div>' +
      '<button class="ghost-btn" data-action="skip-reward">Skip the draft</button>' +
      '</div>';
  }

  function shopHtml(run, stock) {
    const cards = stock.cards.map(function (item) {
      return '<div class="shop-cell">' + cardHtml(item.card, { dim: run.honey < item.price }) +
        '<button class="buy-btn" data-buy-card="' + item.card.id + '" data-price="' + item.price + '"' +
        (run.honey < item.price || item.sold ? ' disabled' : '') + '>' +
        (item.sold ? 'Sold' : '🍯 ' + item.price) + '</button></div>';
    }).join('');
    const relics = stock.relics.map(function (item) {
      return '<div class="shop-cell">' + relicHtml(item.relic, { label: true }) +
        '<button class="buy-btn" data-buy-relic="' + item.relic.id + '" data-price="' + item.price + '"' +
        (run.honey < item.price || item.sold ? ' disabled' : '') + '>' +
        (item.sold ? 'Sold' : '🍯 ' + item.price) + '</button></div>';
    }).join('');
    return '<div class="screen shop-screen">' +
      '<h2 class="screen-title">🍯 The honey shop</h2>' +
      '<p class="screen-sub">A travelling comb-merchant. You carry ' + run.honey + ' honey.</p>' +
      '<div class="reward-row">' + cards + '</div>' +
      '<div class="shop-relics">' + relics + '</div>' +
      '<button class="big-btn" data-action="leave-shop">Back to the comb</button>' +
      '</div>';
  }

  function restHtml(run, healAmount) {
    return '<div class="screen rest-screen">' +
      '<h2 class="screen-title">🥚 Brood-rest</h2>' +
      '<p class="screen-sub">Warm cells, quiet wings. The queen is at ' + run.hp + '/' + run.maxHp + '.</p>' +
      '<div class="choice-row">' +
      '<button class="choice-card" data-action="rest-heal"><span class="choice-icon">👑</span>' +
      '<b>Tend the queen</b><span>Heal ' + healAmount + ' health.</span></button>' +
      '<button class="choice-card" data-action="rest-hatch"><span class="choice-icon">🐝</span>' +
      '<b>Hatch brood</b><span>Add 2 Worker Stings and a Nurse Bee to the deck.</span></button>' +
      '</div></div>';
  }

  function eventHtml(event) {
    const choices = event.choices.map(function (choice, i) {
      return '<button class="choice-card wide" data-event-choice="' + i + '">' +
        '<b>' + esc(choice.label) + '</b><span>' + esc(choice.hint) + '</span></button>';
    }).join('');
    return '<div class="screen event-screen">' +
      '<h2 class="screen-title">✦ ' + esc(event.title) + '</h2>' +
      '<p class="event-text">' + esc(event.text) + '</p>' +
      '<div class="choice-row column">' + choices + '</div>' +
      '</div>';
  }

  function summaryHtml(run, won) {
    return '<div class="screen summary-screen">' +
      '<div class="title-comb">' + HF.combStrip(14, 2, 34, won ? '#f7c948' : '#8a7a5a', '#b97e10') + '</div>' +
      '<h2 class="summary-title">' + (won ? '🌼 Spring comes to the comb' : '❄ The hive goes quiet') + '</h2>' +
      '<p class="tagline">' + (won
        ? 'The First Frost breaks against the wax. The queen lives, and so does the colony.'
        : 'The queen is gone, and the comb with her. Somewhere, a scout is already telling the others.') + '</p>' +
      '<div class="summary-stats">' +
      '<div><b>' + run.act + '</b><span>rings crossed</span></div>' +
      '<div><b>' + run.fightsWon + '</b><span>fights won</span></div>' +
      '<div><b>' + run.stungTotal + '</b><span>bees stung</span></div>' +
      '<div><b>' + run.deck.length + '</b><span>bees remaining</span></div>' +
      '<div><b>' + run.relics.length + '</b><span>honey relics</span></div>' +
      '<div><b>' + run.honey + '</b><span>honey stored</span></div>' +
      '</div>' +
      '<button class="big-btn" data-action="start-run">▶ Guard the comb again</button>' +
      '</div>';
  }

  HF.esc = esc;
  HF.cardHtml = cardHtml;
  HF.relicHtml = relicHtml;
  HF.topBarHtml = topBarHtml;
  HF.titleHtml = titleHtml;
  HF.helpHtml = helpHtml;
  HF.deckViewHtml = deckViewHtml;
  HF.mapHtml = mapHtml;
  HF.combatHtml = combatHtml;
  HF.rewardHtml = rewardHtml;
  HF.shopHtml = shopHtml;
  HF.restHtml = restHtml;
  HF.eventHtml = eventHtml;
  HF.summaryHtml = summaryHtml;
})(typeof window !== 'undefined' ? window : globalThis);

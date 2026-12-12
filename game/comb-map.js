// HIVEFALL — the run map is a honeycomb: rings of hex cells, branching
// roads, and a boss cell at the heart. The road ahead always reads at a
// glance, because the comb is the map and the map is the hive.
(function (root) {
  'use strict';

  const COLUMNS = 8; // steps of comb before the boss cell

  // Node kinds and how a ring deals them. Fights are the road; the rest
  // are the choices that make two runs through the same ring differ.
  const NODE_KINDS = {
    fight: { label: 'Raiders', icon: 'swords', hint: 'Fight. Draft a card after.' },
    elite: { label: 'Elite raider', icon: 'skull', hint: 'Hard fight. Win a honey relic.' },
    rest:  { label: 'Brood-rest', icon: 'egg', hint: 'Heal the queen, or hatch new bees.' },
    shop:  { label: 'Honey shop', icon: 'pot', hint: 'Spend honey on cards and relics.' },
    event: { label: 'Strange cell', icon: 'spark', hint: 'Something waits in this cell.' },
    boss:  { label: 'Boss cell', icon: 'crown', hint: 'The heart of the ring. No way around.' }
  };

  function nodeId(col, row) { return 'c' + col + 'r' + row; }

  // Deal one ring of comb. Every cell links forward to one or two cells in
  // the next column, every cell is reachable from the entrance, and every
  // road ends at the boss — no dead ends, no stranded cells.
  function generateComb(rng, act) {
    const nodes = {};
    const columns = [];
    for (let col = 0; col < COLUMNS; col++) {
      const rows = col === 0 ? 3 : rng.range(2, 4);
      const column = [];
      for (let row = 0; row < rows; row++) {
        const node = {
          id: nodeId(col, row), col: col, row: row,
          type: 'fight', next: [], prev: [],
          visited: false, cleared: false
        };
        nodes[node.id] = node;
        column.push(node);
      }
      columns.push(column);
    }
    const boss = {
      id: 'boss', col: COLUMNS, row: 0, type: 'boss',
      next: [], prev: [], visited: false, cleared: false
    };
    nodes[boss.id] = boss;
    columns.push([boss]);

    // Link each column to the next: nearest rows first, then repair any
    // cell nobody can reach and any cell that leads nowhere.
    for (let col = 0; col < COLUMNS; col++) {
      const here = columns[col];
      const ahead = columns[col + 1];
      for (const node of here) {
        const sorted = ahead.slice().sort(function (a, b) {
          return Math.abs(a.row - node.row) - Math.abs(b.row - node.row);
        });
        const links = rng.chance(0.45) && sorted.length > 1 ? 2 : 1;
        for (let i = 0; i < links; i++) link(node, sorted[i]);
      }
      for (const target of ahead) {
        if (target.prev.length === 0) {
          const from = here.slice().sort(function (a, b) {
            return Math.abs(a.row - target.row) - Math.abs(b.row - target.row);
          })[0];
          link(from, target);
        }
      }
    }

    dealNodeKinds(rng, columns, act);
    return { act: act, nodes: nodes, columns: columns, bossId: boss.id, columnsWide: COLUMNS + 1 };
  }

  function link(from, to) {
    if (from.next.indexOf(to.id) < 0) from.next.push(to.id);
    if (to.prev.indexOf(from.id) < 0) to.prev.push(from.id);
  }

  // Scatter the interesting cells: elites in the middle columns, a shop
  // around halfway, brood-rests late (and one early if the ring is kind),
  // strange cells anywhere but the doorstep.
  function dealNodeKinds(rng, columns, act) {
    const mid = [];
    for (let col = 2; col < COLUMNS - 1; col++) mid.push.apply(mid, columns[col]);
    const shuffled = rng.shuffle(mid);
    let i = 0;
    const elites = act === 1 ? 1 : 2;
    for (let e = 0; e < elites && i < shuffled.length; e++) shuffled[i++].type = 'elite';
    if (i < shuffled.length) shuffled[i++].type = 'shop';
    for (let ev = 0; ev < 2 && i < shuffled.length; ev++) shuffled[i++].type = 'event';

    const late = columns[COLUMNS - 1].concat(columns[COLUMNS - 2]);
    const restCell = rng.pick(late);
    restCell.type = 'rest';
    if (rng.chance(0.6)) {
      const earlyRest = rng.pick(columns[2].concat(columns[3]));
      if (earlyRest.type === 'fight') earlyRest.type = 'rest';
    }
    // The doorstep is always a fair fight, never a trap.
    for (const node of columns[0]) node.type = 'fight';
    for (const node of columns[1]) if (node.type === 'elite') node.type = 'fight';
  }

  // Cells the hive may enter next: the entrance column at ring start, else
  // the forward links of the cell the hive stands on.
  function availableCells(comb, currentId) {
    if (!currentId) return comb.columns[0].map(function (n) { return n.id; });
    const here = comb.nodes[currentId];
    return here ? here.next.slice() : [];
  }

  // Property-test helper: is there a road from the entrance to the boss?
  function hasRoadToBoss(comb) {
    const seen = {};
    const queue = comb.columns[0].map(function (n) { return n.id; });
    while (queue.length) {
      const id = queue.shift();
      if (seen[id]) continue;
      seen[id] = true;
      if (id === comb.bossId) return true;
      for (const next of comb.nodes[id].next) queue.push(next);
    }
    return false;
  }

  // Flat-top hex geometry for the map render. Columns march right, rows
  // stagger down; the boss cell sits alone at the heart.
  function hexCenter(col, row, rowsInColumn, size, width, height) {
    const xStep = size * 1.52;
    const yStep = size * 1.78;
    const totalW = xStep * COLUMNS;
    const x = (width - totalW) / 2 + col * xStep;
    const columnH = (rowsInColumn - 1) * yStep;
    const stagger = col % 2 === 0 ? 0 : yStep / 2;
    const y = height / 2 - columnH / 2 + row * yStep + stagger * 0.4;
    return { x: x, y: y };
  }

  function hexPoints(cx, cy, size) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const angle = Math.PI / 3 * i;
      pts.push((cx + size * Math.cos(angle)).toFixed(1) + ',' + (cy + size * Math.sin(angle)).toFixed(1));
    }
    return pts.join(' ');
  }

  root.HF = root.HF || {};
  root.HF.NODE_KINDS = NODE_KINDS;
  root.HF.generateComb = generateComb;
  root.HF.availableCells = availableCells;
  root.HF.hasRoadToBoss = hasRoadToBoss;
  root.HF.hexCenter = hexCenter;
  root.HF.hexPoints = hexPoints;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      NODE_KINDS: NODE_KINDS, generateComb: generateComb,
      availableCells: availableCells, hasRoadToBoss: hasRoadToBoss,
      hexCenter: hexCenter, hexPoints: hexPoints
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);

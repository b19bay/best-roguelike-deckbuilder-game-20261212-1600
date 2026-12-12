// HIVEFALL — the deck is the colony. Draw, hand, discard, and the stung
// pile: bees that died for the hive and will not be drawn again this run.
(function (root) {
  'use strict';

  let nextUid = 1;

  // A physical card in a run: a definition plus a unique id, so two Worker
  // Stings are two different bees and only one of them has to die.
  function makeCard(cardId) {
    return { uid: nextUid++, cardId: cardId };
  }

  function resetUids() { nextUid = 1; }

  // The four piles of a fight. The run deck is rebuilt from survivors after
  // each fight: everything except the stung pile and exhausted cards that
  // were only ever for this fight... no — exhaust is per fight, sting death
  // is forever. survivors() below is the rule, in one place.
  function makePiles(runDeck, rng) {
    return {
      draw: rng.shuffle(runDeck.slice()),
      hand: [],
      discard: [],
      stung: [],
      exhausted: []
    };
  }

  function drawCards(piles, rng, count, handLimit) {
    let drawn = 0;
    for (let i = 0; i < count; i++) {
      if (piles.hand.length >= handLimit) break;
      if (piles.draw.length === 0) {
        if (piles.discard.length === 0) break;
        piles.draw = rng.shuffle(piles.discard);
        piles.discard = [];
      }
      piles.hand.push(piles.draw.pop());
      drawn++;
    }
    return drawn;
  }

  function removeFromHand(piles, uid) {
    const i = piles.hand.findIndex(function (c) { return c.uid === uid; });
    if (i < 0) return null;
    return piles.hand.splice(i, 1)[0];
  }

  // End of turn: the hand goes to discard, except Retain cards, which stay.
  function discardHand(piles, cardById) {
    const kept = [];
    for (const card of piles.hand) {
      if (cardById[card.cardId].retain) kept.push(card);
      else piles.discard.push(card);
    }
    piles.hand = kept;
  }

  // After a fight the colony is whatever is still alive: draw + hand +
  // discard + exhausted (exhaust is only for the fight). The stung pile is
  // the price, and it stays paid.
  function survivors(piles) {
    return piles.draw.concat(piles.hand, piles.discard, piles.exhausted);
  }

  function pileCounts(piles) {
    return {
      draw: piles.draw.length,
      hand: piles.hand.length,
      discard: piles.discard.length,
      stung: piles.stung.length
    };
  }

  // Card conservation check used by the property tests: every card that
  // entered the fight is in exactly one pile, unless it was hatched in.
  function totalCards(piles) {
    return piles.draw.length + piles.hand.length + piles.discard.length +
      piles.stung.length + piles.exhausted.length;
  }

  root.HF = root.HF || {};
  root.HF.makeCard = makeCard;
  root.HF.resetUids = resetUids;
  root.HF.makePiles = makePiles;
  root.HF.drawCards = drawCards;
  root.HF.removeFromHand = removeFromHand;
  root.HF.discardHand = discardHand;
  root.HF.survivors = survivors;
  root.HF.pileCounts = pileCounts;
  root.HF.totalCards = totalCards;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      makeCard: makeCard, resetUids: resetUids, makePiles: makePiles,
      drawCards: drawCards, removeFromHand: removeFromHand,
      discardHand: discardHand, survivors: survivors,
      pileCounts: pileCounts, totalCards: totalCards
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);

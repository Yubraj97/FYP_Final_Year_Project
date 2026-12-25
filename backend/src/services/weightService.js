// ONE place for weight conversion (FR-06).  1 tola = 16 aana = 64 lal = 11.664 g
const Decimal = require('decimal.js');

const TOLA_GRAMS = new Decimal('11.664');           // configurable constant
const AANA_GRAMS = TOLA_GRAMS.div(16);
const LAL_GRAMS = TOLA_GRAMS.div(64);

// weight = { tola, aana, lal, gram }  (any can be missing) -> total grams (Decimal)
function toGrams(w = {}) {
  const n = (v) => new Decimal(v === undefined || v === '' ? 0 : v);
  const parts = [n(w.tola), n(w.aana), n(w.lal), n(w.gram)];
  if (parts.some((p) => p.isNaN() || p.isNegative())) throw new Error('Weights must be zero or positive numbers');
  return parts[0].mul(TOLA_GRAMS).add(parts[1].mul(AANA_GRAMS)).add(parts[2].mul(LAL_GRAMS)).add(parts[3]);
}
const gramsToTola = (g) => new Decimal(g).div(TOLA_GRAMS);

module.exports = { TOLA_GRAMS, AANA_GRAMS, LAL_GRAMS, toGrams, gramsToTola };

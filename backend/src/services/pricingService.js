// Pricing engine (FR-07 to FR-10). Runs on the SERVER only; browser totals are never trusted.
// Only ONE rounding happens: at the end, on each money line shown and the grand total.
const Decimal = require('decimal.js');
const { toGrams, gramsToTola, TOLA_GRAMS } = require('./weightService');

const D = (v, name) => {
  const d = new Decimal(v === undefined || v === '' || v === null ? 0 : v);
  if (d.isNaN() || d.isNegative()) throw new Error(`${name} must be zero or a positive number`);
  return d;
};
const r2 = (d) => d.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toFixed(2);

// input: { weight:{tola,aana,lal,gram}, karat | purityFactor, ratePerTola,
//          jarti:{type:'percent'|'fixed', value}, jyala:{type:'percent'|'perGram'|'perTola'|'fixed', value},
//          stone, otherCharges, discount, taxPercent }
function calculatePrice(input) {
  const grams = toGrams(input.weight);
  if (grams.isZero()) throw new Error('Weight must be greater than zero');
  const rate = D(input.ratePerTola, 'Rate');
  if (rate.isZero()) throw new Error('Rate is missing');

  let purity = new Decimal(1);
  if (input.karat) purity = D(input.karat, 'Karat').div(24);
  else if (input.purityFactor) purity = D(input.purityFactor, 'Purity');
  if (purity.gt(1) || purity.isZero()) throw new Error('Purity must be between 0 and 1');

  const tola = gramsToTola(grams);
  const metalValue = tola.mul(rate).mul(purity);

  const jv = D(input.jarti?.value, 'Jarti');
  const jarti = input.jarti?.type === 'fixed' ? jv : metalValue.mul(jv).div(100);

  const yv = D(input.jyala?.value, 'Jyala');
  const yt = input.jyala?.type || 'percent';
  const jyala = yt === 'fixed' ? yv : yt === 'perGram' ? yv.mul(grams) : yt === 'perTola' ? yv.mul(tola) : metalValue.mul(yv).div(100);

  const stone = D(input.stone, 'Stone charge');
  const other = D(input.otherCharges, 'Other charges');
  const discount = D(input.discount, 'Discount');
  const subtotal = metalValue.add(jarti).add(jyala).add(stone).add(other);
  if (discount.gt(subtotal)) throw new Error('Discount cannot be more than the total');
  const taxable = subtotal.sub(discount);
  const tax = taxable.mul(D(input.taxPercent, 'Tax')).div(100);
  const grandTotal = taxable.add(tax);

  return {
    weightGrams: grams.toFixed(4), weightTola: tola.toFixed(4), ratePerTola: rate.toFixed(2),
    purityFactor: purity.toDecimalPlaces(6).toFixed(6),
    metalValue: r2(metalValue), jarti: r2(jarti), jyala: r2(jyala), stone: r2(stone),
    otherCharges: r2(other), subtotal: r2(subtotal), discount: r2(discount),
    taxable: r2(taxable), tax: r2(tax), grandTotal: r2(grandTotal),
  };
}
module.exports = { calculatePrice, TOLA_GRAMS };

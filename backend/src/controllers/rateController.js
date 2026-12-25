const Decimal = require('decimal.js');
const RateHistory = require('../models/RateHistory');

const out = (r) => ({
  id: r._id, metalType: r.metalType, rate: r.rate.toString(), effectiveAt: r.effectiveAt,
  createdBy: r.createdBy && r.createdBy.name ? r.createdBy.name : undefined,
});

// GET /api/rates/latest -> newest gold rate and newest silver rate
exports.latest = async (req, res, next) => {
  try {
    const result = {};
    for (const metal of ['gold', 'silver']) {
      const r = await RateHistory.findOne({ metalType: metal }).sort('-effectiveAt -createdAt').populate('createdBy', 'name');
      result[metal] = r ? out(r) : null;
    }
    res.json(result);
  } catch (err) { next(err); }
};

// GET /api/rates/history -> last 50 rates (rate history, FR-04)
exports.history = async (req, res, next) => {
  try {
    const rows = await RateHistory.find().sort('-effectiveAt -createdAt').limit(50).populate('createdBy', 'name');
    res.json(rows.map(out));
  } catch (err) { next(err); }
};

// POST /api/rates  (owner only)  body: { metalType, rate }
exports.create = async (req, res, next) => {
  try {
    const { metalType, rate } = req.body;
    if (!['gold', 'silver'].includes(metalType)) return res.status(400).json({ message: 'metalType must be gold or silver' });
    let d;
    try { d = new Decimal(rate); } catch { d = new Decimal(NaN); }
    if (typeof rate !== 'string' && typeof rate !== 'number' || d.isNaN() || d.lte(0)) {
      return res.status(400).json({ message: 'Rate must be a number greater than zero' });
    }
    const row = await RateHistory.create({ metalType, rate: d.toFixed(2), createdBy: req.user._id });
    res.status(201).json(out(row));
  } catch (err) { next(err); }
};

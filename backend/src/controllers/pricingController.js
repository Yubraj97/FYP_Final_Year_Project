const RateHistory = require('../models/RateHistory');
const { calculatePrice } = require('../services/pricingService');

// POST /api/pricing/calculate   body: { metalType, weight, karat/purityFactor, jarti, jyala, stone, ... }
// The server picks the latest saved rate itself - the browser cannot send its own rate or totals.
exports.calculate = async (req, res, next) => {
  try {
    const { metalType } = req.body;
    if (!['gold', 'silver'].includes(metalType)) return res.status(400).json({ message: 'metalType must be gold or silver' });
    const latest = await RateHistory.findOne({ metalType }).sort('-effectiveAt -createdAt');
    if (!latest) return res.status(400).json({ message: `No ${metalType} rate has been set yet. Ask the owner to enter today's rate.` });
    const result = calculatePrice({ ...req.body, ratePerTola: latest.rate.toString() });
    res.json({ metalType, rateId: latest._id, rateDate: latest.effectiveAt, ...result });
  } catch (err) {
    if (/must|missing|cannot|greater/i.test(err.message)) return res.status(400).json({ message: err.message });
    next(err);
  }
};

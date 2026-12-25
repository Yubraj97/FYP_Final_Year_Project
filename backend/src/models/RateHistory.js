// RateHistory collection (ER: rate_id, metal_type, rate, effective_at, created_by)
// "rate" = price of 1 tola in NPR. Decimal128 avoids floating-point errors.
const mongoose = require('mongoose');

const rateSchema = new mongoose.Schema(
  {
    metalType: { type: String, enum: ['gold', 'silver'], required: true },
    rate: { type: mongoose.Schema.Types.Decimal128, required: true },
    effectiveAt: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('RateHistory', rateSchema);

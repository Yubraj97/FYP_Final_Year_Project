const router = require('express').Router();
const { calculate } = require('../controllers/pricingController');
const { protect, authorize } = require('../middleware/auth');

router.post('/calculate', protect, authorize('owner', 'manager', 'cashier'), calculate);
module.exports = router;

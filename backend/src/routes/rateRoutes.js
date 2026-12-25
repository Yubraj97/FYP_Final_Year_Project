const router = require('express').Router();
const { latest, history, create } = require('../controllers/rateController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);                      // every logged-in role can VIEW rates
router.get('/latest', latest);
router.get('/history', history);
router.post('/', authorize('owner'), create);   // only the owner can CHANGE rates
module.exports = router;

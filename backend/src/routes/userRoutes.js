const router = require('express').Router();
const { listUsers, createUser, listRoles } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);                                   // everything below needs login
router.get('/roles', authorize('owner', 'manager'), listRoles);
router.get('/', authorize('owner', 'manager'), listUsers);
router.post('/', authorize('owner'), createUser);     // only the owner creates accounts
module.exports = router;

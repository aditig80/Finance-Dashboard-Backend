const router = require('express').Router();
const auth = require('../middleware/auth');
const role = require('../middleware/roleCheck');
const { getSummary, getMonthlyTrends } = require('../controllers/dashboardController');

router.get('/summary', auth, role('analyst', 'admin'), getSummary);
router.get('/trends',  auth, role('analyst', 'admin'), getMonthlyTrends);
module.exports = router;
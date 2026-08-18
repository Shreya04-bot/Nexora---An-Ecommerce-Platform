const router = require('express').Router();
const { protect, seller } = require('../middleware/auth');
const { getSellerDashboard, updateSellerProfile } = require('../controllers/index');
router.use(protect, seller);
router.get('/dashboard', getSellerDashboard);
router.put('/profile', updateSellerProfile);
module.exports = router;

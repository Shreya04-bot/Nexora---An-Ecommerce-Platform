const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { createPaymentIntent } = require('../controllers/index');
router.post('/create-intent', protect, createPaymentIntent);
module.exports = router;

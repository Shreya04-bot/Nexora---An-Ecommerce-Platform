const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { addReview, getProductReviews } = require('../controllers/index');
router.post('/', protect, addReview);
router.get('/:productId', getProductReviews);
module.exports = router;

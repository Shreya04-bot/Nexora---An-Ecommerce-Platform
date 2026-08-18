const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { getWishlist, toggleWishlist } = require('../controllers/index');
router.use(protect);
router.get('/', getWishlist);
router.put('/:productId', toggleWishlist);
module.exports = router;

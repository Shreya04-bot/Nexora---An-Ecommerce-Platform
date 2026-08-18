const router = require('express').Router();
const { protect, seller } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { uploadImages } = require('../controllers/uploadController');

router.post('/', protect, seller, upload.array('images', 6), uploadImages);

module.exports = router;
const asyncHandler = require('express-async-handler');
const cloudinary = require('../config/cloudinary');

const streamUpload = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'nexora/products' },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    stream.end(buffer);
  });

// @desc    Upload one or more product images
// @route   POST /api/upload
// @access  Private (seller/admin)
const uploadImages = asyncHandler(async (req, res) => {
  if (!req.files?.length) {
    res.status(400);
    throw new Error('No image files provided');
  }

  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    res.status(500);
    throw new Error('Image upload is not configured: set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET in backend/.env');
  }

  const results = await Promise.all(req.files.map((f) => streamUpload(f.buffer)));
  const images = results.map((r) => ({ url: r.secure_url, public_id: r.public_id }));

  res.status(201).json({ images });
});

module.exports = { uploadImages };
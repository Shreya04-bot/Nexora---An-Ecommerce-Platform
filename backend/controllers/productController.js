const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');

const getProducts = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 16;
  const skip = (page - 1) * limit;
  const filter = { isActive: true };

  if (req.query.category) filter.category = req.query.category;
  if (req.query.brand) filter.brand = req.query.brand;
  if (req.query.seller) filter.seller = req.query.seller;
  if (req.query.search) filter.$text = { $search: req.query.search };
  if (req.query.minPrice || req.query.maxPrice) {
    filter.price = {};
    if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
  }
  if (req.query.deals === 'true') filter['deal.isOnDeal'] = true;
  if (req.query.freeShipping === 'true') filter.freeShipping = true;

  const sortMap = { newest: { createdAt: -1 }, price_asc: { price: 1 }, price_desc: { price: -1 }, rating: { rating: -1 }, popular: { sold: -1 } };
  const sort = sortMap[req.query.sort] || { createdAt: -1 };

  const [products, total] = await Promise.all([
    Product.find(filter).populate('sellerStore', 'storeName storeSlug logo').sort(sort).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);
  res.json({ products, page, pages: Math.ceil(total / limit), total });
});

const getProduct = asyncHandler(async (req, res) => {
  const p = await Product.findOne({ $or: [{ _id: req.params.id.length === 24 ? req.params.id : null }, { slug: req.params.id }] })
    .populate('sellerStore', 'storeName storeSlug logo rating totalSales')
    .populate('seller', 'name avatar');
  if (!p) { res.status(404); throw new Error('Product not found'); }
  await Product.findByIdAndUpdate(p._id, { $inc: { views: 1 } });
  res.json(p);
});

const getDeals = asyncHandler(async (req, res) => {
  const deals = await Product.find({ 'deal.isOnDeal': true, 'deal.endsAt': { $gt: new Date() }, isActive: true })
    .sort({ 'deal.discount': -1 }).limit(12);
  res.json(deals);
});

const getFeatured = asyncHandler(async (req, res) => {
  const featured = await Product.find({ featured: true, isActive: true }).limit(8);
  res.json(featured);
});

const getCategories = asyncHandler(async (req, res) => {
  const cats = await Product.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 }, avgPrice: { $avg: '$price' } } },
    { $sort: { count: -1 } },
  ]);
  res.json(cats);
});

const getRecommendations = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.json([]);
  const recs = await Product.find({
    _id: { $ne: product._id }, isActive: true,
    $or: [{ category: product.category }, { tags: { $in: product.tags } }],
  }).limit(6).sort({ rating: -1 });
  res.json(recs);
});

const getTrending = asyncHandler(async (req, res) => {
  const trending = await Product.find({ isActive: true }).sort({ views: -1, sold: -1 }).limit(10);
  res.json(trending);
});

const createProduct = asyncHandler(async (req, res) => {
  const { Order: _, Cart: __, Review: ___ } = require('../models/index');
  const Seller = require('../models/Seller');
  const seller = await Seller.findOne({ user: req.user._id });
  if (!seller?.isApproved && req.user.role !== 'admin') { res.status(403); throw new Error('Seller not approved yet'); }
  const product = await Product.create({ ...req.body, seller: req.user._id, sellerStore: seller?._id });
  res.status(201).json(product);
});

const updateProduct = asyncHandler(async (req, res) => {
  const p = await Product.findOne({ _id: req.params.id, ...(req.user.role !== 'admin' && { seller: req.user._id }) });
  if (!p) { res.status(404); throw new Error('Product not found or unauthorized'); }
  Object.assign(p, req.body);
  await p.save();
  res.json(p);
});

const deleteProduct = asyncHandler(async (req, res) => {
  const p = await Product.findOne({ _id: req.params.id, ...(req.user.role !== 'admin' && { seller: req.user._id }) });
  if (!p) { res.status(404); throw new Error('Not found or unauthorized'); }
  await p.deleteOne();
  res.json({ message: 'Product removed' });
});

module.exports = { getProducts, getProduct, getDeals, getFeatured, getCategories, getRecommendations, getTrending, createProduct, updateProduct, deleteProduct };

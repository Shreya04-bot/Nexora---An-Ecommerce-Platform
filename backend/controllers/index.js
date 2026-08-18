// ============ ORDER CONTROLLER ============
const asyncHandler = require('express-async-handler');
const { Order, Cart, Review } = require('../models/index');
const Product = require('../models/Product');
const Seller = require('../models/Seller');
const User = require('../models/User');

const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, notes } = req.body;
  if (!items?.length) { res.status(400); throw new Error('No items'); }
  const itemsPrice = items.reduce((a, i) => a + i.price * i.qty, 0);
  const shippingPrice = itemsPrice > 999 ? 0 : 49;
  const taxPrice = parseFloat((0.18 * itemsPrice).toFixed(2));
  const totalPrice = itemsPrice + shippingPrice + taxPrice;
  const order = await Order.create({
    user: req.user._id, items, shippingAddress, paymentMethod, notes,
    itemsPrice, shippingPrice, taxPrice, totalPrice,
    timeline: [{ status: 'pending', message: 'Order placed successfully' }],
  });
  for (const item of items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.qty, sold: item.qty } });
    const sel = await Product.findById(item.product).select('seller');
    if (sel) await Seller.findOneAndUpdate({ user: sel.seller }, { $inc: { totalSales: item.qty, totalRevenue: item.price * item.qty } });
  }
  await Cart.findOneAndDelete({ user: req.user._id });
  res.status(201).json(order);
});

const payOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }
  order.isPaid = true; order.paidAt = Date.now();
  order.paymentResult = req.body; order.status = 'confirmed';
  order.timeline.push({ status: 'confirmed', message: 'Payment confirmed' });
  await order.save();
  res.json(order);
});

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) { res.status(404); throw new Error('Not found'); }
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') { res.status(403); throw new Error('Unauthorized'); }
  res.json(order);
});

const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
  res.json(orders);
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Not found'); }
  const messages = { confirmed:'Order confirmed', processing:'Being processed', shipped:'Shipped', out_for_delivery:'Out for delivery', delivered:'Delivered!', cancelled:'Cancelled', refunded:'Refunded' };
  order.status = req.body.status;
  if (req.body.trackingNumber) order.trackingNumber = req.body.trackingNumber;
  if (req.body.status === 'delivered') { order.isDelivered = true; order.deliveredAt = Date.now(); }
  order.timeline.push({ status: req.body.status, message: messages[req.body.status] || req.body.status });
  await order.save();
  res.json(order);
});

// ============ CART CONTROLLER ============
const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name images price stock deal isActive');
  res.json(cart || { items: [] });
});

const addToCart = asyncHandler(async (req, res) => {
  const { productId, qty } = req.body;
  const product = await Product.findById(productId);
  if (!product || !product.isActive) { res.status(404); throw new Error('Product not available'); }
  if (product.stock < qty) { res.status(400); throw new Error('Insufficient stock'); }
  let cart = await Cart.findOne({ user: req.user._id }) || new Cart({ user: req.user._id, items: [] });
  const idx = cart.items.findIndex(i => i.product.toString() === productId);
  const price = product.deal?.isOnDeal ? product.price * (1 - product.deal.discount / 100) : product.price;
  if (idx > -1) cart.items[idx].qty = qty;
  else cart.items.push({ product: productId, qty, price, name: product.name, image: product.images[0]?.url || '' });
  await cart.save();
  res.json(cart);
});

const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) { res.status(404); throw new Error('Cart not found'); }
  cart.items = cart.items.filter(i => i.product.toString() !== req.params.productId);
  await cart.save();
  res.json(cart);
});

const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndDelete({ user: req.user._id });
  res.json({ message: 'Cart cleared' });
});

// ============ REVIEW CONTROLLER ============
const addReview = asyncHandler(async (req, res) => {
  const { productId, rating, title, comment, images } = req.body;
  const exists = await Review.findOne({ product: productId, user: req.user._id });
  if (exists) { res.status(400); throw new Error('Already reviewed'); }
  const review = await Review.create({ product: productId, user: req.user._id, name: req.user.name, rating, title, comment, images: images || [], verified: true });
  const reviews = await Review.find({ product: productId });
  await Product.findByIdAndUpdate(productId, { rating: reviews.reduce((a, r) => a + r.rating, 0) / reviews.length, numReviews: reviews.length });
  res.status(201).json(review);
});

const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId }).populate('user', 'name avatar').sort({ createdAt: -1 });
  res.json(reviews);
});

// ============ USER CONTROLLER ============
const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  ['name','email','phone','address','avatar'].forEach(f => { if (req.body[f]) user[f] = req.body[f]; });
  if (req.body.password) user.password = req.body.password;
  const updated = await user.save();
  res.json({ _id: updated._id, name: updated.name, email: updated.email, role: updated.role, avatar: updated.avatar, phone: updated.phone, address: updated.address });
});

const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('wishlist');
  res.json(user.wishlist);
});

const toggleWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const pid = req.params.productId;
  const idx = user.wishlist.indexOf(pid);
  if (idx > -1) user.wishlist.splice(idx, 1);
  else user.wishlist.push(pid);
  await user.save();
  res.json({ wishlisted: idx === -1, count: user.wishlist.length });
});

// ============ SELLER CONTROLLER ============
const getSellerDashboard = asyncHandler(async (req, res) => {
  const { Order: O } = require('../models/index');
  const [products, sellerOrders, seller] = await Promise.all([
    Product.find({ seller: req.user._id }),
    O.find({ 'items.seller': req.user._id }).populate('user', 'name').sort({ createdAt: -1 }).limit(10),
    Seller.findOne({ user: req.user._id }),
  ]);
  const totalRevenue = sellerOrders.filter(o => o.isPaid).reduce((a, o) => a + o.items.filter(i => i.seller?.toString() === req.user._id.toString()).reduce((s, i) => s + i.price * i.qty, 0), 0);
  res.json({ products, recentOrders: sellerOrders, seller, totalRevenue, totalProducts: products.length, lowStock: products.filter(p => p.stock <= 5) });
});

const updateSellerProfile = asyncHandler(async (req, res) => {
  const seller = await Seller.findOneAndUpdate({ user: req.user._id }, req.body, { new: true });
  res.json(seller);
});

// ============ ADMIN CONTROLLER ============
const getAdminDashboard = asyncHandler(async (req, res) => {
  const { Order: O } = require('../models/index');
  const [users, products, orders, revenue, sellers] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments(),
    O.countDocuments(),
    O.aggregate([{ $match: { isPaid: true } }, { $group: { _id: null, total: { $sum: '$totalPrice' } } }]),
    Seller.countDocuments({ isApproved: false }),
  ]);
  const recentOrders = await O.find().populate('user', 'name').sort({ createdAt: -1 }).limit(8);
  const monthlyRevenue = await O.aggregate([
    { $match: { isPaid: true } },
    { $group: { _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } }, revenue: { $sum: '$totalPrice' }, orders: { $sum: 1 } } },
    { $sort: { '_id.year': -1, '_id.month': -1 } }, { $limit: 6 },
  ]);
  res.json({ totalUsers: users, totalProducts: products, totalOrders: orders, totalRevenue: revenue[0]?.total || 0, pendingSellers: sellers, recentOrders, monthlyRevenue });
});

const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.json(users);
});

const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error('User not found'); }
  user.isActive = !user.isActive;
  await user.save();
  res.json({ message: `User ${user.isActive ? 'activated' : 'suspended'}` });
});

const getPendingSellers = asyncHandler(async (req, res) => {
  const sellers = await Seller.find({ isApproved: false }).populate('user', 'name email createdAt');
  res.json(sellers);
});

const approveSeller = asyncHandler(async (req, res) => {
  const seller = await Seller.findByIdAndUpdate(req.params.id, { isApproved: req.body.approve }, { new: true });
  res.json({ message: req.body.approve ? 'Seller approved' : 'Seller rejected', seller });
});

// ============ PAYMENT CONTROLLER ============
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const createPaymentIntent = asyncHandler(async (req, res) => {
  const { amount } = req.body;
  const intent = await stripe.paymentIntents.create({ amount: Math.round(amount * 100), currency: 'inr', automatic_payment_methods: { enabled: true } });
  res.json({ clientSecret: intent.client_secret });
});

module.exports = {
  createOrder, payOrder, getMyOrders, getOrder, getAllOrders, updateOrderStatus,
  getCart, addToCart, removeFromCart, clearCart,
  addReview, getProductReviews,
  updateProfile, getWishlist, toggleWishlist,
  getSellerDashboard, updateSellerProfile,
  getAdminDashboard, getAllUsers, toggleUserStatus, getPendingSellers, approveSeller,
  createPaymentIntent,
};

const asyncHandler = require('express-async-handler');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const Seller = require('../models/Seller');

const genToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

const formatUser = (user) => ({
  _id: user._id, name: user.name, email: user.email,
  role: user.role, avatar: user.avatar, isVerified: user.isVerified,
  token: genToken(user._id),
});

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, storeName, storeDescription } = req.body;
  if (await User.findOne({ email })) { res.status(400); throw new Error('Email already registered'); }
  const allowedRoles = ['customer', 'seller'];
  const userRole = allowedRoles.includes(role) ? role : 'customer';
  const user = await User.create({ name, email, password, role: userRole });

  if (userRole === 'seller') {
    if (!storeName) { res.status(400); throw new Error('Store name required for sellers'); }
    await Seller.create({ user: user._id, storeName, description: storeDescription || '', isApproved: false });
  }
  res.status(201).json(formatUser(user));
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) { res.status(401); throw new Error('Invalid credentials'); }
  if (!user.isActive) { res.status(403); throw new Error('Account suspended. Contact support.'); }
  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });

  const data = formatUser(user);
  if (user.role === 'seller') {
    const seller = await Seller.findOne({ user: user._id });
    data.seller = seller;
  }
  res.json(data);
});

const getMe = asyncHandler(async (req, res) => {
  const user = req.user;
  const data = { _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, address: user.address, phone: user.phone };
  if (user.role === 'seller') {
    data.seller = await Seller.findOne({ user: user._id });
  }
  res.json(data);
});

const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) { res.status(404); throw new Error('No user with that email'); }
  const token = crypto.randomBytes(20).toString('hex');
  user.resetToken = crypto.createHash('sha256').update(token).digest('hex');
  user.resetExpire = Date.now() + 10 * 60 * 1000;
  await user.save({ validateBeforeSave: false });
  // In production: send email with reset link
  res.json({ message: 'Reset email sent', token }); // remove token in prod
});

const resetPassword = asyncHandler(async (req, res) => {
  const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({ resetToken: hashed, resetExpire: { $gt: Date.now() } });
  if (!user) { res.status(400); throw new Error('Invalid or expired token'); }
  user.password = req.body.password;
  user.resetToken = undefined;
  user.resetExpire = undefined;
  await user.save();
  res.json(formatUser(user));
});

module.exports = { register, login, getMe, forgotPassword, resetPassword };

const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');

const protect = asyncHandler(async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) { res.status(401); throw new Error('Not authorized'); }

  let decoded;
  try {
    decoded = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET);
  } catch {
    res.status(401);
    throw new Error('Token invalid');
  }

  req.user = await User.findById(decoded.id).select('-password');
  if (!req.user) { res.status(401); throw new Error('User not found'); }
  if (!req.user.isActive) { res.status(403); throw new Error('Account suspended'); }
  next();
});

const role = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role)) { res.status(403); throw new Error(`Access denied: requires ${roles.join('/')}`); }
  next();
};

module.exports = { protect, admin: role('admin'), seller: role('seller', 'admin'), customer: role('customer', 'admin') };

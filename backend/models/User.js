const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role:     { type: String, enum: ['customer', 'seller', 'admin'], default: 'customer' },
  avatar:   { type: String, default: '' },
  phone:    { type: String, default: '' },
  address: { street: String, city: String, state: String, zip: String, country: String },
  isVerified:    { type: Boolean, default: false },
  isActive:      { type: Boolean, default: true },
  wishlist:      [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  resetToken:    String,
  resetExpire:   Date,
  lastLogin:     Date,
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});
userSchema.methods.matchPassword = function (p) { return bcrypt.compare(p, this.password); };

module.exports = mongoose.model('User', userSchema);

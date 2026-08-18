const mongoose = require('mongoose');

// ORDER
const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  seller:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: String, image: String, price: Number, qty: { type: Number, default: 1 },
});
const orderSchema = new mongoose.Schema({
  user:            { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items:           [orderItemSchema],
  shippingAddress: { street: String, city: String, state: String, zip: String, country: String, phone: String },
  paymentMethod:   { type: String, default: 'stripe' },
  paymentResult:   { id: String, status: String, email: String },
  itemsPrice:      { type: Number, default: 0 },
  shippingPrice:   { type: Number, default: 0 },
  taxPrice:        { type: Number, default: 0 },
  totalPrice:      { type: Number, default: 0 },
  isPaid:          { type: Boolean, default: false },
  paidAt:          Date,
  isDelivered:     { type: Boolean, default: false },
  deliveredAt:     Date,
  status:          { type: String, enum: ['pending','confirmed','processing','shipped','out_for_delivery','delivered','cancelled','refunded'], default: 'pending' },
  trackingNumber:  String,
  notes:           String,
  timeline: [{
    status: String, message: String, time: { type: Date, default: Date.now },
  }],
}, { timestamps: true });

// CART
const cartSchema = new mongoose.Schema({
  user:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true },
  items: [{ product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' }, qty: { type: Number, default: 1 }, price: Number, name: String, image: String }],
}, { timestamps: true });

// REVIEW
const reviewSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:    String,
  rating:  { type: Number, required: true, min: 1, max: 5 },
  title:   String,
  comment: { type: String, required: true },
  images:  [String],
  helpful: { type: Number, default: 0 },
  verified:{ type: Boolean, default: false },
}, { timestamps: true });

module.exports = {
  Order:  mongoose.model('Order', orderSchema),
  Cart:   mongoose.model('Cart', cartSchema),
  Review: mongoose.model('Review', reviewSchema),
};

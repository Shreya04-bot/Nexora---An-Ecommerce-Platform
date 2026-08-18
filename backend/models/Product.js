const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  seller:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sellerStore: { type: mongoose.Schema.Types.ObjectId, ref: 'Seller' },
  name:        { type: String, required: true, trim: true },
  slug:        { type: String, unique: true },
  description: { type: String, required: true },
  price:       { type: Number, required: true },
  comparePrice:{ type: Number, default: 0 },
  category:    { type: String, required: true },
  subcategory: { type: String, default: '' },
  brand:       { type: String, default: '' },
  images:      [{ url: String, public_id: String }],
  stock:       { type: Number, required: true, default: 0 },
  sold:        { type: Number, default: 0 },
  rating:      { type: Number, default: 0 },
  numReviews:  { type: Number, default: 0 },
  tags:        [String],
  featured:    { type: Boolean, default: false },
  isActive:    { type: Boolean, default: true },
  deal: {
    isOnDeal:  { type: Boolean, default: false },
    discount:  { type: Number, default: 0 },
    endsAt:    Date,
  },
  specs:       [{ key: String, value: String }],
  shippingDays:{ type: Number, default: 5 },
  freeShipping:{ type: Boolean, default: false },
  views:       { type: Number, default: 0 },
}, { timestamps: true });

productSchema.index({ name: 'text', description: 'text', tags: 'text', category: 'text' });
productSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now();
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);

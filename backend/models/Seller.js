const mongoose = require('mongoose');

const sellerSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  storeName:   { type: String, required: true },
  storeSlug:   { type: String, unique: true },
  description: { type: String, default: '' },
  logo:        { type: String, default: '' },
  banner:      { type: String, default: '' },
  category:    { type: String, default: '' },
  gst:         { type: String, default: '' },
  bankDetails: { accountNo: String, ifsc: String, bankName: String },
  isApproved:  { type: Boolean, default: false },
  rating:      { type: Number, default: 0 },
  totalSales:  { type: Number, default: 0 },
  totalRevenue:{ type: Number, default: 0 },
  socialLinks: { website: String, instagram: String, twitter: String },
}, { timestamps: true });

sellerSchema.pre('save', function (next) {
  if (this.isModified('storeName')) {
    this.storeSlug = this.storeName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  }
  next();
});

module.exports = mongoose.model('Seller', sellerSchema);

// CodingJem AgriMarket Intelligence Platform
// Offer Model

const mongoose = require('mongoose');

const OfferSchema = new mongoose.Schema({
  lotId: { type: mongoose.Schema.Types.ObjectId, ref: 'CropLot', required: true },
  buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  buyerName: { type: String, trim: true },
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  offeredPrice: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 1 },
  message: { type: String, trim: true },
  status: { type: String, enum: ['Pending', 'Accepted', 'Rejected', 'Withdrawn'], default: 'Pending' },
  expiresAt: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Offer', OfferSchema);

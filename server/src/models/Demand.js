// CodingJem AgriMarket Intelligence Platform
// Buyer Demand Model

const mongoose = require('mongoose');

const DemandSchema = new mongoose.Schema({
  buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  buyerName: { type: String, trim: true },
  commodity: { type: String, required: true, trim: true },
  quantity: { type: Number, required: true, min: 1 },
  pricePerQtl: { type: Number, required: true, min: 0 },
  quality: { type: String, enum: ['A', 'B', 'C', 'FAQ', 'Any'], default: 'Any' },
  location: { type: String, trim: true },
  validUntil: { type: Date },
  status: { type: String, enum: ['Active', 'Fulfilled', 'Expired', 'Cancelled'], default: 'Active' },
  description: { type: String, trim: true },
}, { timestamps: true });

module.exports = mongoose.model('Demand', DemandSchema);

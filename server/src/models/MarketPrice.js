// CodingJem AgriMarket Intelligence Platform
// Market Price (Mandi) Model

const mongoose = require('mongoose');

const MarketPriceSchema = new mongoose.Schema({
  commodity: { type: String, required: true, trim: true },
  market: { type: String, required: true, trim: true },
  state: { type: String, trim: true },
  district: { type: String, trim: true },
  minPrice: { type: Number, min: 0 },
  maxPrice: { type: Number, min: 0 },
  modalPrice: { type: Number, min: 0 },
  arrivalDate: { type: Date, default: Date.now },
  source: { type: String, default: 'AGMARKNET' },
}, { timestamps: true });

module.exports = mongoose.model('MarketPrice', MarketPriceSchema);

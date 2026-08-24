// CodingJem AgriMarket Intelligence Platform
// Platform Config Model (Singleton)

const mongoose = require('mongoose');

const PlatformConfigSchema = new mongoose.Schema({
  key: { type: String, unique: true, default: 'global' },
  commissionPct: { type: Number, default: 2.0, min: 0, max: 20 },       // % of transaction value
  escrowFeePct: { type: Number, default: 0.5, min: 0, max: 5 },         // % escrow holding fee
  logisticsFeePct: { type: Number, default: 1.0, min: 0, max: 10 },     // % logistics commission
  minTradeValueINR: { type: Number, default: 5000 },                      // min trade to go to escrow
  lotExpiryDays: { type: Number, default: 30 },                           // auto-expire lots after N days
  maxRoleChanges: { type: Number, default: 2 },
  maxNameChanges: { type: Number, default: 2 },
  maintenanceMode: { type: Boolean, default: false },
  maintenanceMessage: { type: String, default: 'CodingJem is under scheduled maintenance. Back shortly!' },
  lastUpdatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('PlatformConfig', PlatformConfigSchema);

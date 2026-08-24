// CodingJem AgriMarket Intelligence Platform
// Warehouse Model

const mongoose = require('mongoose');

const WarehouseSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  type: { type: String, enum: ['Cold Storage', 'General', 'Silo', 'Custom'], default: 'General' },
  location: { type: String, trim: true },
  state: { type: String, trim: true },
  district: { type: String, trim: true },
  capacityQtl: { type: Number, required: true, min: 1 },
  usedQtl: { type: Number, default: 0, min: 0 },
  temperatureC: { type: String, default: 'Ambient' },   // e.g. "18°C" or "Ambient"
  humidityPct: { type: String, default: '60%' },
  status: { type: String, enum: ['Operational', 'Near Full', 'Under Maintenance', 'Closed'], default: 'Operational' },
  contact: { type: String, trim: true },
  wdraRegistrationNo: { type: String, trim: true },
  isWdraRegistered: { type: Boolean, default: false },
  ratePerQtlPerMonth: { type: Number, default: 0 },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Warehouse', WarehouseSchema);

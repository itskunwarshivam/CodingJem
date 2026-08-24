// CodingJem AgriMarket Intelligence Platform
// Shipment Model

const mongoose = require('mongoose');

const ShipmentSchema = new mongoose.Schema({
  shipmentId: { type: String, unique: true },
  transactionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction' },
  logisticsProviderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  vehicleNo: { type: String, trim: true, uppercase: true },
  driverName: { type: String, trim: true },
  driverMobile: { type: String, trim: true },
  commodity: { type: String, trim: true },
  quantityQtl: { type: Number, min: 0 },
  fromLocation: { type: String, trim: true },
  toLocation: { type: String, trim: true },
  eta: { type: Date },
  departedAt: { type: Date },
  deliveredAt: { type: Date },
  status: {
    type: String,
    enum: ['Pending', 'Loading', 'En Route', 'Delivered', 'Failed', 'Cancelled'],
    default: 'Pending',
  },
  progressPercent: { type: Number, default: 0, min: 0, max: 100 },
  notes: { type: String, trim: true },
}, { timestamps: true });

ShipmentSchema.pre('save', function (next) {
  if (!this.shipmentId) {
    const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
    this.shipmentId = `SHP-${new Date().getFullYear()}-${rand}`;
  }
  // Auto set deliveredAt
  if (this.status === 'Delivered' && !this.deliveredAt) this.deliveredAt = new Date();
  // Auto progress
  const map = { Pending: 0, Loading: 10, 'En Route': 50, Delivered: 100, Failed: 0, Cancelled: 0 };
  if (!this.isModified('progressPercent')) this.progressPercent = map[this.status] ?? this.progressPercent;
  next();
});

module.exports = mongoose.model('Shipment', ShipmentSchema);

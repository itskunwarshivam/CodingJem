// CodingJem AgriMarket Intelligence Platform
// Transaction Model

const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
  txnId: { type: String, unique: true },
  offerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Offer' },
  lotId: { type: mongoose.Schema.Types.ObjectId, ref: 'CropLot' },
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true, min: 0 },
  commodity: { type: String, trim: true },
  quantity: { type: Number, min: 0 },
  status: { type: String, enum: ['Escrow', 'Released', 'Disputed', 'Refunded'], default: 'Escrow' },
  deliveryStatus: { type: String, enum: ['Pending', 'In Transit', 'Delivered', 'Failed'], default: 'Pending' },
  escrowReleasedAt: { type: Date },
  notes: { type: String, trim: true },
}, { timestamps: true });

TransactionSchema.pre('save', function (next) {
  if (!this.txnId) {
    const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
    this.txnId = `TXN-${new Date().getFullYear()}-${rand}`;
  }
  next();
});

module.exports = mongoose.model('Transaction', TransactionSchema);

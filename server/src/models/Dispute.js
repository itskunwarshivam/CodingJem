// CodingJem AgriMarket Intelligence Platform
// Dispute Model

const mongoose = require('mongoose');

const DisputeSchema = new mongoose.Schema({
  disputeId: { type: String, unique: true },
  raisedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  raisedByName: { type: String },
  againstUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  transactionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction' },
  category: { type: String, enum: ['Quality', 'Payment', 'Delivery', 'Fraud', 'Other'], default: 'Other' },
  description: { type: String, required: true, trim: true },
  status: { type: String, enum: ['Open', 'Under Review', 'Resolved', 'Closed'], default: 'Open' },
  resolution: { type: String, trim: true },
  resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resolvedAt: { type: Date },
}, { timestamps: true });

DisputeSchema.pre('save', function (next) {
  if (!this.disputeId) {
    const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
    this.disputeId = `DIS-${new Date().getFullYear()}-${rand}`;
  }
  next();
});

module.exports = mongoose.model('Dispute', DisputeSchema);

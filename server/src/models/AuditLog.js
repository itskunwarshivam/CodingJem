// CodingJem AgriMarket Intelligence Platform
// Audit Log Model

const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema({
  action: {
    type: String,
    enum: [
      'USER_APPROVED', 'USER_REJECTED', 'USER_SUSPENDED', 'USER_UNSUSPENDED', 'USER_BANNED', 'USER_DELETED',
      'KYC_VERIFIED', 'KYC_REJECTED',
      'DISPUTE_RESOLVED', 'DISPUTE_CLOSED',
      'ANNOUNCEMENT_POSTED', 'ANNOUNCEMENT_DELETED',
      'FEE_UPDATED', 'LOT_DELETED', 'TRANSACTION_OVERRIDE',
      'FRAUD_ALERT_DISMISSED', 'ADMIN_LOGIN',
    ],
    required: true,
  },
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  performedByName: { type: String },
  targetUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  targetUserName: { type: String },
  targetRef: { type: String },  // e.g. lot ID, dispute ID, etc.
  details: { type: String, trim: true },
  ipAddress: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('AuditLog', AuditLogSchema);

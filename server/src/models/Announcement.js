// CodingJem AgriMarket Intelligence Platform
// Announcement Model

const mongoose = require('mongoose');

const AnnouncementSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  body: { type: String, required: true, trim: true },
  priority: { type: String, enum: ['Low', 'Normal', 'High', 'Critical'], default: 'Normal' },
  targetRole: {
    type: String,
    enum: ['All', 'Farmer', 'FPO', 'Buyer', 'Logistics Provider', 'Admin'],
    default: 'All',
  },
  isActive: { type: Boolean, default: true },
  expiresAt: { type: Date },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  postedByName: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Announcement', AnnouncementSchema);

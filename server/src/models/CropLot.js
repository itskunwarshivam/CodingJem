// CodingJem AgriMarket Intelligence Platform
// CropLot Model

const mongoose = require('mongoose');

// Auto-generate a unique lot ID like: LOT-WHT-2026-A3F2
const generateLotId = (commodity = 'GEN') => {
  const prefix = commodity.slice(0, 3).toUpperCase();
  const year = new Date().getFullYear();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `LOT-${prefix}-${year}-${rand}`;
};

const CropLotSchema = new mongoose.Schema(
  {
    lotId: {
      type: String,
      unique: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner ID is required'],
    },
    ownerName: {
      type: String,
      trim: true,
    },
    commodity: {
      type: String,
      required: [true, 'Commodity is required'],
      trim: true,
    },
    variety: {
      type: String,
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    expectedPrice: {
      type: Number,
      required: [true, 'Expected price is required'],
      min: [0, 'Price cannot be negative'],
    },
    location: {
      type: String,
      trim: true,
    },
    harvestDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['Listed', 'Sold', 'Expired'],
      default: 'Listed',
    },
    // Quality parameters
    moisture: {
      type: Number,
      min: 0,
      max: 100,
    },
    foreignMatter: {
      type: Number,
      min: 0,
      max: 100,
    },
    damagedGrains: {
      type: Number,
      min: 0,
      max: 100,
    },
    grade: {
      type: String,
      enum: ['A', 'B', 'C', 'FAQ', 'Premium', null],
      default: null,
    },
    images: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

// Auto-generate lotId before save if not set
CropLotSchema.pre('save', function (next) {
  if (!this.lotId) {
    this.lotId = generateLotId(this.commodity);
  }
  next();
});

module.exports = mongoose.model('CropLot', CropLotSchema);

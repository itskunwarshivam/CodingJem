// CodingJem AgriMarket Intelligence Platform
// User Model — v2 with Approval & Suspension

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: {
      type: String, unique: true, sparse: true,
      lowercase: true, trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: { type: String, required: [true, 'Password is required'], minlength: [6, 'Min 6 chars'], select: false },
    mobile: { type: String, required: [true, 'Mobile is required'], unique: true, trim: true },
    role: { type: String, enum: ['Farmer', 'FPO', 'Buyer', 'Logistics Provider', 'Admin'], default: 'Farmer' },
    state: { type: String, required: [true, 'State is required'], trim: true },
    district: { type: String, required: [true, 'District is required'], trim: true },
    commodity: { type: String, default: 'Wheat', trim: true },
    avatarUrl: { type: String, default: '👨‍🌾' },

    // ── KYC & ID ──────────────────────────────────────────────────────────────
    isVerified: { type: Boolean, default: false },
    aadhaarLast4: { type: String, trim: true },
    panNumber: { type: String, trim: true, uppercase: true },
    kycDocuments: [{
      docType: { type: String, enum: ['Aadhaar', 'PAN', 'Kisan Card', 'GST', 'Trade License', 'Other'] },
      url: { type: String },
      uploadedAt: { type: Date, default: Date.now },
      verified: { type: Boolean, default: false },
    }],

    // ── Approval Workflow ────────────────────────────────────────────────────
    approvalStatus: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    approvalNote: { type: String, trim: true },  // admin rejection/note reason
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },

    // ── Suspension ───────────────────────────────────────────────────────────
    suspensionStatus: {
      type: String,
      enum: ['Active', 'Suspended', 'Banned'],
      default: 'Active',
    },
    suspensionReason: { type: String, trim: true },
    suspendedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    suspendedAt: { type: Date },

    // ── Profile change quotas ────────────────────────────────────────────────
    roleChangeCount: { type: Number, default: 0, max: [2, 'Max 2 role changes'] },
    nameChangeCount: { type: Number, default: 0, max: [2, 'Max 2 name changes'] },

    // ── Location ─────────────────────────────────────────────────────────────
    lat: { type: Number },
    lng: { type: Number },
  },
  { timestamps: true }
);

// ─── Pre-save: Hash password ──────────────────────────────────────────────────
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserSchema.methods.comparePassword = async function (pwd) {
  return bcrypt.compare(pwd, this.password);
};

UserSchema.methods.getSignedJwtToken = function () {
  return jwt.sign(
    { id: this._id, role: this.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

module.exports = mongoose.model('User', UserSchema);

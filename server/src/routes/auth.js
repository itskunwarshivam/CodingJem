// CodingJem — Auth Routes (Supabase)
const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const { protect } = require('../middleware/auth');
const { hashPassword, verifyPassword, signToken } = require('../utils/helpers');
const { toApi } = require('../utils/transform');

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, mobile, role, state, district, commodity, aadhaarLast4, panNumber } = req.body;
    if (!password || !mobile || !name) return res.status(400).json({ success: false, error: 'Name, mobile and password are required' });

    const password_hash = await hashPassword(password);
    const approvalStatus = role === 'Admin' ? 'Approved' : 'Pending';

    const { data: user, error } = await supabase.from('users').insert({
      name, email: email?.toLowerCase(), password_hash, mobile, role: role || 'Farmer',
      state: state || '', district: district || '', commodity: commodity || 'Wheat',
      aadhaar_last4: aadhaarLast4, pan_number: panNumber,
      approval_status: approvalStatus, avatar_url: '👨‍🌾',
    }).select('id, name, email, role, approval_status').single();

    if (error) return res.status(400).json({ success: false, error: error.message });

    res.status(201).json({
      success: true,
      pendingApproval: approvalStatus === 'Pending',
      message: 'Registration successful! Your account is pending admin approval.',
    });
  } catch (err) { next(err); }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, mobile, password } = req.body;
    if (!password || (!email && !mobile)) return res.status(400).json({ success: false, error: 'Provide (email or mobile) and password' });

    const { data: user, error } = await supabase.from('users')
      .select('*')
      .eq(email ? 'email' : 'mobile', email ? email.toLowerCase() : mobile)
      .single();

    if (error || !user) return res.status(401).json({ success: false, error: 'Invalid credentials' });

    const isMatch = await verifyPassword(password, user.password_hash);
    if (!isMatch) return res.status(401).json({ success: false, error: 'Invalid credentials' });

    if (user.approval_status === 'Pending') return res.status(403).json({ success: false, approvalStatus: 'Pending', error: 'Your account is pending admin approval.' });
    if (user.approval_status === 'Rejected') return res.status(403).json({ success: false, approvalStatus: 'Rejected', approvalNote: user.approval_note, error: `Registration rejected: ${user.approval_note || 'Contact support.'}` });
    if (user.suspension_status === 'Suspended') return res.status(403).json({ success: false, suspensionStatus: 'Suspended', error: `Account suspended: ${user.suspension_reason || 'Contact support.'}` });
    if (user.suspension_status === 'Banned') return res.status(403).json({ success: false, suspensionStatus: 'Banned', error: 'Account permanently banned from CodingJem.' });

    const token = signToken(user);
    const u = toApi(user);
    res.json({ success: true, token, user: { id: u.id, _id: u.id, name: u.name, email: u.email, role: u.role, state: u.state, district: u.district, mobile: u.mobile, avatarUrl: u.avatarUrl, isVerified: u.isVerified, approvalStatus: u.approvalStatus } });
  } catch (err) { next(err); }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => res.json({ success: true, user: req.user }));

// PUT /api/auth/profile
router.put('/profile', protect, async (req, res, next) => {
  try {
    const { name, role, avatarUrl, state, district, commodity, aadhaarLast4, panNumber } = req.body;
    const { data: current } = await supabase.from('users').select('name, role, role_change_count, name_change_count').eq('id', req.user.id).single();

    const updates = {};
    if (name && name !== current.name) {
      if (current.name_change_count >= 2) return res.status(400).json({ success: false, error: 'Name change limit reached (max 2)' });
      updates.name = name; updates.name_change_count = current.name_change_count + 1;
    }
    if (role && role !== current.role) {
      if (current.role_change_count >= 2) return res.status(400).json({ success: false, error: 'Role change limit reached (max 2)' });
      updates.role = role; updates.role_change_count = current.role_change_count + 1;
    }
    if (avatarUrl !== undefined) updates.avatar_url = avatarUrl;
    if (state) updates.state = state;
    if (district) updates.district = district;
    if (commodity) updates.commodity = commodity;
    if (aadhaarLast4) updates.aadhaar_last4 = aadhaarLast4;
    if (panNumber) updates.pan_number = panNumber;
    updates.updated_at = new Date().toISOString();

    const { data: user, error } = await supabase.from('users').update(updates).eq('id', req.user.id).select().single();
    if (error) return res.status(400).json({ success: false, error: error.message });
    res.json({ success: true, user: toApi(user) });
  } catch (err) { next(err); }
});

module.exports = router;

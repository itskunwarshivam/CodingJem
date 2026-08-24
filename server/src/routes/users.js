// CodingJem — Users / Admin Routes (Supabase)
const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const { protect, authorise } = require('../middleware/auth');
const { toApi, toApiList } = require('../utils/transform');

const audit = (action, admin, targetUser, details) =>
  supabase.from('audit_logs').insert({ action, performed_by: admin.id, performed_by_name: admin.name, target_user: targetUser?.id, target_user_name: targetUser?.name, details }).then(() => {});

// GET /api/users — Admin: all users
router.get('/', protect, authorise('Admin'), async (req, res, next) => {
  try {
    const { role, approvalStatus, suspensionStatus, limit = 100 } = req.query;
    let q = supabase.from('users').select('*', { count: 'exact' }).limit(+limit).order('created_at', { ascending: false });
    if (role) q = q.eq('role', role);
    if (approvalStatus) q = q.eq('approval_status', approvalStatus);
    if (suspensionStatus) q = q.eq('suspension_status', suspensionStatus);
    const { data, count, error } = await q;
    if (error) throw error;
    res.json({ success: true, count: data.length, total: count, users: toApiList(data) });
  } catch (err) { next(err); }
});

// GET /api/users/pending — Admin: pending queue grouped by role
router.get('/pending', protect, authorise('Admin'), async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('users').select('*').eq('approval_status', 'Pending').order('created_at', { ascending: true });
    if (error) throw error;
    const byRole = data.reduce((acc, u) => { acc[u.role] = acc[u.role] || []; acc[u.role].push(toApi(u)); return acc; }, {});
    res.json({ success: true, total: data.length, byRole, users: toApiList(data) });
  } catch (err) { next(err); }
});

// GET /api/users/:id
router.get('/:id', protect, async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('users').select('*').eq('id', req.params.id).single();
    if (error || !data) return res.status(404).json({ success: false, error: 'User not found' });
    res.json({ success: true, user: toApi(data) });
  } catch (err) { next(err); }
});

// PUT /api/users/:id/approve
router.put('/:id/approve', protect, authorise('Admin'), async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('users').update({ approval_status: 'Approved', approval_note: req.body.note || '', approved_by: req.user.id, approved_at: new Date().toISOString(), is_verified: true }).eq('id', req.params.id).select().single();
    if (error) throw error;
    audit('USER_APPROVED', req.user, data, req.body.note);
    res.json({ success: true, user: toApi(data) });
  } catch (err) { next(err); }
});

// PUT /api/users/:id/reject
router.put('/:id/reject', protect, authorise('Admin'), async (req, res, next) => {
  try {
    const note = req.body.note || 'Registration rejected.';
    const { data, error } = await supabase.from('users').update({ approval_status: 'Rejected', approval_note: note }).eq('id', req.params.id).select().single();
    if (error) throw error;
    audit('USER_REJECTED', req.user, data, note);
    res.json({ success: true, user: toApi(data) });
  } catch (err) { next(err); }
});

// PUT /api/users/:id/verify
router.put('/:id/verify', protect, authorise('Admin'), async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('users').update({ is_verified: req.body.isVerified !== false }).eq('id', req.params.id).select().single();
    if (error) throw error;
    audit(data.is_verified ? 'KYC_VERIFIED' : 'KYC_REJECTED', req.user, data);
    res.json({ success: true, user: toApi(data) });
  } catch (err) { next(err); }
});

// PUT /api/users/:id/suspend
router.put('/:id/suspend', protect, authorise('Admin'), async (req, res, next) => {
  try {
    const { type = 'Suspended', reason = '' } = req.body;
    const { data, error } = await supabase.from('users').update({ suspension_status: type, suspension_reason: reason, suspended_by: req.user.id, suspended_at: new Date().toISOString() }).eq('id', req.params.id).select().single();
    if (error) throw error;
    audit(type === 'Banned' ? 'USER_BANNED' : 'USER_SUSPENDED', req.user, data, reason);
    res.json({ success: true, user: toApi(data) });
  } catch (err) { next(err); }
});

// PUT /api/users/:id/unsuspend
router.put('/:id/unsuspend', protect, authorise('Admin'), async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('users').update({ suspension_status: 'Active', suspension_reason: '' }).eq('id', req.params.id).select().single();
    if (error) throw error;
    audit('USER_UNSUSPENDED', req.user, data);
    res.json({ success: true, user: toApi(data) });
  } catch (err) { next(err); }
});

// DELETE /api/users/:id
router.delete('/:id', protect, authorise('Admin'), async (req, res, next) => {
  try {
    const { data } = await supabase.from('users').select('name').eq('id', req.params.id).single();
    await supabase.from('users').delete().eq('id', req.params.id);
    audit('USER_DELETED', req.user, data);
    res.json({ success: true, message: 'User removed' });
  } catch (err) { next(err); }
});

module.exports = router;

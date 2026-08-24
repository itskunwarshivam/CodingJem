// CodingJem — Disputes, Demands, Market, Warehouses, Shipments, Admin Routes (Supabase)
const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const { protect, authorise } = require('../middleware/auth');
const { toApi, toApiList } = require('../utils/transform');
const { genId } = require('../utils/helpers');

// GET /api/disputes
router.get('/', protect, async (req, res, next) => {
  try {
    let q = supabase.from('disputes').select('*').order('created_at', { ascending: false });
    if (req.user.role !== 'Admin') q = q.eq('raised_by', req.user.id);
    const { data, count, error } = await q;
    if (error) throw error;
    res.json({ success: true, count: data.length, disputes: toApiList(data) });
  } catch (err) { next(err); }
});

// POST /api/disputes
router.post('/', protect, async (req, res, next) => {
  try {
    const { transactionId, category, description, againstUser } = req.body;
    const dispute_id = genId('DIS');
    const { data, error } = await supabase.from('disputes').insert({
      dispute_id, raised_by: req.user.id, raised_by_name: req.user.name,
      against_user: againstUser, transaction_id: transactionId,
      category: category || 'Other', description, status: 'Open',
    }).select().single();
    if (error) return res.status(400).json({ success: false, error: error.message });
    res.status(201).json({ success: true, dispute: toApi(data) });
  } catch (err) { next(err); }
});

// PUT /api/disputes/:id/resolve
router.put('/:id/resolve', protect, authorise('Admin'), async (req, res, next) => {
  try {
    const { resolution, status = 'Resolved' } = req.body;
    const { data, error } = await supabase.from('disputes').update({ status, resolution, resolved_by: req.user.id, resolved_at: new Date().toISOString() }).eq('id', req.params.id).select().single();
    if (error) throw error;
    res.json({ success: true, dispute: toApi(data) });
  } catch (err) { next(err); }
});

module.exports = router;

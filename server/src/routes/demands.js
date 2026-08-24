// CodingJem — Demands Routes (Supabase)
const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const { protect } = require('../middleware/auth');
const { toApi, toApiList } = require('../utils/transform');

// GET /api/demands/my — BEFORE /:id
router.get('/my', protect, async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('demands').select('*').eq('buyer_id', req.user.id).order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ success: true, count: data.length, demands: toApiList(data) });
  } catch (err) { next(err); }
});

// GET /api/demands — public
router.get('/', async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('demands').select('*').eq('status', 'Active').order('created_at', { ascending: false }).limit(50);
    if (error) throw error;
    res.json({ success: true, count: data.length, demands: toApiList(data) });
  } catch (err) { next(err); }
});

// POST /api/demands
router.post('/', protect, async (req, res, next) => {
  try {
    const { commodity, quantity, pricePerQtl, quality, location, validUntil, description } = req.body;
    const { data, error } = await supabase.from('demands').insert({
      buyer_id: req.user.id, buyer_name: req.user.name,
      commodity, quantity: +quantity, price_per_qtl: +pricePerQtl,
      quality: quality || 'Any', location, valid_until: validUntil || null,
      description, status: 'Active',
    }).select().single();
    if (error) return res.status(400).json({ success: false, error: error.message });
    res.status(201).json({ success: true, demand: toApi(data) });
  } catch (err) { next(err); }
});

// PUT /api/demands/:id
router.put('/:id', protect, async (req, res, next) => {
  try {
    const { data: d } = await supabase.from('demands').select('buyer_id').eq('id', req.params.id).single();
    if (!d) return res.status(404).json({ success: false, error: 'Demand not found' });
    if (d.buyer_id !== req.user.id && req.user.role !== 'Admin') return res.status(403).json({ success: false, error: 'Not authorised' });
    const { status, quantity, pricePerQtl, description } = req.body;
    const updates = { updated_at: new Date().toISOString() };
    if (status) updates.status = status;
    if (quantity) updates.quantity = +quantity;
    if (pricePerQtl) updates.price_per_qtl = +pricePerQtl;
    if (description !== undefined) updates.description = description;
    const { data, error } = await supabase.from('demands').update(updates).eq('id', req.params.id).select().single();
    if (error) throw error;
    res.json({ success: true, demand: toApi(data) });
  } catch (err) { next(err); }
});

// DELETE /api/demands/:id
router.delete('/:id', protect, async (req, res, next) => {
  try {
    await supabase.from('demands').delete().eq('id', req.params.id);
    res.json({ success: true, message: 'Demand removed' });
  } catch (err) { next(err); }
});

module.exports = router;

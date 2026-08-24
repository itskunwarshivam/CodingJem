// CodingJem — Crop Lots Routes (Supabase)
const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const { protect } = require('../middleware/auth');
const { toApi, toApiList } = require('../utils/transform');
const { genId } = require('../utils/helpers');

// GET /api/lots — public listing
router.get('/', async (req, res, next) => {
  try {
    const { status = 'Listed', limit = 20, ownerId, commodity } = req.query;
    let q = supabase.from('crop_lots').select('*', { count: 'exact' }).order('created_at', { ascending: false }).limit(+limit);
    if (status !== 'all') q = q.eq('status', status);
    if (ownerId) q = q.eq('owner_id', ownerId);
    if (commodity) q = q.ilike('commodity', `%${commodity}%`);
    const { data, count, error } = await q;
    if (error) throw error;
    res.json({ success: true, count: data.length, total: count, lots: toApiList(data) });
  } catch (err) { next(err); }
});

// GET /api/lots/my — farmer's own lots
router.get('/my', protect, async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('crop_lots').select('*').eq('owner_id', req.user.id).order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ success: true, count: data.length, lots: toApiList(data) });
  } catch (err) { next(err); }
});

// GET /api/lots/:id
router.get('/:id', async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('crop_lots').select('*').eq('id', req.params.id).single();
    if (error || !data) return res.status(404).json({ success: false, error: 'Lot not found' });
    res.json({ success: true, lot: toApi(data) });
  } catch (err) { next(err); }
});

// POST /api/lots — farmer creates lot
router.post('/', protect, async (req, res, next) => {
  try {
    const { commodity, variety, quantity, expectedPrice, location, moisture, foreignMatter, damagedGrains, grade } = req.body;
    const lot_id = genId('LOT');
    const { data, error } = await supabase.from('crop_lots').insert({
      lot_id, owner_id: req.user.id, owner_name: req.user.name,
      commodity, variety, quantity: +quantity, expected_price: +expectedPrice,
      location, moisture: moisture ? +moisture : null,
      foreign_matter: foreignMatter ? +foreignMatter : null,
      damaged_grains: damagedGrains ? +damagedGrains : null,
      grade: grade || 'FAQ', status: 'Listed',
    }).select().single();
    if (error) return res.status(400).json({ success: false, error: error.message });
    res.status(201).json({ success: true, lot: toApi(data) });
  } catch (err) { next(err); }
});

// PUT /api/lots/:id
router.put('/:id', protect, async (req, res, next) => {
  try {
    const { data: lot } = await supabase.from('crop_lots').select('owner_id').eq('id', req.params.id).single();
    if (!lot) return res.status(404).json({ success: false, error: 'Lot not found' });
    if (lot.owner_id !== req.user.id && req.user.role !== 'Admin') return res.status(403).json({ success: false, error: 'Not authorised' });
    const { commodity, variety, quantity, expectedPrice, location, grade, status } = req.body;
    const updates = {};
    if (commodity) updates.commodity = commodity;
    if (variety !== undefined) updates.variety = variety;
    if (quantity) updates.quantity = +quantity;
    if (expectedPrice) updates.expected_price = +expectedPrice;
    if (location !== undefined) updates.location = location;
    if (grade) updates.grade = grade;
    if (status) updates.status = status;
    updates.updated_at = new Date().toISOString();
    const { data, error } = await supabase.from('crop_lots').update(updates).eq('id', req.params.id).select().single();
    if (error) throw error;
    res.json({ success: true, lot: toApi(data) });
  } catch (err) { next(err); }
});

// DELETE /api/lots/:id
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const { data: lot } = await supabase.from('crop_lots').select('owner_id').eq('id', req.params.id).single();
    if (!lot) return res.status(404).json({ success: false, error: 'Lot not found' });
    if (lot.owner_id !== req.user.id && req.user.role !== 'Admin') return res.status(403).json({ success: false, error: 'Not authorised' });
    await supabase.from('crop_lots').delete().eq('id', req.params.id);
    res.json({ success: true, message: 'Lot removed' });
  } catch (err) { next(err); }
});

module.exports = router;

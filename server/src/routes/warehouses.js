// CodingJem — Warehouses Routes (Supabase)
const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const { protect, authorise } = require('../middleware/auth');
const { toApiList, toApi } = require('../utils/transform');

router.get('/', async (req, res, next) => {
  try {
    const { state, district, type } = req.query;
    let q = supabase.from('warehouses').select('*').order('created_at', { ascending: false });
    if (state) q = q.ilike('state', `%${state}%`);
    if (district) q = q.ilike('district', `%${district}%`);
    if (type) q = q.eq('type', type);
    const { data, error } = await q;
    if (error) throw error;
    res.json({ success: true, count: data.length, warehouses: toApiList(data) });
  } catch (err) { next(err); }
});

router.post('/', protect, authorise('Admin'), async (req, res, next) => {
  try {
    const { name, type, location, state, district, capacityQtl, temperatureC, humidityPct, contact, wdraRegistrationNo, isWdraRegistered, ratePerQtlPerMonth } = req.body;
    const { data, error } = await supabase.from('warehouses').insert({
      name, type, location, state, district,
      capacity_qtl: +capacityQtl, used_qtl: 0,
      temperature_c: temperatureC || 'Ambient', humidity_pct: humidityPct || '60%',
      contact, wdra_registration_no: wdraRegistrationNo,
      is_wdra_registered: !!isWdraRegistered,
      rate_per_qtl_per_month: ratePerQtlPerMonth ? +ratePerQtlPerMonth : 0,
      added_by: req.user.id, status: 'Operational',
    }).select().single();
    if (error) return res.status(400).json({ success: false, error: error.message });
    res.status(201).json({ success: true, warehouse: toApi(data) });
  } catch (err) { next(err); }
});

router.put('/:id', protect, authorise('Admin'), async (req, res, next) => {
  try {
    const updates = {};
    const map = { status: 'status', capacityQtl: 'capacity_qtl', usedQtl: 'used_qtl', name: 'name', contact: 'contact', ratePerQtlPerMonth: 'rate_per_qtl_per_month' };
    for (const [k, v] of Object.entries(req.body)) { if (map[k]) updates[map[k]] = v; }
    updates.updated_at = new Date().toISOString();
    const { data, error } = await supabase.from('warehouses').update(updates).eq('id', req.params.id).select().single();
    if (error) throw error;
    res.json({ success: true, warehouse: toApi(data) });
  } catch (err) { next(err); }
});

router.delete('/:id', protect, authorise('Admin'), async (req, res, next) => {
  try {
    await supabase.from('warehouses').delete().eq('id', req.params.id);
    res.json({ success: true, message: 'Warehouse removed' });
  } catch (err) { next(err); }
});

module.exports = router;

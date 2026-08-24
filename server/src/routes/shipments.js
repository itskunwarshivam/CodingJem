// CodingJem — Shipments Routes (Supabase)
const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const { protect, authorise } = require('../middleware/auth');
const { toApi, toApiList } = require('../utils/transform');
const { genId } = require('../utils/helpers');

const enrichShipment = async (row) => {
  const s = toApi(row);
  if (row.farmer_id)             { const { data } = await supabase.from('users').select('id, name').eq('id', row.farmer_id).single(); if (data) s.farmerId = { _id: data.id, name: data.name }; }
  if (row.buyer_id)              { const { data } = await supabase.from('users').select('id, name').eq('id', row.buyer_id).single();  if (data) s.buyerId  = { _id: data.id, name: data.name }; }
  if (row.logistics_provider_id) { const { data } = await supabase.from('users').select('id, name').eq('id', row.logistics_provider_id).single(); if (data) s.logisticsProviderId = { _id: data.id, name: data.name }; }
  return s;
};

router.get('/', protect, async (req, res, next) => {
  try {
    let q = supabase.from('shipments').select('*').order('created_at', { ascending: false });
    if (req.user.role === 'Logistics Provider') q = q.eq('logistics_provider_id', req.user.id);
    else if (req.user.role === 'Farmer') q = q.eq('farmer_id', req.user.id);
    else if (req.user.role === 'Buyer')  q = q.eq('buyer_id',  req.user.id);
    const { data, error } = await q;
    if (error) throw error;
    const shipments = await Promise.all(data.map(enrichShipment));
    res.json({ success: true, count: shipments.length, shipments });
  } catch (err) { next(err); }
});

router.post('/', protect, authorise('Logistics Provider', 'Admin'), async (req, res, next) => {
  try {
    const { transactionId, farmerId, buyerId, vehicleNo, driverName, driverMobile, commodity, quantityQtl, fromLocation, toLocation, eta } = req.body;
    const shipment_id = genId('SHP');
    const { data, error } = await supabase.from('shipments').insert({
      shipment_id, logistics_provider_id: req.user.id,
      transaction_id: transactionId, farmer_id: farmerId, buyer_id: buyerId,
      vehicle_no: vehicleNo?.toUpperCase(), driver_name: driverName, driver_mobile: driverMobile,
      commodity, quantity_qtl: quantityQtl ? +quantityQtl : null,
      from_location: fromLocation, to_location: toLocation,
      eta: eta || null, status: 'Pending', progress_percent: 0,
    }).select().single();
    if (error) return res.status(400).json({ success: false, error: error.message });
    res.status(201).json({ success: true, shipment: await enrichShipment(data) });
  } catch (err) { next(err); }
});

router.put('/:id', protect, async (req, res, next) => {
  try {
    const { data: s } = await supabase.from('shipments').select('*').eq('id', req.params.id).single();
    if (!s) return res.status(404).json({ success: false, error: 'Shipment not found' });
    if (s.logistics_provider_id !== req.user.id && req.user.role !== 'Admin') return res.status(403).json({ success: false, error: 'Not authorised' });
    const statusProgress = { Pending: 0, Loading: 10, 'En Route': 50, Delivered: 100, Failed: 0, Cancelled: 0 };
    const updates = { updated_at: new Date().toISOString() };
    const map = { status: 'status', progressPercent: 'progress_percent', vehicleNo: 'vehicle_no', driverName: 'driver_name', notes: 'notes' };
    for (const [k, v] of Object.entries(req.body)) { if (map[k]) updates[map[k]] = v; }
    if (req.body.status) updates.progress_percent = statusProgress[req.body.status] ?? (s.progress_percent || 0);
    if (req.body.status === 'Delivered') { updates.delivered_at = new Date().toISOString(); if (s.transaction_id) await supabase.from('transactions').update({ delivery_status: 'Delivered', status: 'Released', escrow_released_at: new Date().toISOString() }).eq('id', s.transaction_id); }
    const { data, error } = await supabase.from('shipments').update(updates).eq('id', req.params.id).select().single();
    if (error) throw error;
    res.json({ success: true, shipment: await enrichShipment(data) });
  } catch (err) { next(err); }
});

module.exports = router;

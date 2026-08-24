// CodingJem — Transactions Routes (Supabase)
const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const { protect, authorise } = require('../middleware/auth');
const { toApi, toApiList } = require('../utils/transform');
const { genId } = require('../utils/helpers');

const enrichTxn = async (row) => {
  const t = toApi(row);
  if (row.farmer_id) { const { data } = await supabase.from('users').select('id, name').eq('id', row.farmer_id).single(); if (data) t.farmerId = { _id: data.id, name: data.name }; }
  if (row.buyer_id)  { const { data } = await supabase.from('users').select('id, name').eq('id', row.buyer_id).single();  if (data) t.buyerId  = { _id: data.id, name: data.name }; }
  return t;
};

// GET /api/transactions/stats — BEFORE /:id
router.get('/stats', protect, authorise('Admin'), async (req, res, next) => {
  try {
    const { data } = await supabase.from('transactions').select('amount, status, delivery_status');
    const total = data.length;
    const totalValue = data.reduce((s, t) => s + (t.amount || 0), 0);
    const released = data.filter(t => t.status === 'Released').length;
    const disputed = data.filter(t => t.status === 'Disputed').length;
    res.json({ success: true, total, totalValue, released, disputed });
  } catch (err) { next(err); }
});

// GET /api/transactions
router.get('/', protect, async (req, res, next) => {
  try {
    let q = supabase.from('transactions').select('*').order('created_at', { ascending: false });
    if (req.user.role === 'Farmer') q = q.eq('farmer_id', req.user.id);
    else if (req.user.role === 'Buyer') q = q.eq('buyer_id', req.user.id);
    const { data, error } = await q;
    if (error) throw error;
    const transactions = await Promise.all(data.map(enrichTxn));
    res.json({ success: true, count: transactions.length, transactions });
  } catch (err) { next(err); }
});

// POST /api/transactions
router.post('/', protect, authorise('Admin', 'Farmer', 'Buyer'), async (req, res, next) => {
  try {
    const { offerId, lotId, farmerId, buyerId, amount, commodity, quantity, notes } = req.body;
    const txn_id = genId('TXN');
    const { data, error } = await supabase.from('transactions').insert({
      txn_id, offer_id: offerId, lot_id: lotId, farmer_id: farmerId, buyer_id: buyerId,
      amount: +amount, commodity, quantity: quantity ? +quantity : null,
      notes, status: 'Escrow', delivery_status: 'Pending',
    }).select().single();
    if (error) return res.status(400).json({ success: false, error: error.message });
    res.status(201).json({ success: true, transaction: await enrichTxn(data) });
  } catch (err) { next(err); }
});

// PUT /api/transactions/:id/delivery
router.put('/:id/delivery', protect, async (req, res, next) => {
  try {
    const { deliveryStatus } = req.body;
    const updates = { delivery_status: deliveryStatus, updated_at: new Date().toISOString() };
    if (deliveryStatus === 'Delivered') { updates.status = 'Released'; updates.escrow_released_at = new Date().toISOString(); }
    const { data, error } = await supabase.from('transactions').update(updates).eq('id', req.params.id).select().single();
    if (error) throw error;
    res.json({ success: true, transaction: await enrichTxn(data) });
  } catch (err) { next(err); }
});

// GET /api/transactions/:id
router.get('/:id', protect, async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('transactions').select('*').eq('id', req.params.id).single();
    if (error || !data) return res.status(404).json({ success: false, error: 'Transaction not found' });
    res.json({ success: true, transaction: await enrichTxn(data) });
  } catch (err) { next(err); }
});

module.exports = router;

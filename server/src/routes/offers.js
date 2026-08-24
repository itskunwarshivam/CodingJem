// CodingJem — Offers Routes (Supabase)
const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const { protect } = require('../middleware/auth');
const { toApi, toApiList } = require('../utils/transform');
const { genId } = require('../utils/helpers');

const enrichOffer = async (row) => {
  const o = toApi(row);
  if (row.lot_id) {
    const { data: lot } = await supabase.from('crop_lots').select('id, commodity').eq('id', row.lot_id).single();
    if (lot) o.lotId = { _id: lot.id, commodity: lot.commodity };
  }
  return o;
};

// GET /api/offers — farmer's incoming offers
router.get('/', protect, async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('offers').select('*').eq('farmer_id', req.user.id).order('created_at', { ascending: false });
    if (error) throw error;
    const offers = await Promise.all(data.map(enrichOffer));
    res.json({ success: true, count: offers.length, offers });
  } catch (err) { next(err); }
});

// GET /api/offers/received — alias for farmer (same as /)
router.get('/received', protect, async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('offers').select('*').eq('farmer_id', req.user.id).order('created_at', { ascending: false });
    if (error) throw error;
    const offers = await Promise.all(data.map(enrichOffer));
    res.json({ success: true, count: offers.length, offers });
  } catch (err) { next(err); }
});

// GET /api/offers/sent — buyer's placed offers
router.get('/sent', protect, async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('offers').select('*').eq('buyer_id', req.user.id).order('created_at', { ascending: false });
    if (error) throw error;
    const offers = await Promise.all(data.map(enrichOffer));
    res.json({ success: true, count: offers.length, offers });
  } catch (err) { next(err); }
});

// POST /api/offers — buyer places bid
router.post('/', protect, async (req, res, next) => {
  try {
    const { lotId, offeredPrice, quantity, message } = req.body;
    const { data: lot } = await supabase.from('crop_lots').select('owner_id').eq('id', lotId).single();
    if (!lot) return res.status(404).json({ success: false, error: 'Lot not found' });
    const { data, error } = await supabase.from('offers').insert({
      lot_id: lotId, buyer_id: req.user.id, buyer_name: req.user.name,
      farmer_id: lot.owner_id, offered_price: +offeredPrice,
      quantity: +quantity, message, status: 'Pending',
    }).select().single();
    if (error) return res.status(400).json({ success: false, error: error.message });
    res.status(201).json({ success: true, offer: await enrichOffer(data) });
  } catch (err) { next(err); }
});

// PUT /api/offers/:id/status — accept/reject/withdraw
router.put('/:id/status', protect, async (req, res, next) => {
  try {
    const { status } = req.body;
    const { data: offer } = await supabase.from('offers').select('*').eq('id', req.params.id).single();
    if (!offer) return res.status(404).json({ success: false, error: 'Offer not found' });
    const isFarmer = offer.farmer_id === req.user.id;
    const isBuyer  = offer.buyer_id  === req.user.id;
    if (!isFarmer && !isBuyer && req.user.role !== 'Admin') return res.status(403).json({ success: false, error: 'Not authorised' });
    if (['Accepted', 'Rejected'].includes(status) && !isFarmer && req.user.role !== 'Admin') return res.status(403).json({ success: false, error: 'Only farmer can accept/reject' });
    if (status === 'Withdrawn' && !isBuyer && req.user.role !== 'Admin') return res.status(403).json({ success: false, error: 'Only buyer can withdraw' });
    const { data, error } = await supabase.from('offers').update({ status, updated_at: new Date().toISOString() }).eq('id', req.params.id).select().single();
    if (error) throw error;

    // When accepted, mark lot as Sold and create Escrow transaction automatically
    if (status === 'Accepted') {
      if (offer.lot_id) {
        await supabase.from('crop_lots').update({ status: 'Sold', updated_at: new Date().toISOString() }).eq('id', offer.lot_id);
      }
      const { data: lotInfo } = offer.lot_id ? await supabase.from('crop_lots').select('commodity').eq('id', offer.lot_id).single() : { data: null };
      const { data: existingTxn } = await supabase.from('transactions').select('id').eq('offer_id', offer.id).maybeSingle();
      if (!existingTxn) {
        await supabase.from('transactions').insert({
          txn_id: genId('TXN'),
          offer_id: offer.id,
          lot_id: offer.lot_id,
          farmer_id: offer.farmer_id,
          buyer_id: offer.buyer_id,
          amount: (offer.offered_price || 0) * (offer.quantity || 1),
          commodity: lotInfo?.commodity || 'Produce',
          quantity: offer.quantity,
          status: 'Escrow',
          delivery_status: 'Pending',
          notes: `Created from accepted offer ${offer.id}`,
        });
      }
    }

    res.json({ success: true, offer: await enrichOffer(data) });
  } catch (err) { next(err); }
});

module.exports = router;

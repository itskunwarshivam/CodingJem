// CodingJem — Market Prices Routes (Supabase)
const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const { protect, authorise } = require('../middleware/auth');
const { toApi, toApiList } = require('../utils/transform');

// GET /api/market/trends?commodity=Wheat — 7-day simulated trend
router.get('/trends', async (req, res, next) => {
  try {
    const { commodity } = req.query;
    // Get latest modal price for the commodity
    const { data: latest } = await supabase.from('market_prices').select('modal_price, min_price, max_price, commodity').ilike('commodity', `%${commodity || 'Wheat'}%`).order('arrival_date', { ascending: false }).limit(1).single();
    if (!latest) return res.json({ success: true, trend: [] });
    const base = latest.modal_price;
    // Generate 7-day simulated trend (realistic variance ±5%)
    const today = new Date();
    const trend = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today); d.setDate(d.getDate() - (6 - i));
      const variance = (Math.random() - 0.48) * base * 0.05;
      return {
        date: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        modal: Math.round(base + variance * (1 - i * 0.1)),
        min: Math.round(latest.min_price + variance * 0.7),
        max: Math.round(latest.max_price + variance * 0.7),
      };
    });
    trend[6] = { date: 'Today', modal: base, min: latest.min_price, max: latest.max_price };
    res.json({ success: true, commodity: latest.commodity, trend });
  } catch (err) { next(err); }
});

// GET /api/market/summary — BEFORE /prices
router.get('/summary', async (req, res, next) => {
  try {
    const { data } = await supabase.from('market_prices').select('*').order('arrival_date', { ascending: false }).limit(200);
    const map = {};
    for (const p of (data || [])) {
      if (!map[p.commodity]) map[p.commodity] = { _id: p.commodity, latestModal: p.modal_price, market: p.market, state: p.state };
    }
    res.json({ success: true, count: Object.keys(map).length, summary: Object.values(map) });
  } catch (err) { next(err); }
});

// GET /api/market/prices
router.get('/prices', async (req, res, next) => {
  try {
    const { limit = 50, commodity } = req.query;
    let q = supabase.from('market_prices').select('*').order('arrival_date', { ascending: false }).limit(+limit);
    if (commodity) q = q.ilike('commodity', `%${commodity}%`);
    const { data, error } = await q;
    if (error) throw error;
    res.json({ success: true, count: data.length, prices: toApiList(data) });
  } catch (err) { next(err); }
});

// POST /api/market/prices
router.post('/prices', protect, authorise('Admin'), async (req, res, next) => {
  try {
    const { commodity, market, state, district, minPrice, maxPrice, modalPrice } = req.body;
    const { data, error } = await supabase.from('market_prices').insert({
      commodity, market, state, district,
      min_price: minPrice ? +minPrice : null,
      max_price: maxPrice ? +maxPrice : null,
      modal_price: +modalPrice,
      arrival_date: new Date().toISOString(),
    }).select().single();
    if (error) return res.status(400).json({ success: false, error: error.message });
    res.status(201).json({ success: true, price: toApi(data) });
  } catch (err) { next(err); }
});

module.exports = router;

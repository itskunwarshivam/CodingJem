// CodingJem — Admin Routes (Supabase)
const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const { protect, authorise } = require('../middleware/auth');
const { toApi, toApiList } = require('../utils/transform');

// ── Audit Log ─────────────────────────────────────────────────────────────────
router.get('/audit-log', protect, authorise('Admin'), async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(100);
    if (error) throw error;
    res.json({ success: true, total: data.length, logs: toApiList(data) });
  } catch (err) { next(err); }
});

// ── Announcements ─────────────────────────────────────────────────────────────
router.get('/announcements', protect, async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'Admin';
    let q = supabase.from('announcements').select('*').order('created_at', { ascending: false }).limit(20);
    if (!isAdmin) {
      q = q.eq('is_active', true);
      // We'll filter role in JS since Supabase OR conditions are complex
    }
    const { data, error } = await q;
    if (error) throw error;
    const filtered = isAdmin ? data : data.filter(a => a.target_role === 'All' || a.target_role === req.user.role);
    res.json({ success: true, count: filtered.length, announcements: toApiList(filtered) });
  } catch (err) { next(err); }
});

router.post('/announcements', protect, authorise('Admin'), async (req, res, next) => {
  try {
    const { title, body, priority, targetRole, expiresAt } = req.body;
    const { data, error } = await supabase.from('announcements').insert({
      title, body, priority: priority || 'Normal', target_role: targetRole || 'All',
      is_active: true, expires_at: expiresAt || null,
      posted_by: req.user.id, posted_by_name: req.user.name,
    }).select().single();
    if (error) return res.status(400).json({ success: false, error: error.message });
    res.status(201).json({ success: true, announcement: toApi(data) });
  } catch (err) { next(err); }
});

router.put('/announcements/:id', protect, authorise('Admin'), async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.isActive !== undefined) updates.is_active = req.body.isActive;
    if (req.body.title) updates.title = req.body.title;
    if (req.body.body)  updates.body  = req.body.body;
    updates.updated_at = new Date().toISOString();
    const { data, error } = await supabase.from('announcements').update(updates).eq('id', req.params.id).select().single();
    if (error) throw error;
    res.json({ success: true, announcement: toApi(data) });
  } catch (err) { next(err); }
});

router.delete('/announcements/:id', protect, authorise('Admin'), async (req, res, next) => {
  try {
    await supabase.from('announcements').delete().eq('id', req.params.id);
    res.json({ success: true, message: 'Announcement deleted' });
  } catch (err) { next(err); }
});

// ── Platform Config ───────────────────────────────────────────────────────────
router.get('/config', protect, authorise('Admin'), async (req, res, next) => {
  try {
    let { data, error } = await supabase.from('platform_config').select('*').eq('key', 'global').single();
    if (error || !data) {
      const ins = await supabase.from('platform_config').insert({ key: 'global' }).select().single();
      data = ins.data;
    }
    res.json({ success: true, config: toApi(data) });
  } catch (err) { next(err); }
});

router.put('/config', protect, authorise('Admin'), async (req, res, next) => {
  try {
    const allowed = ['commission_pct','escrow_fee_pct','logistics_fee_pct','min_trade_value_inr','lot_expiry_days','max_role_changes','max_name_changes','maintenance_mode','maintenance_message'];
    const fieldMap = { commissionPct:'commission_pct', escrowFeePct:'escrow_fee_pct', logisticsFeePct:'logistics_fee_pct', minTradeValueINR:'min_trade_value_inr', lotExpiryDays:'lot_expiry_days', maxRoleChanges:'max_role_changes', maxNameChanges:'max_name_changes', maintenanceMode:'maintenance_mode', maintenanceMessage:'maintenance_message' };
    const updates = { last_updated_by: req.user.id, updated_at: new Date().toISOString() };
    for (const [k, v] of Object.entries(req.body)) { if (fieldMap[k]) updates[fieldMap[k]] = v; }
    const { data, error } = await supabase.from('platform_config').upsert({ key: 'global', ...updates }).select().single();
    if (error) throw error;
    res.json({ success: true, config: toApi(data) });
  } catch (err) { next(err); }
});

// ── Fraud Alerts ─────────────────────────────────────────────────────────────
router.get('/fraud-alerts', protect, authorise('Admin'), async (req, res, next) => {
  try {
    const alerts = [];
    const [{ data: disputes }, { data: pendingOld }, { data: prices }] = await Promise.all([
      supabase.from('disputes').select('raised_by, raised_by_name, status').eq('status', 'Open'),
      supabase.from('users').select('id, name, created_at').eq('approval_status', 'Pending'),
      supabase.from('market_prices').select('commodity, modal_price').order('arrival_date', { ascending: false }).limit(50),
    ]);

    // 1. Multiple disputes
    const dispMap = {};
    for (const d of (disputes || [])) { dispMap[d.raised_by] = dispMap[d.raised_by] || { count: 0, name: d.raised_by_name }; dispMap[d.raised_by].count++; }
    for (const [uid, v] of Object.entries(dispMap)) { if (v.count > 3) alerts.push({ type: 'MULTIPLE_DISPUTES', severity: 'High', userId: uid, userName: v.name, detail: `${v.count} open disputes` }); }

    // 2. Stale pending (>7 days)
    const staleDate = new Date(Date.now() - 7 * 86400000);
    for (const u of (pendingOld || [])) { if (new Date(u.created_at) < staleDate) alerts.push({ type: 'STALE_PENDING_APPROVAL', severity: 'Low', userId: u.id, userName: u.name, detail: 'Registration pending >7 days' }); }

    // 3. No recent mandi data
    const modalMap = {};
    for (const p of (prices || [])) { if (!modalMap[p.commodity]) modalMap[p.commodity] = p.modal_price; }
    if (Object.keys(modalMap).length < 3) alerts.push({ type: 'LOW_MARKET_DATA', severity: 'Low', detail: 'Less than 3 commodities have mandi price data. Add more via Market Prices admin.' });

    res.json({ success: true, count: alerts.length, alerts });
  } catch (err) { next(err); }
});

module.exports = router;

// CodingJem — Supabase Seed Script v2
// Usage: node src/seed.js
require('dotenv').config();
const supabase = require('./config/supabase');
const { hashPassword, genId } = require('./utils/helpers');

const seed = async () => {
  console.log('\n🌱 Seeding CodingJem into Supabase...\n');

  // ── Clear all tables ────────────────────────────────────────────────────────
  await supabase.from('audit_logs').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('announcements').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('platform_config').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('shipments').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('warehouses').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('market_prices').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('demands').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('disputes').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('transactions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('offers').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('crop_lots').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('users').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  console.log('🗑️  Cleared all tables');

  // ── Hash passwords ──────────────────────────────────────────────────────────
  const hash_admin   = await hashPassword('Coding@1234oo');
  const hash_demo    = await hashPassword('demo123');

  // ── Users ───────────────────────────────────────────────────────────────────
  const { data: users, error: uErr } = await supabase.from('users').insert([
    { name: 'CodingJem Admin',      email: 'admin@codingjem.org',       password_hash: hash_admin,  mobile: '9876543214', role: 'Admin',             state: 'Karnataka', district: 'Bangalore', commodity: 'Wheat',    avatar_url: '⚙️',  approval_status: 'Approved', suspension_status: 'Active', is_verified: true },
    { name: 'Rajesh Kumar',         email: 'rajesh@codingjem.in',       password_hash: hash_demo,   mobile: '9876543210', role: 'Farmer',            state: 'Punjab',    district: 'Ludhiana',  commodity: 'Wheat',    avatar_url: '👨‍🌾', approval_status: 'Approved', suspension_status: 'Active', is_verified: true, aadhaar_last4: '4521', pan_number: 'ABCPK1234F' },
    { name: 'FPO Punjab Collective', email: 'fpo@codingjem.in',         password_hash: hash_demo,   mobile: '9876543211', role: 'FPO',               state: 'Punjab',    district: 'Amritsar',  commodity: 'Rice',     avatar_url: '🏘️', approval_status: 'Approved', suspension_status: 'Active', is_verified: true },
    { name: 'Agri Buyer Co.',        email: 'buyer@codingjem.in',       password_hash: hash_demo,   mobile: '9876543212', role: 'Buyer',             state: 'Maharashtra', district: 'Pune',    commodity: 'Wheat',    avatar_url: '🏢',  approval_status: 'Approved', suspension_status: 'Active', is_verified: true, pan_number: 'XYZAB5678G' },
    { name: 'FastMove Logistics',    email: 'logistics@codingjem.in',   password_hash: hash_demo,   mobile: '9876543213', role: 'Logistics Provider',state: 'Delhi',     district: 'Delhi',     commodity: 'Wheat',    avatar_url: '🚛',  approval_status: 'Approved', suspension_status: 'Active', is_verified: true },
    { name: 'Pending Farmer Singh',  email: 'pending.farmer@codingjem.in', password_hash: hash_demo, mobile: '9111111111', role: 'Farmer',           state: 'Haryana',   district: 'Karnal',    commodity: 'Wheat',    avatar_url: '👨‍🌾', approval_status: 'Pending', suspension_status: 'Active', aadhaar_last4: '7890' },
    { name: 'Pending Buyer Ltd',     email: 'pending.buyer@codingjem.in', password_hash: hash_demo,  mobile: '9111111112', role: 'Buyer',            state: 'Gujarat',   district: 'Surat',     commodity: 'Cotton',   avatar_url: '🏢',  approval_status: 'Pending', suspension_status: 'Active' },
    { name: 'Suspended User',        email: 'suspended@codingjem.in',   password_hash: hash_demo,   mobile: '9111111113', role: 'Farmer',            state: 'UP',        district: 'Agra',      commodity: 'Potato',   avatar_url: '👤',  approval_status: 'Approved', suspension_status: 'Suspended', suspension_reason: 'Fraudulent offers', is_verified: true },
  ]).select();
  if (uErr) { console.error('❌ Users error:', uErr.message); process.exit(1); }
  console.log(`✅ Created ${users.length} users`);

  const admin     = users.find(u => u.role === 'Admin');
  const farmer    = users.find(u => u.role === 'Farmer' && u.approval_status === 'Approved');
  const fpo       = users.find(u => u.role === 'FPO');
  const buyer     = users.find(u => u.role === 'Buyer' && u.approval_status === 'Approved');
  const logistics = users.find(u => u.role === 'Logistics Provider');

  // ── Crop Lots ────────────────────────────────────────────────────────────────
  const { data: lots, error: lErr } = await supabase.from('crop_lots').insert([
    { lot_id: genId('LOT'), owner_id: farmer.id, owner_name: farmer.name, commodity: 'Wheat',        variety: 'HD-2967',     quantity: 500, expected_price: 2200, location: 'Ludhiana Mandi',         moisture: 12,  foreign_matter: 1.2, damaged_grains: 0.5, grade: 'A',       status: 'Listed' },
    { lot_id: genId('LOT'), owner_id: farmer.id, owner_name: farmer.name, commodity: 'Rice (Basmati)', variety: 'Basmati 1121', quantity: 300, expected_price: 4500, location: 'Ludhiana Mandi',        moisture: 14,  foreign_matter: 0.8, damaged_grains: 0.3, grade: 'Premium', status: 'Listed' },
    { lot_id: genId('LOT'), owner_id: fpo.id,    owner_name: fpo.name,    commodity: 'Soybean',      variety: 'JS-335',      quantity: 800, expected_price: 4200, location: 'Amritsar Cold Storage',  moisture: 10,  foreign_matter: 0.5, damaged_grains: 0.2, grade: 'A',       status: 'Listed' },
  ]).select();
  if (lErr) { console.error('❌ Lots error:', lErr.message); process.exit(1); }
  console.log(`✅ Created ${lots.length} crop lots`);

  // ── Offer + Transaction ──────────────────────────────────────────────────────
  const { data: offer } = await supabase.from('offers').insert({ lot_id: lots[0].id, buyer_id: buyer.id, buyer_name: buyer.name, farmer_id: farmer.id, offered_price: 2150, quantity: 200, message: 'Bulk purchase for Pune mill', status: 'Pending' }).select().single();
  const { data: txn } = await supabase.from('transactions').insert({ txn_id: genId('TXN'), offer_id: offer.id, lot_id: lots[1].id, farmer_id: farmer.id, buyer_id: buyer.id, amount: 1350000, commodity: 'Rice (Basmati)', quantity: 300, status: 'Escrow', delivery_status: 'In Transit', notes: 'Basmati 1121 — escrow held' }).select().single();
  console.log('✅ Created offer + transaction');

  // ── Dispute ──────────────────────────────────────────────────────────────────
  await supabase.from('disputes').insert({ dispute_id: genId('DIS'), raised_by: farmer.id, raised_by_name: farmer.name, against_user: buyer.id, transaction_id: txn.id, category: 'Payment', description: 'Payment delayed — delivery confirmed Aug 15 but escrow not released.', status: 'Open' });
  console.log('✅ Created dispute');

  // ── Demands ──────────────────────────────────────────────────────────────────
  await supabase.from('demands').insert([
    { buyer_id: buyer.id, buyer_name: buyer.name, commodity: 'Wheat',  quantity: 1000, price_per_qtl: 2250, quality: 'A',   location: 'Pune Warehouse',  status: 'Active', description: 'Flour mill bulk requirement' },
    { buyer_id: buyer.id, buyer_name: buyer.name, commodity: 'Maize',  quantity: 500,  price_per_qtl: 1800, quality: 'FAQ', location: 'Nashik, Maharashtra', status: 'Active', description: 'Poultry feed grade' },
  ]);
  console.log('✅ Created demands');

  // ── Market Prices ────────────────────────────────────────────────────────────
  const today = new Date().toISOString();
  await supabase.from('market_prices').insert([
    { commodity: 'Wheat',         market: 'Ludhiana',  state: 'Punjab',          district: 'Ludhiana',   min_price: 2100, max_price: 2300, modal_price: 2200, arrival_date: today },
    { commodity: 'Rice (Basmati)',market: 'Amritsar',  state: 'Punjab',          district: 'Amritsar',   min_price: 4200, max_price: 4800, modal_price: 4500, arrival_date: today },
    { commodity: 'Maize',         market: 'Ludhiana',  state: 'Punjab',          district: 'Ludhiana',   min_price: 1700, max_price: 1900, modal_price: 1800, arrival_date: today },
    { commodity: 'Soybean',       market: 'Indore',    state: 'Madhya Pradesh',  district: 'Indore',     min_price: 4000, max_price: 4400, modal_price: 4200, arrival_date: today },
    { commodity: 'Cotton',        market: 'Akola',     state: 'Maharashtra',     district: 'Akola',      min_price: 6200, max_price: 6800, modal_price: 6500, arrival_date: today },
    { commodity: 'Sugarcane',     market: 'Kolhapur',  state: 'Maharashtra',     district: 'Kolhapur',   min_price: 280,  max_price: 320,  modal_price: 300,  arrival_date: today },
    { commodity: 'Groundnut',     market: 'Rajkot',    state: 'Gujarat',         district: 'Rajkot',     min_price: 5000, max_price: 5600, modal_price: 5300, arrival_date: today },
    { commodity: 'Mustard',       market: 'Jaipur',    state: 'Rajasthan',       district: 'Jaipur',     min_price: 4800, max_price: 5200, modal_price: 5000, arrival_date: today },
    { commodity: 'Onion',         market: 'Lasalgaon', state: 'Maharashtra',     district: 'Nashik',     min_price: 800,  max_price: 1400, modal_price: 1100, arrival_date: today },
    { commodity: 'Potato',        market: 'Agra',      state: 'Uttar Pradesh',   district: 'Agra',       min_price: 600,  max_price: 1000, modal_price: 800,  arrival_date: today },
  ]);
  console.log('✅ Created 10 market prices');

  // ── Warehouses ───────────────────────────────────────────────────────────────
  await supabase.from('warehouses').insert([
    { name: 'Ludhiana Central Warehouse', type: 'Cold Storage', location: 'GT Road, Ludhiana',         state: 'Punjab',      district: 'Ludhiana', capacity_qtl: 5000, used_qtl: 3200, temperature_c: '18°C', humidity_pct: '65%', status: 'Operational', contact: '+91-161-2345678', wdra_registration_no: 'WH-PB-001', is_wdra_registered: true,  rate_per_qtl_per_month: 15, added_by: admin.id },
    { name: 'Amritsar WDRA Facility',    type: 'General',      location: 'Chheharta, Amritsar',       state: 'Punjab',      district: 'Amritsar', capacity_qtl: 8000, used_qtl: 4500, temperature_c: 'Ambient', humidity_pct: '60%', status: 'Operational', contact: '+91-183-2678901', wdra_registration_no: 'WH-PB-002', is_wdra_registered: true,  rate_per_qtl_per_month: 10, added_by: admin.id },
    { name: 'Punjab Agri Cold Chain',    type: 'Cold Storage', location: 'Mohali Industrial Area',    state: 'Punjab',      district: 'Mohali',   capacity_qtl: 3000, used_qtl: 2800, temperature_c: '4°C',   humidity_pct: '85%', status: 'Near Full',   contact: '+91-172-2901234', wdra_registration_no: 'WH-PB-003', is_wdra_registered: true,  rate_per_qtl_per_month: 22, added_by: admin.id },
    { name: 'Pune Agri Warehouse',       type: 'General',      location: 'Hadapsar, Pune',            state: 'Maharashtra', district: 'Pune',     capacity_qtl: 10000,used_qtl: 2000, temperature_c: 'Ambient', humidity_pct: '55%', status: 'Operational', contact: '+91-20-26789012',                                       is_wdra_registered: false, rate_per_qtl_per_month: 8,  added_by: admin.id },
  ]);
  console.log('✅ Created 4 warehouses');

  // ── Shipments ────────────────────────────────────────────────────────────────
  await supabase.from('shipments').insert([
    { shipment_id: genId('SHP'), transaction_id: txn.id, logistics_provider_id: logistics.id, farmer_id: farmer.id, buyer_id: buyer.id, vehicle_no: 'PB10AB1234', driver_name: 'Sukhwinder Singh', driver_mobile: '9876501234', commodity: 'Rice (Basmati)', quantity_qtl: 300, from_location: 'Ludhiana', to_location: 'Pune',   eta: new Date(Date.now() + 2 * 86400000).toISOString(), departed_at: new Date(Date.now() - 86400000).toISOString(), status: 'En Route', progress_percent: 65 },
    { shipment_id: genId('SHP'), logistics_provider_id: logistics.id,                                               vehicle_no: 'MH14XY5678', driver_name: 'Ramesh Jadhav',    driver_mobile: '9876502345', commodity: 'Wheat',          quantity_qtl: 200, from_location: 'Amritsar', to_location: 'Mumbai', eta: new Date(Date.now() + 3 * 86400000).toISOString(),                                                                      status: 'Loading',   progress_percent: 10 },
  ]);
  console.log('✅ Created 2 shipments');

  // ── Platform Config ───────────────────────────────────────────────────────────
  await supabase.from('platform_config').insert({ key: 'global', commission_pct: 2.0, escrow_fee_pct: 0.5, logistics_fee_pct: 1.0, min_trade_value_inr: 5000, lot_expiry_days: 30, last_updated_by: admin.id });
  console.log('✅ Created platform config');

  // ── Announcement ─────────────────────────────────────────────────────────────
  await supabase.from('announcements').insert({ title: '🌾 Welcome to CodingJem!', body: 'CodingJem is now live on Supabase PostgreSQL. Enjoy faster queries, real-time data, and a more reliable platform.', priority: 'High', target_role: 'All', is_active: true, posted_by: admin.id, posted_by_name: admin.name });
  console.log('✅ Created welcome announcement');

  console.log('\n🎉 Supabase seed complete!\n');
  console.log('👤 Login Accounts:');
  console.log('   admin@codingjem.org        / Coding@1234oo  → Admin');
  console.log('   rajesh@codingjem.in        / demo123        → Farmer');
  console.log('   fpo@codingjem.in           / demo123        → FPO');
  console.log('   buyer@codingjem.in         / demo123        → Buyer');
  console.log('   logistics@codingjem.in     / demo123        → Logistics');
  console.log('\n⏳ Pending (approve via admin panel):');
  console.log('   pending.farmer@codingjem.in / demo123');
  console.log('   pending.buyer@codingjem.in  / demo123\n');

  process.exit(0);
};

seed().catch(err => { console.error('❌ Seed failed:', err.message || err); process.exit(1); });

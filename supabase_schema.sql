-- ============================================================
-- CodingJem AgriMarket Intelligence Platform
-- Complete Supabase PostgreSQL Schema v2
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- ─── 1. USERS ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.users (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                TEXT NOT NULL,
  email               TEXT UNIQUE,
  password_hash       TEXT NOT NULL,
  mobile              VARCHAR(15) UNIQUE NOT NULL,
  role                VARCHAR(50) NOT NULL DEFAULT 'Farmer',
  state               TEXT NOT NULL DEFAULT '',
  district            TEXT NOT NULL DEFAULT '',
  commodity           VARCHAR(100) DEFAULT 'Wheat',
  avatar_url          TEXT DEFAULT '👨‍🌾',
  is_verified         BOOLEAN DEFAULT false,
  aadhaar_last4       VARCHAR(4),
  pan_number          VARCHAR(10),
  approval_status     VARCHAR(20) DEFAULT 'Pending'  CHECK (approval_status IN ('Pending','Approved','Rejected')),
  approval_note       TEXT,
  approved_by         UUID,
  approved_at         TIMESTAMPTZ,
  suspension_status   VARCHAR(20) DEFAULT 'Active'   CHECK (suspension_status IN ('Active','Suspended','Banned')),
  suspension_reason   TEXT,
  suspended_by        UUID,
  suspended_at        TIMESTAMPTZ,
  role_change_count   INTEGER DEFAULT 0,
  name_change_count   INTEGER DEFAULT 0,
  lat                 DOUBLE PRECISION,
  lng                 DOUBLE PRECISION,
  created_at          TIMESTAMPTZ DEFAULT now(),
  updated_at          TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_users_email    ON public.users (email);
CREATE INDEX IF NOT EXISTS idx_users_mobile   ON public.users (mobile);
CREATE INDEX IF NOT EXISTS idx_users_role     ON public.users (role);
CREATE INDEX IF NOT EXISTS idx_users_approval ON public.users (approval_status);

-- ─── 2. CROP LOTS ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.crop_lots (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lot_id          TEXT UNIQUE,
  owner_id        UUID REFERENCES public.users(id) ON DELETE SET NULL,
  owner_name      TEXT,
  commodity       TEXT NOT NULL,
  variety         TEXT,
  quantity        NUMERIC NOT NULL,
  expected_price  NUMERIC NOT NULL,
  location        TEXT,
  moisture        NUMERIC,
  foreign_matter  NUMERIC,
  damaged_grains  NUMERIC,
  grade           VARCHAR(20) DEFAULT 'FAQ',
  status          VARCHAR(20) DEFAULT 'Listed' CHECK (status IN ('Listed','Sold','Withdrawn','Expired')),
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_lots_owner  ON public.crop_lots (owner_id);
CREATE INDEX IF NOT EXISTS idx_lots_status ON public.crop_lots (status);
CREATE INDEX IF NOT EXISTS idx_lots_commodity ON public.crop_lots (commodity);

-- ─── 3. OFFERS ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.offers (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lot_id          UUID REFERENCES public.crop_lots(id) ON DELETE SET NULL,
  buyer_id        UUID REFERENCES public.users(id) ON DELETE SET NULL,
  buyer_name      TEXT,
  farmer_id       UUID REFERENCES public.users(id) ON DELETE SET NULL,
  offered_price   NUMERIC NOT NULL,
  quantity        NUMERIC NOT NULL,
  message         TEXT,
  status          VARCHAR(20) DEFAULT 'Pending' CHECK (status IN ('Pending','Accepted','Rejected','Withdrawn')),
  expires_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_offers_buyer   ON public.offers (buyer_id);
CREATE INDEX IF NOT EXISTS idx_offers_farmer  ON public.offers (farmer_id);
CREATE INDEX IF NOT EXISTS idx_offers_status  ON public.offers (status);

-- ─── 4. TRANSACTIONS ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.transactions (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  txn_id              TEXT UNIQUE,
  offer_id            UUID REFERENCES public.offers(id) ON DELETE SET NULL,
  lot_id              UUID REFERENCES public.crop_lots(id) ON DELETE SET NULL,
  farmer_id           UUID REFERENCES public.users(id) ON DELETE SET NULL,
  buyer_id            UUID REFERENCES public.users(id) ON DELETE SET NULL,
  amount              NUMERIC NOT NULL,
  commodity           TEXT,
  quantity            NUMERIC,
  status              VARCHAR(20) DEFAULT 'Escrow' CHECK (status IN ('Escrow','Released','Disputed','Refunded')),
  delivery_status     VARCHAR(20) DEFAULT 'Pending' CHECK (delivery_status IN ('Pending','In Transit','Delivered','Failed')),
  escrow_released_at  TIMESTAMPTZ,
  notes               TEXT,
  created_at          TIMESTAMPTZ DEFAULT now(),
  updated_at          TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_txn_farmer ON public.transactions (farmer_id);
CREATE INDEX IF NOT EXISTS idx_txn_buyer  ON public.transactions (buyer_id);

-- ─── 5. DISPUTES ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.disputes (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dispute_id      TEXT UNIQUE,
  raised_by       UUID REFERENCES public.users(id) ON DELETE SET NULL,
  raised_by_name  TEXT,
  against_user    UUID REFERENCES public.users(id) ON DELETE SET NULL,
  transaction_id  UUID REFERENCES public.transactions(id) ON DELETE SET NULL,
  category        VARCHAR(20) DEFAULT 'Other' CHECK (category IN ('Quality','Payment','Delivery','Fraud','Other')),
  description     TEXT NOT NULL,
  status          VARCHAR(20) DEFAULT 'Open' CHECK (status IN ('Open','Under Review','Resolved','Closed')),
  resolution      TEXT,
  resolved_by     UUID REFERENCES public.users(id) ON DELETE SET NULL,
  resolved_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);

-- ─── 6. DEMANDS ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.demands (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id      UUID REFERENCES public.users(id) ON DELETE SET NULL,
  buyer_name    TEXT,
  commodity     TEXT NOT NULL,
  quantity      NUMERIC NOT NULL,
  price_per_qtl NUMERIC NOT NULL,
  quality       VARCHAR(10) DEFAULT 'Any',
  location      TEXT,
  valid_until   TIMESTAMPTZ,
  status        VARCHAR(20) DEFAULT 'Active' CHECK (status IN ('Active','Fulfilled','Expired','Cancelled')),
  description   TEXT,
  created_at    TIMESTAMPTZ DEFAULT now(),
  updated_at    TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_demands_buyer  ON public.demands (buyer_id);
CREATE INDEX IF NOT EXISTS idx_demands_status ON public.demands (status);

-- ─── 7. MARKET PRICES ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.market_prices (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  commodity    TEXT NOT NULL,
  market       TEXT NOT NULL,
  state        TEXT,
  district     TEXT,
  min_price    NUMERIC,
  max_price    NUMERIC,
  modal_price  NUMERIC,
  arrival_date TIMESTAMPTZ DEFAULT now(),
  source       TEXT DEFAULT 'AGMARKNET',
  created_at   TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_market_commodity ON public.market_prices (commodity);

-- ─── 8. WAREHOUSES ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.warehouses (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                    TEXT NOT NULL,
  type                    VARCHAR(30) DEFAULT 'General',
  location                TEXT,
  state                   TEXT,
  district                TEXT,
  capacity_qtl            NUMERIC NOT NULL,
  used_qtl                NUMERIC DEFAULT 0,
  temperature_c           TEXT DEFAULT 'Ambient',
  humidity_pct            TEXT DEFAULT '60%',
  status                  VARCHAR(30) DEFAULT 'Operational',
  contact                 TEXT,
  wdra_registration_no    TEXT,
  is_wdra_registered      BOOLEAN DEFAULT false,
  rate_per_qtl_per_month  NUMERIC DEFAULT 0,
  added_by                UUID,
  created_at              TIMESTAMPTZ DEFAULT now(),
  updated_at              TIMESTAMPTZ DEFAULT now()
);

-- ─── 9. SHIPMENTS ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.shipments (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id           TEXT UNIQUE,
  transaction_id        UUID REFERENCES public.transactions(id) ON DELETE SET NULL,
  logistics_provider_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  farmer_id             UUID REFERENCES public.users(id) ON DELETE SET NULL,
  buyer_id              UUID REFERENCES public.users(id) ON DELETE SET NULL,
  vehicle_no            TEXT,
  driver_name           TEXT,
  driver_mobile         TEXT,
  commodity             TEXT,
  quantity_qtl          NUMERIC,
  from_location         TEXT,
  to_location           TEXT,
  eta                   TIMESTAMPTZ,
  departed_at           TIMESTAMPTZ,
  delivered_at          TIMESTAMPTZ,
  status                VARCHAR(20) DEFAULT 'Pending',
  progress_percent      INTEGER DEFAULT 0,
  notes                 TEXT,
  created_at            TIMESTAMPTZ DEFAULT now(),
  updated_at            TIMESTAMPTZ DEFAULT now()
);

-- ─── 10. AUDIT LOGS ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action            TEXT NOT NULL,
  performed_by      UUID,
  performed_by_name TEXT,
  target_user       UUID,
  target_user_name  TEXT,
  target_ref        TEXT,
  details           TEXT,
  ip_address        TEXT,
  created_at        TIMESTAMPTZ DEFAULT now()
);

-- ─── 11. ANNOUNCEMENTS ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.announcements (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title          TEXT NOT NULL,
  body           TEXT NOT NULL,
  priority       VARCHAR(20) DEFAULT 'Normal',
  target_role    VARCHAR(30) DEFAULT 'All',
  is_active      BOOLEAN DEFAULT true,
  expires_at     TIMESTAMPTZ,
  posted_by      UUID,
  posted_by_name TEXT,
  created_at     TIMESTAMPTZ DEFAULT now(),
  updated_at     TIMESTAMPTZ DEFAULT now()
);

-- ─── 12. PLATFORM CONFIG ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.platform_config (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key                 TEXT UNIQUE DEFAULT 'global',
  commission_pct      NUMERIC DEFAULT 2.0,
  escrow_fee_pct      NUMERIC DEFAULT 0.5,
  logistics_fee_pct   NUMERIC DEFAULT 1.0,
  min_trade_value_inr NUMERIC DEFAULT 5000,
  lot_expiry_days     INTEGER DEFAULT 30,
  max_role_changes    INTEGER DEFAULT 2,
  max_name_changes    INTEGER DEFAULT 2,
  maintenance_mode    BOOLEAN DEFAULT false,
  maintenance_message TEXT DEFAULT 'CodingJem is under scheduled maintenance.',
  last_updated_by     UUID,
  created_at          TIMESTAMPTZ DEFAULT now(),
  updated_at          TIMESTAMPTZ DEFAULT now()
);

-- ─── Disable RLS (service role handles security server-side) ─────────────────
ALTER TABLE public.users            DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.crop_lots        DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers           DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions     DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.disputes         DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.demands          DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_prices    DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.warehouses       DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipments        DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs       DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements    DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_config  DISABLE ROW LEVEL SECURITY;

-- Done! Run seed.js next to populate demo data.

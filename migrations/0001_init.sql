-- OpenChurch Africa D1 Schema

CREATE TABLE IF NOT EXISTS churches (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  denomination TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT 'Kenya',
  city TEXT NOT NULL DEFAULT 'Nakuru',
  area TEXT NOT NULL DEFAULT '',
  directions TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  whatsapp TEXT NOT NULL DEFAULT '',
  template TEXT NOT NULL DEFAULT 'warm-community',
  accent_color TEXT NOT NULL DEFAULT '',
  welcome_text TEXT NOT NULL DEFAULT '',
  announcement TEXT NOT NULL DEFAULT '',
  services_json TEXT NOT NULL DEFAULT '[]',
  mpesa_paybill TEXT NOT NULL DEFAULT '',
  mpesa_account TEXT NOT NULL DEFAULT '',
  livestream_url TEXT NOT NULL DEFAULT '',
  show_giving INTEGER NOT NULL DEFAULT 1,
  show_livestream INTEGER NOT NULL DEFAULT 0,
  show_candles INTEGER NOT NULL DEFAULT 1,
  hero_photo_key TEXT NOT NULL DEFAULT '',
  logo_photo_key TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft',
  pastor_pin TEXT NOT NULL DEFAULT '4821',
  custom_domain TEXT NOT NULL DEFAULT '',
  source_note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_churches_city ON churches(country, city);
CREATE INDEX IF NOT EXISTS idx_churches_status ON churches(status);
CREATE INDEX IF NOT EXISTS idx_churches_domain ON churches(custom_domain);

CREATE TABLE IF NOT EXISTS church_photos (
  id TEXT PRIMARY KEY,
  church_slug TEXT NOT NULL,
  r2_key TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'gallery',
  size_kb INTEGER NOT NULL DEFAULT 0,
  photo_data TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (church_slug) REFERENCES churches(slug) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_church_photos_slug ON church_photos(church_slug, sort_order);

CREATE TABLE IF NOT EXISTS prayer_candles (
  id TEXT PRIMARY KEY,
  church_slug TEXT NOT NULL,
  first_name TEXT NOT NULL DEFAULT 'Anonymous',
  intention TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (church_slug) REFERENCES churches(slug) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_prayer_candles_slug ON prayer_candles(church_slug, created_at DESC);

CREATE TABLE IF NOT EXISTS pastor_referrals (
  id TEXT PRIMARY KEY,
  referred_by_slug TEXT NOT NULL DEFAULT '',
  church_name TEXT NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'Kenya',
  pastor_phone TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Sprint 1: Monthly Village Noticeboard, Prayer Candle Amen Counter, and Unique Magic Tokens

CREATE TABLE IF NOT EXISTS church_notices (
  id TEXT PRIMARY KEY,
  church_slug TEXT NOT NULL,
  month_label TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  event_date TEXT NOT NULL DEFAULT '',
  pinned INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (church_slug) REFERENCES churches(slug) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_church_notices_slug ON church_notices(church_slug, pinned DESC, created_at DESC);

ALTER TABLE prayer_candles ADD COLUMN amen_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE churches ADD COLUMN magic_token TEXT NOT NULL DEFAULT '';

-- Assign unique PINs and magic tokens to each Nakuru pilot church
UPDATE churches SET pastor_pin = '4821', magic_token = 'nk-ccf-9a7f3c' WHERE slug = 'christ-coworkers-nakuru';
UPDATE churches SET pastor_pin = '7319', magic_token = 'nk-ack-4e2b8d' WHERE slug = 'ack-emmanuel-nakuru';
UPDATE churches SET pastor_pin = '6054', magic_token = 'nk-aic-8c1d5a' WHERE slug = 'aic-sec58-nakuru';
UPDATE churches SET pastor_pin = '2948', magic_token = 'nk-del-3f6a9e' WHERE slug = 'deliverance-church-nakuru';
UPDATE churches SET pastor_pin = '8162', magic_token = 'nk-cha-5b8e2f' WHERE slug = 'charismata-ministries-nakuru';
UPDATE churches SET pastor_pin = '5490', magic_token = 'nk-npc-7d4c1b' WHERE slug = 'nakuru-pentecostal-church';
UPDATE churches SET pastor_pin = '3725', magic_token = 'nk-pef-2a9f6c' WHERE slug = 'nakuru-pefa-church';
UPDATE churches SET pastor_pin = '9183', magic_token = 'nk-afm-6e3b4d' WHERE slug = 'apostolic-faith-nakuru';

-- Custom dream-case website sections built by pastors inside the Pastor & Staff App
CREATE TABLE IF NOT EXISTS church_custom_blocks (
  id TEXT PRIMARY KEY,
  church_slug TEXT NOT NULL,
  title TEXT NOT NULL,
  badge TEXT NOT NULL DEFAULT 'Church Feature',
  body TEXT NOT NULL,
  cta_label TEXT DEFAULT '',
  cta_url TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_custom_blocks_slug ON church_custom_blocks (church_slug, sort_order, created_at);

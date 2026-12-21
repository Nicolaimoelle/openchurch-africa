-- Sprint 4: Rich Church Features + 1-Tap Google Review Engine

ALTER TABLE churches ADD COLUMN google_review_url TEXT NOT NULL DEFAULT '';
ALTER TABLE churches ADD COLUMN verse_text TEXT NOT NULL DEFAULT '';
ALTER TABLE churches ADD COLUMN verse_ref TEXT NOT NULL DEFAULT '';
ALTER TABLE churches ADD COLUMN ministries_json TEXT NOT NULL DEFAULT '[]';
ALTER TABLE churches ADD COLUMN first_visit_json TEXT NOT NULL DEFAULT '{}';

CREATE TABLE IF NOT EXISTS church_sermons (
  id TEXT PRIMARY KEY,
  church_slug TEXT NOT NULL,
  title TEXT NOT NULL,
  speaker TEXT NOT NULL DEFAULT '',
  scripture TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  media_url TEXT NOT NULL DEFAULT '',
  preached_date TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (church_slug) REFERENCES churches(slug) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_church_sermons_slug ON church_sermons(church_slug, created_at DESC);

CREATE TABLE IF NOT EXISTS church_testimonies (
  id TEXT PRIMARY KEY,
  church_slug TEXT NOT NULL,
  author_name TEXT NOT NULL DEFAULT 'Church Member',
  body TEXT NOT NULL,
  praise_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (church_slug) REFERENCES churches(slug) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_church_testimonies_slug ON church_testimonies(church_slug, created_at DESC);

CREATE TABLE IF NOT EXISTS church_visits (
  id TEXT PRIMARY KEY,
  church_slug TEXT NOT NULL,
  visitor_name TEXT NOT NULL,
  visitor_phone TEXT NOT NULL DEFAULT '',
  visit_date TEXT NOT NULL DEFAULT 'This Sunday',
  party_size INTEGER NOT NULL DEFAULT 1,
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (church_slug) REFERENCES churches(slug) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_church_visits_slug ON church_visits(church_slug, created_at DESC);

CREATE TABLE IF NOT EXISTS pastor_messages (
  id TEXT PRIMARY KEY,
  church_slug TEXT NOT NULL,
  sender_name TEXT NOT NULL,
  sender_phone TEXT NOT NULL DEFAULT '',
  topic TEXT NOT NULL DEFAULT 'Prayer & Counseling',
  message TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (church_slug) REFERENCES churches(slug) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_pastor_messages_slug ON pastor_messages(church_slug, created_at DESC);

-- Seed welcoming default Verse of the Week & Ministries for existing churches that have none yet
UPDATE churches
SET
  verse_text = 'The Lord bless you and keep you; the Lord make his face shine on you and be gracious to you.',
  verse_ref = 'Numbers 6:24-25'
WHERE verse_text = '';

UPDATE churches
SET ministries_json = '[{"name":"Choir & Worship","schedule":"Saturday · 4:00 PM","description":"Join our voices in praise and Sunday worship preparation."},{"name":"Youth Fellowship","schedule":"Saturday · 2:30 PM","description":"Bible study, mentorship, and community service for young adults."},{"name":"Children & Sunday School","schedule":"Sunday · During Service","description":"Safe, joyful Bible stories and songs for children of all ages."},{"name":"Women & Men Fellowships","schedule":"Monthly · After Service","description":"Mutual encouragement, prayer support, and family care."}]'
WHERE ministries_json = '[]';

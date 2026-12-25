-- Sprint 9: Full 63/65 Dream-Case Church Operating System (Sprints A, B, C, D)

CREATE TABLE IF NOT EXISTS church_ledger (
  id TEXT PRIMARY KEY,
  church_slug TEXT NOT NULL,
  entry_type TEXT NOT NULL DEFAULT 'income', -- income | expense
  category TEXT NOT NULL DEFAULT 'Sunday Offering',
  channel TEXT NOT NULL DEFAULT 'Cash', -- Cash | Mobile Money | Bank
  amount INTEGER NOT NULL DEFAULT 0,
  entry_date TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (church_slug) REFERENCES churches(slug) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_ledger_slug ON church_ledger(church_slug, created_at DESC);

CREATE TABLE IF NOT EXISTS church_welfare (
  id TEXT PRIMARY KEY,
  church_slug TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Community Welfare',
  goal_amount INTEGER NOT NULL DEFAULT 0,
  raised_amount INTEGER NOT NULL DEFAULT 0,
  note TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (church_slug) REFERENCES churches(slug) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_welfare_slug ON church_welfare(church_slug, active DESC, created_at DESC);

CREATE TABLE IF NOT EXISTS church_pledges (
  id TEXT PRIMARY KEY,
  church_slug TEXT NOT NULL,
  member_name TEXT NOT NULL,
  member_phone TEXT NOT NULL DEFAULT '',
  purpose TEXT NOT NULL DEFAULT 'Building Fund',
  pledged_amount INTEGER NOT NULL DEFAULT 0,
  paid_amount INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (church_slug) REFERENCES churches(slug) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_pledges_slug ON church_pledges(church_slug, created_at DESC);

CREATE TABLE IF NOT EXISTS church_assets (
  id TEXT PRIMARY KEY,
  church_slug TEXT NOT NULL,
  item_name TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  condition TEXT NOT NULL DEFAULT 'Good',
  custodian TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (church_slug) REFERENCES churches(slug) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_assets_slug ON church_assets(church_slug, created_at DESC);

CREATE TABLE IF NOT EXISTS church_members (
  id TEXT PRIMARY KEY,
  church_slug TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  household TEXT NOT NULL DEFAULT '',
  cell_group TEXT NOT NULL DEFAULT '',
  birthday TEXT NOT NULL DEFAULT '', -- MM-DD
  anniversary TEXT NOT NULL DEFAULT '', -- MM-DD
  baptized INTEGER NOT NULL DEFAULT 0,
  last_seen TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (church_slug) REFERENCES churches(slug) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_members_slug ON church_members(church_slug, full_name ASC);

CREATE TABLE IF NOT EXISTS church_cells (
  id TEXT PRIMARY KEY,
  church_slug TEXT NOT NULL,
  cell_name TEXT NOT NULL,
  leader_name TEXT NOT NULL DEFAULT '',
  leader_phone TEXT NOT NULL DEFAULT '',
  meeting_day TEXT NOT NULL DEFAULT 'Wednesday · 6:00 PM',
  neighbourhood TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (church_slug) REFERENCES churches(slug) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_cells_slug ON church_cells(church_slug, cell_name ASC);

CREATE TABLE IF NOT EXISTS church_attendance (
  id TEXT PRIMARY KEY,
  church_slug TEXT NOT NULL,
  service_date TEXT NOT NULL,
  adults INTEGER NOT NULL DEFAULT 0,
  youth INTEGER NOT NULL DEFAULT 0,
  children INTEGER NOT NULL DEFAULT 0,
  visitors INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (church_slug) REFERENCES churches(slug) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_attendance_slug ON church_attendance(church_slug, service_date DESC);

CREATE TABLE IF NOT EXISTS church_roster (
  id TEXT PRIMARY KEY,
  church_slug TEXT NOT NULL,
  service_date TEXT NOT NULL DEFAULT 'This Sunday',
  role_name TEXT NOT NULL,
  person_name TEXT NOT NULL,
  person_phone TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (church_slug) REFERENCES churches(slug) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_roster_slug ON church_roster(church_slug, created_at DESC);

CREATE TABLE IF NOT EXISTS church_rsvps (
  id TEXT PRIMARY KEY,
  church_slug TEXT NOT NULL,
  event_title TEXT NOT NULL,
  attendee_name TEXT NOT NULL,
  attendee_phone TEXT NOT NULL DEFAULT '',
  party_size INTEGER NOT NULL DEFAULT 1,
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (church_slug) REFERENCES churches(slug) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_rsvps_slug ON church_rsvps(church_slug, created_at DESC);

CREATE TABLE IF NOT EXISTS church_sermon_drafts (
  id TEXT PRIMARY KEY,
  church_slug TEXT NOT NULL,
  title TEXT NOT NULL,
  scripture TEXT NOT NULL DEFAULT '',
  point_1 TEXT NOT NULL DEFAULT '',
  point_2 TEXT NOT NULL DEFAULT '',
  point_3 TEXT NOT NULL DEFAULT '',
  prayer_focus TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (church_slug) REFERENCES churches(slug) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_sermon_drafts_slug ON church_sermon_drafts(church_slug, created_at DESC);

CREATE TABLE IF NOT EXISTS church_hymns (
  id TEXT PRIMARY KEY,
  church_slug TEXT NOT NULL,
  title TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'English',
  lyrics TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (church_slug) REFERENCES churches(slug) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_hymns_slug ON church_hymns(church_slug, title ASC);

CREATE TABLE IF NOT EXISTS council_partners (
  id TEXT PRIMARY KEY,
  council_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  role_title TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  church_count INTEGER NOT NULL DEFAULT 10,
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS church_resource_shares (
  id TEXT PRIMARY KEY,
  church_slug TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  item_label TEXT NOT NULL,
  availability TEXT NOT NULL DEFAULT 'Available to borrow',
  contact_phone TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (church_slug) REFERENCES churches(slug) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_resource_shares_city ON church_resource_shares(country, city);

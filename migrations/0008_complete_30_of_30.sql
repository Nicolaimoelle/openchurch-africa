-- Sprint 8: Complete 30/30 Dream-Case African Pastor & Staff App
-- 1. Church Season Switcher (normal | easter | christmas | harvest | fasting | revival)
-- 2. Delegated Staff / Secretary Media Helper Token (edits photos, notices & info; private care stays Pastor-only)
-- 3. Dedicated Hospital & Bereavement Care Checklist table

ALTER TABLE churches ADD COLUMN church_season TEXT NOT NULL DEFAULT 'normal';
ALTER TABLE churches ADD COLUMN helper_token TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS care_checklist (
  id TEXT PRIMARY KEY,
  church_slug TEXT NOT NULL,
  member_name TEXT NOT NULL,
  member_phone TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Hospital Visit',
  notes TEXT NOT NULL DEFAULT '',
  visited INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (church_slug) REFERENCES churches(slug) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_care_checklist_slug ON care_checklist(church_slug, visited ASC, created_at DESC);

-- "Pray the Our Father" counter per church per day (additive; no existing table changes).
-- One row per church per UTC day keeps the table tiny and lets us show trends later.
CREATE TABLE IF NOT EXISTS our_father_prayers (
  church_slug TEXT NOT NULL,
  day TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (church_slug, day)
);

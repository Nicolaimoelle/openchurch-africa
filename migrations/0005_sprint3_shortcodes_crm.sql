-- Sprint 3: Short Nokia Keypad URLs (/1, /2, ...) and Outreach CRM fields

ALTER TABLE churches ADD COLUMN short_code INTEGER NOT NULL DEFAULT 0;
ALTER TABLE churches ADD COLUMN outreach_stage TEXT NOT NULL DEFAULT 'ready';
ALTER TABLE churches ADD COLUMN outreach_notes TEXT NOT NULL DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_churches_short_code ON churches(short_code);

-- Assign memorable 1-digit Nokia keypad short codes to the 8 Nakuru pilot churches
UPDATE churches SET short_code = 1 WHERE slug = 'christ-coworkers-nakuru';
UPDATE churches SET short_code = 2 WHERE slug = 'ack-emmanuel-nakuru';
UPDATE churches SET short_code = 3 WHERE slug = 'aic-sec58-nakuru';
UPDATE churches SET short_code = 4 WHERE slug = 'deliverance-church-nakuru';
UPDATE churches SET short_code = 5 WHERE slug = 'charismata-ministries-nakuru';
UPDATE churches SET short_code = 6 WHERE slug = 'nakuru-pentecostal-church';
UPDATE churches SET short_code = 7 WHERE slug = 'nakuru-pefa-church';
UPDATE churches SET short_code = 8 WHERE slug = 'apostolic-faith-nakuru';

-- Sprint 7: Dream-Case Church Package (Community Project Progress + Country Mobile Money & Currency)

ALTER TABLE churches ADD COLUMN project_title TEXT NOT NULL DEFAULT '';
ALTER TABLE churches ADD COLUMN project_goal INTEGER NOT NULL DEFAULT 0;
ALTER TABLE churches ADD COLUMN project_raised INTEGER NOT NULL DEFAULT 0;
ALTER TABLE churches ADD COLUMN project_note TEXT NOT NULL DEFAULT '';
ALTER TABLE churches ADD COLUMN currency_code TEXT NOT NULL DEFAULT 'KES';
ALTER TABLE churches ADD COLUMN mobile_money_label TEXT NOT NULL DEFAULT 'M-Pesa';

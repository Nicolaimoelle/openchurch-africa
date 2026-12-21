-- Sprint 2: Cover photo focal-point framing, local greeting, and optional Pastor audio encouragement

ALTER TABLE churches ADD COLUMN hero_focus TEXT NOT NULL DEFAULT 'center';
ALTER TABLE churches ADD COLUMN local_greeting TEXT NOT NULL DEFAULT '';
ALTER TABLE churches ADD COLUMN audio_data TEXT NOT NULL DEFAULT '';
ALTER TABLE churches ADD COLUMN audio_mime TEXT NOT NULL DEFAULT '';
ALTER TABLE churches ADD COLUMN audio_title TEXT NOT NULL DEFAULT '';

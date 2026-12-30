# Agent notes for OpenChurch

- "Pray the Our Father" texts come only from the Pater Noster app (`src/data/our-father.json`, refreshed with `npm run sync:our-father`). Never type, edit or machine-translate a prayer here; if a country has no checked text, the section shows English and says so.
- The Our Father counter is one row per church per UTC day in `our_father_prayers`, so the table stays tiny; the Amen form must keep working with zero JavaScript (303 redirect) for old phones.
- Do not contact churches (email, SMS, WhatsApp) from code or agents; outreach stays with Nicolai.

- Google Drive and personal data: builders (Claude, Grok, Gemini, OpenRouter/OpenCode) must not access Google Drive or personal data. The default is no Drive access. If a task ever needs a Drive file, use only this project's own subfolder under the "Jarvis setup" work folder, never the whole Drive, never private files, and never another project's folder. Do not force-push or delete the `main` branch.

## Quality gate: read before every build

- Before planning, read `quality/RULEBOOK.md` and everything in `quality/lessons/`.
- Fill in the whole pull request template. The `quality-gate` check stays red until it is complete.
- Never merge while `quality-gate` is red. Never add the label `nicolai-said-yes`; only Nicolai does.
- Do not weaken or go around the gate.

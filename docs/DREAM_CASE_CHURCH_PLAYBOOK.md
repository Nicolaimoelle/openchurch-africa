# OpenChurch Africa — Dream-Case Playbook & 40-Rule Master Rulebook

**Mission:** Deliver free, dignified, world-class websites & phone-first Pastor tools to English-speaking churches across Africa that do not have a website — working equally well on **modern smartphones (4G/3G)** AND **old Nokia / KaiOS / Opera Mini feature phones (2G)**.

---

## 1. What African Pastors & Congregations Actually Want (Reverse-Engineered)

Most Western church website builders (Wix, Squarespace, WordPress) fail completely in Africa because they assume:
- Everyone has a fast fibre/5G connection and unlimited data.
- The church has a laptop, a paid media team, and \$30–\$50/month for hosting.
- Giving happens by Stripe credit cards instead of **Mobile Money (M-Pesa, MTN MoMo, Airtel Money)**.
- Everyone owns an iPhone instead of a mix of **budget Android smartphones + old Nokia/KaiOS keypad phones**.

### The 12 Real Problems on the Ground
| # | Real-World Problem | What Happens Today | Dream-Case Solution |
|---|---|---|---|
| 1 | **Zero Website / Invisible on Google** | Newcomers, university students, and families moving to town search Google Maps and only find 2–3 reviews and no service times. | Fast, SEO-clean website with `JSON-LD` Church schema + **1-Tap Google 5-Star Review Booster**. |
| 2 | **Old Nokia / 2G Exclusion** | Elders and village members on old Nokias or Opera Mini cannot load heavy 5 MB React sites or run out of airtime bundles. | Automatic **Dual-Phone Engine**: luxury architectural site on smartphones + **~4 KB, 0-JS, 0-image Lite view** (`?lite=1` + short keypad URL `/1`, `/2`, `/3`) on Nokia/Opera Mini. |
| 3 | **Pastors Don't Have Laptops or Time** | Pastors run church life from WhatsApp on an Android phone. Traditional CMS dashboards are too complicated and get abandoned in 2 weeks. | **Pastor Voice Update Studio (`/manage/:slug`)**: tap a mic button, speak *"Next mass is Sunday at 10:00 AM, youth choir Saturday 4 PM"*, and Cloudflare Whisper AI updates the site in 10 seconds. |
| 4 | **No Easy Way to Upload Real Church Photos** | Phone photos are 4–6 MB each (slow/expensive on 3G), and generic Western stock photos look fake and disrespectful. | **1-Tap Phone Compression** (5 MB → ~80 KB on-device), Cover Focal Framing, 1-Tap Logo white-edge cutout, and **Architectural Guided Photo Slots** until real photos are uploaded. |
| 5 | **Village & Monthly Communication Gaps** | Announcements only reach people who attended last Sunday; absent members miss funerals, weddings, youth camps, or food drives. | **Monthly Village Noticeboard** that syncs automatically across Smartphone, Old Nokia Lite, **160-char SMS Broadcast**, and a **Printable A4 Gate Poster**. |
| 6 | **Sunday Invite Flyers Cost Money/Designers** | Pastors pay graphic designers or struggle in Canva every week to make a WhatsApp Status image. | **1-Tap 1080×1080 WhatsApp Sunday Flyer PNG** generated right in Pastor Studio. |
| 7 | **Mobile Money Giving Errors** | Members mistype Paybill/Till or Account names on Sunday or from abroad. | **1-Tap Copy Paybill & Account** directly on the website — zero middlemen, zero fees taken. |
| 8 | **Inability to Light Physical Candles / Pray Together** | Many families cannot afford candles or are separated from their home village (working in the city or diaspora). | **Free Digital Prayer Candle Sanctuary** with glowing animated candles, short intentions, and a live **Amen** counter (also works with 0 JS on Old Nokias!). |
| 9 | **First-Time Visitor Anxiety** | Newcomers hesitate to walk into an unfamiliar church without knowing dress code, kids' Sunday school, or directions. | **First-Visit Calm Guide** (3 steps) + **Plan Your First Sunday Visit** form + **Local Landmarks Directions** + **Save Church Contact (`.vcf`)** + **Add Sunday to Calendar (`.ics`)**. |
| 10 | **Confidential Pastoral Care Requests** | Members don't want to post sensitive family, hospital, or counselling needs publicly on a WhatsApp group. | **Private Message to the Pastor** form that goes strictly to the Pastor's PIN-protected Care Inbox. |
| 11 | **Missed Sermons & Midweek Spiritual Growth** | Members who work Sundays or travel miss the sermon and weekly scripture. | **Scripture of the Week**, **Weekly Sermon Notes**, and **Pastor's Weekly Voice Encouragement** (30–60s lightweight audio player). |
| 12 | **Fear of Hidden Fees or Ads** | Pastors worry "free" websites will later show gambling ads or hold their site hostage for subscription fees. | **100% Free Forever Dharma Pledge** — zero ads, zero monthly fees, zero tracking pixels, optional custom domain if they own one. |

---

## 2. The Dream-Case Scenario (4 Perspectives)

### A. The Pastor's Weekly Routine (Under 2 Minutes/Week, Phone-Only)
1. **Thursday evening:** Pastor taps the floating **Pastor Voice Update** button on their church website (or opens their bookmarked magic link).
2. **Speaks 1 sentence:** *"Next Sunday mass is at 10:00 AM. Youth choir practice is Saturday at 4:00 PM. M-Pesa Paybill 247247, account Roof Fund."* → Website, Service Times, Old Nokia Lite page, and 160-char SMS update immediately.
3. **Snaps 2 photos on Sunday** after service → automatically compressed to ~80 KB and published to the Hero & Gallery.
4. **Records a 45-second Voice Blessing** for sick/elderly members who couldn't attend.
5. **Taps "Download WhatsApp Sunday Flyer"** → posts straight to WhatsApp Status & church group.
6. **Taps "Send Review Invite on WhatsApp"** → 10 happy members leave honest 5-star Google reviews, lifting the church from 3 ratings to 30+ so newcomers find them first on Google Maps.
7. **Checks the Inbox:** Sees 2 new families who tapped *"Plan My First Visit"*, 1 confidential hospital-visit request, and 14 new Prayer Candles lit by members and diaspora relatives.

### B. The Smartphone Member / Newcomer (4G / 3G)
- Opens a **Bang & Olufsen / Danish architectural-grade website** (`Cormorant Garamond` + `Plus Jakarta Sans`, warm sanctuary palette, crisp typography, zero clutter).
- Immediately sees **Next Sunday countdown**, **Service Times**, **This Week's Announcement**, and **Pastor's Voice Blessing**.
- Taps **Save Sunday (`.ics`)**, **Save Church Contact (`.vcf`)**, **WhatsApp Church**, or **Plan My Visit**.
- Lights a **Free Prayer Candle** in the dark obsidian Sanctuary and taps **Amen** on neighbours' prayers.

### C. The Elder / Village Member on an Old Nokia or Opera Mini (2G)
- Types the tiny keypad URL printed on the church gate poster (e.g. `.../1` or `.../42`).
- Server auto-detects Nokia / KaiOS / Opera Mini / UC Mini (`isLiteRequest`) and delivers a **~4 KB pure-HTML page** with **0 KB JavaScript** and **0 images** (costs fractions of a cent in airtime).
- Reads **This Week's Announcement**, **Monthly Village Noticeboard**, **Service Times**, **Local Landmark Directions**, **Mobile Money Paybill**, and can even **Light a Free Prayer Candle & tap Amen** using pure HTML `<form>` posts!

### D. The Diaspora Relative (UK / US / Nairobi / Abroad)
- Visits their home village church website, listens to the Pastor's weekly voice blessing, reads the Monthly Village Noticeboard, lights a prayer candle for their parents back home, and copies the exact Mobile Money Paybill to support the local church directly.

---

## 3. The 40-Rule OpenChurch Africa Master Rulebook

### Pillar I — Dual-Phone & Data-Bundle Law (Rules 1–8)
1. **Universal Access:** Every church URL MUST work cleanly on both modern smartphones (`390×780` + desktop `1440×900`) and Old Nokia / KaiOS / Opera Mini feature phones.
2. **Automatic Lite Detection:** Detect Nokia, KaiOS, Opera Mini, UC Mini, Series40, Symbian, and `?lite=1` server-side and serve the Lite view automatically.
3. **Old Nokia Budget:** Lite HTML MUST stay **under 5 KB** (hard ceiling 12 KB with full notices), **0 KB JavaScript**, **0 images**, and **0 external fonts**.
4. **Short Keypad URLs:** Every church receives a short numeric keypad URL (`/:short_code`, e.g., `/1`, `/42`) printed on its A4 Gate Poster.
5. **On-Device Image Compression:** All Pastor-uploaded photos MUST be compressed client-side to ~80 KB WebP/JPEG before upload so 3G connections never stall.
6. **Lightweight Audio Cap:** Pastor Voice Encouragement clips are capped at 650 KB (~1–2 minutes) with `preload="none"` so page load stays instant.
7. **Zero Bloated Frameworks:** Server-rendered edge HTML on Cloudflare Workers — no heavy client SPA bundles.
8. **Zero Horizontal Overflow:** Both desktop and mobile (`390×780`) MUST have `0px` horizontal overflow and `0` console errors.

### Pillar II — World-Class Architectural Craft (Rules 9–16)
9. **Danish Master Shell Standard:** Match the editorial craft of our Danish business websites — `Cormorant Garamond` display serif + `Plus Jakarta Sans` sans-serif, `1160px` container, generous negative space, alternating architectural bands, and hairline borders.
10. **Three Distinct Church Archetypes:** `Warm Community` (terracotta & alabaster), `Classic Sanctuary` (cathedral navy & gold), and `Modern Worship & Youth` (obsidian & emerald gold), plus optional custom accent colour.
11. **Zero Generic Stock Photos (Rule 151):** Never put fake Western stock photos or AI-generated congregations on a church site. Use real church photos or refined **Architectural Guided Photo Slots** that link straight to `#photos` in Pastor Studio.
12. **Zero Raw Emojis on Modern Pages:** Use crisp inline SVG icons only — never raw Unicode emojis that render inconsistently across Android versions.
13. **2-Column Split Hero:** Eyebrow + local greeting pill (`Karibu Sana`, `Akwaaba`, `Sawubona`, etc.), italic-accent serif `<h1>`, clear CTAs, 3-column key facts, and `4:3` sanctuary frame.
14. **Dark Obsidian Prayer Sanctuary:** Full-width high-contrast dark obsidian & warm gold candle band so the Prayer Wall feels sacred and memorable.
15. **Unobstructed Mobile Bottom:** Floating mobile pill dock (`Call`, `WhatsApp`, `Prayer`, `Visit`) with safe-area padding and enough body bottom padding so footer links are never covered.
16. **Accessible Motion:** Respect `prefers-reduced-motion: reduce` and ensure anchor jumps never leave scroll-reveal panels invisible.

### Pillar III — Pastor-First 10-Second Self-Serve Law (Rules 17–24)
17. **Floating Whisperflow Entry:** Every Modern church site displays a clear, restrained floating **Pastor Voice Update (`Voice & Photos`)** button linking to `/manage/:slug`.
18. **Dual Voice Engine:** Support both instant browser `SpeechRecognition` AND **Cloudflare Workers AI Whisper** audio-clip transcription (works on iPhone Safari and African English accents).
19. **Natural-Language Parsing:** Speaking *"Next mass is Sunday at 10:00 AM"* or *"Youth choir Saturday 4 PM, Paybill 247247"* automatically updates structured Service Times, Mobile Money, and Announcement simultaneously.
20. **1-Tap Logo Cutout & Hero Framing:** Pastors can clean white backgrounds off church logos and adjust hero focal framing (`Top` / `Center` / `Bottom`) right from their phone.
21. **Single Source of Truth:** One edit in Pastor Studio updates Smartphone Site, Old Nokia Lite, Monthly Noticeboard, 160-char SMS Broadcast, WhatsApp Sunday Flyer PNG, and Printable A4 Gate Poster.
22. **Magic Link + 4-Digit PIN:** Pastors unlock Studio in 1 tap via their private WhatsApp magic link (`?key=...`) or a memorable 4-digit PIN — no complex passwords or email verification walls.
23. **Live Dual Preview:** Pastors can preview Smartphone and Old Nokia Lite side-by-side inside Studio before publishing.
24. **1-Tap Publish to Google:** Draft previews stay `noindex, nofollow` until the Pastor taps **Approve & Publish Website (Free)**, flipping to `index, follow`.

### Pillar IV — Growth, Community & Local Discovery (Rules 25–32)
25. **1-Tap Google 5-Star Review Engine:** Every site includes a 5-star review card + Pastor Studio includes a 1-tap WhatsApp/SMS Review Invite message to grow churches from 2–3 ratings to 30+.
26. **Structured `Church` JSON-LD Schema:** Valid `schema.org/Church` metadata with verified name, city, country, address, and phone — zero fabricated facts.
27. **Direct-to-Phone Micro-UX:** 1-tap `Add Sunday to Calendar (.ics)` in the church's local African timezone + `Save Church Contact (.vcf)` + `Copy M-Pesa Paybill/Account`.
28. **First-Visit Welcome Flow:** 3-step Calm Guide + `Plan Your First Sunday Visit` form routed to Pastor Studio's Visitors Inbox.
29. **Confidential Pastoral Care:** `Private Message to the Pastor` form strictly visible only inside PIN-protected Pastor Studio.
30. **Community Praise & Testimonies:** Members share thanksgiving stories with a live `Praise God` counter and 1-tap Pastor moderation.
31. **Zero-Fee Direct Giving:** Display Mobile Money (M-Pesa / MTN MoMo / Airtel Money) details directly — OpenChurch NEVER touches funds or charges a commission.
32. **Fellow Pastor Referral Loop:** Every Pastor Studio includes a 1-tap form to gift a free website to a neighbouring church.

### Pillar V — Dignity, Privacy & Dharma Integrity (Rules 33–40)
33. **Never Put the Personal Prayer Note on Any Public Website:** The optional note (*"if you wish, keep me and the people closest to me in your prayers"*) belongs **strictly** in the private WhatsApp handover message sent from `/admin` — NEVER on any public church page or Studio UI.
34. **Zero Ads, Zero Trackers, Zero Upsells:** No third-party ad networks, no Facebook pixels, no "upgrade to pro" paywalls.
35. **Zero Fabricated Facts:** Never invent pastor names, service times, testimonials, or M-Pesa numbers. Only publish verified data or honest neutral defaults until the Pastor updates them.
36. **Rate-Limited Public Forms:** All public POST endpoints (candles, Amen, visits, testimonies, care messages, referrals, claims) are IP rate-limited against spam.
37. **Strictly Target Website-Free Churches:** Only outreach to churches with **no website** (or Facebook/broken-only) and a **verified phone/WhatsApp number**.
38. **Respect Existing Domains:** If a church later buys its own `.org` or `.co.ke` domain, connect it for free without lock-in.
39. **Clean Moderation:** Pastors can remove any unwanted prayer candle, testimony, notice, sermon, or photo in 1 tap.
40. **Continuous Quality Verification:** Every template update must pass `tsc --noEmit`, unit tests (`vitest run`), and desktop + mobile visual QA before deployment.

---

## 4. Dream-Case Gap Audit — What's Live vs. Next High-Impact Upgrades

| Feature | Status | Notes |
|---|---|---|
| Danish Master Shell Luxury Design (3 Archetypes) | **LIVE** | `src/lib/modern-template.ts` |
| Automatic Old Nokia / 2G Lite (~4 KB, 0 JS) | **LIVE** | `src/lib/templates.ts` |
| Short Keypad URLs (`/1`, `/2`, ...) & A4 Gate Poster | **LIVE** | `src/index.ts` |
| Pastor Voice Update Voice (Browser + Cloudflare Whisper AI) | **LIVE** | `src/lib/pastor-studio.ts` |
| Floating Pastor Voice Update Button + `"next mass"` parsing | **COMMITTED (`4001ef6`)** | Ready for deploy |
| Phone-Compressed Photos, Cover Framing & Logo Cutout | **LIVE** | `src/lib/pastor-studio.ts` |
| Monthly Village Noticeboard + 160-char SMS Broadcast | **LIVE** | Syncs Smartphone + Nokia + SMS + Poster |
| Dark Obsidian Free Prayer Candle Sanctuary + Live Amen | **LIVE** | Works on Smartphone & Old Nokia |
| 1-Tap Google 5-Star Review Engine + WhatsApp Booster | **LIVE** | Website card + Pastor Studio booster |
| Sermons, Scripture, Ministries, Visit Form, Care Inbox, Testimonies | **LIVE** | D1 tables `0006` live |
| **Next Upgrade 1:** Ministries Editor in Pastor Studio | **NEXT** | Let Pastors add/edit/delete ministries from phone |
| **Next Upgrade 2:** Church Building / Outreach Project Progress Bar | **NEXT** | Optional transparent tracker (e.g. *Roof Fund / School Uniforms*) linked to Mobile Money |
| **Next Upgrade 3:** Life-Events Request Selector | **NEXT** | Baptism, Baby Dedication, Wedding, or Funeral Support inside the Pastor Care form |
| **Next Upgrade 4:** 1-Tap Local Language Greeting & Swahili/English Toggle | **NEXT** | Optional bilingual welcome & service headers for East/West/Southern Africa |

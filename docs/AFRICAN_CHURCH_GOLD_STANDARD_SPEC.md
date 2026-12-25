# OpenChurch Africa — Gold-Standard Quality Spec (All 65 Features)

> **Design & Engineering Bar:** SonHøj A/S architectural calm (`Fraunces` + `Plus Jakarta Sans`, dark-graphite & sandstone contrast, zero clutter, zero generic templates) paired with **true African mobile reality** (2G/3G, Old Nokia / Opera Mini, WhatsApp-first, Mobile Money-native, power-outage resilient).
>
> Below is the **Best Version** and **Measurable Quality Bar** for every single one of the 65 church needs.

---

## 1. Public Front Door & Universal Phone Access

1. **Smartphone Website**
   - *Best Version:* Dark-graphite architectural hero with `Fraunces` display typography, warm sandstone/paper alternating bands, church's real sanctuary photo (or obsidian architectural crest until uploaded), instant tap-to-call/WhatsApp/Directions, and zero ads or branding clutter.
   - *Quality Bar:* `< 1.2s` First Contentful Paint on 3G, `0` console errors, `0` horizontal overflow at `390×780` and `1440×900`, Lighthouse Performance & Accessibility `≥ 95`.
2. **Old Nokia / KaiOS / 2G Lite Site (`?lite=1`)**
   - *Best Version:* Auto-detected from user-agent or toggled in 1 tap on the exact same URL; serves high-contrast black-on-white semantic HTML with service times, monthly notices, mobile money details, and a working HTML-only Prayer Candle form.
   - *Quality Bar:* Strictly `< 3 KB` total payload, `0 KB` JavaScript, `0` external fonts, `0` images, readable on Opera Mini Extreme and KaiOS 2.5.
3. **Zero-Internet USSD Shortcode Menu (`*123*...#`)**
   - *Best Version:* 3-level numbered menu (`1. Sunday Times`, `2. Announcements`, `3. Prayer Request`, `4. Giving`) routed by each church's short code, working with zero mobile data or airtime balance.
   - *Quality Bar:* Every menu screen strictly `< 160` characters, response latency `< 1.5s`, graceful session timeout recovery.
4. **Short Memorable Keypad Link (`/101` or `church.org/101`)**
   - *Best Version:* 2–4 digit numeric path that redirects cleanly (`302`) to the church's canonical page (and preserves `?lite=1` for basic phones).
   - *Quality Bar:* Memorable in 1 spoken announcement from the pulpit; zero punctuation or confusing hyphens.
5. **1-Tap Google Maps & Local Landmark Directions**
   - *Best Version:* Combines a verified Google Maps pin with human African landmark directions (*"200m past the matatu stage, opposite the red-roof primary school"*) so boda-boda/taxi drivers never get lost.
   - *Quality Bar:* 1 tap opens native Maps app; landmark text visible both on Smartphone and Old Nokia Lite.
6. **1-Tap Save Church Contact (`.vcf`)**
   - *Best Version:* RFC-compliant vCard pre-filled with Church Name, City, Phone, WhatsApp, Website URL, and Service Time note.
   - *Quality Bar:* Imports cleanly in 1 tap on Android Contacts, iOS Contacts, and KaiOS without garbled characters.
7. **Subscribable Multi-Event Church Calendar (`.ics`)**
   - *Best Version:* RFC 5545 calendar feed containing recurring weekly Sunday/Sabbath worship (`RRULE:FREQ=WEEKLY`), automatic **24h and 2h `VALARM` reminders**, plus every upcoming Monthly Noticeboard event in the church's local African timezone.
   - *Quality Bar:* Validated by Apple Calendar, Google Calendar, Outlook, and Proton Calendar with zero timezone drift.
8. **1-Tap 5-Star Google Maps Review Booster**
   - *Best Version:* Direct deep link to the church's Google Maps review composer paired with a warm, copy-ready WhatsApp invite the pastor sends after Sunday service.
   - *Quality Bar:* Strictly honest (never asks for fake reviews, never gates unhappy people), 1 tap from WhatsApp straight to the review stars.
9. **Free Branded Subdomain or Bring-Your-Own-Domain**
   - *Best Version:* Clean `churchname.umbrella.org` wildcard subdomain ($0/church) plus 1-CNAME custom domain support (`gracechurch.co.ke`) with automatic HTTPS.
   - *Quality Bar:* Zero `workers.dev` or developer names visible to congregations; valid TLS 1.3 certificate in `< 60s`.
10. **Printable Black-and-White A4 Gate & Noticeboard Poster**
    - *Best Version:* High-contrast editorial A4 sheet (`@media print` perfection) with bold church name, service times, top 4 monthly notices, phone number, short link, and QR code.
    - *Quality Bar:* Prints crisp on the cheapest black-and-white photocopy/inkjet printer in town on a single A4 page with zero clipped edges.

---

## 2. Effortless Pastor & Staff Phone Tools

11. **Installable Pastor & Staff Phone App (PWA)**
    - *Best Version:* Full-screen standalone web app installed in 1 tap (`Add to Home Screen`) with the church's own name & cross emblem icon — zero 80 MB Play Store download.
    - *Quality Bar:* Valid `manifest.webmanifest`, `< 1.5s` launch on mid-range Android, zero clipped tabs at `390px` and `1440px`.
12. **Living Voice Orb & Speak-to-Update**
    - *Best Version:* SonHøj-style pure circular floating obsidian-and-gold emblem that expands into a pulsing 3-ring Living Voice Orb; transcribes natural African English speech (browser mic + server AI fallback for iPhone/Opera) and parses service times, announcements, and Mobile Money in one sentence.
    - *Quality Bar:* `< 10 seconds` from tap-to-live-website, respects `prefers-reduced-motion`, shows clear spoken/written confirmation of exactly what changed.
13. **20-Second Auto-Compressed Photo & Logo Upload**
    - *Best Version:* On-device Canvas resize & WebP/JPEG compression (`5 MB → ~80 KB`), 1-tap Hero Focal Framing (`Top / Center / Bottom` so faces are never cropped), and 1-tap transparent white-edge Logo Cutout.
    - *Quality Bar:* Uploads reliably over 3G in `< 4s`, never stretches/distorts aspect ratio, never edits logos destructively.
14. **Delegated Church Secretary & Youth Media Staff Mode**
    - *Best Version:* Revocable 1-tap Staff Link (`?helper=<token>`) giving full photo/notice/sermon/service editing while strictly hiding & server-blocking (`403`) private pastoral care messages and PIN settings.
    - *Quality Bar:* Instant 1-tap revoke/rotate; zero possibility of a helper reading confidential counselling messages via UI or API.
15. **1-Tap Church Season Atmosphere Switcher**
    - *Best Version:* Tasteful, liturgical 1-tap toggle (Normal, Easter, Christmas, Harvest, 21-Day Fasting, Revival Week) that updates a restrained banner/ribbon on both Modern Smartphone and Old Nokia Lite.
    - *Quality Bar:* Never turns the site gaudy or hard to read; maintains WCAG AA contrast (`≥ 4.5:1`) in every season.
16. **1-Tap Auto-Generated WhatsApp Sunday Flyer (PNG)**
    - *Best Version:* Client-side `1080×1080` Fraunces editorial graphic combining church name, local greeting, Sunday service time, sermon theme, and short link — ready for WhatsApp Status in 1 tap.
    - *Quality Bar:* Sharp retina typography, zero text overflow even on 60-character church names, `< 250 KB` PNG file size.
17. **1-Tap Shareable Verse of the Week Card (PNG)**
    - *Best Version:* Obsidian-and-gold `1080×1080` scripture card with automatic multi-line word wrapping, scripture reference, church name, and city.
    - *Quality Bar:* Works offline in the browser, zero server cost, fits WhatsApp Status & Instagram square cleanly.
18. **1-Tap 160-Character SMS Bulletin Formatter**
    - *Best Version:* Automatically splits this week's announcement + monthly notices into clean `≤ 160`-character SMS parts with exact character counters and 1-tap Copy.
    - *Quality Bar:* Never cuts a word or phone number mid-line; ASCII-safe so carriers never charge double Unicode SMS rates.
19. **Offline Draft Mode (Power & Blackout Safe)**
    - *Best Version:* Saves every unsaved notice, sermon outline, or detail edit locally in `localStorage`/IndexedDB with an automatic *"Saved offline — tap to publish when signal returns"* banner.
    - *Quality Bar:* Zero lost typing if mobile data drops or the phone battery dies mid-edit.

---

## 3. Pastoral Care, Prayer & Life Events

20. **Free Digital Prayer Candle Sanctuary + "Amen" Wall**
    - *Best Version:* Quiet, reverent dark-obsidian altar with gentle warm candle glow, optional first name & short prayer, live candle counter, 1-tap *"Amen"* solidarity button, and 1-tap pastor spam moderation.
    - *Quality Bar:* Works seamlessly on both Smartphone (instant AJAX) and Old Nokia Lite (0-JS HTML form), rate-limited against spam.
21. **Private Pastoral Care & Life-Events Inbox**
    - *Best Version:* Confidential form with clear life-event categories (Prayer & Counseling, Wedding, Baptism/Dedication, Funeral/Bereavement, Hospital Visit, House Blessing) delivered strictly to the Pastor's private inbox.
    - *Quality Bar:* Never indexed, never visible to public or staff helpers, 1-tap Call/WhatsApp reply from the Pastor's phone.
22. **Dedicated Hospital & Bereavement Care Checklist (Pastor-Only)**
    - *Best Version:* Clean pastoral rounds list with member name, ward/location note, care type, 1-tap Call, 1-tap pre-written compassionate WhatsApp check-in, and Visited toggle.
    - *Quality Bar:* Strictly Pastor-only (`403` for helpers), instant mobile usability while walking out of a hospital ward.
23. **First-Time Visitor Welcome & Monday Follow-Up Tracker**
    - *Best Version:* Warm 30-second *"Plan My First Visit"* card on the site feeding straight into the Pastor App with a 1-tap *"Send Warm Monday Welcome on WhatsApp"* button.
    - *Quality Bar:* Captures family/children count so Sunday school teachers are ready; zero intrusive marketing spam.
24. **1-Minute Weekly Voice Blessing from the Pastor**
    - *Best Version:* 1-tap phone mic recorder directly inside the Pastor App that publishes a lightweight `< 650 KB` spoken prayer/encouragement audio player on the church homepage.
    - *Quality Bar:* Plays cleanly on Android Chrome, iOS Safari, and low-bandwidth 3G; 1-tap replace or delete.
25. **Community Praise & Testimonies Wall**
    - *Best Version:* Uplifting stories of answered prayer with a *"Praise God"* counter and 1-tap pastor moderation.
    - *Quality Bar:* Rate-limited, XSS-escaped, restrained editorial card styling.
26. **Wedding, Baptism & Funeral Preparation Checklists**
    - *Best Version:* Clear, compassionate 1-page printable & phone-readable guides tailored to the church's denomination (e.g., premarital sessions, baptism class dates, funeral coordination steps).
    - *Quality Bar:* Plain, warm English; saves the pastor repeating the same 10 logistical answers every week.
27. **Member Birthday & Wedding Anniversary Reminder List**
    - *Best Version:* Lightweight private calendar view highlighting today's and this week's birthdays/anniversaries with a 1-tap pre-written WhatsApp blessing button.
    - *Quality Bar:* Zero third-party tracking; 1 tap sends a personal pastoral message in 3 seconds.

---

## 4. Official Church Documents & Printable Certificates

28. **1-Tap Printable Baptism Certificate Generator (A4 PDF)**
    - *Best Version:* Museum-grade A4 landscape/portrait certificate with classic double border, church's real logo, Fraunces calligraphy title, member name, date, scripture verse, and clean Pastor & Witness signature lines.
    - *Quality Bar:* Prints razor-sharp in both colour and black-and-white (`@media print`); zero cybercafé formatting fees.
29. **1-Tap Printable Child Dedication Certificate Generator (A4 PDF)**
    - *Best Version:* Warm, dignified A4 keepsake certificate displaying child's name, parents' names, dedication date, blessing verse (*Numbers 6:24–26* or *Proverbs 22:6*), and pastor signature line.
    - *Quality Bar:* Fits 1 single A4 page with zero margin clipping; ready to frame.
30. **1-Tap Church Membership & Relocation Transfer Letter**
    - *Best Version:* Formal church-headed A4 letter introducing a relocating member in good standing to their new pastor in another city, complete with church contact & verification link.
    - *Quality Bar:* Generates in `< 15 seconds` on a phone; prints or exports as PDF to share on WhatsApp.
31. **1-Tap Youth / Choir / Volunteer Appreciation Certificate**
    - *Best Version:* Clean, celebratory certificate for faithful choir members, Sunday school teachers, youth leaders, and elders.
    - *Quality Bar:* Consistent church typography & crest; 1-tap batch generation for year-end appreciation Sunday.
32. **Printable Foldable Funeral / Memorial Order-of-Service Program**
    - *Best Version:* Respectful 2-column foldable A4 template (biography, hymn numbers, scripture readings, eulogy order, burial/reception note) editable by church staff on a phone.
    - *Quality Bar:* Zero layout breaks regardless of biography length; prints cleanly on standard A4 photocopy paper.

---

## 5. Congregation, Home Cells & Attendance

33. **Private Member & Family Register**
    - *Best Version:* Fast, searchable household directory (head of household, family members, phone/WhatsApp, neighbourhood, baptism/ministry tags) stored privately for Pastor & Secretary.
    - *Quality Bar:* Instant search across 2,000+ members in `< 50ms`; 1-click CSV backup export.
34. **Home Fellowship / Small Christian Community (Cell Group) Tracker**
    - *Best Version:* Groups households by neighbourhood/village with Cell Leader name, host home, meeting day, and 1-tap WhatsApp group link.
    - *Quality Bar:* Newcomers can find the nearest neighbourhood fellowship in 2 taps without exposing private home addresses publicly.
35. **30-Second Sunday & Cell Attendance Counter**
    - *Best Version:* 4 big thumb-friendly counters (`Adults`, `Youth`, `Children`, `First-Time Visitors`) saved in 1 tap after service, showing clean 12-week attendance trend.
    - *Quality Bar:* Zero complex spreadsheets; takes literally 15 seconds on a phone after Sunday service.
36. **"Missed 3 Sundays" Shepherd Alert**
    - *Best Version:* Gentle private list of active members/cell members not marked present for 3 consecutive weeks, paired with a 1-tap *"We missed you — how can we pray for you?"* WhatsApp check-in.
    - *Quality Bar:* Warm, pastoral tone — never guilt-tripping or intrusive.
37. **Sunday Duty & Volunteer Roster**
    - *Best Version:* Simple weekly grid assigning Ushers, Choir Lead, Sound/Media, Intercessors, and Sunday School teachers, with 1-tap Friday WhatsApp reminder.
    - *Quality Bar:* Prevents last-minute Sunday morning confusion; viewable on any volunteer's phone without login friction.
38. **Event RSVP & Youth Camp / Conference Registration**
    - *Best Version:* Lightweight mobile signup form (Name, Phone, Age Group, Meal/Transport need) linked from any Monthly Noticeboard event, with live headcount in the Pastor App.
    - *Quality Bar:* Works on 2G/3G in `< 10 KB`; 1-tap CSV export for camp organizers.

---

## 6. Transparent Giving, Treasury & Community Welfare

39. **Country-Native Mobile Money Giving (Zero Middlemen)**
    - *Best Version:* Auto-localized by nation (**M-Pesa**, **MTN MoMo**, **Airtel Money**, **EcoCash**, **Mpamba**, Bank Transfer) with 1-tap Copy on Paybill/Till/Number and Account Reference.
    - *Quality Bar:* 100% of every shilling/cedi/kwacha goes directly to the church's official account; zero platform cut.
40. **Community / Building Project Progress Bar**
    - *Best Version:* Editorial visual progress bar showing raised vs. goal in local currency (`KES / GHS / UGX / ZMW / USD`) + short transparent purpose note, rendered on both Smartphone and Old Nokia Lite.
    - *Quality Bar:* Updates in 5 seconds from the Pastor App; builds immediate trust with both local members and diaspora families.
41. **1-Tap Offering / Project Donor Thank-You Blessing (WhatsApp)**
    - *Best Version:* Instant personalized WhatsApp blessing message thanking a member by name for supporting a specific project or offering.
    - *Quality Bar:* Warm, authentic pastoral voice; zero robotic corporate receipt language.
42. **Simple Church Treasurer Ledger (Cash + Mobile Money + Expenses)**
    - *Best Version:* Clean 2-column ledger (Income: Cash Offering, Mobile Money, Tithes, Building Fund; Expenses: Rent, Utilities, Welfare, Outreach) with separate Treasurer PIN/access.
    - *Quality Bar:* Designed for non-accountant church treasurers; zero confusing double-entry jargon; 1-click CSV export.
43. **1-Tap Printable Monthly Financial Transparency Summary**
    - *Best Version:* Auto-generated 1-page A4 monthly summary (Total In, Total Out by category, Remaining Balance, Project Fund status) with Treasurer & Pastor sign-off lines.
    - *Quality Bar:* Eliminates financial rumors and builds rock-solid trust with elders, members, and donors.
44. **Community Welfare & "Harambee" Mutual-Aid Board**
    - *Best Version:* Multi-drive welfare section (e.g., *Widows' Food Baskets*, *Orphan School Fees*, *Bereavement Support*) where the church coordinates transparent community care.
    - *Quality Bar:* Respects recipient dignity (never shames vulnerable families publicly); clear progress & Mobile Money reference.
45. **Diaspora Family Support Bridge**
    - *Best Version:* Clean verification cues (real church photos, denomination, city, Google Maps pin, pastor contact, recent notices) so relatives in the UK/US/Europe/Gulf confidently verify and support their home village church.
    - *Quality Bar:* Loads fast globally via Cloudflare Edge (`< 300ms` in London/New York/Nairobi).
46. **Voluntary Harvest / Building Pledge Tracker**
    - *Best Version:* Simple private tracker recording voluntary harvest or roof-fund pledges and fulfilled amounts, with polite, optional WhatsApp thank-you/reminder messages.
    - *Quality Bar:* Strictly voluntary and respectful — never aggressive debt-collection tone.

---

## 7. Worship, Bible, Sermons & Discipleship

47. **Sermon Notes, Scripture & YouTube/Facebook Archive**
    - *Best Version:* Clean editorial sermon cards showing Title, Speaker, Date, Key Scripture, 3 takeaway points, and optional Watch/Listen button.
    - *Quality Bar:* Readable in 60 seconds on a bus/matatu; zero heavy video embeds slowing down the page.
48. **Offline-Cached Public-Domain Bible (English + Local Languages)**
    - *Best Version:* Fast, zero-data Bible reader cached locally on the phone (WEB/KJV + public-domain Swahili/local translations) with instant book/chapter/verse lookup.
    - *Quality Bar:* Works 100% offline during church service in rural areas with zero signal; `< 5 MB` compressed cache.
49. **Private 3-Point Sunday Sermon Prep & Outline Notebook**
    - *Best Version:* Calm, distraction-free writing pad inside the Pastor App (`Title`, `Main Text`, `3 Points`, `Prayer / Call to Action`) with 1-tap *"Publish Summary to Website"* after Sunday service.
    - *Quality Bar:* Autosaves locally every keystroke (blackout-safe); readable in large pulpit-friendly font on a phone screen.
50. **Offline Classic Hymns & Worship Chorus Lyric Sheet**
    - *Best Version:* Searchable public-domain hymnbook & church-editable chorus list so choir and congregation can sing together from their phones without printing paper sheets every Sunday.
    - *Quality Bar:* High-contrast large-print toggle for elders; works 100% offline.
51. **Free 52-Week Sunday School Lesson Library**
    - *Best Version:* Ready-to-teach 1-page Bible lessons (Story Summary, Memory Verse, 3 Questions, Simple Activity) organized by week for volunteer teachers with zero budget.
    - *Quality Bar:* Readable on a small phone screen OR printable on 1 single black-and-white A4 page.
52. **8-Week New Believer & Youth Foundations Course**
    - *Best Version:* Clean mobile reading cards covering core Christian foundations (Prayer, Scripture, Baptism, Fellowship, Integrity, Serving Others) with simple reflection questions.
    - *Quality Bar:* Plain, encouraging English; zero theological jargon; shareable lesson-by-lesson on WhatsApp.
53. **Daily 2-Minute Devotional & 21-Day Fasting Prayer Guide**
    - *Best Version:* Structured daily prayer focus & verse that pastors activate during fasting/revival seasons, automatically showing *"Today's Prayer Focus"* on both Smartphone and Old Nokia Lite.
    - *Quality Bar:* 1-tap WhatsApp share for every morning's prayer point.
54. **Low-Data Audio Sermon Compression (`< 3 MB`)**
    - *Best Version:* Automatic low-bitrate voice optimization (`Opus / 24 kbps MP3`) so a 20-minute sermon is only `~2.5–3 MB` instead of `30 MB`.
    - *Quality Bar:* Crystal-clear spoken voice on cheap phone speakers; streamable or downloadable on 2G/3G for pennies.

---

## 8. Communication & Practical Administration

55. **Monthly Village Noticeboard**
    - *Best Version:* Chronological, always-up-to-date church bulletin syncing simultaneously across Smartphone, Old Nokia Lite, 160-char SMS, `.ics` Calendar, and Printable A4 Poster.
    - *Quality Bar:* Update once → updates all 5 channels automatically.
56. **WhatsApp Broadcast & Status Kit**
    - *Best Version:* Every announcement, sermon, verse, and project includes a 1-tap *"Share to WhatsApp"* button with clean formatting and the church's short link.
    - *Quality Bar:* Zero ugly broken URL previews (proper OpenGraph title & description tags).
57. **Optional Bring-Your-Own-Key Bulk SMS Gateway**
    - *Best Version:* Lets a church plug in its own Africa's Talking / local carrier SMS key to broadcast 160-char alerts directly to 500 elders' keypad phones in 1 tap.
    - *Quality Bar:* Keys stored encrypted server-side only; shows exact SMS count before sending so churches never overspend.
58. **Local Language Greeting & Bilingual Announcements**
    - *Best Version:* Auto-matched heart-language welcome (*Karibu Sana*, *Akwaaba*, *Tukusanyukidde*, *Mwaiseni*, *Takulandirani*, *Mauya*) plus optional bilingual announcement line.
    - *Quality Bar:* Authentic, respectful local spelling; editable by the pastor in 1 tap.
59. **Church Equipment & Asset Inventory List**
    - *Best Version:* Simple staff-only log of microphones, speakers, plastic chairs, tents, instruments, and generators (Quantity, Condition, Custodian).
    - *Quality Bar:* Prevents loss of church equipment across volunteer/leadership handovers; 1-click printable sheet.

---

## 9. Multi-Church Networks, Bishops & National Councils

60. **Fellow Pastor Referral ("Gift a Free Website to a Brother Pastor")**
    - *Best Version:* 15-second form inside every Pastor App where a happy pastor nominates a neighbouring pastor without a website.
    - *Quality Bar:* Feeds straight into `/admin` with 1-click website creation and WhatsApp handover.
61. **National Council / Bishop Partner Portal (`/partners`)**
    - *Best Version:* Dignified, calm partner page where a Bishop, District Superintendent, or National Council (NCCK, GPCC, UJCC, AACC, AEA) can view live examples, test Old Nokia Lite, and submit 10–500 member churches at once.
    - *Quality Bar:* Looks trustworthy enough for a National Archbishop or General Secretary; zero salesy hype.
62. **District / Diocese Shared Announcement Broadcast**
    - *Best Version:* Allows an authorized District/Council coordinator to publish 1 regional event (e.g., *National Day of Prayer*, *Diocese Youth Rally*) that optionally appears on all affiliated churches' noticeboards.
    - *Quality Bar:* Local pastor always retains 1-tap control to show/hide regional notices.
63. **Inter-Church Resource Sharing Board**
    - *Best Version:* Simple regional directory where neighbouring churches in the same town can request or lend extra chairs, tents, or PA systems for funerals, weddings, and crusades.
    - *Quality Bar:* Private to verified pastors/staff in the same city; builds practical Christian unity.

---

## 10. Trust, Safety, Dignity & Zero-Cost Sustainability

64. **Strict Pastoral Privacy & Role Separation**
    - *Best Version:* Clear 3-tier access (`Public Congregation` → `Delegated Staff/Media Helper` → `Pastor-Only Confidential`), HTTPS everywhere, zero third-party ad trackers, rate-limited public forms.
    - *Quality Bar:* Private care messages, member phone numbers, and treasury records are never exposed publicly or to unauthorized roles (`401/403` enforced server-side).
65. **Zero-Ads, Zero-Lock-In Ownership Guarantee**
    - *Best Version:* Churches own 100% of their content, photos, and lists forever; 1-click full JSON/CSV data export; zero ads, zero surprise paywalls, zero platform branding takeover.
    - *Quality Bar:* Sustainable at near-$0 infrastructure cost on Cloudflare Edge so the promise of *"Free Forever"* stays 100% real even at 100,000+ churches.

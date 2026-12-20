# OpenChurch Africa

> **Dharma Project:** Free, ultra-lightweight church websites for English-speaking churches across Africa that do not have one yet.
> **Zero ads · Zero monthly fees · Optional prayer gift:** If this website blesses your church, you are warmly invited to pray for Nicolai and the people closest to him in his life.

## What Every Church Gets (From One Cloudflare Worker)
1. **Modern Smartphone Website (`/c/:slug`)** — 3 distinct templates (*Warm Community*, *Classic Sanctuary*, *Modern Worship & Youth*), ~45 KB, fast on 3G, 1-tap Call/WhatsApp/Directions, `.ics` Calendar invite, and M-Pesa/Mobile Money giving details.
2. **Automatic Old Nokia / Opera Mini Lite View (`?lite=1` or auto-detected via User-Agent)** — ~11 KB pure HTML, **0 KB JavaScript**, 0 images, works cleanly on 240×320 keypad phones and 2G networks.
3. **Free Digital Prayer Candle (`POST /c/:slug/candle`)** — Anyone can light a free prayer candle with an optional first name and short intention. Works with zero JavaScript on both modern smartphones and old Nokias.
4. **Pastor Whisperflow Voice & Photo Studio (`/manage/:slug`)** — Phone-first mobile editor protected by a 4-digit PIN:
   - **Speak to Update ("Whisperflow")** announcements, service times, and M-Pesa details
   - **1-Tap Photo Upload** (Cover/Hero banner, Church Logo, and up to 15 Community Gallery photos, auto-compressed on the phone from ~5 MB to ~80 KB before uploading to Cloudflare R2)
   - **Template & Accent Switcher** + Section toggles (Prayer Candles, M-Pesa Giving, Livestream)
   - **1-Tap Approve & Go Live** (flips draft `noindex` to live `index, follow`)
   - **160-Char SMS Bulletin** + **Printable A4 Gate Poster (`/c/:slug/poster`)**
   - **Fellow Pastor Referral Form** to gift free websites to neighbouring churches

## Quick Start (Local Development)
```bash
npm install
npm run db:migrate:local
npm run dev
```

## Deploy to Cloudflare Workers ($0/month Free Tier)
1. Create your D1 database and R2 bucket:
   ```bash
   npx wrangler d1 create openchurch-db
   npx wrangler r2 bucket create openchurch-photos
   ```
2. Paste the returned `database_id` into `wrangler.jsonc`.
3. Apply migrations & seed the Nakuru, Kenya pilot churches:
   ```bash
   npm run db:migrate:remote
   ```
4. Deploy:
   ```bash
   npm run deploy
   ```

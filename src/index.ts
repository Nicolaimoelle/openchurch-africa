import type {
  CareChecklistItem,
  ChurchNotice,
  ChurchPhoto,
  ChurchRecord,
  ChurchSermon,
  ChurchTestimony,
  ChurchVisit,
  Env,
  PastorMessage,
  PastorReferral,
  PrayerCandle,
  ServiceSlot,
  TemplateId
} from './types';
import {
  buildChurchVCard,
  buildMonthlySmsBroadcast,
  buildReviewInviteMessage,
  buildSmsBulletin,
  buildSundayIcs,
  isLiteRequest,
  parsePastorVoiceCommand,
  parseServices,
  sanitizeUrl
} from './lib/lite-detect';
import {
  buildStandaloneChurchHtml,
  renderChurchLiteHtml,
  renderChurchModernHtml,
  renderChurchNoticesHtml,
  renderChurchPosterHtml,
  renderDirectoryHomeHtml
} from './lib/templates';
import { renderPastorStudioHtml } from './lib/pastor-studio';
import { renderAdminCrmHtml, renderAdminLoginHtml, renderClaimPageHtml } from './lib/admin-and-claim';
import { renderChurchDocumentHtml, type ChurchDocType } from './lib/church-documents';
import { renderPartnerPortalHtml } from './lib/partner-portal';
import { renderMinistryLibraryHtml } from './lib/ministry-library';
import { handleChurchOsApi, handleUssdWebhook } from './lib/church-os-routes';
import { applyDreamPlan, generateDreamPlan, sanitizeDreamPlan } from './lib/dream-builder';
import { buildGivingQrPayload, resolveChurchGiving } from './lib/giving';
import { getCountryDefaults, normalizeCountryInfo, slugifyLead } from './lib/lead-import';
import { formatPrayedCount, type OurFatherViewState } from './lib/our-father';
import { isPreviewUrl, resolveLocaleFromUrl } from './i18n';
import { renderQrSvg } from './lib/qr-svg';
import { isExtremeRestrictedCountry, isProtectedLocationHidden, resolveSafeImportStatus } from './lib/safety';

const VALID_TEMPLATES = new Set<TemplateId>(['warm-community', 'classic-sanctuary', 'modern-worship']);
const VALID_STAGES = new Set(['ready', 'messaged', 'claimed', 'live', 'declined']);

// Lightweight in-isolate sliding-window rate limiter for public POST endpoints
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function isRateLimited(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > maxRequests;
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });
}

function htmlResponse(html: string, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(html, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', ...(extraHeaders || {}) }
  });
}

const CHURCH_COLUMNS =
  'slug, name, denomination, country, city, area, directions, phone, whatsapp, template, accent_color, welcome_text, announcement, services_json, mpesa_paybill, mpesa_account, livestream_url, show_giving, show_livestream, show_candles, hero_photo_key, logo_photo_key, hero_focus, local_greeting, audio_title, audio_mime, google_review_url, verse_text, verse_ref, ministries_json, first_visit_json, project_title, project_goal, project_raised, project_note, currency_code, mobile_money_label, church_season, helper_token, status, pastor_pin, magic_token, short_code, outreach_stage, outreach_notes, custom_domain, source_note, created_at, updated_at';

async function getChurch(env: Env, slug: string): Promise<ChurchRecord | null> {
  return env.DB.prepare(`SELECT ${CHURCH_COLUMNS} FROM churches WHERE slug = ?`).bind(slug).first<ChurchRecord>();
}

async function getChurchByShortCode(env: Env, code: number): Promise<ChurchRecord | null> {
  return env.DB.prepare(`SELECT ${CHURCH_COLUMNS} FROM churches WHERE short_code = ?`).bind(code).first<ChurchRecord>();
}

async function getChurchByDomain(env: Env, host: string): Promise<ChurchRecord | null> {
  return env.DB.prepare(`SELECT ${CHURCH_COLUMNS} FROM churches WHERE custom_domain = ?`).bind(host).first<ChurchRecord>();
}

async function getNextShortCode(env: Env): Promise<number> {
  const row = await env.DB.prepare('SELECT COALESCE(MAX(short_code), 0) as max_code FROM churches').first<{ max_code: number }>();
  return Number(row?.max_code || 0) + 1;
}

async function getChurchPhotos(env: Env, slug: string): Promise<ChurchPhoto[]> {
  const res = await env.DB.prepare(
    'SELECT id, church_slug, r2_key, caption, role, size_kb, sort_order, created_at FROM church_photos WHERE church_slug = ? ORDER BY sort_order ASC, created_at DESC'
  )
    .bind(slug)
    .all<ChurchPhoto>();
  return res.results || [];
}

async function getChurchCandles(env: Env, slug: string): Promise<PrayerCandle[]> {
  const res = await env.DB.prepare(
    'SELECT * FROM prayer_candles WHERE church_slug = ? ORDER BY created_at DESC LIMIT 30'
  )
    .bind(slug)
    .all<PrayerCandle>();
  return res.results || [];
}

async function getOurFatherTotal(env: Env, slug: string): Promise<number> {
  const row = await env.DB.prepare('SELECT COALESCE(SUM(count), 0) AS total FROM our_father_prayers WHERE church_slug = ?')
    .bind(slug)
    .first<{ total: number }>()
    .catch(() => null);
  return Number(row?.total || 0);
}

async function getOurFatherState(env: Env, slug: string, url: URL): Promise<OurFatherViewState> {
  return {
    total: await getOurFatherTotal(env, slug),
    justPrayed: url.searchParams.get('prayed') === '1',
    globeUrl: env.PATERNOSTER_URL || ''
  };
}

async function getChurchNotices(env: Env, slug: string): Promise<ChurchNotice[]> {
  const res = await env.DB.prepare(
    'SELECT * FROM church_notices WHERE church_slug = ? ORDER BY pinned DESC, created_at DESC LIMIT 24'
  )
    .bind(slug)
    .all<ChurchNotice>();
  return res.results || [];
}

async function getChurchSermons(env: Env, slug: string): Promise<ChurchSermon[]> {
  const res = await env.DB.prepare(
    'SELECT * FROM church_sermons WHERE church_slug = ? ORDER BY created_at DESC LIMIT 20'
  )
    .bind(slug)
    .all<ChurchSermon>();
  return res.results || [];
}

async function getChurchTestimonies(env: Env, slug: string): Promise<ChurchTestimony[]> {
  const res = await env.DB.prepare(
    'SELECT * FROM church_testimonies WHERE church_slug = ? ORDER BY created_at DESC LIMIT 20'
  )
    .bind(slug)
    .all<ChurchTestimony>();
  return res.results || [];
}

async function getChurchVisits(env: Env, slug: string): Promise<ChurchVisit[]> {
  const res = await env.DB.prepare(
    'SELECT * FROM church_visits WHERE church_slug = ? ORDER BY created_at DESC LIMIT 30'
  )
    .bind(slug)
    .all<ChurchVisit>();
  return res.results || [];
}

async function getPastorMessages(env: Env, slug: string): Promise<PastorMessage[]> {
  const res = await env.DB.prepare(
    'SELECT * FROM pastor_messages WHERE church_slug = ? ORDER BY created_at DESC LIMIT 30'
  )
    .bind(slug)
    .all<PastorMessage>();
  return res.results || [];
}

async function listChurches(env: Env, limit = 500): Promise<ChurchRecord[]> {
  const safeLimit = Math.max(1, Math.min(500, Math.floor(limit)));
  const res = await env.DB.prepare(
    `SELECT ${CHURCH_COLUMNS} FROM churches ORDER BY CASE WHEN status = 'live' THEN 0 ELSE 1 END, CASE WHEN short_code > 0 THEN 0 ELSE 1 END, short_code ASC, name ASC LIMIT ${safeLimit}`
  ).all<ChurchRecord>();
  return res.results || [];
}

async function listReferrals(env: Env): Promise<PastorReferral[]> {
  const res = await env.DB.prepare('SELECT * FROM pastor_referrals ORDER BY created_at DESC LIMIT 100').all<PastorReferral>();
  return res.results || [];
}

function slugifyChurch(name: string, city: string): string {
  const base = `${name}-${city}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return base || `church-${Date.now().toString(36)}`;
}

function generatePin(): string {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(1000 + (arr[0] % 9000));
}

function generateMagicToken(): string {
  return `oc-${crypto.randomUUID().replace(/-/g, '').slice(0, 10)}`;
}

function getExpectedAdminKey(env: Env): string {
  return (env.ADMIN_KEY || 'openchurch-admin-2026').trim();
}

function getProvidedAdminKey(request: Request, url: URL): string {
  const headerKey = (request.headers.get('x-admin-key') || '').trim();
  if (headerKey) return headerKey;
  const queryKey = (url.searchParams.get('key') || '').trim();
  if (queryKey) return queryKey;
  const cookie = request.headers.get('cookie') || '';
  const match = cookie.match(/(?:^|;\s*)oc_admin=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : '';
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

async function getCareChecklist(env: Env, slug: string): Promise<CareChecklistItem[]> {
  const res = await env.DB.prepare(
    'SELECT * FROM care_checklist WHERE church_slug = ? ORDER BY visited ASC, created_at DESC LIMIT 60'
  )
    .bind(slug)
    .all<CareChecklistItem>();
  return res.results || [];
}

function getStudioRole(request: Request, church: ChurchRecord): 'pastor' | 'helper' | null {
  const pin = (request.headers.get('x-pastor-pin') || '').trim();
  const key = (request.headers.get('x-pastor-key') || '').trim();
  const helper = (request.headers.get('x-helper-key') || '').trim();
  if (pin && pin === church.pastor_pin) return 'pastor';
  if (key && church.magic_token && key === church.magic_token) return 'pastor';
  if (helper && church.helper_token && helper === church.helper_token) return 'helper';
  return null;
}

const VALID_SEASONS = new Set(['normal', 'easter', 'christmas', 'harvest', 'fasting', 'revival']);

function serializeChurchForClient(church: ChurchRecord) {
  return {
    slug: church.slug,
    short_code: church.short_code || 0,
    name: church.name,
    denomination: church.denomination,
    country: church.country,
    city: church.city,
    area: church.area,
    directions: church.directions,
    phone: church.phone,
    whatsapp: church.whatsapp,
    template: church.template,
    accent_color: church.accent_color,
    welcome_text: church.welcome_text,
    announcement: church.announcement,
    services: parseServices(church.services_json),
    mpesa_paybill: church.mpesa_paybill,
    mpesa_account: church.mpesa_account,
    livestream_url: church.livestream_url,
    show_giving: Boolean(church.show_giving),
    show_livestream: Boolean(church.show_livestream),
    show_candles: Boolean(church.show_candles),
    hero_photo_key: church.hero_photo_key,
    logo_photo_key: church.logo_photo_key,
    hero_focus: church.hero_focus || 'center',
    local_greeting: church.local_greeting || '',
    audio_title: church.audio_title || '',
    has_audio: Boolean(church.audio_mime),
    google_review_url: church.google_review_url || '',
    verse_text: church.verse_text || '',
    verse_ref: church.verse_ref || '',
    ministries: (() => {
      try {
        const parsed = JSON.parse(church.ministries_json || '[]');
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    })(),
    project_title: church.project_title || '',
    project_goal: Number(church.project_goal || 0),
    project_raised: Number(church.project_raised || 0),
    project_note: church.project_note || '',
    ...(() => {
      const g = resolveChurchGiving(church);
      return { currency_code: g.currencyCode, mobile_money_label: g.methodLabel };
    })(),
    church_season: church.church_season || 'normal',
    status: church.status,
    custom_domain: church.custom_domain
  };
}

async function handleFetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const clientIp = request.headers.get('cf-connecting-ip') || 'unknown';

    try {
      // 1a0. Serve crisp inline SVG favicon so /favicon.ico never 404s
      if (path === '/favicon.ico' && request.method === 'GET') {
        return new Response(
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" rx="4" fill="#141311"/><path d="M8 3v10M5 6h6" stroke="#d4a853" stroke-width="1.4"/></svg>',
          {
            headers: {
              'Content-Type': 'image/svg+xml; charset=utf-8',
              'Cache-Control': 'public, max-age=86400'
            }
          }
        );
      }

      // 1a0b. Redirect /data/leads/* cleanly to the canonical purified edge shards
      if (path.startsWith('/data/leads/') && request.method === 'GET') {
        const leadsBase = (
          sanitizeUrl(env.PATERNOSTER_URL || '') || 'https://paternoster.nicolaimoelgaard.workers.dev'
        ).replace(/\/+$/, '');
        const qs = url.search || '?v=441658';
        return Response.redirect(`${leadsBase}${path}${qs}`, 302);
      }

      // 1a. Serve Pastor Voice Encouragement clip (/audio/<slug>)
      const audioMatch = path.match(/^\/audio\/([a-z0-9-]+)$/);
      if (audioMatch && request.method === 'GET') {
        const slug = audioMatch[1];
        const row = await env.DB.prepare('SELECT audio_data, audio_mime FROM churches WHERE slug = ?')
          .bind(slug)
          .first<{ audio_data: string; audio_mime: string }>();
        if (!row || !row.audio_data) return new Response('Not found', { status: 404 });
        return new Response(base64ToBytes(row.audio_data), {
          headers: {
            'Content-Type': row.audio_mime || 'audio/webm',
            'Cache-Control': 'public, max-age=300'
          }
        });
      }

      // 1b. Serve compressed church photos from R2 or D1 fallback (/media/<key>)
      if (path.startsWith('/media/') && request.method === 'GET') {
        const key = decodeURIComponent(path.slice('/media/'.length));
        if (!key || key.includes('..')) return new Response('Bad key', { status: 400 });
        const fallbackType = key.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
        if (env.PHOTOS) {
          const obj = await env.PHOTOS.get(key);
          if (obj) {
            const headers = new Headers();
            obj.writeHttpMetadata(headers);
            headers.set('Cache-Control', 'public, max-age=31536000, immutable');
            if (!headers.has('Content-Type')) headers.set('Content-Type', fallbackType);
            return new Response(obj.body, { headers });
          }
        }
        const row = await env.DB.prepare('SELECT photo_data FROM church_photos WHERE r2_key = ?')
          .bind(key)
          .first<{ photo_data: string }>();
        if (!row || !row.photo_data) return new Response('Not found', { status: 404 });
        return new Response(base64ToBytes(row.photo_data), {
          headers: {
            'Content-Type': fallbackType,
            'Cache-Control': 'public, max-age=31536000, immutable'
          }
        });
      }

      // 2. Optional Custom Domain routing
      if (path === '/' && request.method === 'GET' && !url.hostname.endsWith('.workers.dev') && url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') {
        const byDomain = await getChurchByDomain(env, url.hostname.toLowerCase());
        if (byDomain) {
          const [photos, candles, notices, ourFather] = await Promise.all([
            getChurchPhotos(env, byDomain.slug),
            getChurchCandles(env, byDomain.slug),
            getChurchNotices(env, byDomain.slug),
            getOurFatherState(env, byDomain.slug, url)
          ]);
          const justLit = url.searchParams.get('lit') === '1';
          const allowPreview = isPreviewUrl(url);
          const locale = resolveLocaleFromUrl(url);
          const html = isLiteRequest(request, url)
            ? renderChurchLiteHtml(byDomain, url.origin, candles, justLit, notices, [], ourFather, locale, allowPreview)
            : renderChurchModernHtml(byDomain, photos, url.origin, candles, justLit, notices, [], [], [], ourFather, locale, allowPreview);
          return htmlResponse(html);
        }
      }

      // 3. Home Directory
      if (path === '/' && request.method === 'GET') {
        const churches = await listChurches(env, 24);
        return htmlResponse(renderDirectoryHomeHtml(churches, env.PATERNOSTER_URL));
      }

      // 3b. Short Nokia Keypad URL Redirect (/1, /2, /3 ...) -> /c/:slug
      const shortMatch = path.match(/^\/(\d{1,6})$/);
      if (shortMatch && request.method === 'GET') {
        const code = Number(shortMatch[1]);
        const church = await getChurchByShortCode(env, code);
        if (!church) return new Response('Church code not found', { status: 404 });
        const qs = new URLSearchParams();
        if (url.searchParams.get('lite') === '1') qs.set('lite', '1');
        const allowPreview = isPreviewUrl(url);
        const locale = resolveLocaleFromUrl(url);
        if (locale !== 'en') qs.set('lang', locale);
        if (allowPreview && locale !== 'en') qs.set('preview', '1');
        const suffix = qs.size > 0 ? `?${qs.toString()}` : '';
        return Response.redirect(`${url.origin}/c/${church.slug}${suffix}`, 302);
      }

      // 3c. Self-Serve Claim Page (/new + POST /api/claim)
      if (path === '/new' && request.method === 'GET') {
        return htmlResponse(renderClaimPageHtml(url.origin, url.searchParams, env.PATERNOSTER_URL));
      }

      if (path === '/api/claim' && request.method === 'POST') {
        if (isRateLimited(`claim:${clientIp}`, 5, 600_000)) {
          return jsonResponse({ error: 'Too many requests. Please wait a few minutes and try again.' }, 429);
        }
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        if (String(body.website_url || '').trim() !== '') {
          return jsonResponse({ error: 'Spam check failed' }, 400);
        }
        const name = String(body.name || '').trim().slice(0, 90);
        const city = String(body.city || '').trim().slice(0, 60);
        const rawCountry = String(body.country || 'Kenya').trim().slice(0, 60) || 'Kenya';
        if (!name || !city) {
          return jsonResponse({ error: 'Church name and city are required.' }, 400);
        }
        if (isExtremeRestrictedCountry(rawCountry)) {
          return jsonResponse(
            { error: 'Public self-serve listing is disabled in this region for congregation safety.' },
            400
          );
        }
        const normCountry = normalizeCountryInfo(rawCountry);
        const country = normCountry.country || rawCountry;
        const defaults = getCountryDefaults(country);
        const area = String(body.area || '').trim().slice(0, 120);
        const denomination = String(body.denomination || '').trim().slice(0, 60);
        const phone = String(body.phone || '').trim().slice(0, 40);
        const sundayTime = String(body.sunday_time || '').trim().slice(0, 50);
        const localGreeting = String(body.local_greeting || '').trim().slice(0, 40) || defaults.local_greeting;
        const tplRaw = String(body.template || 'warm-community') as TemplateId;
        const template: TemplateId = VALID_TEMPLATES.has(tplRaw) ? tplRaw : 'warm-community';

        let slug = slugifyLead(`${name}-${city}`) || slugifyChurch(name, city);
        const existingSlug = await getChurch(env, slug);
        if (existingSlug) {
          slug = `${slug.slice(0, 42)}-${crypto.randomUUID().slice(0, 4)}`;
        }
        const shortCode = await getNextShortCode(env);
        const pastorPin = generatePin();
        const magicToken = generateMagicToken();
        const servicesJson = sundayTime ? JSON.stringify([{ day: 'Sunday Service', time: sundayTime }]) : '[]';
        const welcomeText = `Welcome to ${name} in ${city}, ${country}. You and your family are warmly invited to worship with us.`;

        await env.DB.prepare(
          `INSERT INTO churches (
            slug, name, denomination, country, city, area, directions, phone, whatsapp,
            template, welcome_text, services_json, currency_code, mobile_money_label,
            show_giving, show_livestream, show_candles,
            local_greeting, status, pastor_pin, magic_token, short_code, outreach_stage, source_note
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 1, ?, 'live', ?, ?, ?, 'claimed', 'self-serve /new')`
        )
          .bind(
            slug,
            name,
            denomination,
            country,
            city,
            area,
            area,
            phone,
            phone,
            template,
            welcomeText,
            servicesJson,
            defaults.currency_code,
            defaults.mobile_money_label,
            localGreeting,
            pastorPin,
            magicToken,
            shortCode
          )
          .run();

        return jsonResponse(
          {
            ok: true,
            slug,
            short_code: shortCode,
            pastor_pin: pastorPin,
            magic_token: magicToken,
            currency_code: defaults.currency_code,
            mobile_money_label: defaults.mobile_money_label,
            local_greeting: localGreeting
          },
          201
        );
      }

      // 3d. Password-Protected Give-Away CRM (/admin)
      if (path === '/admin' && request.method === 'GET') {
        const expected = getExpectedAdminKey(env);
        const provided = getProvidedAdminKey(request, url);
        if (!provided) {
          return htmlResponse(renderAdminLoginHtml());
        }
        if (provided !== expected) {
          return htmlResponse(renderAdminLoginHtml('Incorrect Admin Key. Please try again.'), 401);
        }
        const [churches, referrals] = await Promise.all([listChurches(env), listReferrals(env)]);
        return htmlResponse(renderAdminCrmHtml(churches, referrals, url.origin, provided), 200, {
          'Set-Cookie': `oc_admin=${encodeURIComponent(provided)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`
        });
      }

      // 3e. Admin API: Update church outreach stage & notes
      const adminStageMatch = path.match(/^\/api\/admin\/church\/([a-z0-9-]+)\/stage$/);
      if (adminStageMatch && request.method === 'POST') {
        if (getProvidedAdminKey(request, url) !== getExpectedAdminKey(env)) {
          return jsonResponse({ error: 'Unauthorized' }, 401);
        }
        const slug = adminStageMatch[1];
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        const stageRaw = String(body.outreach_stage || 'ready').trim();
        const stage = VALID_STAGES.has(stageRaw) ? stageRaw : 'ready';
        const notes = String(body.outreach_notes || '').trim().slice(0, 300);
        const nextStatus = stage === 'claimed' || stage === 'live' ? 'live' : 'draft';

        await env.DB.prepare(
          "UPDATE churches SET outreach_stage = ?, outreach_notes = ?, status = ?, updated_at = datetime('now') WHERE slug = ?"
        )
          .bind(stage, notes, nextStatus, slug)
          .run();

        return jsonResponse({ ok: true, slug, outreach_stage: stage, status: nextStatus });
      }

      // 3e2. Admin API: Batch-import verified Dream-Case churches from this GitHub repo into D1
      if (path === '/api/admin/import-from-github' && request.method === 'POST') {
        if (getProvidedAdminKey(request, url) !== getExpectedAdminKey(env)) {
          return jsonResponse({ error: 'Unauthorized' }, 401);
        }
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        const file = String(body.file || 'data/seed-1000-churches.json').trim();
        if (!/^data\/[a-z0-9._-]+\.json$/i.test(file)) {
          return jsonResponse({ error: 'Invalid file path' }, 400);
        }
        const offset = Math.max(0, Number(body.offset || 0) || 0);
        const limit = Math.max(1, Math.min(250, Number(body.limit || 200) || 200));

        const ghUrl = `https://raw.githubusercontent.com/Nicolaimoelle/openchurch-africa/main/${file}`;
        const ghRes = await fetch(ghUrl, { headers: { 'User-Agent': 'OpenChurchAfrica/1.0' } });
        if (!ghRes.ok) {
          return jsonResponse({ error: `Failed to fetch ${file}: HTTP ${ghRes.status}` }, 502);
        }
        const allItems = (await ghRes.json()) as Array<Record<string, unknown>>;
        const slice = allItems.slice(offset, offset + limit);

        const stmtSql = `INSERT OR IGNORE INTO churches (
          slug, name, denomination, country, city, area, directions, phone, whatsapp,
          template, welcome_text, announcement, services_json, ministries_json,
          local_greeting, currency_code, mobile_money_label,
          verse_text, verse_ref, google_review_url,
          status, pastor_pin, magic_token, short_code, outreach_stage, source_note
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        const batch = slice.map((c) => {
          const itemCountry = String(c.country || 'Kenya').slice(0, 40);
          const itemGiving = resolveChurchGiving({
            slug: String(c.slug || '').slice(0, 60),
            name: String(c.name || '').slice(0, 100),
            city: String(c.city || '').slice(0, 50),
            country: itemCountry,
            currency_code: c.currency_code ? String(c.currency_code) : undefined,
            mobile_money_label: c.mobile_money_label ? String(c.mobile_money_label) : undefined,
            mpesa_paybill: '',
            mpesa_account: ''
          });
          return env.DB.prepare(stmtSql).bind(
            String(c.slug || '').slice(0, 60),
            String(c.name || '').slice(0, 100),
            String(c.denomination || 'Community Church').slice(0, 60),
            itemCountry,
            String(c.city || '').slice(0, 50),
            String(c.area || '').slice(0, 120),
            String(c.directions || '').slice(0, 300),
            String(c.phone || '').slice(0, 40),
            String(c.whatsapp || '').slice(0, 40),
            String(c.template || 'warm-community'),
            String(c.welcome_text || '').slice(0, 500),
            String(c.announcement || '').slice(0, 500),
            String(c.services_json || '[]'),
            String(c.ministries_json || '[]'),
            String(c.local_greeting || '').slice(0, 40),
            itemGiving.currencyCode.slice(0, 8),
            itemGiving.methodLabel.slice(0, 32),
            String(c.verse_text || '').slice(0, 320),
            String(c.verse_ref || '').slice(0, 60),
            String(c.google_review_url || '').slice(0, 300),
            resolveSafeImportStatus(String(c.country || 'Kenya'), c.status === 'live' ? 'live' : 'draft'),
            String(c.pastor_pin || '4821').slice(0, 8),
            String(c.magic_token || '').slice(0, 32),
            Number(c.short_code || 0),
            String(c.outreach_stage || 'ready'),
            String(c.source_note || '').slice(0, 120)
          );
        });

        if (batch.length > 0) {
          await env.DB.batch(batch);
        }
        const countRow = await env.DB.prepare('SELECT COUNT(*) as total FROM churches').first<{ total: number }>();
        return jsonResponse({
          ok: true,
          file,
          total_in_file: allItems.length,
          offset,
          processed: slice.length,
          total_in_db: Number(countRow?.total || 0)
        });
      }

      // 3f. Admin API: Convert a Fellow Pastor Referral into a live Church Website in 1 click
      const adminRefMatch = path.match(/^\/api\/admin\/referral\/([a-zA-Z0-9_-]+)\/create$/);
      if (adminRefMatch && request.method === 'POST') {
        if (getProvidedAdminKey(request, url) !== getExpectedAdminKey(env)) {
          return jsonResponse({ error: 'Unauthorized' }, 401);
        }
        const refId = adminRefMatch[1];
        const ref = await env.DB.prepare('SELECT * FROM pastor_referrals WHERE id = ?')
          .bind(refId)
          .first<PastorReferral>();
        if (!ref) return jsonResponse({ error: 'Referral not found' }, 404);

        let slug = slugifyChurch(ref.church_name, ref.city);
        const existingSlug = await getChurch(env, slug);
        if (existingSlug) {
          slug = `${slug.slice(0, 42)}-${crypto.randomUUID().slice(0, 4)}`;
        }
        const shortCode = await getNextShortCode(env);
        const pastorPin = generatePin();
        const magicToken = generateMagicToken();
        const servicesJson = JSON.stringify([{ day: 'Sunday Service', time: '9:30 AM' }]);
        const refCountry = ref.country || 'Kenya';
        const welcomeText = `Welcome to ${ref.church_name} in ${ref.city}, ${refCountry}. You and your family are warmly invited to worship with us.`;
        const refGiving = resolveChurchGiving({
          slug,
          name: ref.church_name,
          city: ref.city,
          country: refCountry,
          mpesa_paybill: '',
          mpesa_account: ''
        });

        await env.DB.prepare(
          `INSERT INTO churches (
            slug, name, country, city, phone, whatsapp, template, welcome_text, services_json,
            currency_code, mobile_money_label,
            show_giving, show_livestream, show_candles, status, pastor_pin, magic_token,
            short_code, outreach_stage, outreach_notes, source_note
          ) VALUES (?, ?, ?, ?, ?, ?, 'warm-community', ?, ?, ?, ?, 1, 0, 1, 'draft', ?, ?, ?, 'ready', ?, ?)`
        )
          .bind(
            slug,
            ref.church_name,
            refCountry,
            ref.city,
            ref.pastor_phone,
            ref.pastor_phone,
            welcomeText,
            servicesJson,
            refGiving.currencyCode,
            refGiving.methodLabel,
            pastorPin,
            magicToken,
            shortCode,
            ref.notes || '',
            `referral from ${ref.referred_by_slug || 'pastor'}`
          )
          .run();

        await env.DB.prepare('DELETE FROM pastor_referrals WHERE id = ?').bind(refId).run();
        return jsonResponse({ ok: true, slug, short_code: shortCode, pastor_pin: pastorPin, magic_token: magicToken }, 201);
      }

      // 4. Pray the Our Father: count one "Amen" per tap (JSON for smartphones, 303 redirect for Old Nokia 0-JS)
      const ourFatherMatch = path.match(/^\/c\/([a-z0-9-]+)\/our-father$/);
      if (ourFatherMatch && request.method === 'POST') {
        const slug = ourFatherMatch[1];
        const wantsJson = (request.headers.get('accept') || '').includes('application/json');
        const allowPreview = isPreviewUrl(url);
        const locale = resolveLocaleFromUrl(url);
        const liteSuffix = `${url.searchParams.get('lite') === '1' ? '&lite=1' : ''}${locale !== 'en' ? `&lang=${encodeURIComponent(locale)}` : ''}${allowPreview && locale !== 'en' ? '&preview=1' : ''}`;
        if (isRateLimited(`ourfather:${slug}:${clientIp}`, 10, 60_000)) {
          if (!wantsJson) return Response.redirect(`${url.origin}/c/${slug}?prayed=1${liteSuffix}#our-father`, 303);
          return jsonResponse({ error: 'Thank you. Please wait a moment before saying Amen again.' }, 429);
        }
        const church = await getChurch(env, slug);
        if (!church) return new Response('Not found', { status: 404 });
        await env.DB.prepare(
          "INSERT INTO our_father_prayers (church_slug, day, count) VALUES (?, date('now'), 1) ON CONFLICT(church_slug, day) DO UPDATE SET count = count + 1"
        )
          .bind(slug)
          .run();
        if (wantsJson) {
          const total = await getOurFatherTotal(env, slug);
          return jsonResponse({
            ok: true,
            total,
            label: formatPrayedCount(total, locale, allowPreview ? { allowPreview: true } : undefined)
          });
        }
        return Response.redirect(`${url.origin}/c/${slug}?prayed=1${liteSuffix}#our-father`, 303);
      }

      // 4a. Light a Free Prayer Candle (JSON for smooth smartphone lighting, 303 redirect for Old Nokia 0-JS)
      const candlePostMatch = path.match(/^\/c\/([a-z0-9-]+)\/candle$/);
      if (candlePostMatch && request.method === 'POST') {
        const slug = candlePostMatch[1];
        if (isRateLimited(`candle:${slug}:${clientIp}`, 10, 60_000)) {
          return jsonResponse({ error: 'Please wait a moment before lighting another candle.' }, 429);
        }
        const church = await getChurch(env, slug);
        if (!church || !church.show_candles) return new Response('Not found', { status: 404 });

        const form = await request.formData();
        const firstName = String(form.get('first_name') || '').trim().slice(0, 40) || 'Anonymous';
        const intention = String(form.get('intention') || '').trim().slice(0, 120);
        const id = crypto.randomUUID().replace(/-/g, '').slice(0, 16);

        await env.DB.prepare(
          'INSERT INTO prayer_candles (id, church_slug, first_name, intention, amen_count) VALUES (?, ?, ?, ?, 0)'
        )
          .bind(id, slug, firstName, intention)
          .run();

        if ((request.headers.get('accept') || '').includes('application/json')) {
          const countRow = await env.DB.prepare('SELECT COUNT(*) as total FROM prayer_candles WHERE church_slug = ?')
            .bind(slug)
            .first<{ total: number }>();
          return jsonResponse({
            ok: true,
            total: countRow?.total || 1,
            candle: { id, first_name: firstName, intention, amen_count: 0 }
          });
        }

        const liteSuffix = url.searchParams.get('lite') === '1' ? '&lite=1' : '';
        return Response.redirect(`${url.origin}/c/${slug}?lit=1${liteSuffix}#prayer-candle`, 303);
      }

      // 4b. Tap "Amen" on a Prayer Candle (works inline on smartphones AND 0-JS on Old Nokias)
      const amenMatch = path.match(/^\/c\/([a-z0-9-]+)\/candle\/([a-zA-Z0-9_-]+)\/amen$/);
      if (amenMatch && request.method === 'POST') {
        const [, slug, candleId] = amenMatch;
        if (isRateLimited(`amen:${candleId}:${clientIp}`, 5, 60_000)) {
          return jsonResponse({ error: 'Already prayed Amen' }, 429);
        }
        await env.DB.prepare('UPDATE prayer_candles SET amen_count = amen_count + 1 WHERE id = ? AND church_slug = ?')
          .bind(candleId, slug)
          .run();
        const updated = await env.DB.prepare('SELECT amen_count FROM prayer_candles WHERE id = ? AND church_slug = ?')
          .bind(candleId, slug)
          .first<{ amen_count: number }>();

        if ((request.headers.get('accept') || '').includes('application/json')) {
          return jsonResponse({ ok: true, amen_count: updated?.amen_count || 1 });
        }
        const liteSuffix = url.searchParams.get('lite') === '1' ? '?lite=1' : '';
        return Response.redirect(`${url.origin}/c/${slug}${liteSuffix}#prayer-candle`, 303);
      }

      // 4b1. Installable PWA Web App Manifests for Church Site & Pastor App
      const manifestMatch = path.match(/^\/(c|manage)\/([a-z0-9-]+)\/manifest\.webmanifest$/);
      if (manifestMatch && request.method === 'GET') {
        const [, scopeKind, slug] = manifestMatch;
        const church = await getChurch(env, slug);
        if (!church) return new Response('Not found', { status: 404 });
        const isPastorApp = scopeKind === 'manage';
        const shortName = isPastorApp
          ? `${church.name.slice(0, 14)} Pastor`
          : church.name.slice(0, 18);
        const manifest = {
          name: isPastorApp ? `${church.name} — Pastor App` : church.name,
          short_name: shortName,
          description: isPastorApp
            ? `Update ${church.name} website by voice and photos.`
            : `${church.name} — ${church.city}, ${church.country}`,
          start_url: isPastorApp ? `/manage/${slug}` : `/c/${slug}`,
          scope: isPastorApp ? `/manage/${slug}` : `/c/${slug}`,
          display: 'standalone',
          background_color: '#f8f7f4',
          theme_color: isPastorApp ? '#0d0d0d' : church.accent_color || '#8c6d32',
          icons: [
            {
              src: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><rect width="192" height="192" rx="40" fill="#0d0d0d"/><path d="M96 34v124M56 76h80" stroke="#c8a96e" stroke-width="16" stroke-linecap="round"/></svg>')}`,
              sizes: '192x192',
              type: 'image/svg+xml'
            }
          ]
        };
        return new Response(JSON.stringify(manifest), {
          headers: {
            'Content-Type': 'application/manifest+json; charset=utf-8',
            'Cache-Control': 'public, max-age=3600'
          }
        });
      }

      // 4b2. Plan Your Sunday Visit (POST /c/:slug/visit)
      const visitMatch = path.match(/^\/c\/([a-z0-9-]+)\/visit$/);
      if (visitMatch && request.method === 'POST') {
        const slug = visitMatch[1];
        if (isRateLimited(`visit:${slug}:${clientIp}`, 5, 60_000)) {
          return jsonResponse({ error: 'Please wait a moment before submitting again.' }, 429);
        }
        const church = await getChurch(env, slug);
        if (!church) return new Response('Not found', { status: 404 });
        const form = await request.formData();
        const visitorName = String(form.get('visitor_name') || '').trim().slice(0, 60);
        if (!visitorName) return jsonResponse({ error: 'Name is required' }, 400);
        const visitorPhone = String(form.get('visitor_phone') || form.get('phone') || '').trim().slice(0, 40);
        const visitDate = String(form.get('visit_date') || 'This Sunday').trim().slice(0, 40);
        const partySize = Math.max(1, Math.min(20, Number(form.get('party_size') || form.get('guests_count') || 1) || 1));
        const notes = String(form.get('notes') || form.get('note') || '').trim().slice(0, 200);
        const id = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
        await env.DB.prepare(
          'INSERT INTO church_visits (id, church_slug, visitor_name, visitor_phone, visit_date, party_size, notes) VALUES (?, ?, ?, ?, ?, ?, ?)'
        )
          .bind(id, slug, visitorName, visitorPhone, visitDate, partySize, notes)
          .run();
        if ((request.headers.get('accept') || '').includes('application/json')) {
          return jsonResponse({ ok: true, id }, 201);
        }
        return Response.redirect(`${url.origin}/c/${slug}#visit`, 303);
      }

      // 4b3. Private Message to Pastor (POST /c/:slug/care)
      const careMatch = path.match(/^\/c\/([a-z0-9-]+)\/care$/);
      if (careMatch && request.method === 'POST') {
        const slug = careMatch[1];
        if (isRateLimited(`care:${slug}:${clientIp}`, 5, 60_000)) {
          return jsonResponse({ error: 'Please wait a moment before sending another message.' }, 429);
        }
        const church = await getChurch(env, slug);
        if (!church) return new Response('Not found', { status: 404 });
        const form = await request.formData();
        const senderName = String(form.get('sender_name') || '').trim().slice(0, 60);
        const message = String(form.get('message') || '').trim().slice(0, 500);
        if (!senderName || !message) return jsonResponse({ error: 'Name and message are required' }, 400);
        const senderPhone = String(form.get('sender_phone') || form.get('phone') || '').trim().slice(0, 40);
        const topic = String(form.get('topic') || 'Prayer & Counseling').trim().slice(0, 60);
        const id = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
        await env.DB.prepare(
          'INSERT INTO pastor_messages (id, church_slug, sender_name, sender_phone, topic, message) VALUES (?, ?, ?, ?, ?, ?)'
        )
          .bind(id, slug, senderName, senderPhone, topic, message)
          .run();
        if ((request.headers.get('accept') || '').includes('application/json')) {
          return jsonResponse({ ok: true, id }, 201);
        }
        return Response.redirect(`${url.origin}/c/${slug}#pastor-care`, 303);
      }

      // 4b4. Share Praise Testimony (POST /c/:slug/testimony) & Praise God counter
      const testimonyMatch = path.match(/^\/c\/([a-z0-9-]+)\/testimony$/);
      if (testimonyMatch && request.method === 'POST') {
        const slug = testimonyMatch[1];
        if (isRateLimited(`testimony:${slug}:${clientIp}`, 5, 60_000)) {
          return jsonResponse({ error: 'Please wait a moment.' }, 429);
        }
        const church = await getChurch(env, slug);
        if (!church) return new Response('Not found', { status: 404 });
        const form = await request.formData();
        const authorName = String(form.get('author_name') || '').trim().slice(0, 50) || 'Church Member';
        const bodyText = String(form.get('body') || '').trim().slice(0, 220);
        if (!bodyText) return jsonResponse({ error: 'Testimony text is required' }, 400);
        const id = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
        await env.DB.prepare(
          'INSERT INTO church_testimonies (id, church_slug, author_name, body, praise_count) VALUES (?, ?, ?, ?, 0)'
        )
          .bind(id, slug, authorName, bodyText)
          .run();
        if ((request.headers.get('accept') || '').includes('application/json')) {
          return jsonResponse({ ok: true, testimony: { id, author_name: authorName, body: bodyText, praise_count: 0 } }, 201);
        }
        return Response.redirect(`${url.origin}/c/${slug}#testimonies`, 303);
      }

      const praiseMatch = path.match(/^\/c\/([a-z0-9-]+)\/testimony\/([a-zA-Z0-9_-]+)\/praise$/);
      if (praiseMatch && request.method === 'POST') {
        const [, slug, tId] = praiseMatch;
        if (isRateLimited(`praise:${tId}:${clientIp}`, 5, 60_000)) {
          return jsonResponse({ error: 'Already praised' }, 429);
        }
        await env.DB.prepare('UPDATE church_testimonies SET praise_count = praise_count + 1 WHERE id = ? AND church_slug = ?')
          .bind(tId, slug)
          .run();
        const row = await env.DB.prepare('SELECT praise_count FROM church_testimonies WHERE id = ? AND church_slug = ?')
          .bind(tId, slug)
          .first<{ praise_count: number }>();
        if ((request.headers.get('accept') || '').includes('application/json')) {
          return jsonResponse({ ok: true, praise_count: row?.praise_count || 1 });
        }
        return Response.redirect(`${url.origin}/c/${slug}#testimonies`, 303);
      }

      // 4b5. National Church Council & Bishop Partner Portal (/partners & POST /api/partners)
      if (path === '/partners' && request.method === 'GET') {
        const countRow = await env.DB.prepare('SELECT COUNT(*) as total FROM churches').first<{ total: number }>();
        return htmlResponse(renderPartnerPortalHtml(Number(countRow?.total || 0), url.origin));
      }
      if (path === '/api/partners' && request.method === 'POST') {
        if (isRateLimited(`partners:${clientIp}`, 10, 60_000)) {
          return jsonResponse({ error: 'Too many requests' }, 429);
        }
        const b = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        const councilName = String(b.council_name || '').trim().slice(0, 120);
        const contactName = String(b.contact_name || '').trim().slice(0, 80);
        if (!councilName || !contactName) return jsonResponse({ error: 'Council and contact name are required' }, 400);
        const id = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
        await env.DB.prepare(
          'INSERT INTO council_partners (id, council_name, contact_name, role_title, country, email, phone, church_count, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        )
          .bind(
            id,
            councilName,
            contactName,
            String(b.role_title || '').slice(0, 80),
            String(b.country || '').slice(0, 50),
            String(b.email || '').slice(0, 100),
            String(b.phone || '').slice(0, 40),
            Math.max(1, Math.min(50000, Math.round(Number(b.church_count || 10)))),
            String(b.notes || '').slice(0, 600)
          )
          .run();
        return jsonResponse({ ok: true, id }, 201);
      }

      // 4b6. Zero-Internet USSD Shortcode Webhook (POST /api/ussd)
      if (path === '/api/ussd' && request.method === 'POST') {
        return handleUssdWebhook(request, env);
      }

      // 4b7. Public Event / Youth Camp RSVP (POST /c/:slug/rsvp)
      const rsvpMatch = path.match(/^\/c\/([a-z0-9-]+)\/rsvp$/);
      if (rsvpMatch && request.method === 'POST') {
        const slug = rsvpMatch[1];
        if (isRateLimited(`rsvp:${slug}:${clientIp}`, 8, 60_000)) return jsonResponse({ error: 'Too many requests' }, 429);
        const church = await getChurch(env, slug);
        if (!church) return jsonResponse({ error: 'Church not found' }, 404);
        const b = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        const attendeeName = String(b.attendee_name || '').trim().slice(0, 80);
        const eventTitle = String(b.event_title || 'Church Event').trim().slice(0, 90);
        if (!attendeeName) return jsonResponse({ error: 'Name is required' }, 400);
        const id = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
        await env.DB.prepare(
          'INSERT INTO church_rsvps (id, church_slug, event_title, attendee_name, attendee_phone, party_size, notes) VALUES (?, ?, ?, ?, ?, ?, ?)'
        )
          .bind(
            id,
            slug,
            eventTitle,
            attendeeName,
            String(b.attendee_phone || '').slice(0, 40),
            Math.max(1, Math.min(30, Math.round(Number(b.party_size || 1)))),
            String(b.notes || '').slice(0, 200)
          )
          .run();
        return jsonResponse({ ok: true, id }, 201);
      }

      // 4b8. Printable A4 Church Certificates, Funeral Programs, Guides & Treasury Reports
      const docMatch = path.match(/^\/manage\/([a-z0-9-]+)\/doc\/(baptism|dedication|membership|appreciation|funeral|guides|treasury-report)$/);
      if (docMatch && request.method === 'GET') {
        const [, slug, docType] = docMatch;
        const church = await getChurch(env, slug);
        if (!church) return new Response('Church not found', { status: 404 });
        let treasurySummary:
          | {
              month: string;
              totalIncome: number;
              totalExpense: number;
              balance: number;
              rows: Array<{ entry_type: string; category: string; channel: string; amount: number; entry_date: string; note: string }>;
            }
          | undefined;
        if (docType === 'treasury-report') {
          const rowsRes = await env.DB.prepare(
            'SELECT entry_type, category, channel, amount, entry_date, note FROM church_ledger WHERE church_slug = ? ORDER BY entry_date DESC, created_at DESC LIMIT 120'
          )
            .bind(slug)
            .all<{ entry_type: string; category: string; channel: string; amount: number; entry_date: string; note: string }>();
          const rows = rowsRes.results || [];
          const totalIncome = rows.filter((r) => r.entry_type !== 'expense').reduce((s, r) => s + Number(r.amount || 0), 0);
          const totalExpense = rows.filter((r) => r.entry_type === 'expense').reduce((s, r) => s + Number(r.amount || 0), 0);
          treasurySummary = {
            month: new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
            totalIncome,
            totalExpense,
            balance: totalIncome - totalExpense,
            rows
          };
        }
        return htmlResponse(renderChurchDocumentHtml(church, docType as ChurchDocType, url.searchParams, treasurySummary));
      }

      // 4b9. Full Church OS API & 1-Click Full Backup Export (/api/church/:slug/export or /api/church/:slug/os/:module)
      const osApiMatch = path.match(/^\/api\/church\/([a-z0-9-]+)\/(?:(export)|os\/([a-z-]+)(?:\/([a-zA-Z0-9_-]+))?)$/);
      if (osApiMatch) {
        const [, slug, exportFlag, modName, itemId] = osApiMatch;
        const church = await getChurch(env, slug);
        if (!church) return jsonResponse({ error: 'Church not found' }, 404);
        const role = getStudioRole(request, church);
        if (!role) return jsonResponse({ error: 'Invalid Pastor PIN, Magic Key, or Staff Helper Key' }, 401);
        return handleChurchOsApi(request, env, church, role, exportFlag ? 'export' : modName, itemId);
      }

      // 4b10. AI Dream-Case Church Builder (POST /api/church/:slug/dream-build — Pastor/Staff App only)
      const dreamMatch = path.match(/^\/api\/church\/([a-z0-9-]+)\/dream-build$/);
      if (dreamMatch && request.method === 'POST') {
        const slug = dreamMatch[1];
        const church = await getChurch(env, slug);
        if (!church) return jsonResponse({ error: 'Church not found' }, 404);
        const role = getStudioRole(request, church);
        if (!role) return jsonResponse({ error: 'Invalid Pastor PIN, Magic Key, or Staff Helper Key' }, 401);
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        const mode = body.mode === 'apply' ? 'apply' : 'preview';
        if (mode === 'apply' && body.plan && typeof body.plan === 'object') {
          const cleanPlan = sanitizeDreamPlan(body.plan as Record<string, unknown>, Boolean((body.plan as Record<string, unknown>).used_ai));
          const result = await applyDreamPlan(env, church, cleanPlan);
          return jsonResponse({ ok: true, applied: result.applied, church: result.church });
        }
        const dreamText = String(body.dreamText || '').trim();
        if (!dreamText) return jsonResponse({ error: 'Please write your dream-case scenario first.' }, 400);
        const plan = await generateDreamPlan(env, church, dreamText);
        if (mode === 'apply') {
          const result = await applyDreamPlan(env, church, plan);
          return jsonResponse({ ok: true, plan, applied: result.applied, church: result.church });
        }
        return jsonResponse({ ok: true, plan });
      }

      // 4c. Public Church Routes: /c/:slug, /c/:slug/notices, /c/:slug/poster, /c/:slug/resources, /c/:slug/calendar.ics, /c/:slug/contact.vcf, /c/:slug/download.html, /c/:slug/qr.svg, /c/:slug/giving-qr.svg
      const churchMatch = path.match(
        /^\/c\/([a-z0-9-]+)(?:\/(notices|poster|resources|calendar\.ics|contact\.vcf|download\.html|qr\.svg|giving-qr\.svg))?$/
      );
      if (churchMatch && request.method === 'GET') {
        const [, slug, sub] = churchMatch;
        const church = await getChurch(env, slug);
        if (!church) return new Response('Church not found', { status: 404 });

        if (sub === 'qr.svg') {
          const shareTarget = church.custom_domain
            ? `https://${church.custom_domain}`
            : `${url.origin}/c/${church.slug}`;
          return new Response(renderQrSvg(shareTarget), {
            headers: {
              'Content-Type': 'image/svg+xml; charset=utf-8',
              'Cache-Control': 'public, max-age=3600'
            }
          });
        }

        if (sub === 'giving-qr.svg') {
          return new Response(renderQrSvg(buildGivingQrPayload(church, url.origin)), {
            headers: {
              'Content-Type': 'image/svg+xml; charset=utf-8',
              'Cache-Control': 'public, max-age=3600'
            }
          });
        }

        if (sub === 'resources') {
          const hymnsRes = await env.DB.prepare('SELECT title, language, lyrics FROM church_hymns WHERE church_slug = ? ORDER BY title ASC LIMIT 50')
            .bind(slug)
            .all<{ title: string; language: string; lyrics: string }>();
          return htmlResponse(renderMinistryLibraryHtml(church, hymnsRes.results || []));
        }

        if (sub === 'notices') {
          const notices = await getChurchNotices(env, slug);
          return htmlResponse(renderChurchNoticesHtml(church, notices, isLiteRequest(request, url)));
        }
        if (sub === 'poster') {
          const notices = await getChurchNotices(env, slug);
          const safeChurch = isProtectedLocationHidden(church)
            ? { ...church, area: '', directions: '', phone: '', whatsapp: '' }
            : church;
          return htmlResponse(renderChurchPosterHtml(safeChurch, `${url.origin}/c/${church.slug}`, notices));
        }
        if (sub === 'calendar.ics') {
          const notices = await getChurchNotices(env, slug);
          const safeChurch = isProtectedLocationHidden(church)
            ? { ...church, area: '', directions: '', phone: '', whatsapp: '' }
            : church;
          return new Response(buildSundayIcs(safeChurch, notices), {
            headers: {
              'Content-Type': 'text/calendar; charset=utf-8',
              'Content-Disposition': `attachment; filename="${church.slug}-calendar.ics"`
            }
          });
        }
        if (sub === 'contact.vcf') {
          if (isProtectedLocationHidden(church)) {
            return new Response('Not found', { status: 404 });
          }
          return new Response(buildChurchVCard(church, url.origin), {
            headers: {
              'Content-Type': 'text/vcard; charset=utf-8',
              'Content-Disposition': `attachment; filename="${church.slug}.vcf"`
            }
          });
        }

        const [photos, candles, notices, sermons, testimonies, blocksRes, ourFather] = await Promise.all([
          getChurchPhotos(env, slug),
          getChurchCandles(env, slug),
          getChurchNotices(env, slug),
          getChurchSermons(env, slug),
          getChurchTestimonies(env, slug),
          env.DB.prepare('SELECT title, badge, body FROM church_custom_blocks WHERE church_slug = ? ORDER BY sort_order ASC, created_at DESC LIMIT 8')
            .bind(slug)
            .all<{ title: string; badge: string; body: string }>()
            .catch(() => ({ results: [] as Array<{ title: string; badge: string; body: string }> })),
          getOurFatherState(env, slug, url)
        ]);
        const customBlocks = blocksRes.results || [];
        const justLit = url.searchParams.get('lit') === '1';
        const allowPreview = isPreviewUrl(url);
        const locale = resolveLocaleFromUrl(url);

        if (sub === 'download.html') {
          const rawHtml = renderChurchModernHtml(
            church,
            photos,
            url.origin,
            candles,
            false,
            notices,
            sermons,
            testimonies,
            customBlocks,
            ourFather,
            locale,
            allowPreview
          );
          return new Response(buildStandaloneChurchHtml(rawHtml, url.origin), {
            status: 200,
            headers: {
              'Content-Type': 'text/html; charset=utf-8',
              'Content-Disposition': `attachment; filename="${church.slug}-website.html"`
            }
          });
        }

        const html = isLiteRequest(request, url)
          ? renderChurchLiteHtml(church, `${url.origin}/c/${church.slug}`, candles, justLit, notices, customBlocks, ourFather, locale, allowPreview)
          : renderChurchModernHtml(church, photos, url.origin, candles, justLit, notices, sermons, testimonies, customBlocks, ourFather, locale, allowPreview);
        return htmlResponse(html);
      }

      // 5. Pastor & Staff App: /manage/:slug (supports ?key=<magic_token> or ?helper=<helper_token>)
      const manageMatch = path.match(/^\/manage\/([a-z0-9-]+)$/);
      if (manageMatch && request.method === 'GET') {
        const slug = manageMatch[1];
        const church = await getChurch(env, slug);
        if (!church) return new Response('Church not found', { status: 404 });

        // Lazily provision a delegated Staff/Secretary Helper token if missing
        if (!church.helper_token) {
          const newHelper = crypto.randomUUID().replace(/-/g, '').slice(0, 18);
          await env.DB.prepare('UPDATE churches SET helper_token = ? WHERE slug = ?').bind(newHelper, slug).run();
          church.helper_token = newHelper;
        }

        const magicKey = (url.searchParams.get('key') || '').trim();
        const helperKey = (url.searchParams.get('helper') || '').trim();
        const isHelperSession = Boolean(helperKey && church.helper_token && helperKey === church.helper_token);

        const [photos, notices, candles, sermons, testimonies, visits, careMessages, careChecklist] = await Promise.all([
          getChurchPhotos(env, slug),
          getChurchNotices(env, slug),
          getChurchCandles(env, slug),
          getChurchSermons(env, slug),
          getChurchTestimonies(env, slug),
          getChurchVisits(env, slug),
          isHelperSession ? Promise.resolve([]) : getPastorMessages(env, slug),
          isHelperSession ? Promise.resolve([]) : getCareChecklist(env, slug)
        ]);
        return htmlResponse(
          renderPastorStudioHtml(
            church,
            photos,
            url.origin,
            notices,
            candles,
            magicKey,
            sermons,
            testimonies,
            visits,
            careMessages,
            careChecklist,
            isHelperSession ? helperKey : ''
          )
        );
      }

      // 6. API: Fellow Pastor Referrals (public intake, rate-limited)
      if (path === '/api/referrals' && request.method === 'POST') {
        if (isRateLimited(`referral:${clientIp}`, 10, 60_000)) {
          return jsonResponse({ error: 'Too many requests' }, 429);
        }
        const body = (await request.json()) as Record<string, string>;
        const churchName = String(body.church_name || '').trim().slice(0, 120);
        const city = String(body.city || '').trim().slice(0, 80);
        const country = String(body.country || 'Kenya').trim().slice(0, 80);
        const pastorPhone = String(body.pastor_phone || '').trim().slice(0, 40);
        const referredBy = String(body.referred_by_slug || '').trim().slice(0, 80);
        if (!churchName || !city || !pastorPhone) {
          return jsonResponse({ error: 'church_name, city, and pastor_phone are required' }, 400);
        }
        const id = crypto.randomUUID();
        await env.DB.prepare(
          'INSERT INTO pastor_referrals (id, referred_by_slug, church_name, city, country, pastor_phone) VALUES (?, ?, ?, ?, ?, ?)'
        )
          .bind(id, referredBy, churchName, city, country, pastorPhone)
          .run();
        return jsonResponse({ ok: true, id }, 201);
      }

      // 7. API: Church Pastor & Staff App endpoints (PIN, Magic Key, or Staff Helper Key protected)
      const apiMatch = path.match(
        /^\/api\/church\/([a-z0-9-]+)\/(verify-pin|approve|update|photos|notices|candles|transcribe|audio|sermons|testimonies|visits|care|care-list|helper-token)(?:\/([a-zA-Z0-9_-]+))?$/
      );
      if (apiMatch) {
        const [, slug, action, itemId] = apiMatch;
        const church = await getChurch(env, slug);
        if (!church) return jsonResponse({ error: 'Church not found' }, 404);
        const role = getStudioRole(request, church);
        if (!role) return jsonResponse({ error: 'Invalid Pastor PIN, Magic Key, or Staff Helper Key' }, 401);

        // Strictly Pastor-only actions: private care inbox, hospital/bereavement care checklist, helper-token rotation
        if (role === 'helper' && (action === 'care' || action === 'care-list' || action === 'helper-token')) {
          return jsonResponse({ error: 'This pastoral care tool is strictly Pastor-only.' }, 403);
        }

        if (action === 'helper-token' && request.method === 'POST') {
          const nextToken = crypto.randomUUID().replace(/-/g, '').slice(0, 18);
          await env.DB.prepare("UPDATE churches SET helper_token = ?, updated_at = datetime('now') WHERE slug = ?")
            .bind(nextToken, slug)
            .run();
          return jsonResponse({ ok: true, helper_token: nextToken });
        }

        if (action === 'care-list' && request.method === 'POST') {
          const body = (await request.json()) as Record<string, string>;
          const memberName = String(body.member_name || '').trim().slice(0, 80);
          if (!memberName) return jsonResponse({ error: 'Member name is required' }, 400);
          const memberPhone = String(body.member_phone || '').trim().slice(0, 40);
          const category = String(body.category || 'Hospital Visit').trim().slice(0, 50);
          const notes = String(body.notes || '').trim().slice(0, 260);
          const id = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
          await env.DB.prepare(
            'INSERT INTO care_checklist (id, church_slug, member_name, member_phone, category, notes, visited) VALUES (?, ?, ?, ?, ?, ?, 0)'
          )
            .bind(id, slug, memberName, memberPhone, category, notes)
            .run();
          const careChecklist = await getCareChecklist(env, slug);
          return jsonResponse({ ok: true, id, careChecklist }, 201);
        }

        if (action === 'care-list' && request.method === 'PATCH' && itemId) {
          await env.DB.prepare(
            'UPDATE care_checklist SET visited = CASE WHEN visited = 1 THEN 0 ELSE 1 END WHERE id = ? AND church_slug = ?'
          )
            .bind(itemId, slug)
            .run();
          const careChecklist = await getCareChecklist(env, slug);
          return jsonResponse({ ok: true, careChecklist });
        }

        if (action === 'care-list' && request.method === 'DELETE' && itemId) {
          await env.DB.prepare('DELETE FROM care_checklist WHERE id = ? AND church_slug = ?')
            .bind(itemId, slug)
            .run();
          const careChecklist = await getCareChecklist(env, slug);
          return jsonResponse({ ok: true, careChecklist });
        }

        if (action === 'verify-pin' && request.method === 'POST') {
          return jsonResponse({ ok: true, role });
        }

        if (action === 'approve' && request.method === 'POST') {
          await env.DB.prepare("UPDATE churches SET status = 'live', updated_at = datetime('now') WHERE slug = ?")
            .bind(slug)
            .run();
          console.log(JSON.stringify({ event: 'church_approved', slug }));
          return jsonResponse({ ok: true, status: 'live' });
        }

        if (action === 'transcribe' && request.method === 'POST') {
          if (!env.AI) return jsonResponse({ error: 'Cloudflare Workers AI is not enabled on this deployment.' }, 503);
          const form = await request.formData();
          const audioFile = form.get('audio');
          if (!(audioFile instanceof File)) return jsonResponse({ error: 'Audio clip is required' }, 400);
          if (audioFile.size > 2 * 1024 * 1024) return jsonResponse({ error: 'Voice clip must be under 2 MB' }, 400);
          const audioBytes = new Uint8Array(await audioFile.arrayBuffer());
          const aiRes = await env.AI.run('@cf/openai/whisper', { audio: Array.from(audioBytes) });
          const text = String(aiRes?.text || '').trim();
          return jsonResponse({ ok: true, text });
        }

        if (action === 'audio' && request.method === 'POST') {
          const form = await request.formData();
          const audioFile = form.get('audio');
          const title = String(form.get('title') || 'Weekly Word from the Pastor').trim().slice(0, 80);
          if (!(audioFile instanceof File)) return jsonResponse({ error: 'Audio file is required' }, 400);
          if (audioFile.size > 650 * 1024) {
            return jsonResponse({ error: 'Keep voice encouragement under 650 KB (~1-2 minutes) for 3G phones.' }, 400);
          }
          const b64 = bytesToBase64(new Uint8Array(await audioFile.arrayBuffer()));
          const mime = audioFile.type || 'audio/webm';
          await env.DB.prepare(
            "UPDATE churches SET audio_data = ?, audio_mime = ?, audio_title = ?, updated_at = datetime('now') WHERE slug = ?"
          )
            .bind(b64, mime, title, slug)
            .run();
          return jsonResponse({ ok: true, audio_title: title, has_audio: true });
        }

        if (action === 'audio' && request.method === 'DELETE') {
          await env.DB.prepare(
            "UPDATE churches SET audio_data = '', audio_mime = '', audio_title = '', updated_at = datetime('now') WHERE slug = ?"
          )
            .bind(slug)
            .run();
          return jsonResponse({ ok: true, has_audio: false });
        }

        if (action === 'notices' && request.method === 'POST') {
          const body = (await request.json()) as Record<string, string>;
          const title = String(body.title || '').trim().slice(0, 90);
          const eventDate = String(body.event_date || '').trim().slice(0, 40);
          const monthLabel = String(body.month_label || '').trim().slice(0, 30);
          const noticeBody = String(body.body || '').trim().slice(0, 300);
          if (!title) return jsonResponse({ error: 'Notice title is required' }, 400);

          const id = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
          await env.DB.prepare(
            'INSERT INTO church_notices (id, church_slug, month_label, title, body, event_date, pinned) VALUES (?, ?, ?, ?, ?, ?, 1)'
          )
            .bind(id, slug, monthLabel, title, noticeBody, eventDate)
            .run();
          await env.DB.prepare("UPDATE churches SET updated_at = datetime('now') WHERE slug = ?").bind(slug).run();

          const notices = await getChurchNotices(env, slug);
          return jsonResponse({
            ok: true,
            id,
            notices,
            monthlySmsParts: buildMonthlySmsBroadcast(church, notices)
          }, 201);
        }

        if (action === 'notices' && request.method === 'DELETE' && itemId) {
          await env.DB.prepare('DELETE FROM church_notices WHERE id = ? AND church_slug = ?')
            .bind(itemId, slug)
            .run();
          const notices = await getChurchNotices(env, slug);
          return jsonResponse({
            ok: true,
            notices,
            monthlySmsParts: buildMonthlySmsBroadcast(church, notices)
          });
        }

        if (action === 'candles' && request.method === 'DELETE' && itemId) {
          await env.DB.prepare('DELETE FROM prayer_candles WHERE id = ? AND church_slug = ?')
            .bind(itemId, slug)
            .run();
          const candles = await getChurchCandles(env, slug);
          return jsonResponse({ ok: true, candles });
        }

        if (action === 'sermons' && request.method === 'POST') {
          const body = (await request.json()) as Record<string, string>;
          const title = String(body.title || '').trim().slice(0, 90);
          if (!title) return jsonResponse({ error: 'Sermon title is required' }, 400);
          const speaker = String(body.speaker || '').trim().slice(0, 60);
          const scripture = String(body.scripture || '').trim().slice(0, 60);
          const preachedDate = String(body.preached_date || '').trim().slice(0, 30);
          const mediaUrl = sanitizeUrl(String(body.media_url || ''));
          const summaryText = String(body.summary || '').trim().slice(0, 400);
          const id = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
          await env.DB.prepare(
            'INSERT INTO church_sermons (id, church_slug, title, speaker, scripture, summary, media_url, preached_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
          )
            .bind(id, slug, title, speaker, scripture, summaryText, mediaUrl, preachedDate)
            .run();
          const sermons = await getChurchSermons(env, slug);
          return jsonResponse({ ok: true, id, sermons }, 201);
        }

        if (action === 'sermons' && request.method === 'DELETE' && itemId) {
          await env.DB.prepare('DELETE FROM church_sermons WHERE id = ? AND church_slug = ?').bind(itemId, slug).run();
          const sermons = await getChurchSermons(env, slug);
          return jsonResponse({ ok: true, sermons });
        }

        if (action === 'visits' && request.method === 'DELETE' && itemId) {
          await env.DB.prepare('DELETE FROM church_visits WHERE id = ? AND church_slug = ?').bind(itemId, slug).run();
          const visits = await getChurchVisits(env, slug);
          return jsonResponse({ ok: true, visits });
        }

        if (action === 'care' && request.method === 'DELETE' && itemId) {
          await env.DB.prepare('DELETE FROM pastor_messages WHERE id = ? AND church_slug = ?').bind(itemId, slug).run();
          const careMessages = await getPastorMessages(env, slug);
          return jsonResponse({ ok: true, careMessages });
        }

        if (action === 'testimonies' && request.method === 'DELETE' && itemId) {
          await env.DB.prepare('DELETE FROM church_testimonies WHERE id = ? AND church_slug = ?').bind(itemId, slug).run();
          const testimonies = await getChurchTestimonies(env, slug);
          return jsonResponse({ ok: true, testimonies });
        }

        if (action === 'update' && request.method === 'POST') {
          const body = (await request.json()) as Record<string, unknown>;
          let announcement = church.announcement;
          let services: ServiceSlot[] = parseServices(church.services_json);
          let mpesaPaybill = church.mpesa_paybill;
          let mpesaAccount = church.mpesa_account;
          let summary: string[] = ['Church details updated'];

          if (typeof body.voiceCommand === 'string' && body.voiceCommand.trim()) {
            const parsed = parsePastorVoiceCommand(body.voiceCommand, services);
            announcement = parsed.announcement;
            services = parsed.services;
            if (parsed.mpesa_paybill) mpesaPaybill = parsed.mpesa_paybill;
            if (parsed.mpesa_account) mpesaAccount = parsed.mpesa_account;
            summary = parsed.summary;
          } else {
            if (typeof body.announcement === 'string') announcement = body.announcement.slice(0, 600);
            if (Array.isArray(body.services)) {
              services = (body.services as ServiceSlot[])
                .filter((s) => s && typeof s.day === 'string' && typeof s.time === 'string')
                .map((s) => ({ day: s.day.trim().slice(0, 60), time: s.time.trim().slice(0, 40) }))
                .filter((s) => s.day && s.time)
                .slice(0, 12);
            }
            if (typeof body.mpesa_paybill === 'string') mpesaPaybill = body.mpesa_paybill.trim().slice(0, 32);
            if (typeof body.mpesa_account === 'string') mpesaAccount = body.mpesa_account.trim().slice(0, 48);
          }

          const welcomeText = typeof body.welcome_text === 'string' ? body.welcome_text.slice(0, 500) : church.welcome_text;
          const directions = typeof body.directions === 'string' ? body.directions.slice(0, 400) : church.directions;
          const phone = typeof body.phone === 'string' ? body.phone.trim().slice(0, 40) : church.phone;
          const whatsapp = typeof body.whatsapp === 'string' ? body.whatsapp.trim().slice(0, 40) : church.whatsapp;
          const livestreamUrl =
            typeof body.livestream_url === 'string' ? sanitizeUrl(body.livestream_url) : church.livestream_url;
          const template: TemplateId =
            typeof body.template === 'string' && VALID_TEMPLATES.has(body.template as TemplateId)
              ? (body.template as TemplateId)
              : church.template;
          const accentColor =
            typeof body.accent_color === 'string' && (/^#[0-9a-fA-F]{6}$/.test(body.accent_color) || body.accent_color === '')
              ? body.accent_color
              : church.accent_color;
          const heroFocus =
            body.hero_focus === 'top' || body.hero_focus === 'center' || body.hero_focus === 'bottom'
              ? body.hero_focus
              : church.hero_focus || 'center';
          const localGreeting =
            typeof body.local_greeting === 'string' ? body.local_greeting.trim().slice(0, 40) : church.local_greeting || '';
          const googleReviewUrl =
            typeof body.google_review_url === 'string'
              ? body.google_review_url.trim()
                ? sanitizeUrl(body.google_review_url)
                : ''
              : church.google_review_url || '';
          const verseText =
            typeof body.verse_text === 'string' ? body.verse_text.trim().slice(0, 320) : church.verse_text || '';
          const verseRef =
            typeof body.verse_ref === 'string' ? body.verse_ref.trim().slice(0, 60) : church.verse_ref || '';
          let ministriesJson = church.ministries_json || '[]';
          if (Array.isArray(body.ministries)) {
            const cleaned = (body.ministries as Array<Record<string, unknown>>)
              .filter((m) => m && typeof m.name === 'string' && m.name.trim())
              .map((m) => ({
                name: String(m.name || '').trim().slice(0, 60),
                schedule: String(m.schedule || '').trim().slice(0, 50),
                description: String(m.description || '').trim().slice(0, 180)
              }))
              .slice(0, 10);
            ministriesJson = JSON.stringify(cleaned);
          }
          const projectTitle =
            typeof body.project_title === 'string' ? body.project_title.trim().slice(0, 90) : church.project_title || '';
          const projectGoal =
            body.project_goal !== undefined
              ? Math.max(0, Math.min(100_000_000, Math.round(Number(body.project_goal) || 0)))
              : Number(church.project_goal || 0);
          const projectRaised =
            body.project_raised !== undefined
              ? Math.max(0, Math.min(100_000_000, Math.round(Number(body.project_raised) || 0)))
              : Number(church.project_raised || 0);
          const projectNote =
            typeof body.project_note === 'string' ? body.project_note.trim().slice(0, 220) : church.project_note || '';
          const currentGiving = resolveChurchGiving(church);
          const currencyCode =
            typeof body.currency_code === 'string' && /^[A-Z]{3}$/.test(body.currency_code.trim().toUpperCase())
              ? body.currency_code.trim().toUpperCase()
              : currentGiving.currencyCode;
          const mobileMoneyLabel =
            typeof body.mobile_money_label === 'string' && body.mobile_money_label.trim()
              ? body.mobile_money_label.trim().slice(0, 32)
              : currentGiving.methodLabel;
          const churchSeason =
            typeof body.church_season === 'string' && VALID_SEASONS.has(body.church_season.trim())
              ? body.church_season.trim()
              : church.church_season || 'normal';
          const showGiving = typeof body.show_giving === 'boolean' ? (body.show_giving ? 1 : 0) : church.show_giving;
          const showLivestream =
            typeof body.show_livestream === 'boolean' ? (body.show_livestream ? 1 : 0) : church.show_livestream;
          const showCandles =
            typeof body.show_candles === 'boolean' ? (body.show_candles ? 1 : 0) : church.show_candles;

          await env.DB.prepare(
            `UPDATE churches SET
              welcome_text = ?, announcement = ?, services_json = ?, directions = ?,
              phone = ?, whatsapp = ?, mpesa_paybill = ?, mpesa_account = ?,
              livestream_url = ?, template = ?, accent_color = ?,
              hero_focus = ?, local_greeting = ?, google_review_url = ?, verse_text = ?, verse_ref = ?,
              ministries_json = ?, project_title = ?, project_goal = ?, project_raised = ?, project_note = ?,
              currency_code = ?, mobile_money_label = ?, church_season = ?,
              show_giving = ?, show_livestream = ?, show_candles = ?, updated_at = datetime('now')
            WHERE slug = ?`
          )
            .bind(
              welcomeText,
              announcement,
              JSON.stringify(services),
              directions,
              phone,
              whatsapp,
              mpesaPaybill,
              mpesaAccount,
              livestreamUrl,
              template,
              accentColor,
              heroFocus,
              localGreeting,
              googleReviewUrl,
              verseText,
              verseRef,
              ministriesJson,
              projectTitle,
              projectGoal,
              projectRaised,
              projectNote,
              currencyCode,
              mobileMoneyLabel,
              churchSeason,
              showGiving,
              showLivestream,
              showCandles,
              slug
            )
            .run();

          const updated = (await getChurch(env, slug))!;
          return jsonResponse({
            ok: true,
            church: serializeChurchForClient(updated),
            smsText: buildSmsBulletin(updated),
            reviewInviteText: buildReviewInviteMessage(updated, url.origin),
            summary
          });
        }

        if (action === 'photos' && request.method === 'POST') {
          const form = await request.formData();
          const file = form.get('file');
          const roleRaw = String(form.get('role') || 'gallery');
          const role: 'hero' | 'logo' | 'gallery' =
            roleRaw === 'hero' || roleRaw === 'logo' ? roleRaw : 'gallery';
          const caption = String(form.get('caption') || '').trim().slice(0, 120);
          const sizeKb = Math.max(1, Math.min(2048, Number(form.get('size_kb') || 80)));

          if (!(file instanceof File)) return jsonResponse({ error: 'Image file is required' }, 400);
          if (file.size > 2 * 1024 * 1024) return jsonResponse({ error: 'Compressed image must be under 2 MB' }, 400);

          const existing = await getChurchPhotos(env, slug);
          if (role === 'gallery' && existing.filter((p) => p.role === 'gallery').length >= 15) {
            return jsonResponse({ error: 'Maximum 15 gallery photos reached. Delete an older photo first.' }, 400);
          }

          const id = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
          const ext = file.type === 'image/png' ? 'png' : 'jpg';
          const r2Key = `${slug}/${role}-${id}.${ext}`;
          const buf = await file.arrayBuffer();
          let photoData = '';
          if (env.PHOTOS) {
            await env.PHOTOS.put(r2Key, buf, {
              httpMetadata: { contentType: file.type || 'image/jpeg' }
            });
          } else {
            if (buf.byteLength > 450 * 1024) {
              return jsonResponse({ error: 'Compressed photo must be under 450 KB' }, 400);
            }
            photoData = bytesToBase64(new Uint8Array(buf));
          }

          await env.DB.prepare(
            'INSERT INTO church_photos (id, church_slug, r2_key, caption, role, size_kb, photo_data, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
          )
            .bind(id, slug, r2Key, caption, role, sizeKb, photoData, existing.length)
            .run();

          if (role === 'hero') {
            await env.DB.prepare("UPDATE churches SET hero_photo_key = ?, updated_at = datetime('now') WHERE slug = ?")
              .bind(r2Key, slug)
              .run();
          } else if (role === 'logo') {
            await env.DB.prepare("UPDATE churches SET logo_photo_key = ?, updated_at = datetime('now') WHERE slug = ?")
              .bind(r2Key, slug)
              .run();
          }

          const photos = await getChurchPhotos(env, slug);
          return jsonResponse({ ok: true, id, r2_key: r2Key, photos }, 201);
        }

        if (action === 'photos' && request.method === 'DELETE' && itemId) {
          const photo = await env.DB.prepare('SELECT id, church_slug, r2_key FROM church_photos WHERE id = ? AND church_slug = ?')
            .bind(itemId, slug)
            .first<Pick<ChurchPhoto, 'id' | 'church_slug' | 'r2_key'>>();
          if (!photo) return jsonResponse({ error: 'Photo not found' }, 404);

          if (env.PHOTOS) await env.PHOTOS.delete(photo.r2_key);
          await env.DB.prepare('DELETE FROM church_photos WHERE id = ?').bind(itemId).run();

          if (church.hero_photo_key === photo.r2_key) {
            await env.DB.prepare("UPDATE churches SET hero_photo_key = '' WHERE slug = ?").bind(slug).run();
          }
          if (church.logo_photo_key === photo.r2_key) {
            await env.DB.prepare("UPDATE churches SET logo_photo_key = '' WHERE slug = ?").bind(slug).run();
          }

          const photos = await getChurchPhotos(env, slug);
          return jsonResponse({ ok: true, photos });
        }
      }

      return new Response('Not found', { status: 404 });
    } catch (err) {
      console.error(JSON.stringify({ event: 'worker_error', path, message: String(err) }));
      return jsonResponse({ error: 'Internal server error' }, 500);
    }
}

export default {
  async fetch(rawRequest: Request, env: Env): Promise<Response> {
    const isHead = rawRequest.method === 'HEAD';
    const request = isHead
      ? new Request(rawRequest.url, { method: 'GET', headers: rawRequest.headers })
      : rawRequest;
    const res = await handleFetch(request, env);
    return isHead
      ? new Response(null, { status: res.status, statusText: res.statusText, headers: res.headers })
      : res;
  }
};

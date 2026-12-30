import type { ChurchRecord, Env } from '../types';
import { resolveChurchGiving } from './giving';
import { parseServices } from './lite-detect';

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });
}

function uid(): string {
  return crypto.randomUUID().replace(/-/g, '').slice(0, 16);
}

/**
 * Handles all Full Church OS endpoints (Sprints A, B, C, D):
 * - GET /api/church/:slug/export (1-Click Full Church JSON Ownership Backup, Pastor-only)
 * - GET/POST/DELETE /api/church/:slug/os/:module
 *   modules: ledger, welfare, pledges, assets, members, cells, attendance, roster, rsvps, sermon-drafts, hymns, resource-shares
 */
export async function handleChurchOsApi(
  request: Request,
  env: Env,
  church: ChurchRecord,
  role: 'pastor' | 'helper',
  moduleName: string,
  itemId?: string
): Promise<Response> {
  const slug = church.slug;
  const PASTOR_ONLY = new Set(['ledger', 'pledges', 'members', 'export']);
  if (role === 'helper' && PASTOR_ONLY.has(moduleName)) {
    return json({ error: 'This module is strictly Pastor-only for member privacy.' }, 403);
  }

  // 1-Click Full Church Data Ownership Export (#65)
  if (moduleName === 'export' && request.method === 'GET') {
    const [notices, sermons, candles, visits, care, ledger, welfare, pledges, assets, members, cells, attendance, roster, rsvps, drafts, hymns] =
      await Promise.all([
        env.DB.prepare('SELECT * FROM church_notices WHERE church_slug = ?').bind(slug).all(),
        env.DB.prepare('SELECT * FROM church_sermons WHERE church_slug = ?').bind(slug).all(),
        env.DB.prepare('SELECT * FROM prayer_candles WHERE church_slug = ?').bind(slug).all(),
        env.DB.prepare('SELECT * FROM church_visits WHERE church_slug = ?').bind(slug).all(),
        env.DB.prepare('SELECT * FROM pastor_messages WHERE church_slug = ?').bind(slug).all(),
        env.DB.prepare('SELECT * FROM church_ledger WHERE church_slug = ?').bind(slug).all(),
        env.DB.prepare('SELECT * FROM church_welfare WHERE church_slug = ?').bind(slug).all(),
        env.DB.prepare('SELECT * FROM church_pledges WHERE church_slug = ?').bind(slug).all(),
        env.DB.prepare('SELECT * FROM church_assets WHERE church_slug = ?').bind(slug).all(),
        env.DB.prepare('SELECT * FROM church_members WHERE church_slug = ?').bind(slug).all(),
        env.DB.prepare('SELECT * FROM church_cells WHERE church_slug = ?').bind(slug).all(),
        env.DB.prepare('SELECT * FROM church_attendance WHERE church_slug = ?').bind(slug).all(),
        env.DB.prepare('SELECT * FROM church_roster WHERE church_slug = ?').bind(slug).all(),
        env.DB.prepare('SELECT * FROM church_rsvps WHERE church_slug = ?').bind(slug).all(),
        env.DB.prepare('SELECT * FROM church_sermon_drafts WHERE church_slug = ?').bind(slug).all(),
        env.DB.prepare('SELECT * FROM church_hymns WHERE church_slug = ?').bind(slug).all()
      ]);
    const payload = {
      exported_at: new Date().toISOString(),
      church: { ...church, pastor_pin: undefined, magic_token: undefined, helper_token: undefined },
      notices: notices.results || [],
      sermons: sermons.results || [],
      candles: candles.results || [],
      visits: visits.results || [],
      pastor_care: care.results || [],
      ledger: ledger.results || [],
      welfare: welfare.results || [],
      pledges: pledges.results || [],
      assets: assets.results || [],
      members: members.results || [],
      cells: cells.results || [],
      attendance: attendance.results || [],
      roster: roster.results || [],
      rsvps: rsvps.results || [],
      sermon_drafts: drafts.results || [],
      hymns: hymns.results || []
    };
    return new Response(JSON.stringify(payload, null, 2), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="${slug}-church-backup.json"`
      }
    });
  }

  const TABLE_MAP: Record<string, string> = {
    ledger: 'church_ledger',
    welfare: 'church_welfare',
    pledges: 'church_pledges',
    assets: 'church_assets',
    members: 'church_members',
    cells: 'church_cells',
    attendance: 'church_attendance',
    roster: 'church_roster',
    rsvps: 'church_rsvps',
    'sermon-drafts': 'church_sermon_drafts',
    hymns: 'church_hymns',
    'resource-shares': 'church_resource_shares',
    'custom-blocks': 'church_custom_blocks'
  };

  const table = TABLE_MAP[moduleName];
  if (!table) return json({ error: 'Unknown Church OS module' }, 404);

  if (request.method === 'GET') {
    const query =
      moduleName === 'resource-shares'
        ? env.DB.prepare('SELECT * FROM church_resource_shares WHERE country = ? ORDER BY created_at DESC LIMIT 60').bind(church.country)
        : env.DB.prepare(`SELECT * FROM ${table} WHERE church_slug = ? ORDER BY created_at DESC LIMIT 100`).bind(slug);
    const rows = await query.all();
    return json({ ok: true, items: rows.results || [] });
  }

  if (request.method === 'DELETE' && itemId) {
    await env.DB.prepare(`DELETE FROM ${table} WHERE id = ? AND church_slug = ?`).bind(itemId, slug).run();
    const rows = await env.DB.prepare(`SELECT * FROM ${table} WHERE church_slug = ? ORDER BY created_at DESC LIMIT 100`).bind(slug).all();
    return json({ ok: true, items: rows.results || [] });
  }

  if (request.method === 'POST') {
    const b = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const id = uid();

    if (moduleName === 'ledger') {
      const entryType = b.entry_type === 'expense' ? 'expense' : 'income';
      const category = String(b.category || 'Sunday Offering').trim().slice(0, 60);
      const channel = String(b.channel || 'Cash').trim().slice(0, 32);
      const amount = Math.max(0, Math.round(Number(b.amount || 0)));
      const entryDate = String(b.entry_date || new Date().toISOString().slice(0, 10)).slice(0, 20);
      const note = String(b.note || '').trim().slice(0, 180);
      await env.DB.prepare(
        'INSERT INTO church_ledger (id, church_slug, entry_type, category, channel, amount, entry_date, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(id, slug, entryType, category, channel, amount, entryDate, note).run();
    } else if (moduleName === 'welfare') {
      const title = String(b.title || '').trim().slice(0, 90);
      if (!title) return json({ error: 'Drive title is required' }, 400);
      await env.DB.prepare(
        'INSERT INTO church_welfare (id, church_slug, title, category, goal_amount, raised_amount, note) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).bind(
        id, slug, title,
        String(b.category || 'Community Welfare').slice(0, 50),
        Math.max(0, Math.round(Number(b.goal_amount || 0))),
        Math.max(0, Math.round(Number(b.raised_amount || 0))),
        String(b.note || '').trim().slice(0, 220)
      ).run();
    } else if (moduleName === 'pledges') {
      const memberName = String(b.member_name || '').trim().slice(0, 80);
      if (!memberName) return json({ error: 'Member name is required' }, 400);
      await env.DB.prepare(
        'INSERT INTO church_pledges (id, church_slug, member_name, member_phone, purpose, pledged_amount, paid_amount) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).bind(
        id, slug, memberName,
        String(b.member_phone || '').trim().slice(0, 40),
        String(b.purpose || 'Building Fund').trim().slice(0, 80),
        Math.max(0, Math.round(Number(b.pledged_amount || 0))),
        Math.max(0, Math.round(Number(b.paid_amount || 0)))
      ).run();
    } else if (moduleName === 'assets') {
      const itemName = String(b.item_name || '').trim().slice(0, 90);
      if (!itemName) return json({ error: 'Item name is required' }, 400);
      await env.DB.prepare(
        'INSERT INTO church_assets (id, church_slug, item_name, quantity, condition, custodian) VALUES (?, ?, ?, ?, ?, ?)'
      ).bind(
        id, slug, itemName,
        Math.max(1, Math.round(Number(b.quantity || 1))),
        String(b.condition || 'Good').slice(0, 40),
        String(b.custodian || '').trim().slice(0, 80)
      ).run();
    } else if (moduleName === 'members') {
      const fullName = String(b.full_name || '').trim().slice(0, 80);
      if (!fullName) return json({ error: 'Full name is required' }, 400);
      await env.DB.prepare(
        'INSERT INTO church_members (id, church_slug, full_name, phone, household, cell_group, birthday, anniversary, baptized, last_seen) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(
        id, slug, fullName,
        String(b.phone || '').trim().slice(0, 40),
        String(b.household || '').trim().slice(0, 80),
        String(b.cell_group || '').trim().slice(0, 60),
        String(b.birthday || '').trim().slice(0, 10),
        String(b.anniversary || '').trim().slice(0, 10),
        b.baptized ? 1 : 0,
        new Date().toISOString().slice(0, 10)
      ).run();
    } else if (moduleName === 'cells') {
      const cellName = String(b.cell_name || '').trim().slice(0, 80);
      if (!cellName) return json({ error: 'Cell name is required' }, 400);
      await env.DB.prepare(
        'INSERT INTO church_cells (id, church_slug, cell_name, leader_name, leader_phone, meeting_day, neighbourhood) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).bind(
        id, slug, cellName,
        String(b.leader_name || '').trim().slice(0, 80),
        String(b.leader_phone || '').trim().slice(0, 40),
        String(b.meeting_day || 'Wednesday · 6:00 PM').trim().slice(0, 50),
        String(b.neighbourhood || '').trim().slice(0, 80)
      ).run();
    } else if (moduleName === 'attendance') {
      await env.DB.prepare(
        'INSERT INTO church_attendance (id, church_slug, service_date, adults, youth, children, visitors) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).bind(
        id, slug,
        String(b.service_date || new Date().toISOString().slice(0, 10)).slice(0, 20),
        Math.max(0, Math.round(Number(b.adults || 0))),
        Math.max(0, Math.round(Number(b.youth || 0))),
        Math.max(0, Math.round(Number(b.children || 0))),
        Math.max(0, Math.round(Number(b.visitors || 0)))
      ).run();
    } else if (moduleName === 'roster') {
      const roleName = String(b.role_name || '').trim().slice(0, 60);
      const personName = String(b.person_name || '').trim().slice(0, 80);
      if (!roleName || !personName) return json({ error: 'Role and person name are required' }, 400);
      await env.DB.prepare(
        'INSERT INTO church_roster (id, church_slug, service_date, role_name, person_name, person_phone) VALUES (?, ?, ?, ?, ?, ?)'
      ).bind(
        id, slug,
        String(b.service_date || 'This Sunday').trim().slice(0, 40),
        roleName, personName,
        String(b.person_phone || '').trim().slice(0, 40)
      ).run();
    } else if (moduleName === 'sermon-drafts') {
      const title = String(b.title || '').trim().slice(0, 100);
      if (!title) return json({ error: 'Sermon title is required' }, 400);
      await env.DB.prepare(
        'INSERT INTO church_sermon_drafts (id, church_slug, title, scripture, point_1, point_2, point_3, prayer_focus) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(
        id, slug, title,
        String(b.scripture || '').trim().slice(0, 80),
        String(b.point_1 || '').trim().slice(0, 220),
        String(b.point_2 || '').trim().slice(0, 220),
        String(b.point_3 || '').trim().slice(0, 220),
        String(b.prayer_focus || '').trim().slice(0, 220)
      ).run();
    } else if (moduleName === 'hymns') {
      const title = String(b.title || '').trim().slice(0, 90);
      const lyrics = String(b.lyrics || '').trim().slice(0, 1800);
      if (!title || !lyrics) return json({ error: 'Title and lyrics are required' }, 400);
      await env.DB.prepare(
        'INSERT INTO church_hymns (id, church_slug, title, language, lyrics) VALUES (?, ?, ?, ?, ?)'
      ).bind(id, slug, title, String(b.language || 'English').slice(0, 30), lyrics).run();
    } else if (moduleName === 'resource-shares') {
      const itemLabel = String(b.item_label || '').trim().slice(0, 100);
      if (!itemLabel) return json({ error: 'Item label is required' }, 400);
      await env.DB.prepare(
        'INSERT INTO church_resource_shares (id, church_slug, city, country, item_label, availability, contact_phone) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).bind(
        id, slug, church.city, church.country, itemLabel,
        String(b.availability || 'Available to borrow').slice(0, 60),
        String(b.contact_phone || church.phone || '').slice(0, 40)
      ).run();
    } else if (moduleName === 'custom-blocks') {
      const title = String(b.title || '').trim().slice(0, 80);
      const body = String(b.body || '').trim().slice(0, 500);
      if (!title || !body) return json({ error: 'Section title and content are required' }, 400);
      await env.DB.prepare(
        'INSERT INTO church_custom_blocks (id, church_slug, title, badge, body) VALUES (?, ?, ?, ?, ?)'
      ).bind(id, slug, title, String(b.badge || 'Church Feature').trim().slice(0, 36), body).run();
    }

    const rows = await env.DB.prepare(`SELECT * FROM ${table} WHERE church_slug = ? ORDER BY created_at DESC LIMIT 100`).bind(slug).all();
    return json({ ok: true, id, items: rows.results || [] }, 201);
  }

  return json({ error: 'Method not allowed' }, 405);
}

/**
 * Pre-built Zero-Internet USSD Shortcode Webhook (POST /api/ussd) — #3
 * Compatible with Africa's Talking USSD callbacks: text = "<church_code>*<option>"
 */
export async function handleUssdWebhook(request: Request, env: Env): Promise<Response> {
  const form = await request.formData().catch(() => null);
  const text = String(form?.get('text') || '').trim();
  const parts = text ? text.split('*') : [];

  const reply = (body: string) =>
    new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

  if (parts.length === 0) {
    return reply('CON OpenChurch Africa\nEnter your Church Short Code (e.g. 101):');
  }

  const code = Number(parts[0]);
  if (!Number.isFinite(code) || code <= 0) {
    return reply('END Invalid church code. Ask your pastor for your church number.');
  }

  const church = await env.DB.prepare('SELECT * FROM churches WHERE short_code = ?').bind(code).first<ChurchRecord>();
  if (!church) {
    return reply(`END Church #${code} not found. Please check the code with your pastor.`);
  }

  if (parts.length === 1) {
    return reply(`CON ${church.name.slice(0, 32)}\n1. Service Times\n2. This Week Notice\n3. Giving Details\n4. Light Prayer Candle`);
  }

  const opt = parts[1];
  if (opt === '1') {
    const svcs = parseServices(church.services_json);
    const lines = svcs.slice(0, 3).map((s) => `${s.day}: ${s.time}`).join('\n') || 'Sunday Worship — Call Pastor';
    return reply(`END ${church.name}\n${lines}`.slice(0, 160));
  }
  if (opt === '2') {
    return reply(`END ${church.announcement || 'Welcome to worship this Sunday!'}`.slice(0, 160));
  }
  if (opt === '3') {
    const mm = resolveChurchGiving(church).methodLabel;
    return reply(`END ${mm}: ${church.mpesa_paybill || 'Ask Pastor'}\nRef: ${church.mpesa_account || church.name}`.slice(0, 160));
  }
  if (opt === '4') {
    if (parts.length === 2) {
      return reply('CON Type your short prayer intention (or 0 for silent prayer):');
    }
    const intention = parts[2] === '0' ? '' : parts.slice(2).join(' ').slice(0, 100);
    await env.DB.prepare('INSERT INTO prayer_candles (id, church_slug, first_name, intention) VALUES (?, ?, ?, ?)')
      .bind(uid(), church.slug, 'USSD Member', intention)
      .run();
    return reply(`END Your free prayer candle is lit at ${church.name}. May peace be with you.`);
  }

  return reply('END Thank you for using OpenChurch Africa.');
}

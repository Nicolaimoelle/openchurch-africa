import type { ChurchRecord, Env } from '../types';
import { resolveChurchGiving } from './giving';

export interface CustomBlockRecord {
  id: string;
  church_slug: string;
  title: string;
  badge: string;
  body: string;
  cta_label?: string;
  cta_url?: string;
  sort_order?: number;
  created_at?: string;
}

export interface DreamBuildPlan {
  summary: string;
  used_ai: boolean;
  local_greeting?: string;
  welcome_text?: string;
  announcement?: string;
  church_season?: 'normal' | 'easter' | 'christmas' | 'harvest' | 'fasting' | 'revival';
  verse_text?: string;
  verse_ref?: string;
  services?: Array<{ day: string; time: string }>;
  ministries?: Array<{ name: string; schedule: string; description: string }>;
  notices?: Array<{ title: string; event_date: string; body: string }>;
  welfare_drives?: Array<{ title: string; category: string; goal_amount: number; note: string }>;
  custom_blocks?: Array<{ title: string; badge: string; body: string }>;
}

const VALID_SEASONS = new Set(['normal', 'easter', 'christmas', 'harvest', 'fasting', 'revival']);

function uid(): string {
  return crypto.randomUUID().replace(/-/g, '').slice(0, 16);
}

function cleanStr(v: unknown, max: number): string {
  return String(v || '').replace(/\s+/g, ' ').trim().slice(0, max);
}

export function sanitizeDreamPlan(raw: Record<string, unknown>, usedAi: boolean): DreamBuildPlan {
  const seasonRaw = cleanStr(raw.church_season, 20).toLowerCase();
  const plan: DreamBuildPlan = {
    summary: cleanStr(raw.summary, 220) || 'Custom dream-case church updates ready to publish.',
    used_ai: usedAi
  };

  const greeting = cleanStr(raw.local_greeting, 60);
  if (greeting) plan.local_greeting = greeting;

  const welcome = cleanStr(raw.welcome_text, 420);
  if (welcome) plan.welcome_text = welcome;

  const ann = cleanStr(raw.announcement, 260);
  if (ann) plan.announcement = ann;

  if (VALID_SEASONS.has(seasonRaw)) {
    plan.church_season = seasonRaw as DreamBuildPlan['church_season'];
  }

  const vt = cleanStr(raw.verse_text, 240);
  const vr = cleanStr(raw.verse_ref, 60);
  if (vt) plan.verse_text = vt;
  if (vr) plan.verse_ref = vr;

  if (Array.isArray(raw.services)) {
    const svcs = raw.services
      .map((s) => {
        const o = (s || {}) as Record<string, unknown>;
        return { day: cleanStr(o.day, 50), time: cleanStr(o.time, 40) };
      })
      .filter((s) => s.day && s.time)
      .slice(0, 6);
    if (svcs.length) plan.services = svcs;
  }

  if (Array.isArray(raw.ministries)) {
    const mins = raw.ministries
      .map((m) => {
        const o = (m || {}) as Record<string, unknown>;
        return {
          name: cleanStr(o.name, 60),
          schedule: cleanStr(o.schedule, 50) || 'Weekly Fellowship',
          description: cleanStr(o.description, 160)
        };
      })
      .filter((m) => m.name)
      .slice(0, 6);
    if (mins.length) plan.ministries = mins;
  }

  if (Array.isArray(raw.notices)) {
    const notices = raw.notices
      .map((n) => {
        const o = (n || {}) as Record<string, unknown>;
        return {
          title: cleanStr(o.title, 80),
          event_date: cleanStr(o.event_date, 40),
          body: cleanStr(o.body, 220)
        };
      })
      .filter((n) => n.title)
      .slice(0, 4);
    if (notices.length) plan.notices = notices;
  }

  if (Array.isArray(raw.welfare_drives)) {
    const drives = raw.welfare_drives
      .map((w) => {
        const o = (w || {}) as Record<string, unknown>;
        return {
          title: cleanStr(o.title, 80),
          category: cleanStr(o.category, 40) || 'Community Welfare',
          goal_amount: Math.max(0, Math.round(Number(o.goal_amount || 0))),
          note: cleanStr(o.note, 180)
        };
      })
      .filter((w) => w.title)
      .slice(0, 3);
    if (drives.length) plan.welfare_drives = drives;
  }

  if (Array.isArray(raw.custom_blocks)) {
    const blocks = raw.custom_blocks
      .map((b) => {
        const o = (b || {}) as Record<string, unknown>;
        return {
          title: cleanStr(o.title, 80),
          badge: cleanStr(o.badge, 36) || 'Church Feature',
          body: cleanStr(o.body, 420)
        };
      })
      .filter((b) => b.title && b.body)
      .slice(0, 4);
    if (blocks.length) plan.custom_blocks = blocks;
  }

  return plan;
}

/**
 * Deterministic fallback so the Dream-Case Builder works 100% reliably even without AI.
 */
export function buildFallbackDreamPlan(church: ChurchRecord, dreamText: string): DreamBuildPlan {
  const lower = dreamText.toLowerCase();
  const plan: DreamBuildPlan = {
    summary: `Built a custom dream-case update for ${church.name} from your vision.`,
    used_ai: false
  };

  if (lower.includes('easter') || lower.includes('resurrection')) plan.church_season = 'easter';
  else if (lower.includes('christmas') || lower.includes('advent')) plan.church_season = 'christmas';
  else if (lower.includes('harvest') || lower.includes('thanksgiving')) plan.church_season = 'harvest';
  else if (lower.includes('fasting') || lower.includes('21-day') || lower.includes('21 day')) plan.church_season = 'fasting';
  else if (lower.includes('revival') || lower.includes('conference') || lower.includes('crusade')) plan.church_season = 'revival';

  const ministries: Array<{ name: string; schedule: string; description: string }> = [];
  if (lower.includes('youth')) {
    ministries.push({ name: 'Youth & Young Adults', schedule: 'Saturday · 3:00 PM', description: 'Dynamic worship, mentorship, and fellowship for youth and students.' });
  }
  if (lower.includes('women')) {
    ministries.push({ name: "Women's Fellowship", schedule: 'Thursday · 4:30 PM', description: 'Prayer, encouragement, and community outreach for women.' });
  }
  if (lower.includes('choir') || lower.includes('worship')) {
    ministries.push({ name: 'Choir & Worship Team', schedule: 'Saturday · 4:00 PM', description: 'Praising God together and preparing for Sunday worship.' });
  }
  if (lower.includes('sunday school') || lower.includes('children')) {
    ministries.push({ name: 'Children & Sunday School', schedule: 'Sunday · During Service', description: 'Joyful Bible stories, songs, and care for every child.' });
  }
  if (ministries.length) plan.ministries = ministries;

  const amtMatch = dreamText.match(/(\d[\d,\s]{2,10})/);
  const parsedGoal = amtMatch ? Number(amtMatch[1].replace(/[^0-9]/g, '')) : 0;
  if (lower.includes('school fee') || lower.includes('roof') || lower.includes('building') || lower.includes('welfare') || lower.includes('widow') || lower.includes('medical')) {
    const title = lower.includes('school fee')
      ? 'Community School Fees Fund'
      : lower.includes('roof')
        ? 'Church Roof & Sanctuary Repair'
        : lower.includes('medical')
          ? 'Hospital & Medical Compassion Fund'
          : lower.includes('widow')
            ? 'Widows & Orphans Support Drive'
            : 'Community Welfare & Building Drive';
    plan.welfare_drives = [{ title, category: 'Community Welfare', goal_amount: parsedGoal || 25000, note: cleanStr(dreamText, 160) }];
  }

  plan.announcement = cleanStr(dreamText, 220);
  plan.custom_blocks = [
    {
      title: `Our Vision at ${church.name}`,
      badge: 'Church Vision',
      body: cleanStr(dreamText, 380)
    }
  ];

  return plan;
}

export async function generateDreamPlan(env: Env, church: ChurchRecord, dreamText: string): Promise<DreamBuildPlan> {
  const cleanDream = cleanStr(dreamText, 1200);
  if (!cleanDream) {
    throw new Error('Please describe your dream church feature or update first.');
  }

  if (env.AI) {
    try {
      const systemPrompt =
        'You are the OpenChurch Africa AI Dream-Case Website Builder. A pastor in Africa is describing their dream church website, ministries, events, welfare drives, or custom website sections. ' +
        'Convert their plain-English vision into a strict JSON object (NO markdown fences, ONLY valid JSON) with any relevant fields from: ' +
        '{"summary":"1 short sentence of what you built","local_greeting":"optional short greeting","welcome_text":"optional warm 2-sentence welcome","announcement":"optional current announcement","church_season":"normal|easter|christmas|harvest|fasting|revival","verse_text":"optional Bible verse","verse_ref":"optional reference","services":[{"day":"Sunday Worship","time":"9:00 AM"}],"ministries":[{"name":"...","schedule":"...","description":"..."}],"notices":[{"title":"...","event_date":"...","body":"..."}],"welfare_drives":[{"title":"...","category":"School Fees|Building & Roof|Medical & Hospital|Widows & Orphans|Community Welfare","goal_amount":50000,"note":"..."}],"custom_blocks":[{"title":"Custom Section Heading","badge":"2-word badge","body":"Clear 2-3 sentence section for both smartphone and old Nokia visitors"}]}. ' +
        'Only include fields grounded in what the pastor asked for. Never invent fake phone numbers or fake prices.';

      const userPrompt = `Church: ${church.name} in ${church.city}, ${church.country} (Currency: ${resolveChurchGiving(church).currencyCode}).\nPastor's Dream-Case Vision:\n${cleanDream}`;

      const aiResp = (await env.AI.run('@cf/meta/llama-3.1-8b-instruct' as Parameters<Ai['run']>[0], {
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 900
      })) as { response?: string };

      const text = String(aiResp?.response || '').trim();
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]) as Record<string, unknown>;
        return sanitizeDreamPlan(parsed, true);
      }
    } catch {
      // Fall through cleanly to deterministic builder
    }
  }

  return buildFallbackDreamPlan(church, cleanDream);
}

export async function applyDreamPlan(
  env: Env,
  church: ChurchRecord,
  plan: DreamBuildPlan
): Promise<{ applied: string[]; church: ChurchRecord }> {
  const slug = church.slug;
  const applied: string[] = [];

  const sets: string[] = [];
  const binds: unknown[] = [];

  if (plan.local_greeting) { sets.push('local_greeting = ?'); binds.push(plan.local_greeting); applied.push('Updated greeting'); }
  if (plan.welcome_text) { sets.push('welcome_text = ?'); binds.push(plan.welcome_text); applied.push('Updated welcome message'); }
  if (plan.announcement) { sets.push('announcement = ?'); binds.push(plan.announcement); applied.push('Published announcement'); }
  if (plan.church_season) { sets.push('church_season = ?'); binds.push(plan.church_season); applied.push(`Set season to ${plan.church_season}`); }
  if (plan.verse_text) { sets.push('verse_text = ?'); binds.push(plan.verse_text); }
  if (plan.verse_ref) { sets.push('verse_ref = ?'); binds.push(plan.verse_ref); applied.push(`Set Scripture (${plan.verse_ref})`); }
  if (plan.services && plan.services.length) {
    sets.push('services_json = ?');
    binds.push(JSON.stringify(plan.services));
    applied.push(`Updated ${plan.services.length} service time(s)`);
  }
  if (plan.ministries && plan.ministries.length) {
    sets.push('ministries_json = ?');
    binds.push(JSON.stringify(plan.ministries));
    applied.push(`Built ${plan.ministries.length} ministries`);
  }

  if (sets.length) {
    sets.push('updated_at = CURRENT_TIMESTAMP');
    binds.push(slug);
    await env.DB.prepare(`UPDATE churches SET ${sets.join(', ')} WHERE slug = ?`).bind(...binds).run();
  }

  if (plan.notices && plan.notices.length) {
    for (const n of plan.notices) {
      await env.DB.prepare(
        'INSERT INTO church_notices (id, church_slug, title, event_date, month_label, body) VALUES (?, ?, ?, ?, ?, ?)'
      ).bind(uid(), slug, n.title, n.event_date || '', 'This Month', n.body || '').run();
    }
    applied.push(`Posted ${plan.notices.length} monthly notice(s)`);
  }

  if (plan.welfare_drives && plan.welfare_drives.length) {
    for (const w of plan.welfare_drives) {
      await env.DB.prepare(
        'INSERT INTO church_welfare (id, church_slug, title, category, goal_amount, raised_amount, note) VALUES (?, ?, ?, ?, ?, 0, ?)'
      ).bind(uid(), slug, w.title, w.category || 'Community Welfare', w.goal_amount || 0, w.note || '').run();
    }
    applied.push(`Created ${plan.welfare_drives.length} welfare drive(s)`);
  }

  if (plan.custom_blocks && plan.custom_blocks.length) {
    for (const b of plan.custom_blocks) {
      await env.DB.prepare(
        'INSERT INTO church_custom_blocks (id, church_slug, title, badge, body) VALUES (?, ?, ?, ?, ?)'
      ).bind(uid(), slug, b.title, b.badge || 'Church Feature', b.body).run();
    }
    applied.push(`Built ${plan.custom_blocks.length} custom website section(s)`);
  }

  const updated = (await env.DB.prepare('SELECT * FROM churches WHERE slug = ?').bind(slug).first<ChurchRecord>()) || church;
  return { applied: applied.length ? applied : ['Applied dream-case updates'], church: updated };
}

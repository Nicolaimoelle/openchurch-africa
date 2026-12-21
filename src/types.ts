export type TemplateId = 'warm-community' | 'classic-sanctuary' | 'modern-worship';

export interface ServiceSlot {
  day: string;
  time: string;
}

export interface ChurchPhoto {
  id: string;
  church_slug: string;
  r2_key: string;
  caption: string;
  role: 'hero' | 'logo' | 'gallery';
  size_kb: number;
  sort_order: number;
  created_at: string;
}

export interface PrayerCandle {
  id: string;
  church_slug: string;
  first_name: string;
  intention: string;
  amen_count: number;
  created_at: string;
}

export interface ChurchNotice {
  id: string;
  church_slug: string;
  month_label: string;
  title: string;
  body: string;
  event_date: string;
  pinned: number;
  created_at: string;
}

export interface ChurchRecord {
  slug: string;
  name: string;
  denomination: string;
  country: string;
  city: string;
  area: string;
  directions: string;
  phone: string;
  whatsapp: string;
  template: TemplateId;
  accent_color: string;
  welcome_text: string;
  announcement: string;
  services_json: string;
  mpesa_paybill: string;
  mpesa_account: string;
  livestream_url: string;
  show_giving: number;
  show_livestream: number;
  show_candles: number;
  hero_photo_key: string;
  logo_photo_key: string;
  hero_focus: 'top' | 'center' | 'bottom';
  local_greeting: string;
  audio_title: string;
  audio_mime: string;
  status: 'draft' | 'live';
  pastor_pin: string;
  magic_token: string;
  short_code: number;
  outreach_stage: 'ready' | 'messaged' | 'claimed' | 'live' | 'declined';
  outreach_notes: string;
  custom_domain: string;
  source_note: string;
  created_at: string;
  updated_at: string;
}

export interface PastorReferral {
  id: string;
  referred_by_slug: string;
  church_name: string;
  city: string;
  country: string;
  pastor_phone: string;
  notes: string;
  created_at: string;
}

export interface WorkersAiBinding {
  run(model: string, input: Record<string, unknown>): Promise<{ text?: string }>;
}

export interface Env {
  DB: D1Database;
  PHOTOS?: R2Bucket;
  AI?: WorkersAiBinding;
  ADMIN_KEY?: string;
}

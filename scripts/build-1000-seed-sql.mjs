#!/usr/bin/env node
/**
 * Builds country-aware, denomination-aware Dream-Case Church records from
 * data/top-1000-africa-church-leads.json into data/seed-1000-churches.json
 * (ready for fast batched D1 provisioning).
 *
 * Rules honored:
 * - Zero fabricated phone numbers, M-Pesa paybills, or fake pastor names.
 * - Authentic denomination-matched worship structure & ministries.
 * - Authentic country-matched local greeting, currency, and Mobile Money label.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const COUNTRY_META = {
  Kenya: { greeting: 'Karibu Sana', currency: 'KES', mm: 'M-Pesa' },
  Uganda: { greeting: 'Tukusanyukidde', currency: 'UGX', mm: 'MTN MoMo' },
  Ghana: { greeting: 'Akwaaba', currency: 'GHS', mm: 'MTN MoMo' },
  Zambia: { greeting: 'Mwaiseni', currency: 'ZMW', mm: 'Airtel / MTN Money' },
  Malawi: { greeting: 'Takulandirani', currency: 'MWK', mm: 'Airtel Money / Mpamba' },
  Zimbabwe: { greeting: 'Mauya · Welcome', currency: 'USD', mm: 'EcoCash' },
  Nigeria: { greeting: 'You Are Welcome', currency: 'NGN', mm: 'Bank Transfer' },
  Tanzania: { greeting: 'Karibu Sana', currency: 'TZS', mm: 'M-Pesa / Tigo Pesa' },
  Botswana: { greeting: 'Dumelang · Welcome', currency: 'BWP', mm: 'Orange Money' },
  Namibia: { greeting: 'Welcome Home', currency: 'NAD', mm: 'EWallet' }
};

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

function getDenomProfile(denomination, name, city) {
  const d = `${denomination} ${name}`.toLowerCase();

  if (d.includes('catholic') || d.includes('parish')) {
    return {
      template: 'classic-sanctuary',
      services: [
        { day: 'Sunday Holy Mass', time: 'Check Parish Noticeboard' },
        { day: 'Weekday Mass & Prayer', time: 'Morning / Evening' }
      ],
      ministries: [
        { name: 'Parish Choir', schedule: 'Saturday · Choir Practice', description: 'Leading sacred music and hymns during Holy Mass.' },
        { name: 'Youth & Young Adults', schedule: 'Sunday · After Mass', description: 'Faith formation, fellowship, and community outreach.' },
        { name: 'Catechism & Children', schedule: 'Saturday / Sunday', description: 'Guiding children in faith, Scripture, and the sacraments.' },
        { name: 'Small Christian Communities', schedule: 'Weekly · Neighbourhood', description: 'Neighbourhood prayer, Bible sharing, and mutual family care.' }
      ],
      welcome: `Welcome to ${name} in ${city}. All families, neighbours, and visitors are warmly invited to join us in Holy Mass, prayer, and community fellowship.`,
      verseText: 'The Lord bless you and keep you; the Lord make his face shine upon you and give you peace.',
      verseRef: 'Numbers 6:24–26'
    };
  }

  if (d.includes('adventist') || d.includes('sda')) {
    return {
      template: 'classic-sanctuary',
      services: [
        { day: 'Saturday Sabbath School', time: '8:30 AM (Confirm with Elder)' },
        { day: 'Saturday Divine Worship', time: '11:00 AM' },
        { day: 'Wednesday Prayer Meeting', time: 'Evening' }
      ],
      ministries: [
        { name: 'Adventist Youth & Pathfinders', schedule: 'Saturday Afternoon', description: 'Bible study, leadership skills, and joyful youth fellowship.' },
        { name: 'Church Choir & Singing Band', schedule: 'Sabbath & Midweek', description: 'Lifting hearts in Sabbath hymns and gospel harmony.' },
        { name: 'Children & Sabbath School', schedule: 'Saturday Morning', description: 'Warm, engaging Bible lessons for every age group.' },
        { name: 'Community Welfare & Dorcas', schedule: 'Monthly Outreach', description: 'Practical compassion and support for families in need.' }
      ],
      welcome: `Happy Sabbath and welcome to ${name} in ${city}. Come worship, study Scripture, and grow together with our church family.`,
      verseText: 'Remember the Sabbath day by keeping it holy. Come to me, all you who are weary, and I will give you rest.',
      verseRef: 'Matthew 11:28'
    };
  }

  if (d.includes('anglican') || d.includes('ack ') || d.includes('church of uganda')) {
    return {
      template: 'classic-sanctuary',
      services: [
        { day: 'Sunday Morning Worship', time: 'Confirm with Parish' },
        { day: 'Midweek Fellowship & Prayer', time: 'Wednesday' }
      ],
      ministries: [
        { name: 'Church Choir & Worship', schedule: 'Saturday · Practice', description: 'Leading congregational hymns and Sunday worship.' },
        { name: 'Youth Fellowship (KAYO / Youth)', schedule: 'Sunday · After Service', description: 'Discipleship, mentorship, and community service.' },
        { name: 'Mothers’ & Men’s Fellowships', schedule: 'Monthly Gathering', description: 'Strengthening Christian homes through prayer and care.' },
        { name: 'Sunday School', schedule: 'Sunday · During Service', description: 'Safe, joyful Bible stories and songs for children.' }
      ],
      welcome: `Welcome to ${name} in ${city}. Whether you are visiting for the first time or looking for a church home, there is a place for your family here.`,
      verseText: 'I was glad when they said to me, Let us go to the house of the Lord.',
      verseRef: 'Psalm 122:1'
    };
  }

  if (
    d.includes('pentecostal') ||
    d.includes('assemblies') ||
    d.includes('winners') ||
    d.includes('deliverance') ||
    d.includes('miracle') ||
    d.includes('charismatic') ||
    d.includes('redeemed') ||
    d.includes('full gospel')
  ) {
    return {
      template: 'modern-worship',
      services: [
        { day: 'Sunday Celebration Service', time: 'Confirm with Pastor' },
        { day: 'Midweek Prayer & Word', time: 'Wednesday Evening' }
      ],
      ministries: [
        { name: 'Praise & Worship Team', schedule: 'Saturday · Rehearsal', description: 'Leading vibrant praise, worship, and thanksgiving.' },
        { name: 'Youth & Young Adults', schedule: 'Saturday Afternoon', description: 'Mentorship, Bible study, and purpose-driven fellowship.' },
        { name: 'Children’s Church', schedule: 'Sunday · During Service', description: 'Joyful Bible teaching and care for every child.' },
        { name: 'Intercessory & Family Care', schedule: 'Weekly Prayer', description: 'Standing in prayer and practical love for our community.' }
      ],
      welcome: `Welcome to ${name} in ${city}. Join us for heartfelt worship, practical teaching from Scripture, and a warm church family ready to stand with you in prayer.`,
      verseText: 'For where two or three gather in my name, there am I with them.',
      verseRef: 'Matthew 18:20'
    };
  }

  return {
    template: 'warm-community',
    services: [
      { day: 'Sunday Worship Service', time: 'Confirm with Pastor' },
      { day: 'Midweek Bible Study & Prayer', time: 'Wednesday' }
    ],
    ministries: [
      { name: 'Choir & Worship', schedule: 'Saturday · Practice', description: 'Join our voices in praise and Sunday worship preparation.' },
      { name: 'Youth Fellowship', schedule: 'Saturday Afternoon', description: 'Bible study, mentorship, and community service for young adults.' },
      { name: 'Children & Sunday School', schedule: 'Sunday · During Service', description: 'Safe, joyful Bible stories and songs for children of all ages.' },
      { name: 'Women & Men Fellowships', schedule: 'Monthly · After Service', description: 'Mutual encouragement, prayer support, and family care.' }
    ],
    welcome: `Welcome to ${name} in ${city}. Everyone is warmly welcome to worship, pray, and grow in faith together with our church family.`,
    verseText: 'The Lord is my shepherd, I lack nothing. Surely your goodness and love will follow me all the days of my life.',
    verseRef: 'Psalm 23:1, 6'
  };
}

function deterministicPin(seed) {
  const hash = crypto.createHash('sha256').update(seed).digest();
  const num = ((hash[0] << 8) | hash[1]) % 9000 + 1000;
  return String(num);
}

function deterministicToken(seed) {
  return crypto.createHash('sha256').update(`magic:${seed}`).digest('hex').slice(0, 20);
}

function main() {
  const srcPath = path.resolve('data', 'top-1000-africa-church-leads.json');
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing ${srcPath}`);
  }
  const leads = JSON.parse(fs.readFileSync(srcPath, 'utf8'));
  const usedSlugs = new Set();
  const records = [];

  for (let i = 0; i < leads.length; i++) {
    const l = leads[i];
    const baseSlug = slugify(`${l.name}-${l.city}`) || `church-${i + 1}`;
    let slug = baseSlug;
    let suffix = 2;
    while (usedSlugs.has(slug)) {
      slug = `${baseSlug.slice(0, 44)}-${suffix++}`;
    }
    usedSlugs.add(slug);

    const countryMeta = COUNTRY_META[l.country] || { greeting: 'Welcome Home', currency: 'USD', mm: 'Mobile Money' };
    const profile = getDenomProfile(l.denomination || '', l.name, l.city);
    const phone = String(l.phone || '').split(';')[0].trim().slice(0, 32);
    const area = l.address && l.address !== `${l.city}, ${l.country}` ? l.address.slice(0, 120) : `${l.city}, ${l.country}`;

    records.push({
      slug,
      name: String(l.name).trim().slice(0, 100),
      denomination: String(l.denomination || 'Community Church').trim().slice(0, 60),
      country: l.country,
      city: l.city,
      area,
      directions: `Located in ${area}. Tap Google Maps or call the church for exact landmarks.`,
      phone,
      whatsapp: phone,
      template: profile.template,
      welcome_text: profile.welcome,
      announcement: `Join us at ${l.name} this week! Pastors can update service times, announcements, and church photos anytime using the Pastor App.`,
      services_json: JSON.stringify(profile.services),
      ministries_json: JSON.stringify(profile.ministries),
      local_greeting: countryMeta.greeting,
      currency_code: countryMeta.currency,
      mobile_money_label: countryMeta.mm,
      verse_text: profile.verseText,
      verse_ref: profile.verseRef,
      google_review_url: l.google_maps_search_url || '',
      status: 'live',
      pastor_pin: deterministicPin(slug),
      magic_token: deterministicToken(slug),
      short_code: 100 + i + 1,
      outreach_stage: 'ready',
      source_note: `OSM ${l.osm_id || ''} (Rank #${l.rank || i + 1})`
    });
  }

  const outPath = path.resolve('data', 'seed-1000-churches.json');
  fs.writeFileSync(outPath, JSON.stringify(records), 'utf8');
  console.log(`Generated ${records.length} Dream-Case church records -> ${outPath}`);
}

main();

import type {
  ChurchNotice,
  ChurchPhoto,
  ChurchRecord,
  ChurchSermon,
  ChurchTestimony,
  PrayerCandle,
  TemplateId
} from '../types';
import {
  getLocaleBundle,
  resolveLocale,
  t,
  tp,
  type MessageKey,
  type PluralBaseKey,
  type TranslationVars
} from '../i18n';
import {
  buildGoogleReviewUrl,
  cleanTelHref,
  cleanWhatsAppHref,
  escapeHtml,
  formatLastUpdated,
  parseMinistries,
  parseServices,
  sanitizeUrl
} from './lite-detect';
import { renderIconSprite, spriteIcons as icons } from './icons';
import { compactHtml, minifyCss, minifyJs } from './minify';
import {
  OUR_FATHER_CSS,
  renderOurFatherModernSection,
  type OurFatherViewState
} from './our-father';
import {
  computeServicePulse,
  parseServiceSchedule,
  PLAYBRAND_SIGNATURE_CSS,
  renderVisitorAdvisorModernHtml,
  resolveChurchTimeZone,
  serializeScheduleForClient
} from './playbrand-signature';

interface ArchitecturalPalette {
  bg: string;
  surface: string;
  surfaceWarm: string;
  accent: string;
  accentDeep: string;
  accentSoft: string;
  onAccent: string;
  gold: string;
  goldInk: string;
  ink: string;
  inkSoft: string;
  muted: string;
  line: string;
  lineStrong: string;
  headerBg: string;
  dark: boolean;
}

const ARCH_PALETTES: Record<TemplateId, ArchitecturalPalette> = {
  'warm-community': {
    bg: '#fbfaf7',
    surface: '#fff',
    surfaceWarm: '#f4efe6',
    accent: '#8c4427',
    accentDeep: '#5c2814',
    accentSoft: '#f9ede6',
    onAccent: '#fff',
    gold: '#b5893e',
    goldInk: '#7a5415',
    ink: '#171513',
    inkSoft: '#49433d',
    muted: '#655e57',
    line: '#17151317',
    lineStrong: '#1715132e',
    headerBg: '#fbfaf7e0',
    dark: false
  },
  'classic-sanctuary': {
    bg: '#f8f7f3',
    surface: '#fff',
    surfaceWarm: '#efede6',
    accent: '#1b365d',
    accentDeep: '#10223d',
    accentSoft: '#eaf0f7',
    onAccent: '#fff',
    gold: '#a67c37',
    goldInk: '#735116',
    ink: '#121620',
    inkSoft: '#404856',
    muted: '#565e6d',
    line: '#12162017',
    lineStrong: '#1216202e',
    headerBg: '#f8f7f3e0',
    dark: false
  },
  'modern-worship': {
    bg: '#0b1210',
    surface: '#111c18',
    surfaceWarm: '#16241f',
    accent: '#10b981',
    accentDeep: '#34d399',
    accentSoft: '#10b98124',
    onAccent: '#06140f',
    gold: '#d4a853',
    goldInk: '#d4a853',
    ink: '#f3f7f4',
    inkSoft: '#c2d3c9',
    muted: '#93aa9e',
    line: '#ffffff1a',
    lineStrong: '#fff3',
    headerBg: '#0b1210db',
    dark: true
  }
};

function contrastInkForHex(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const lum = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return lum > 0.179 ? '#111312' : '#fff';
}

function getArchPalette(church: ChurchRecord): ArchitecturalPalette {
  const base = ARCH_PALETTES[church.template] || ARCH_PALETTES['warm-community'];
  const custom = /^#[0-9a-fA-F]{6}$/.test(church.accent_color || '') ? church.accent_color : '';
  return custom
    ? { ...base, accent: custom, accentDeep: custom, onAccent: contrastInkForHex(custom) }
    : base;
}

function robotsMeta(church: ChurchRecord): string {
  return church.status === 'live'
    ? '<meta name="robots" content="index, follow">'
    : '<meta name="robots" content="noindex, nofollow">';
}

function renderAltarSvg(count: number): string {
  const w = count * 32 - 6;
  const items = Array.from({ length: count }, (_, i) => {
    const d = (i % 5) * 0.35;
    const h = 22 + (i % 3) * 5;
    return `<g${i ? ` transform="translate(${i * 32},0)"` : ''}><use class="fl"${d ? ` style="animation-delay:${d.toFixed(2).replace(/^0|0$/g, '')}s"` : ''} href="#f" width="26" height="20"/><rect x="7" y="${44 - h}" width="12" height="${h}" rx="3"/></g>`;
  }).join('');
  return `<svg class="ac-svg" width="${w}" height="46" viewBox="0 0 ${w} 46">${items}</svg>`;
}

function renderFiveStarsSvg(ariaLabel: string): string {
  return `<svg class="stars" width="102" height="18" viewBox="0 0 108 24" role="img" aria-label="${escapeHtml(ariaLabel)}" fill="#d4a853" stroke="#b5893e" stroke-width="1.2"><polygon id="is" points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3"/><use href="#is" x="21"/><use href="#is" x="42"/><use href="#is" x="63"/><use href="#is" x="84"/></svg>`;
}

function splitHeroHeadline(name: string): string {
  const words = name.trim().split(/\s+/);
  if (words.length <= 1) return escapeHtml(name);
  const last = words.pop() || '';
  return `${escapeHtml(words.join(' '))} <em>${escapeHtml(last)}</em>`;
}

const BASE_MODERN_CSS = minifyCss(`
*,*::before,*::after{box-sizing:border-box}
[hidden]{display:none!important}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:15.5px/1.65 var(--fs);overflow-x:hidden}
h1,h2,h3{margin:0;font-family:var(--fd);font-weight:600}
p,blockquote,ul,ol,figure{margin:0;padding:0}
ul,ol{list-style:none}
img{max-width:100%;display:block}
a{color:inherit;text-decoration:none}
button,input,select,textarea{font:inherit;color:inherit}
button{cursor:pointer}
.ic{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0}
.af .ic,.pf .ic{width:13px;height:13px}
.mdock .ic,.bgd .ic{width:16px;height:16px}
.w{width:min(1160px,calc(100% - 40px));margin:0 auto}
.b-nm,.sq,.snum,.cstat,.ti p,.f-br,.adv-s,.of-lines span{font-family:var(--fd);font-weight:600}
.b-sb,.ey,.gp,.flbl,.eys,.sref,.ftag,.cstat span:last-child,.slbl,.mlbl{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
.bgd,.albl,.stime,.tag,.tlink,.af button,.pf button,.cbtn,.adv-m b{font-weight:700}
.btn,.fval,.sa-ct,.smeta,.fstack label>span,.okb,.mdock a,.of-count,.of-lang,.hpulse,.adv [role=tab]{font-weight:600}
.b-nm,.b-sb,.flbl,.fval,.sa-ft strong,.sa-ft span,.eys,.ftag,.slbl,.fstack label,.fstack label>span,.stars,.mlbl,.of-lines span{display:block}
.ub-in,.hd-in,.sa-tp,.sa-ft,.nhd,.clist li,.tfoot,.mrow,.fgrid,.adv-h{display:flex;justify-content:space-between;align-items:center;gap:12px}
.ub-l,.ub-r,.nlinks,.hact,.br,.albl,.abar,.flinks,.of-actions,.adv-m{display:flex;align-items:center}
.ub-in,.ub-l,.ub-r,.br,.fgrid,.flinks,.of-actions,.adv-h,.adv-m{flex-wrap:wrap}
.blink,.btn,.ey,.tlink,.af button,.pf button,.flinks a,.of-toggle,.of-globe,.hpulse{display:inline-flex;align-items:center}
.hgrid,.hfacts,.shd,.sgrid,.svc-g,.bgrid,.fgrid4,.sanc-g,.pgrid,.frow,.of-grid,.adv-tabs{display:grid}
.sart,.spanel,.clist,.ps,.fstack,.mbox,.of-lines{display:flex;flex-direction:column}
.snote,.nrow p,.srow p,.fc p,.ps p{font-size:13.5px;color:var(--is);line-height:1.55}
.nlinks a,.btn,.fval,.clist li,.tlink,.okb,.sftr,.of-toggle,.of-count,.adv [role=tab]{font-size:13.5px}
.sref,.tfoot,.of-lang,.of-lines em,.adv-e{font-size:13px}
.smeta,.of-review,.adv-m b,.hpulse{font-size:12.5px}
.nlinks a,.bg,.shd p,.pl,.fstack label>span,.flinks a,.of-lead,.of-lang,.of-toggle,.of-count,.adv-e{color:var(--is)}
.b-sb,.enote,.tfoot,.mlbl,.sftr,.of-lines em,.of-review{color:var(--mu)}
.eys,.ftag,.slbl,.sref,.snum,.smeta,.adv-m b{color:var(--gi)}
.ey,.stime,.tag,.tlink,.pf button,.nlinks a:hover,.flinks a:hover,.bo:hover,.cbtn:hover{color:var(--ac)}
.eys,.ftag,.slbl,.pt,.ti p{margin:0 0 10px}
.stime,.stars,.sanc h2,.of-band h2{margin:0 0 12px}
.ey,.sq,.snum,.okb,.of-lead,.of-review{margin:0 0 14px}
.adv-tabs,.of-lang,.of-lines{margin:0 0 16px}
.hpulse,.adv-h,.hero h1,.pl,.atext,.abar,.cstat{margin:0 0 18px}
.btn,.of-toggle,.of-globe,.mdock a{min-height:44px}
.tlink,.pf button,.af button,.cbtn{min-height:36px}
.pnl,.sc,.fc,.ps,.cbtn,.adv [role=tab]{background:var(--sf)}
.pnl,.sc,.fc{box-shadow:var(--sh)}
.pnl,.sc,.fc,.abox,.mrow,.adv-b{border:1px solid var(--ln)}
.shdr,.sec,.sec-w,.nrow,.srow,.ti{border-bottom:1px solid var(--ln)}
.fsep,.adv-e{border-top:1px solid var(--ln)}
.fc,.rpanel,.adv{border-top:3px solid var(--gd)}
.sec-w,.abox,.pf button,.mrow,.adv-b{background:var(--sw)}
.gp,.btn,.tag,.af button,.pf button,.cbtn,.mdock,.mdock a,.hpulse,.adv [role=tab]{border-radius:999px}
.abox,.sc,.fc,.abar,.ps,.adv-b{border-radius:16px}
.clist li,.fstack input,.fstack select,.fstack textarea,.okb,.mrow{border-radius:12px}
.pnl,.pframe,.spnl{border-radius:22px}
.hero,.hgrid,.pframe,.sart,.sa-tp,.sa-ft{position:relative}
.b-nm,.hero,.pframe,.abar{overflow:hidden}
.b-nm,.b-sb,.nlinks a,.btn,.tag,.af button,.pf button{white-space:nowrap}
.ubar{background:var(--ub);color:#fffd;font-size:12px}
.ub-in{padding:6px 0}
.ub-l,.ub-r{gap:12px}
.ldot{width:7px;height:7px;border-radius:50%;background:#34d399;box-shadow:0 0 0 3px #34d39938;flex-shrink:0}
.ub-r a{display:inline-flex;align-items:center;min-height:28px;padding:2px 4px;color:#fffd}
.ub-r a:hover{color:#fff}
.shdr{position:sticky;top:0;z-index:40;background:var(--hb)}
@media(min-width:681px){.shdr{backdrop-filter:blur(12px)}}
.hd-in{min-height:74px;padding:10px 0;gap:20px}
.blink{gap:12px;min-width:0}
.b-txt{min-width:0}
.b-nm{font-size:23px;line-height:1.05;text-overflow:ellipsis;max-width:360px}
.b-sb{margin-top:2px}
.nlinks{gap:18px}
.nlinks a{font-weight:500}
.hact{gap:10px;flex-shrink:0}
section[id]{scroll-margin-top:96px}
#notices,#ministries,#our-father,#prayer,#visit,#find-us{content-visibility:auto;contain-intrinsic-size:auto 600px}
.btn{justify-content:center;gap:8px;padding:11px 22px;border:1px solid #0000;transition:transform .2s var(--ez),background .2s}
.btn:hover{transform:translateY(-1px)}
.bp{background:var(--ac);color:var(--oa);box-shadow:0 8px 20px #0002}
.bp:hover{background:var(--ad)}
.bo{background:var(--sf);border-color:var(--ls)}
.bo:hover,.cbtn:hover{border-color:var(--ac)}
.bg{background:#0000;border-color:var(--ln);padding:10px 16px;font-size:13px}
.bg:hover{border-color:var(--ls);color:var(--ink)}
.bgd{background:var(--gd);color:#141210}
.bgd:hover{filter:brightness(1.06)}
.br{gap:10px}
.mt{margin-top:18px}
.hero{padding:68px 0 78px;background:radial-gradient(840px 480px at 84% 12%,#b8834a29,#0000 64%),linear-gradient(160deg,#1b1d21,#101113);color:#f5f3ef;border-bottom:1px solid #fff1}
.hgrid{z-index:2;grid-template-columns:minmax(0,1.06fr) minmax(0,.94fr);gap:52px;align-items:center}
.ey{gap:12px;letter-spacing:.17em}
.hero .ey,.sanc .ey,.sanc .eys{color:#e5b784}
.ey::before{content:'';width:22px;height:2px;background:var(--ac)}
.gp{padding:4px 11px;background:#f0c49724;border:1px solid #f0c49747;color:#f0c497}
.hero h1{font-size:clamp(38px,4.8vw,62px);font-weight:500;line-height:1.05;letter-spacing:-.025em;color:#fff}
.hero h1 em{font-style:italic;color:#f0c497;font-weight:400}
.hlead{margin:0 0 26px;font-size:16.5px;line-height:1.68;color:#f5f3efd6;max-width:540px}
.hero .bo{background:#fff1;color:#f5f3ef;border-color:#fff4}
.hero .bg{color:#f5f3efe6;border-color:#fff4;background:#fff1}
.hero .bo:hover,.hero .bg:hover{background:#fff2;border-color:#f0c4978c;color:#fff}
.hfacts{grid-template-columns:repeat(3,1fr);gap:18px;margin-top:34px;padding-top:22px;border-top:1px solid #fff2}
.flbl{font-size:10.5px;color:#f5f3efb3;margin:0 0 4px}
.fval{color:#f5f3ef;line-height:1.38}
.pframe{aspect-ratio:4/3;background:#1c1e22;border:1px solid #fff2;box-shadow:0 42px 90px -44px #000e}
.sec,.sec-w{padding:76px 0}
.sec{background:var(--bg)}
.shd{grid-template-columns:1fr .85fr;gap:32px;align-items:end;margin:0 0 42px}
.shd h2,.of-band h2{font-size:clamp(30px,3.6vw,44px);line-height:1.08;letter-spacing:-.015em}
.shd p{font-size:15px}
.sgrid{grid-template-columns:1.1fr .9fr;gap:28px}
.pnl{padding:32px}
.pt{font-size:28px;line-height:1.12}
.pl{font-size:14.5px;line-height:1.6}
.atext{font-size:17px}
.spanel{border-left:3px solid var(--gd);justify-content:center}
.sq{font-style:italic;font-weight:400;font-size:clamp(24px,2.6vw,31px);line-height:1.28}
.vbtn{margin-top:16px;border-color:#b5893e80;align-self:flex-start}
.svc-g{grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:22px}
.sc{border-top:3px solid var(--ac);padding:28px 24px}
.snum{font-style:italic;font-size:32px;line-height:1}
.sc h3{margin:0 0 6px;font-size:25px}
.stime{font-size:15px}
.bgrid{grid-template-columns:1fr 1fr;gap:28px;align-items:start}
.nrow,.srow,.ti{padding:15px 0}
.nrow:last-child,.srow:last-child,.ti:last-child{border-bottom:0;padding-bottom:0}
.nhd{align-items:flex-start}
.nhd strong{font-size:15px;line-height:1.35}
.tag{flex-shrink:0;font-size:11px;padding:4px 10px;background:var(--as)}
.nrow p,.srow p{margin-top:6px}
.smeta{margin-top:4px}
.tlink{margin-top:8px}
.tlink:hover{text-decoration:underline}
.enote{font-size:14px;font-style:italic}
.fgrid4{grid-template-columns:repeat(4,1fr);gap:18px}
.fc{padding:24px 20px}
.fc h3,.ps h3{margin:0 0 8px;font-size:23px;line-height:1.15}
.pgrid{grid-template-columns:repeat(3,1fr);gap:22px}
.fstack{gap:12px}
.fsep{margin-top:18px;padding-top:18px}
.frow{grid-template-columns:1fr 1fr;gap:12px}
.fstack label>span{font-size:12px;margin:0 0 5px}
.fstack input,.fstack select,.fstack textarea{width:100%;padding:12px 14px;border:1px solid var(--ls);background:var(--bg);font-size:14px;outline:0}
.fstack input:focus,.fstack select:focus,.fstack textarea:focus{border-color:var(--ac)}
.fstack textarea{min-height:84px;resize:vertical}
.okb{display:none;padding:12px 14px;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46}
.ti p{font-style:italic;font-weight:400;font-size:21px;line-height:1.35}
.pf button{gap:6px;padding:6px 13px;border:1px solid var(--ls);font-size:12px}
.pf button:hover,.pf button.done{background:var(--ac);color:var(--oa);border-color:var(--ac)}
.rpanel{background:linear-gradient(155deg,var(--sf),var(--sw))}
.sftr{padding:48px 0 64px}
.fgrid{align-items:flex-start;gap:24px}
.f-br{font-size:24px;margin:0 0 6px}
.flinks{gap:16px}
.flinks a{min-height:32px;padding:4px 0;font-weight:500}
.mdock{display:none}
.js-r [data-r]{opacity:0;transform:translateY(16px);transition:opacity .65s var(--ez),transform .65s var(--ez)}
.js-r [data-r].in{opacity:1;transform:none}
@media(max-width:980px){
  .nlinks{display:none}
  .hgrid,.shd,.sgrid,.sanc-g,.bgrid,.of-grid{grid-template-columns:1fr;gap:28px}
  .adv-tabs{grid-template-columns:1fr}
  .adv [role=tab]{text-align:left;padding:11px 18px}
  .svc-g,.pgrid,.fgrid4{grid-template-columns:1fr 1fr}
}
@media(max-width:680px){
  body{padding-bottom:84px}
  .w{width:calc(100% - 28px)}
  .hero{padding:36px 0 48px}
  .sec,.sec-w,.sanc{padding:52px 0}
  .hact .bo{display:none}
  .b-nm{font-size:20px;max-width:210px}
  .hfacts,.svc-g,.fgrid4,.pgrid,.frow{grid-template-columns:1fr}
  .pnl,.spnl{padding:22px}
  .of-card{padding:22px 22px 22px 25px}
  .mdock{position:fixed;left:12px;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:50;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:7px;background:var(--dk);box-shadow:0 14px 34px #0004}
  .mdock a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:8px 4px;color:#fff;font-size:11px}
  .mdock a.dp{background:var(--ac);color:var(--oa)}
}
@media(prefers-reduced-motion:reduce){
  html{scroll-behavior:auto}
  .js-r [data-r]{opacity:1;transform:none;transition:none}
  .in .ac-svg .fl,.adv-in{animation:none}
  .btn,.pframe img,.pm img,.adv [role=tab]{transition:none}
}
${OUR_FATHER_CSS}
${PLAYBRAND_SIGNATURE_CSS}
`);

const CSS_SEASON = minifyCss(`.sbar{color:#fff;padding:10px 16px;text-align:center;font-size:13px}`);
const CSS_LOGO_IMG = minifyCss(`.b-img{width:38px;height:38px;object-fit:contain;border-radius:8px;flex-shrink:0}`);
const CSS_LOGO_BAR = minifyCss(`.b-bar{width:3px;height:34px;border-radius:3px;flex-shrink:0;background:linear-gradient(180deg,var(--gd),var(--ac))}`);
const CSS_HERO_ART = minifyCss(`
.sart{height:100%;padding:22px;justify-content:space-between;background:radial-gradient(circle at 50% 38%,#f0c49726,#0000 62%),linear-gradient(155deg,#212328,#141518)}
.sart svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.sa-tp,.sa-ft{z-index:2}
.sa-ct{font-size:11.5px;color:#f5f3efc2}
.sa-ft{align-items:flex-end;padding:14px 16px;border-radius:14px;background:#101113bd;border:1px solid #fff2}
.sa-ft strong{font:500 18px/1.15 var(--fd);color:#fff}
.sa-ft span{font-size:12px;color:#f5f3efbd;margin-top:2px}
`);
const CSS_AUDIO = minifyCss(`.abox{margin-top:18px;padding:16px 18px}.albl{gap:8px;font-size:13px}.ael{width:100%;margin-top:10px}`);
const CSS_CANDLES = minifyCss(`
.sanc{padding:84px 0;background:radial-gradient(60% 80% at 20% 0%,#d4a85324,#0000 65%),#0e1114;color:#f5f2eb;border-bottom:1px solid #fff1}
.sanc-g{grid-template-columns:.95fr 1.05fr;gap:40px;align-items:start}
.sanc h2{font-size:clamp(32px,3.8vw,46px);line-height:1.08;color:#fff}
.slead{margin:0 0 24px;color:#f5f2ebd1;font-size:15px}
.abar{justify-content:center;padding:18px 16px 10px;background:#fff1;border:1px solid #d4a85338}
.ac-svg rect{fill:#fffbeb;opacity:.95}
.in .ac-svg .fl{transform-box:fill-box;transform-origin:50% 75%;animation:flk 2.6s ease-in-out infinite}
@keyframes flk{0%,100%{transform:scale(1) rotate(-1deg);opacity:.95}50%{transform:scale(1.06,1.12) rotate(1.5deg);opacity:1}}
.cstat{display:inline-flex;align-items:baseline;gap:8px;font-size:28px;color:#f6d38b}
.cstat span:last-child{font-family:var(--fs);color:#fffc}
.chint{color:#f5f2ebc2;font-size:14px}
.spnl{background:#fff1;border:1px solid #fff2;padding:28px}
.spnl .pt{color:#fff}
.clist{margin-top:20px;gap:10px}
.clist li{padding:12px 14px;background:#fff1;border:1px solid #fff2}
.af button{gap:6px;padding:6px 13px;border:1px solid #d4a8536b;background:#d4a8531f;color:#f6d38b;font-size:12px}
.af button:hover,.af button.done{background:#d4a853;color:#141210}
.sanc .fstack label>span{color:#f5f2ebd9}
.sanc .fstack input{background:#fff1;border-color:#fff4;color:#fff}
.sanc .fstack input::placeholder{color:#fff9}
.sanc .okb{background:#10b98129;border-color:#34d39966;color:#a7f3d0}
`);
const CSS_CUSTOM_BLOCKS = minifyCss(`.grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}@media(max-width:980px){.grid-3{grid-template-columns:1fr 1fr}}@media(max-width:680px){.grid-3{grid-template-columns:1fr}}`);
const CSS_PHOTOS = minifyCss(`.pc{background:var(--sf);box-shadow:var(--sh);border:1px solid var(--ln);border-radius:16px;overflow:hidden}.pm{aspect-ratio:4/3;background:var(--sw);overflow:hidden}.pc figcaption{padding:14px 16px;font-size:13.5px;color:var(--is);line-height:1.55}`);
const CSS_PHOTO_SLOTS = minifyCss(`.ps{border:1.5px dashed var(--ls);padding:28px 24px;justify-content:center;min-height:210px}`);
const CSS_ZOOM = minifyCss(`
.pframe img,.pm img{width:100%;height:100%;object-fit:cover;cursor:zoom-in;transition:transform .5s var(--ez)}
.pframe:hover img,.pc:hover .pm img{transform:scale(1.03)}
.lbox{position:fixed;inset:0;z-index:100;background:#0a0a0ae6;display:none;align-items:center;justify-content:center;padding:24px}
.lbox.open{display:flex}
.lbox img{max-width:92vw;max-height:86vh;border-radius:12px;box-shadow:0 24px 60px #0008}
.lb-x{position:absolute;top:20px;right:24px;background:#fff2;color:#fff;border:0;width:44px;height:44px;border-radius:50%;font-size:22px}
`);
const CSS_GIVING = minifyCss(`.mbox{gap:10px;margin-top:16px}.mrow{padding:14px 16px}.mrow strong{font-size:17px}.cbtn{padding:7px 15px;border:1px solid var(--ls);font-size:12px}`);
const CSS_PROJECT = minifyCss(`.pbox{margin-top:18px;padding:16px 18px;background:var(--sw);border:1px solid var(--ln);border-radius:16px}.phead{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin:0 0 8px}.ptrack{height:8px;background:var(--ln);border-radius:999px;overflow:hidden;margin:0 0 8px}.pfill{height:100%;border-radius:999px;background:linear-gradient(90deg,var(--ac),var(--gd))}.pmeta{font-size:12.5px;color:var(--mu)}`);
const CSS_LIVESTREAM = minifyCss(`.lstrip{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:18px;padding-top:16px;border-top:1px solid var(--ln);font-size:13.5px;color:var(--is)}`);

const SCRIPT_GIVING = minifyJs(`
  qa('.cbtn').forEach(b=>b.onclick=()=>{
    const v=b.dataset.copy;
    if(navigator.clipboard&&v)navigator.clipboard.writeText(v).then(()=>{const o=b.textContent;b.textContent=I.cp||'Copied';setTimeout(()=>b.textContent=o,1600);});
  });
`);
const SCRIPT_ZOOM = minifyJs(`
  const lb=q('lb'),li=q('lbi');
  if(lb&&li){
    qa('.zimg').forEach(im=>im.onclick=()=>{li.src=im.src;li.alt=im.alt;lb.classList.add('open');});
    lb.onclick=e=>{if(e.target===lb||e.target.id==='lb-x')lb.classList.remove('open');};
  }
`);
const SCRIPT_CORE_HEAD = minifyJs(`
(()=>{
  const d=document,q=s=>d.getElementById(s),qa=s=>d.querySelectorAll(s),pd=e=>e.preventDefault(),
    H=(t,c,x)=>Object.assign(d.createElement(t),c?{className:c}:{},x?{textContent:x}:{}),
    S=(s,v)=>{const e=q(s);if(e)e.style.display=v;},X=(s,v)=>{const e=q(s);if(e)e.textContent=v;},
    F=(s,o)=>s.replace(/\\{(\\w+)\\}/g,(_,k)=>o[k]),I=JSON.parse(d.body.dataset.i||'{}');
  const io=typeof IntersectionObserver<'u'&&new IntersectionObserver(es=>{
    es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});
    d.documentElement.classList.add('js-r');
  },{rootMargin:'120px'});
  if(io)qa('[data-r]').forEach(el=>io.observe(el));

  const cd=q('sunday-countdown'),sv=cd?JSON.parse(cd.dataset.svc||'[]'):[];
  if(sv.length){
    const DN=(I.wd||'Sunday,Monday,Tuesday,Wednesday,Thursday,Friday,Saturday').split(',');
    let fmt;
    const up=()=>{
      if(!fmt)try{fmt=new Intl.DateTimeFormat('en-US',{timeZone:cd.dataset.tz||'Africa/Nairobi',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:!1});}catch{return;}
      const m=fmt.format(new Date()).match(/([A-Z][a-z])\\w*\\W+(\\d+):(\\d+)/);if(!m)return;
      const wd=Math.max(0,'SuMoTuWeThFrSa'.indexOf(m[1])/2),mn=+m[2]%24*60+ +m[3],W=10080,nw=wd*1440+mn;
      let lv=0,b=null,bm=W;
      sv.forEach(s=>{const sw=s[0]*1440+s[1];if((nw-sw+20+W)%W<20+(s[2]||120))lv=1;else{const u=(sw-nw+W)%W;if(u<bm){bm=u;b=s;}}});
      let tx=lv?(I.pLv||'Doors Open · Worship in Progress'):'';
      if(!lv&&b){
        if(b[0]===wd&&b[1]>mn){
          const h=bm/60|0,r=bm%60,u=[h&&F(I.pH||'{h}h',{h}),(r||!h)&&F(I.pM||'{m}m',{m:r})].filter(Boolean).join(' ');
          tx=F(I.pTd||'Today · Service starts in {duration}',{duration:u});
        }else tx=b[0]===(wd+1)%7&&bm<=2880?F(I.pTm||'Tomorrow · {service} at {time}',{service:b[3],time:b[4]}):F(I.pNx||'Next Gathering · {day} {time}',{day:DN[b[0]],time:b[4]});
      }
      if(tx){cd.textContent=tx;X('hero-pulse',tx);qa('.ldot').forEach(x=>x.classList.toggle('live',!!lv));}
    },vis=()=>!d.hidden&&up();
    (window.requestIdleCallback||setTimeout)(up,200);setInterval(vis,6e4);d.addEventListener('visibilitychange',vis);
  }

  const adv=q('visitor-advisor');
  if(adv){
    const T=adv.querySelectorAll('[role=tab]'),P=adv.querySelectorAll('[role=tabpanel]'),wa=q('adv-wa'),pl=q('adv-plan'),
      K={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1};
    let cur=0;
    const pk=(x,fc)=>{
      cur=(x+T.length)%T.length;
      T.forEach((t,i)=>{t.setAttribute('aria-selected',i===cur);t.tabIndex=i===cur?0:-1;});
      P.forEach((p,i)=>{p.hidden=i!==cur;p.classList.toggle('adv-in',i===cur);});
      if(wa&&wa.dataset.ph)wa.href='https://wa.me/'+wa.dataset.ph+'?text='+encodeURIComponent(T[cur].textContent+' — '+d.title);
      if(fc)T[cur].focus();
    };
    T.forEach((t,i)=>{
      t.onclick=()=>pk(i);
      t.onkeydown=e=>{const k=e.key,s=K[k];if(s||k==='Home'||k==='End'){pd(e);pk(s?i+s:k<'H'?T.length-1:0,1);}};
    });
    if(pl)pl.onclick=()=>{
      const f=q('visit-form');
      if(f){
        if(!f.notes.value||[...T].some(t=>f.notes.value===t.textContent))f.notes.value=T[cur].textContent;
        f.party_size.value=P[cur].dataset.party||1;
        setTimeout(()=>f.visitor_name.focus(),80);
      }
    };
  }

  const oft=q('of-show-en'),ofb=q('our-father');
  if(oft&&ofb)oft.onchange=()=>ofb.classList.toggle('show-en',oft.checked);
`);

const SCRIPT_CORE_TAIL = minifyJs(`
  const M={cf:'cc-ok','visit-form':'vok',kf:'cok',tf:'tok','of-form':'of-thanks'};
  d.addEventListener('submit',e=>{
    const f=e.target,id=f.id,A=f.classList.contains('af'),P=f.classList.contains('pf');
    if(!M[id]&&!A&&!P)return;
    pd(e);
    const b=f.querySelector('button');
    if((A||P)&&b&&b.classList.contains('done'))return;
    if(!A&&!P&&b)b.disabled=!0;
    fetch(f.action,{method:'POST',body:A||P||id==='of-form'?void 0:new FormData(f),headers:{Accept:'application/json'}}).then(r=>r.json()).then(x=>{
      if(A||P){if(x&&x.ok&&b){b.classList.add('done');const n=b.querySelector('span');if(n)n.textContent=x[A?'amen_count':'praise_count'];}return;}
      if(!x||!x.ok){if(id==='of-form')f.submit();return;}
      if(id!=='of-form')f.reset();
      S(M[id],'block');
      if(id==='of-form')X('of-count',x.label);
      else if(id==='cf'){
        const ul=q('cc-ul'),c=x.candle;
        X('cc-n',x.total||1);X('cc-l',x.total===1?(I.c1||'Candle Lit'):(I.cN||'Candles Lit'));S('cc-e','none');
        if(ul&&c){
          ul.style.display='flex';const it=H('li'),sp=H('span');
          sp.append(H('strong','',c.first_name||I.an||'Anonymous'),c.intention?' — '+c.intention:' '+(I.lp||'lit a candle in prayer'));
          it.append(sp);ul.prepend(it);
        }
      }else if(id==='tf'&&x.testimony){
        const ls=q('tl'),t=x.testimony;S('te','none');
        if(ls){
          const a=H('article','ti'),ft=H('div','tfoot');
          ft.append(H('strong','','— '+(t.author_name||I.cm||'Church Member')));
          a.append(H('p','','“'+t.body+'”'),ft);ls.prepend(a);
        }
      }
    }).catch(()=>{if(!A&&!P)f.submit();}).finally(()=>{if(!A&&!P&&b)b.disabled=!1;});
  });
  const vb=q('vbtn');
  if(vb)vb.onclick=()=>{
    const Z=1080,cv=H('canvas'),c=cv.getContext('2d');cv.width=cv.height=Z;if(!c)return;
    c.fillStyle='#181512';c.fillRect(0,0,Z,Z);c.strokeStyle='#d4a853';c.lineWidth=4;c.strokeRect(48,48,984,984);c.textAlign='center';
    const R=getComputedStyle(d.documentElement),sf=R.getPropertyValue('--fs'),df=R.getPropertyValue('--fd'),
      T=s=>(d.querySelector(s)||{}).textContent||'',W=(k,f,t,y)=>{c.fillStyle=k;c.font=f;c.fillText(t,540,y);};
    W('#d4a853','700 24px '+sf,I.sw||'SCRIPTURE OF THE WEEK',150);
    let l='',y=330;c.fillStyle='#fff';c.font='500 50px '+df;
    T('.sq').trim().split(/\\s+/).forEach(w=>{const t=l?l+' '+w:w;c.measureText(t).width>820&&l?(c.fillText(l,540,y),l=w,y+=68):l=t;});
    if(l)c.fillText(l,540,y);
    W('#e3b98a','600 32px '+sf,T('.sref'),y+86);
    W('#fffe','600 30px '+df,T('.b-nm'),910);
    W('#fffa','500 22px '+sf,vb.dataset.city||'',952);
    Object.assign(H('a'),{download:'verse-of-the-week.png',href:cv.toDataURL()}).click();
  };
})();
`);

/**
 * DANISH MASTER SHELL ARCHITECTURAL CHURCH WEBSITE (<= 45 KB raw HTML, 0 external font requests).
 */
export function renderChurchModernHtml(
  church: ChurchRecord,
  photos: ChurchPhoto[],
  origin: string,
  candles: PrayerCandle[] = [],
  candleJustLit = false,
  notices: ChurchNotice[] = [],
  sermons: ChurchSermon[] = [],
  testimonies: ChurchTestimony[] = [],
  customBlocks: Array<{ title: string; badge?: string; body: string }> = [],
  ourFather?: OurFatherViewState,
  locale = 'en'
): string {
  const loc = resolveLocale(locale);
  const bundle = getLocaleBundle(loc);
  const th = (key: MessageKey, vars?: TranslationVars) => escapeHtml(t(loc, key, vars));
  const tph = (base: PluralBaseKey, count: number, vars?: TranslationVars) =>
    escapeHtml(tp(loc, base, count, vars));
  const langAmp = loc !== 'en' ? `&lang=${encodeURIComponent(loc)}` : '';

  const p = getArchPalette(church);
  const services = parseServices(church.services_json);
  const ministries = parseMinistries(church.ministries_json);
  const telHref = cleanTelHref(church.phone);
  const waHref = cleanWhatsAppHref(church.whatsapp || church.phone, church.name);
  const waDigits = String(church.whatsapp || church.phone || '').replace(/\D/g, '');
  const waShortHref = waDigits ? `https://wa.me/${waDigits}` : '';
  const liveUrl = sanitizeUrl(church.livestream_url);
  const mapsQuery = encodeURIComponent(`${church.name}, ${church.area || church.city}, ${church.country}`);
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
  const googleReviewHref = buildGoogleReviewUrl(church);
  const updatedText = formatLastUpdated(church.updated_at);
  const isSda = /adventist|\bsda\b/i.test(`${church.denomination} ${church.name}`);
  const timeZone = resolveChurchTimeZone(church.country, (church as { timezone?: string }).timezone);
  const parsedSchedule = parseServiceSchedule(church.services_json, church);
  const pulse = computeServicePulse(parsedSchedule, { timeZone, locale: loc, isSda });
  const scheduleJson = serializeScheduleForClient(parsedSchedule);
  const advisorHtml = renderVisitorAdvisorModernHtml(church, loc);
  const shareUrl = church.short_code > 0 ? `${origin}/${church.short_code}` : `${origin}/c/${church.slug}`;
  const waShareChurchHref = `https://wa.me/?text=${encodeURIComponent(
    t(loc, 'share.whatsappInvite', { church: church.name, city: church.city, url: shareUrl })
  )}`;
  const heroPos = church.hero_focus === 'top' ? 'top' : church.hero_focus === 'bottom' ? 'bottom' : 'center';

  const heroImgHtml = church.hero_photo_key
    ? `<img src="/media/${escapeHtml(church.hero_photo_key)}" alt="${escapeHtml(church.name)}" style="object-position:${heroPos}" class="zimg" loading="eager">`
    : `<div class="sart">
        <svg viewBox="0 0 400 300" fill="none" stroke="#f0c497" aria-hidden="true">
          <path d="M110 290V145c0-61 40-103 90-103s90 42 90 103v145" stroke-opacity=".3" stroke-width="1.4"/>
          <path d="M138 290V152c0-46 28-80 62-80s62 34 62 80v138" stroke-opacity=".22" stroke-dasharray="3 5"/>
          <path d="M200 108v84m-32-52h64" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="200" cy="140" r="56" stroke-opacity=".16"/>
        </svg>
        <div class="sa-tp">
          <span class="gp">${escapeHtml(church.local_greeting || t(loc, 'common.welcomeHome'))}</span>
          <span class="sa-ct">${escapeHtml(church.city)}, ${escapeHtml(church.country)}</span>
        </div>
        <div class="sa-ft">
          <div>
            <strong>${escapeHtml(church.name)}</strong>
            <span>${escapeHtml(church.denomination || t(loc, 'common.christianFellowship'))}</span>
          </div>
          <a class="gp" href="#visit">${th('nav.planVisitArrow')}</a>
        </div>
      </div>`;

  const logoHtml = church.logo_photo_key
    ? `<img class="b-img" src="/media/${escapeHtml(church.logo_photo_key)}" alt="${th('brand.logoAlt', { church: church.name })}">`
    : '<span class="b-bar" aria-hidden="true"></span>';

  const primaryService = services[0]
    ? `${services[0].day} · ${services[0].time}`
    : t(loc, 'hero.primaryServiceFallback');

  const servicesCardsHtml =
    services.length > 0
      ? services
          .map(
            (s, i) => `
          <article class="sc" data-r>
            <div class="snum">0${i + 1}</div>
            <h3>${escapeHtml(s.day)}</h3>
            <p class="stime">${escapeHtml(s.time)}</p>
            <p class="snote">${th('services.cardNote')}</p>
          </article>`
          )
          .join('')
      : `<article class="sc" data-r>
          <div class="snum">01</div>
          <h3>${th('services.fallbackTitle')}</h3>
          <p class="stime">${th('services.fallbackTime')}</p>
          <p class="snote">${th('services.fallbackNote')}</p>
        </article>`;

  const noticesListHtml =
    notices.length > 0
      ? notices
          .slice(0, 5)
          .map(
            (n) => `
          <article class="nrow">
            <div class="nhd">
              <strong>${escapeHtml(n.title)}</strong>
              ${n.event_date ? `<span class="tag">${escapeHtml(n.event_date)}</span>` : n.month_label ? `<span class="tag">${escapeHtml(n.month_label)}</span>` : ''}
            </div>
            ${n.body ? `<p>${escapeHtml(n.body)}</p>` : ''}
          </article>`
          )
          .join('')
      : `<p class="enote">${th('notices.empty')}</p>`;

  const sermonsListHtml =
    sermons.length > 0
      ? sermons
          .slice(0, 4)
          .map((s) => {
            const mediaHref = sanitizeUrl(s.media_url);
            return `
            <article class="srow">
              <div class="nhd">
                <strong>${escapeHtml(s.title)}</strong>
                ${s.preached_date ? `<span class="tag">${escapeHtml(s.preached_date)}</span>` : ''}
              </div>
              <div class="smeta">${escapeHtml([s.speaker, s.scripture].filter(Boolean).join(' · '))}</div>
              ${s.summary ? `<p>${escapeHtml(s.summary)}</p>` : ''}
              ${mediaHref ? `<a class="tlink" href="${escapeHtml(mediaHref)}" target="_blank" rel="noopener">${th('sermons.listenWatch')}</a>` : ''}
            </article>`;
          })
          .join('')
      : `<p class="enote">${th('sermons.empty')}</p>`;

  const ministriesListHtml =
    ministries.length > 0
      ? ministries
          .map(
            (m) => `
          <article class="fc" data-r>
            <span class="ftag">${escapeHtml(m.schedule || t(loc, 'common.fellowship'))}</span>
            <h3>${escapeHtml(m.name)}</h3>
            <p>${escapeHtml(m.description || t(loc, 'ministries.openToAll'))}</p>
          </article>`
          )
          .join('')
      : (
          [
            ['ministries.default1.name', 'ministries.default1.schedule', 'ministries.default1.desc'],
            ['ministries.default2.name', 'ministries.default2.schedule', 'ministries.default2.desc'],
            ['ministries.default3.name', 'ministries.default3.schedule', 'ministries.default3.desc'],
            ['ministries.default4.name', 'ministries.default4.schedule', 'ministries.default4.desc']
          ] as const
        )
          .map(
            ([nKey, sKey, dKey]) => `
          <article class="fc" data-r>
            <span class="ftag">${th(sKey)}</span>
            <h3>${th(nKey)}</h3>
            <p>${th(dKey)}</p>
          </article>`
          )
          .join('');

  const galleryHtml =
    photos.length > 0
      ? photos
          .slice(0, 6)
          .map(
            (ph) => `
          <figure class="pc" data-r>
            <div class="pm">
              <img src="/media/${escapeHtml(ph.r2_key)}" alt="${escapeHtml(ph.caption || church.name)}" class="zimg" loading="lazy">
            </div>
            ${ph.caption ? `<figcaption>${escapeHtml(ph.caption)}</figcaption>` : ''}
          </figure>`
          )
          .join('')
      : (
          [
            ['gallery.slot1.label', 'gallery.slot1.title', 'gallery.slot1.desc'],
            ['gallery.slot2.label', 'gallery.slot2.title', 'gallery.slot2.desc'],
            ['gallery.slot3.label', 'gallery.slot3.title', 'gallery.slot3.desc']
          ] as const
        )
          .map(
            ([lKey, tKey, dKey]) => `
          <div class="ps" data-r>
            <span class="slbl">${th(lKey)}</span>
            <h3>${th(tKey)}</h3>
            <p>${th(dKey)}</p>
          </div>`
          )
          .join('');

  const altarCandlesCount = Math.min(Math.max(candles.length, 3), 10);
  const altarSvgHtml = renderAltarSvg(altarCandlesCount);

  const candleItemsHtml = candles
    .slice(0, 8)
    .map(
      (c) => `
      <li>
        <span><strong>${escapeHtml(c.first_name || t(loc, 'common.anonymous'))}</strong>${c.intention ? ` — ${escapeHtml(c.intention)}` : ` ${th('prayer.litInPrayer')}`}</span>
        <form class="af" method="POST" action="/c/${escapeHtml(church.slug)}/candle/${escapeHtml(c.id)}/amen">
          <button>${icons.amen(13)} ${th('common.amen')} <span class="amen-num">${c.amen_count || 0}</span></button>
        </form>
      </li>`
    )
    .join('');

  const testimoniesHtml =
    testimonies.length > 0
      ? testimonies
          .slice(0, 5)
          .map(
            (tItem) => `
          <article class="ti">
            <p>&ldquo;${escapeHtml(tItem.body)}&rdquo;</p>
            <div class="tfoot">
              <strong>&mdash; ${escapeHtml(tItem.author_name || t(loc, 'common.churchMember'))}</strong>
              <form class="pf" method="POST" action="/c/${escapeHtml(church.slug)}/testimony/${escapeHtml(tItem.id)}/praise">
                <button>${icons.amen(13)} ${th('testimonies.praiseBtn')} <span>${tItem.praise_count || 0}</span></button>
              </form>
            </div>
          </article>`
          )
          .join('')
      : `<p id="te" class="enote">${th('testimonies.empty')}</p>`;

  const audioHtml = church.audio_mime
    ? `<div class="abox">
        <div class="albl">${icons.mic(15)} <span>${escapeHtml(church.audio_title || t(loc, 'spotlight.audioFallbackTitle'))}</span></div>
        <audio controls class="ael" preload="none" src="/audio/${escapeHtml(church.slug)}"></audio>
      </div>`
    : '';

  const verseText = church.verse_text || 'The Lord bless you and keep you; the Lord make his face shine upon you and give you peace.';
  const verseRef = church.verse_ref || 'Numbers 6:24–26';

  const mobileMoneyLabel = church.mobile_money_label || 'M-Pesa';
  const currencyCode = church.currency_code || 'KES';
  const projectTitle = (church.project_title || '').trim();
  const projectGoal = Number(church.project_goal || 0);
  const projectRaised = Number(church.project_raised || 0);
  const projectPct = projectGoal > 0 ? Math.min(100, Math.round((projectRaised / projectGoal) * 100)) : 0;
  const fmtNum = (n: number) => {
    try {
      return n.toLocaleString(loc);
    } catch {
      return n.toLocaleString('en-US');
    }
  };
  const projectBarHtml = projectTitle
    ? `<div class="pbox">
        <div class="phead">
          <strong>${escapeHtml(projectTitle)}</strong>
          ${projectGoal > 0 ? `<span class="tag">${th('giving.projectReached', { pct: projectPct })}</span>` : ''}
        </div>
        ${
          projectGoal > 0
            ? `<div class="ptrack"><div class="pfill" style="width:${projectPct}%"></div></div>
               <div class="pmeta">${th('giving.projectProgress', { currency: currencyCode, raised: fmtNum(projectRaised), goal: fmtNum(projectGoal) })}</div>`
            : ''
        }
        ${church.project_note ? `<p class="pmeta">${escapeHtml(church.project_note)}</p>` : ''}
      </div>`
    : '';

  const hasGiving = Boolean(church.show_giving && (church.mpesa_paybill || church.mpesa_account || projectTitle));
  const hasLivestream = Boolean(church.show_livestream && liveUrl);
  const hasPhotos = photos.length > 0;
  const hasZoomPhotos = Boolean(church.hero_photo_key || hasPhotos);

  const givingPanelHtml = hasGiving
    ? `<div class="pnl" data-r>
          <span class="eys">${th('giving.eyebrow')}</span>
          <h3 class="pt">${th('giving.title', { method: mobileMoneyLabel })}</h3>
          <p class="pl">${th('giving.lead', { method: mobileMoneyLabel })}</p>
          ${projectBarHtml}
          <div class="mbox">
            ${
              church.mpesa_paybill
                ? `<div class="mrow">
                    <div><span class="mlbl">${th('giving.paybillLabel', { method: mobileMoneyLabel })}</span><strong>${escapeHtml(church.mpesa_paybill)}</strong></div>
                    <button type="button" class="cbtn" data-copy="${escapeHtml(church.mpesa_paybill)}">${th('common.copy')}</button>
                  </div>`
                : ''
            }
            ${
              church.mpesa_account
                ? `<div class="mrow">
                    <div><span class="mlbl">${th('giving.accountLabel')}</span><strong>${escapeHtml(church.mpesa_account)}</strong></div>
                    <button type="button" class="cbtn" data-copy="${escapeHtml(church.mpesa_account)}">${th('common.copy')}</button>
                  </div>`
                : ''
            }
          </div>
          ${
            hasLivestream
              ? `<div class="lstrip"><span>${th('giving.unableInPerson')}</span><a class="tlink" href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener">${th('giving.openLivestreamArrow')}</a></div>`
              : ''
          }
        </div>`
    : `<div class="pnl" data-r>
          <span class="eys">${th('connect.eyebrow')}</span>
          <h3 class="pt">${th('connect.title')}</h3>
          <p class="pl">${th('connect.lead')}</p>
          <div class="br mt">
            <a class="btn bp" href="/c/${escapeHtml(church.slug)}/contact.vcf">${icons.phone(15)} ${th('findUs.saveContactBtn')}</a>
            <a class="btn bo" href="/c/${escapeHtml(church.slug)}/calendar.ics">${icons.calendar(15)} ${th('connect.addSundayBtn')}</a>
            <a class="btn bo" href="${escapeHtml(waShareChurchHref)}" target="_blank" rel="noopener">${icons.whatsapp(15)} ${th('connect.shareWhatsappBtn')}</a>
          </div>
          ${
            hasLivestream
              ? `<div class="lstrip"><span>${th('connect.watchOnline')}</span><a class="tlink" href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener">${th('giving.openLivestreamArrow')}</a></div>`
              : ''
          }
        </div>`;

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Church',
    name: church.name,
    address: {
      '@type': 'PostalAddress',
      streetAddress: church.area || church.directions || church.city,
      addressLocality: church.city,
      addressCountry: church.country
    },
    telephone: church.phone || undefined,
    url: `${origin}/c/${church.slug}`
  }).replace(/</g, '\\u003c');

  const rootVarsCss = minifyCss(`:root{
    --bg:${p.bg};--sf:${p.surface};--sw:${p.surfaceWarm};
    --ac:${p.accent};--ad:${p.accentDeep};--as:${p.accentSoft};--oa:${p.onAccent};
    --gd:${p.gold};--gi:${p.goldInk};
    --ink:${p.ink};--is:${p.inkSoft};--mu:${p.muted};
    --ln:${p.line};--ls:${p.lineStrong};--hb:${p.headerBg};
    --ub:${p.dark ? '#070c0a' : '#141311'};
    --dk:${p.dark ? '#111c18f0' : '#141311f0'};
    --fd:'Iowan Old Style',Palatino,Georgia,serif;
    --fs:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;
    --sh:0 10px 30px ${p.dark ? '#0f0f0f47' : '#0f0f0f0d'};
    --ez:cubic-bezier(.22,1,.36,1)
  }`);

  const seasonKey = (church.church_season || 'normal').toLowerCase();
  const seasons: Record<string, { label: MessageKey; sub: MessageKey; bg: string }> = {
    easter: { label: 'season.easter.label', sub: 'season.easter.sub', bg: 'linear-gradient(90deg,#5b21b6,#8c6d32)' },
    christmas: { label: 'season.christmas.label', sub: 'season.christmas.sub', bg: 'linear-gradient(90deg,#7f1d1d,#14532d)' },
    harvest: { label: 'season.harvest.label', sub: 'season.harvest.sub', bg: 'linear-gradient(90deg,#78350f,#b45309)' },
    fasting: { label: 'season.fasting.label', sub: 'season.fasting.sub', bg: 'linear-gradient(90deg,#1e3a5f,#334155)' },
    revival: { label: 'season.revival.label', sub: 'season.revival.sub', bg: 'linear-gradient(90deg,#8c4427,#141311)' }
  };
  const seasonInfo = seasons[seasonKey];
  const seasonBannerHtml = seasonInfo
    ? `<div class="sbar" style="background:${seasonInfo.bg}"><strong>${th(seasonInfo.label)}</strong> &nbsp;&middot;&nbsp; <span>${th(seasonInfo.sub)}</span></div>`
    : '';

  const pageCss = [
    rootVarsCss,
    BASE_MODERN_CSS,
    seasonInfo ? CSS_SEASON : '',
    church.logo_photo_key ? CSS_LOGO_IMG : CSS_LOGO_BAR,
    church.hero_photo_key ? '' : CSS_HERO_ART,
    church.audio_mime ? CSS_AUDIO : '',
    church.show_candles ? CSS_CANDLES : '',
    customBlocks.length > 0 ? CSS_CUSTOM_BLOCKS : '',
    hasPhotos ? CSS_PHOTOS : CSS_PHOTO_SLOTS,
    hasZoomPhotos ? CSS_ZOOM : '',
    hasGiving ? CSS_GIVING : '',
    projectTitle ? CSS_PROJECT : '',
    hasLivestream ? CSS_LIVESTREAM : ''
  ].join('');

  const pageScript = [
    SCRIPT_CORE_HEAD,
    hasGiving ? SCRIPT_GIVING : '',
    hasZoomPhotos ? SCRIPT_ZOOM : '',
    SCRIPT_CORE_TAIL
  ].join('');

  const dirAttr = bundle.dir === 'rtl' ? ' dir="rtl"' : '';
  const bodyI18nAttr =
    loc === 'en'
      ? ''
      : ` data-i="${escapeHtml(
          JSON.stringify({
            wd: t(loc, 'pulse.weekdays'),
            pLv: t(loc, 'pulse.live'),
            pTd: t(loc, 'pulse.todayIn'),
            pH: t(loc, 'pulse.h'),
            pM: t(loc, 'pulse.m'),
            pTm: t(loc, 'pulse.tomorrowAt'),
            pNx: t(loc, 'pulse.nextAt'),
            cp: t(loc, 'common.copied'),
            c1: t(loc, 'prayer.candleLitLabel.one'),
            cN: t(loc, 'prayer.candleLitLabel.other'),
            an: t(loc, 'common.anonymous'),
            lp: t(loc, 'prayer.litInPrayer'),
            cm: t(loc, 'common.churchMember'),
            sw: t(loc, 'spotlight.scriptureCanvasHeading')
          })
        )}"`;

  const dotClass = pulse.isLive ? 'ldot live' : 'ldot';
  const iconSpriteHtml = renderIconSprite({
    candles: Boolean(church.show_candles),
    audio: Boolean(church.audio_mime),
    mega: !waShortHref
  });

  return compactHtml(`<!DOCTYPE html>
<html lang="${escapeHtml(bundle.code)}"${dirAttr}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="${p.accent}">
<link rel="manifest" href="/c/${escapeHtml(church.slug)}/manifest.webmanifest">
${robotsMeta(church)}
<title>${escapeHtml(church.name)} — ${escapeHtml(church.city)}, ${escapeHtml(church.country)}</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='%23141311'/><path d='M16 6v20M10 12h12' stroke='%23d4a853' stroke-width='2.6' stroke-linecap='round'/></svg>">
<meta name="description" content="${escapeHtml(
    church.welcome_text || t(loc, 'meta.descriptionFallback', { church: church.name, city: church.city, country: church.country })
  )}">
<script type="application/ld+json">${jsonLd}</script>
<style>${pageCss}</style>
</head>
<body${bodyI18nAttr}>
${iconSpriteHtml}
<div class="ubar">
  <div class="w ub-in">
    <div class="ub-l">
      <span class="${dotClass}" aria-hidden="true"></span>
      <span id="sunday-countdown" data-tz="${escapeHtml(timeZone)}" data-svc="${escapeHtml(scheduleJson)}">${escapeHtml(pulse.text)}</span>
      <span>· ${th('common.updated', { date: updatedText })}</span>
    </div>
    <div class="ub-r">
      <a href="/c/${escapeHtml(church.slug)}/resources">${th('common.hymnsLessons')}</a>
      <a href="/c/${escapeHtml(church.slug)}?lite=1${escapeHtml(langAmp)}">${th('common.oldNokiaLite')}</a>
      <a href="/c/${escapeHtml(church.slug)}/poster">${th('common.a4Poster')}</a>
    </div>
  </div>
</div>
${seasonBannerHtml}
<header class="shdr">
  <div class="w hd-in">
    <a class="blink" href="#top">
      ${logoHtml}
      <div class="b-txt">
        <span class="b-nm">${escapeHtml(church.name)}</span>
        <span class="b-sb">${escapeHtml(church.denomination || t(loc, 'common.communityChurch'))} · ${escapeHtml(church.city)}</span>
      </div>
    </a>
    <nav class="nlinks" aria-label="${th('nav.ariaLabel')}">
      <a href="#services">${th('nav.services')}</a>
      <a href="#notices">${th('nav.noticeboard')}</a>
      <a href="#ministries">${th('nav.ministries')}</a>
      <a href="#our-father">${th('nav.ourFather')}</a>
      <a href="#prayer">${th('nav.prayerCandles')}</a>
      <a href="#find-us">${th('nav.findUs')}</a>
    </nav>
    <div class="hact">
      ${waShortHref ? `<a class="btn bo" href="${escapeHtml(waShortHref)}" target="_blank">${icons.whatsapp(15)} ${th('common.whatsapp')}</a>` : ''}
      <a class="btn bp" href="#visit">${th('nav.planVisit')}</a>
    </div>
  </div>
</header>
<main id="top">
  <section class="hero">
    <div class="w hgrid">
      <div>
        <div class="ey">
          <span>${escapeHtml(church.city)}, ${escapeHtml(church.country)}</span>
          ${church.local_greeting ? `<span class="gp">${escapeHtml(church.local_greeting)}</span>` : ''}
        </div>
        <div class="hpulse">
          <span class="${dotClass}" aria-hidden="true"></span>
          <span id="hero-pulse">${escapeHtml(pulse.text)}</span>
        </div>
        <h1>${splitHeroHeadline(church.name)}</h1>
        <p class="hlead">${escapeHtml(
          church.welcome_text || t(loc, 'hero.welcomeFallback', { church: church.name, city: church.city })
        )}</p>
        <div class="br">
          <a class="btn bp" href="#visit">${th('hero.planFirstVisit')}</a>
          ${waHref ? `<a class="btn bo" href="${escapeHtml(waHref)}" target="_blank">${icons.whatsapp(15)} ${th('hero.whatsappChurch')}</a>` : telHref ? `<a class="btn bo" href="tel:${escapeHtml(telHref)}">${icons.phone(15)} ${th('hero.callChurch')}</a>` : ''}
          <a class="btn bg" href="/c/${escapeHtml(church.slug)}/calendar.ics">${icons.calendar(15)} ${th('hero.saveSunday')}</a>
        </div>
        <div class="hfacts">
          <div>
            <span class="flbl">${th('hero.factGathering')}</span>
            <span class="fval">${escapeHtml(primaryService)}</span>
          </div>
          <div>
            <span class="flbl">${th('hero.factNeighbourhood')}</span>
            <span class="fval">${escapeHtml(church.area || `${church.city}, ${church.country}`)}</span>
          </div>
          <div>
            <span class="flbl">${th('hero.factPrayerWall')}</span>
            <span class="fval">${tph('hero.candlesBurning', candles.length)}</span>
          </div>
        </div>
      </div>
      <div class="pframe">
        ${heroImgHtml}
      </div>
    </div>
  </section>
  <section class="sec-w">
    <div class="w sgrid">
      <div class="pnl" data-r>
        <span class="eys">${th('spotlight.pastorEyebrow')}</span>
        <h2 class="pt">${th('spotlight.thisWeekAt', { church: church.name })}</h2>
        <p class="atext">${escapeHtml(church.announcement || t(loc, 'spotlight.announcementFallback'))}</p>
        ${audioHtml}
      </div>
      <aside class="pnl spanel" data-r>
        <span class="eys">${th('spotlight.scriptureEyebrow')}</span>
        <blockquote class="sq">&ldquo;${escapeHtml(verseText)}&rdquo;</blockquote>
        <div class="sref">— ${escapeHtml(verseRef)}</div>
        <button type="button" id="vbtn" class="btn bo vbtn" data-city="${escapeHtml(`${church.city}, ${church.country}`)}">${th('spotlight.downloadVerseCard')}</button>
      </aside>
    </div>
  </section>
  <section id="services" class="sec">
    <div class="w">
      <div class="shd" data-r>
        <div>
          <span class="ey">${th('services.eyebrow')}</span>
          <h2>${th('services.title')}</h2>
        </div>
        <p>${th('services.lead')}</p>
      </div>
      <div class="svc-g">
        ${servicesCardsHtml}
      </div>
    </div>
  </section>
  <section id="notices" class="sec-w">
    <div class="w">
      <div class="shd" data-r>
        <div>
          <span class="ey">${th('notices.eyebrow')}</span>
          <h2>${th('notices.sectionTitle')}</h2>
        </div>
        <p>${th('notices.sectionLead')}</p>
      </div>
      <div class="bgrid">
        <div class="pnl" data-r>
          <span class="eys">${th('notices.upcomingEyebrow')}</span>
          <h3 class="pt">${th('notices.panelTitle')}</h3>
          ${noticesListHtml}
          <a class="tlink" href="/c/${escapeHtml(church.slug)}/notices">${th('notices.viewArchive')}</a>
        </div>
        <div class="pnl" data-r>
          <span class="eys">${th('sermons.eyebrow')}</span>
          <h3 class="pt">${th('sermons.panelTitle')}</h3>
          ${sermonsListHtml}
        </div>
      </div>
    </div>
  </section>
  <section id="ministries" class="sec">
    <div class="w">
      <div class="shd" data-r>
        <div>
          <span class="ey">${th('ministries.eyebrow')}</span>
          <h2>${th('ministries.title')}</h2>
        </div>
        <p>${th('ministries.lead')}</p>
      </div>
      <div class="fgrid4">
        ${ministriesListHtml}
      </div>
    </div>
  </section>
  ${renderOurFatherModernSection(church, ourFather || { total: 0, justPrayed: false, globeUrl: '' }, loc)}
  ${
    church.show_candles
      ? `<section id="prayer" class="sanc">
          <div class="w sanc-g">
            <div data-r>
              <span class="ey">${th('prayer.eyebrow')}</span>
              <h2>${th('prayer.title')}</h2>
              <p class="slead">${th('prayer.lead', { city: church.city })}</p>
              <div class="abar" aria-hidden="true">${altarSvgHtml}</div>
              <div class="cstat">
                <span id="cc-n">${candles.length}</span>
                <span id="cc-l">${tph('prayer.candleLitLabel', candles.length)}</span>
              </div>
              <p id="cc-e" class="chint"${candles.length > 0 ? ' style="display:none"' : ''}>${th('prayer.emptyHint')}</p>
              <ul id="cc-ul" class="clist"${candles.length > 0 ? '' : ' style="display:none"'}>
                ${candleItemsHtml}
              </ul>
            </div>
            <div class="spnl" data-r>
              <span class="eys">${th('prayer.formEyebrow')}</span>
              <h3 class="pt">${th('prayer.formTitle')}</h3>
              <div id="cc-ok" class="okb"${candleJustLit ? ' style="display:block"' : ''}>${th('prayer.litBanner')}</div>
              <form id="cf" class="fstack" method="POST" action="/c/${escapeHtml(church.slug)}/candle">
                <label>
                  <span>${th('prayer.firstNameLabel')}</span>
                  <input name="first_name" maxlength="40" placeholder="${th('prayer.firstNamePlaceholder')}">
                </label>
                <label>
                  <span>${th('prayer.intentionLabel')}</span>
                  <input name="intention" maxlength="120" placeholder="${th('prayer.intentionPlaceholder')}">
                </label>
                <button class="btn bgd">${icons.candle(16)} ${th('prayer.submitBtn')}</button>
              </form>
            </div>
          </div>
        </section>`
      : ''
  }
  ${
    customBlocks.length > 0
      ? `<section class="sec">
    <div class="w">
      <div class="shd" data-r>
        <div>
          <span class="ey">${th('customBlocks.eyebrow')}</span>
          <h2>${th('customBlocks.title')}</h2>
        </div>
        <p>${th('customBlocks.lead', { church: church.name })}</p>
      </div>
      <div class="grid-3">
        ${customBlocks
          .slice(0, 6)
          .map(
            (b) => `<article class="sc" data-r>
          <span class="eys">${escapeHtml(b.badge || t(loc, 'customBlocks.defaultBadge'))}</span>
          <h3>${escapeHtml(b.title)}</h3>
          <p class="snote">${escapeHtml(b.body)}</p>
        </article>`
          )
          .join('')}
      </div>
    </div>
  </section>`
      : ''
  }
  <section class="sec-w">
    <div class="w">
      <div class="shd" data-r>
        <div>
          <span class="ey">${th('gallery.eyebrow')}</span>
          <h2>${th('gallery.title')}</h2>
        </div>
        <p>${hasPhotos ? th('gallery.leadWithPhotos') : th('gallery.leadEmpty')}</p>
      </div>
      <div class="pgrid">
        ${galleryHtml}
      </div>
    </div>
  </section>
  <section id="visit" class="sec">
    <div class="w">
      <div class="shd" data-r>
        <div>
          <span class="ey">${th('visit.eyebrow')}</span>
          <h2>${th('visit.sectionTitle')}</h2>
        </div>
        <p>${th('visit.sectionLead')}</p>
      </div>
      ${advisorHtml}
      <div class="bgrid">
        <div class="pnl" data-r>
          <span class="eys">${th('visit.guestsEyebrow')}</span>
          <h3 class="pt">${th('visit.title')}</h3>
          <p class="pl">${th('visit.lead')}</p>
          <div id="vok" class="okb">${th('visit.okBanner')}</div>
          <form id="visit-form" class="fstack" method="POST" action="/c/${escapeHtml(church.slug)}/visit">
            <div class="frow">
              <label>
                <span>${th('visit.nameLabel')}</span>
                <input name="visitor_name" required maxlength="60" placeholder="${th('visit.namePlaceholder')}">
              </label>
              <label>
                <span>${th('visit.phoneLabel')}</span>
                <input name="visitor_phone" maxlength="32" placeholder="${th('visit.phonePlaceholder')}">
              </label>
            </div>
            <div class="frow">
              <label>
                <span>${th('visit.dateLabel')}</span>
                <input name="visit_date" maxlength="40" placeholder="${th('visit.datePlaceholder')}">
              </label>
              <label>
                <span>${th('visit.guestsLabel')}</span>
                <input name="party_size" type="number" min="1" max="20" value="1">
              </label>
            </div>
            <label>
              <span>${th('visit.notesLabel')}</span>
              <input name="notes" maxlength="160" placeholder="${th('visit.notesPlaceholder')}">
            </label>
            <button class="btn bp">${th('visit.submitBtn')}</button>
          </form>
        </div>
        <div id="pastor-care" class="pnl" data-r>
          <span class="eys">${th('care.eyebrow')}</span>
          <h3 class="pt">${th('care.title')}</h3>
          <p class="pl">${th('care.lead')}</p>
          <div id="cok" class="okb">${th('care.okBanner')}</div>
          <form id="kf" class="fstack" method="POST" action="/c/${escapeHtml(church.slug)}/care">
            <div class="frow">
              <label>
                <span>${th('visit.nameLabel')}</span>
                <input name="sender_name" required maxlength="60" placeholder="${th('care.namePlaceholder')}">
              </label>
              <label>
                <span>${th('visit.phoneLabel')}</span>
                <input name="sender_phone" maxlength="32" placeholder="${th('visit.phonePlaceholder')}">
              </label>
            </div>
            <label>
              <span>${th('care.topicLabel')}</span>
              <select name="topic">
                <option>${th('care.topic1')}</option>
                <option>${th('care.topic2')}</option>
                <option>${th('care.topic3')}</option>
                <option>${th('care.topic4')}</option>
                <option>${th('care.topic5')}</option>
                <option>${th('care.topic6')}</option>
                <option>${th('care.topic7')}</option>
              </select>
            </label>
            <label>
              <span>${th('care.messageLabel')}</span>
              <textarea name="message" required maxlength="500" placeholder="${th('care.messagePlaceholder')}"></textarea>
            </label>
            <button class="btn bo">${th('care.submitBtn')}</button>
          </form>
        </div>
      </div>
    </div>
  </section>
  <section class="sec-w">
    <div class="w bgrid">
      <div class="pnl" data-r>
        <span class="eys">${th('testimonies.eyebrow')}</span>
        <h3 class="pt">${th('testimonies.title')}</h3>
        <div id="tl">${testimoniesHtml}</div>
        <div id="tok" class="okb">${th('testimonies.okBanner')}</div>
        <form id="tf" class="fstack fsep" method="POST" action="/c/${escapeHtml(church.slug)}/testimony">
          <label>
            <span>${th('testimonies.firstNameLabel')}</span>
            <input name="author_name" maxlength="50" placeholder="${th('testimonies.firstNamePlaceholder')}">
          </label>
          <label>
            <span>${th('testimonies.bodyLabel')}</span>
            <textarea name="body" required maxlength="320" placeholder="${th('testimonies.bodyPlaceholder')}"></textarea>
          </label>
          <button class="btn bp">${th('testimonies.submitBtn')}</button>
        </form>
      </div>
      <div class="pnl rpanel" data-r>
        <span class="eys">${th('review.eyebrow')}</span>
        ${renderFiveStarsSvg(t(loc, 'review.starsAria'))}
        <h3 class="pt">${th('review.title', { church: church.name })}</h3>
        <p class="pl">${th('review.lead', { city: church.city })}</p>
        <div class="br mt">
          <a class="btn bp" href="${escapeHtml(googleReviewHref)}" target="_blank">${th('review.leaveReviewBtn')}</a>
          <a class="btn bo" href="${escapeHtml(waShareChurchHref)}" target="_blank">${icons.whatsapp(15)} ${th('review.inviteFriendBtn')}</a>
        </div>
      </div>
    </div>
  </section>
  <section id="find-us" class="sec">
    <div class="w bgrid">
      <div class="pnl" data-r>
        <span class="eys">${th('findUs.eyebrow')}</span>
        <h3 class="pt">${th('findUs.title')}</h3>
        <p class="pl">${escapeHtml(church.directions || church.area || `${church.city}, ${church.country}`)}</p>
        <div class="br mt">
          <a class="btn bp" href="${escapeHtml(mapsHref)}" target="_blank">${icons.mapPin(15)} ${th('findUs.openMapsBtn')}</a>
          ${telHref ? `<a class="btn bo" href="tel:${escapeHtml(telHref)}">${icons.phone(15)} ${escapeHtml(church.phone)}</a>` : ''}
          <a class="btn bo" href="/c/${escapeHtml(church.slug)}/contact.vcf">${th('findUs.saveContactBtn')}</a>
        </div>
      </div>
      ${givingPanelHtml}
    </div>
  </section>
</main>
<footer class="sftr">
  <div class="w fgrid">
    <div>
      <div class="f-br">${escapeHtml(church.name)}</div>
      <div>${th('footer.tagline', { location: church.area || `${church.city}, ${church.country}` })}</div>
    </div>
    <div class="flinks">
      <a href="/c/${escapeHtml(church.slug)}?lite=1${escapeHtml(langAmp)}">${th('common.oldNokiaLiteView')}</a>
      <a href="/c/${escapeHtml(church.slug)}/notices">${th('footer.monthlyNoticeboard')}</a>
      <a href="/c/${escapeHtml(church.slug)}/poster">${th('common.printPoster')}</a>
      <a href="/manage/${escapeHtml(church.slug)}">${th('common.pastorLogin')}</a>
    </div>
  </div>
</footer>
<nav class="mdock" aria-label="${th('dock.ariaLabel')}">
  ${telHref ? `<a href="tel:${escapeHtml(telHref)}">${icons.phone(16)}<span>${th('dock.call')}</span></a>` : `<a href="#find-us">${icons.mapPin(16)}<span>${th('dock.findUs')}</span></a>`}
  ${waShortHref ? `<a href="${escapeHtml(waShortHref)}" target="_blank">${icons.whatsapp(16)}<span>${th('common.whatsapp')}</span></a>` : `<a href="#notices">${icons.megaphone(16)}<span>${th('dock.notices')}</span></a>`}
  <a href="#prayer">${icons.candle(16)}<span>${th('dock.prayer')}</span></a>
  <a class="dp" href="#visit">${icons.calendar(16)}<span>${th('dock.visit')}</span></a>
</nav>
${
  hasZoomPhotos
    ? `<div id="lb" class="lbox" role="dialog" aria-modal="true" aria-label="${th('lightbox.ariaLabel')}"><button id="lb-x" class="lb-x" type="button" aria-label="${th('lightbox.closeAria')}">&times;</button><img id="lbi" alt=""></div>`
    : ''
}
<script>${pageScript}</script>
</body>
</html>`);
}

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
  PREVIEW_NOTICE_TEXT,
  resolveLocale,
  t,
  tp,
  type MessageKey,
  type PluralBaseKey,
  type PreviewOptions,
  type TranslationVars
} from '../i18n';
import {
  buildGoogleReviewUrl,
  cleanTelHref,
  cleanWhatsAppHref,
  escapeHtml,
  formatLastUpdated,
  getCountryUtcOffsetHours,
  parseMinistries,
  parseServices,
  sanitizeUrl
} from './lite-detect';
import { formatGivingAmount, resolveChurchGiving } from './giving';
import { renderIconSprite, spriteIcons as icons } from './icons';
import { compactHtml, minifyCss, minifyJs } from './minify';
import {
  OUR_FATHER_CSS,
  renderOurFatherModernSection,
  type OurFatherViewState
} from './our-father';
import {
  computeServicePulse,
  parseServiceSchedule as parsePulseSchedule,
  PLAYBRAND_SIGNATURE_CSS,
  renderVisitorAdvisorModernHtml,
  resolveChurchTimeZone,
  serializeScheduleForClient
} from './playbrand-signature';
import { isProtectedLocationHidden } from './safety';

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
    const h = 22 + (i % 3) * 5;
    return `<g${i ? ` transform="translate(${i * 32})"` : ''}><use class="fl" href="#i-fl"/><rect x="7" y="${44 - h}" width="12" height="${h}" rx="3"/></g>`;
  }).join('');
  return `<svg class="acs" width="${w}" height="46" viewBox="0 0 ${w} 46" aria-hidden="true">${items}</svg>`;
}

function renderFiveStarsSvg(ariaLabel: string): string {
  return `<svg class="str" width="102" height="18" viewBox="0 0 108 24" role="img" aria-label="${escapeHtml(ariaLabel)}" fill="#d4a853" stroke="#b5893e" stroke-width="1.2"><polygon id="i-st" points="12 2 15 8.3 22 9.3 17 14 18.2 21 12 17.8 5.8 21 7 14 2 9.3 9 8.3"/><use href="#i-st"/><use href="#i-st" x="21"/><use href="#i-st" x="42"/><use href="#i-st" x="63"/><use href="#i-st" x="84"/></svg>`;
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
body{margin:0;background:var(--bg);color:var(--i);font:15.5px/1.65 var(--fs);overflow-x:hidden}
h1,h2,h3{margin:0;font-family:var(--fd);font-weight:600}
p,blockquote,ul,ol,figure{margin:0;padding:0}
ul,ol{list-style:none}
img{max-width:100%;display:block}
a{color:inherit;text-decoration:none}
button,input,select,textarea{font:inherit;color:inherit}
button{cursor:pointer}
.ic{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0}
.af .ic,.pf1 .ic{width:13px;height:13px}
.md .ic,.bgd .ic{width:16px;height:16px}
.w{width:min(1160px,calc(100% - 40px));margin:0 auto}
.b-nm,.sq,.snm,.ct,.ti p,.fb,.as,.ofo span{font-family:var(--fd);font-weight:600}
.bs,.ey,.gp,.fl1,.eys,.sr1,.ft,.ct span:last-child,.slb,.ml{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
.bgd,.al,.stm,.tag,.tl,.af button,.pf1 button,.cb,.am b{font-weight:700}
.btn,.fv,.sc1,.sm,.fst label>span,.okb,.md a,.ofk,.ofn,.hp,.adv [role=tab]{font-weight:600}
.b-nm,.bs,.fl1,.fv,.sf1 strong,.sf1 span,.eys,.ft,.slb,.fst label,.fst label>span,.str,.ml,.ofo span{display:block}
.ui,.hi,.st,.sf1,.nh,.cl li,.tf,.mr,.fg,.ah{display:flex;justify-content:space-between;align-items:center;gap:12px}
.ul,.ur,.nl,.ha,.br,.al,.abr,.flk,.ofa,.am{display:flex;align-items:center}
.ui,.ul,.ur,.br,.fg,.flk,.ofa,.ah,.am{flex-wrap:wrap}
.bk,.btn,.ey,.tl,.af button,.pf1 button,.flk a,.oft,.ofw,.hp{display:inline-flex;align-items:center}
.hg,.hf,.shd,.sg,.svg,.bg2,.fg4,.sng,.pg,.frw,.ofg,.atb{display:grid}
.sa,.sp,.cl,.ps,.fst,.mb,.ofo{display:flex;flex-direction:column}
.snt,.nr p,.sr p,.fc p,.ps p{font-size:13.5px;color:var(--is);line-height:1.55}
.nl a,.btn,.fv,.cl li,.tl,.okb,.ftr,.oft,.ofk,.adv [role=tab]{font-size:13.5px}
.sr1,.tf,.ofn,.ofo em,.ae1{font-size:13px}
.sm,.ofr,.am b,.hp{font-size:12.5px}
.nl a,.bg,.shd p,.pl,.fst label>span,.flk a,.ofl,.ofn,.oft,.ofk,.ae1{color:var(--is)}
.bs,.en,.tf,.ml,.ftr,.ofo em,.ofr{color:var(--m)}
.eys,.ft,.slb,.sr1,.snm,.sm,.am b{color:var(--gi)}
.ey,.stm,.tag,.tl,.pf1 button,.nl a:hover,.flk a:hover,.bo:hover,.cb:hover{color:var(--a)}
.eys,.ft,.slb,.pt,.ti p{margin:0 0 10px}
.stm,.str,.sn h2,.ofb h2{margin:0 0 12px}
.ey,.sq,.snm,.okb,.ofl,.ofr{margin:0 0 14px}
.atb,.ofn,.ofo{margin:0 0 16px}
.hp,.ah,.hr h1,.pl,.at,.abr,.ct{margin:0 0 18px}
.btn,.oft,.ofw,.md a{min-height:44px}
.tl,.pf1 button,.af button,.cb{min-height:36px}
.pnl,.sp,.sc,.fc,.rp,.ps,.cb,.adv [role=tab]{background:var(--sf)}
.pnl,.sp,.sc,.fc,.rp{box-shadow:var(--sh)}
.pnl,.sp,.sc,.fc,.rp,.abx,.mr,.abd{border:1px solid var(--l)}
.hd,.sec,.sec-w,.nr,.sr,.ti{border-bottom:1px solid var(--l)}
.fsp,.ae1{border-top:1px solid var(--l)}
.fc,.rp,.adv{border-top:3px solid var(--g)}
.sec-w,.abx,.pf1 button,.mr,.abd{background:var(--sw)}
.gp,.btn,.tag,.af button,.pf1 button,.cb,.md,.md a,.hp,.adv [role=tab]{border-radius:999px}
.abx,.sc,.fc,.abr,.ps,.abd{border-radius:16px}
.cl li,.fst input,.fst select,.fst textarea,.okb,.mr{border-radius:12px}
.pnl,.sp,.rp,.pf,.spn{border-radius:22px}
.hr,.hg,.pf,.sa,.st,.sf1{position:relative}
.b-nm,.hr,.pf,.abr{overflow:hidden}
.b-nm,.bs,.nl a,.btn,.tag,.af button,.pf1 button{white-space:nowrap}
.ub{background:var(--ub);color:#fffd;font-size:12px}
.ui{padding:6px 0}
.ul,.ur{gap:12px}
.ld{width:7px;height:7px;border-radius:50%;background:#34d399;box-shadow:0 0 0 3px #34d39938;flex-shrink:0}
.ur a{display:inline-flex;align-items:center;min-height:28px;padding:2px 4px;color:#fffd}
.ur a:hover{color:#fff}
.hd{position:sticky;top:0;z-index:40;background:var(--hb)}
@media(min-width:681px){.hd{backdrop-filter:blur(12px)}}
.hi{min-height:74px;padding:10px 0;gap:20px}
.bk{gap:12px;min-width:0}
.bt{min-width:0}
.b-nm{font-size:23px;line-height:1.05;text-overflow:ellipsis;max-width:360px}
.bs{margin-top:2px}
.nl{gap:18px}
.nl a{font-weight:500}
.ha{gap:10px;flex-shrink:0}
section[id],#giving{scroll-margin-top:96px}
.btn{justify-content:center;gap:8px;padding:11px 22px;border:1px solid #0000;transition:transform .2s,background .2s}
.btn:hover{transform:translateY(-1px)}
.bp{background:var(--a);color:var(--oa);box-shadow:0 8px 20px #0002}
.bp:hover{background:var(--ad)}
.bo{background:var(--sf);border-color:var(--ls)}
.bo:hover,.cb:hover{border-color:var(--a)}
.bg{background:#0000;border-color:var(--l);padding:10px 16px;font-size:13px}
.bg:hover{border-color:var(--ls);color:var(--i)}
.bgd{background:var(--g);color:#141210}
.bgd:hover{filter:brightness(1.06)}
.br{gap:10px}
.mt{margin-top:18px}
.hr{padding:68px 0 78px;background:radial-gradient(circle at 84% 12%,#b8834a29,#0000 55%),#141619;color:#f5f3ef;border-bottom:1px solid #fff1}
.hg{z-index:2;grid-template-columns:minmax(0,1.06fr) minmax(0,.94fr);gap:52px;align-items:center}
.ey{gap:12px;letter-spacing:.17em}
.hr .ey,.sn .ey,.sn .eys{color:#e5b784}
.ey::before{content:'';width:22px;height:2px;background:var(--a)}
.gp{padding:4px 11px;background:#f0c49724;border:1px solid #f0c49747;color:#f0c497}
.hr h1{font-size:clamp(38px,4.8vw,62px);font-weight:500;line-height:1.05;letter-spacing:-.025em;color:#fff}
.hr h1 em{font-style:italic;color:#f0c497;font-weight:400}
.hl{margin:0 0 26px;font-size:16.5px;line-height:1.68;color:#f5f3efd6;max-width:540px}
.hr .bo{background:#fff1;color:#f5f3ef;border-color:#fff4}
.hr .bg{color:#f5f3efe6;border-color:#fff4;background:#fff1}
.hr .bo:hover,.hr .bg:hover{background:#fff2;border-color:#f0c4978c;color:#fff}
.hf,.pg,.atb{grid-template-columns:repeat(3,1fr)}
.hf{gap:18px;margin-top:34px;padding-top:22px;border-top:1px solid #fff2}
.fl1{font-size:10.5px;color:#f5f3efb3;margin:0 0 4px}
.fv{color:#f5f3ef;line-height:1.38}
.pf{aspect-ratio:4/3;background:#1c1e22;border:1px solid #fff2;box-shadow:0 28px 60px #0008}
.sec,.sec-w{padding:76px 0}
.sec{background:var(--bg)}
.shd{grid-template-columns:1fr .85fr;gap:32px;align-items:end;margin:0 0 42px}
.shd h2,.ofb h2{font-size:clamp(30px,3.6vw,44px);line-height:1.08;letter-spacing:-.015em}
.shd p{font-size:15px}
.sg{grid-template-columns:1.1fr .9fr;gap:28px}
.pnl,.sp,.rp{padding:32px}
.pt{font-size:28px;line-height:1.12}
.pl{font-size:14.5px;line-height:1.6}
.at{font-size:17px}
.sp{border-left:3px solid var(--g);justify-content:center}
.sq{font-style:italic;font-weight:400;font-size:clamp(24px,2.6vw,31px);line-height:1.28}
.vb{margin-top:16px;border-color:#b5893e80;align-self:flex-start}
.svg{grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:22px}
.sc{border-top:3px solid var(--a);padding:28px 24px}
.snm{font-style:italic;font-size:32px;line-height:1}
.sc h3{margin:0 0 6px;font-size:25px}
.stm{font-size:15px}
.bg2,.frw{grid-template-columns:1fr 1fr}
.bg2{gap:28px;align-items:start}
.nr,.sr,.ti{padding:15px 0}
.nr:last-child,.sr:last-child,.ti:last-child{border-bottom:0;padding-bottom:0}
.nh{align-items:flex-start}
.nh strong{font-size:15px;line-height:1.35}
.tag{flex-shrink:0;font-size:11px;padding:4px 10px;background:var(--as)}
.nr p,.sr p{margin-top:6px}
.sm{margin-top:4px}
.tl{margin-top:8px}
.tl:hover{text-decoration:underline}
.en{font-size:14px;font-style:italic}
.fg4{grid-template-columns:repeat(4,1fr);gap:18px}
.fc{padding:24px 20px}
.fc h3,.ps h3{margin:0 0 8px;font-size:23px;line-height:1.15}
.pg{gap:22px}
.fst,.frw{gap:12px}
.fsp{margin-top:18px;padding-top:18px}
.fst label>span{font-size:12px;margin:0 0 5px}
.fst input,.fst select,.fst textarea{width:100%;padding:12px 14px;border:1px solid var(--ls);background:var(--bg);font-size:14px;outline:0}
.fst input:focus,.fst select:focus,.fst textarea:focus{border-color:var(--a)}
.fst textarea{min-height:84px;resize:vertical}
.okb{display:none;padding:12px 14px;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46}
.ti p{font-style:italic;font-weight:400;font-size:21px;line-height:1.35}
.pf1 button{gap:6px;padding:6px 13px;border:1px solid var(--ls);font-size:12px}
.pf1 button:hover,.pf1 button.done{background:var(--a);color:var(--oa);border-color:var(--a)}
.rp{background:linear-gradient(155deg,var(--sf),var(--sw))}
.ftr{padding:48px 0 64px}
.fg{align-items:flex-start;gap:24px}
.fb{font-size:24px;color:var(--i);margin:0 0 6px}
.flk{gap:16px}
.flk a{min-height:32px;padding:4px 0;font-weight:500}
.md{display:none}
.js-r [data-r]{opacity:0;transform:translateY(16px);transition:opacity .6s,transform .6s}
.js-r [data-r].in{opacity:1;transform:none}
${PLAYBRAND_SIGNATURE_CSS}
${OUR_FATHER_CSS}
@media(max-width:980px){
  .nl{display:none}
  .hg,.shd,.sg,.sng,.bg2,.ofg,.atb{grid-template-columns:1fr;gap:28px}
  .atb{gap:10px}
  .adv [role=tab]{text-align:left;padding:11px 18px}
  .svg,.pg,.fg4{grid-template-columns:1fr 1fr}
}
@media(max-width:680px){
  body{padding-bottom:84px}
  .w{width:calc(100% - 28px)}
  .hr{padding:36px 0 48px}
  .sec,.sec-w,.sn{padding:52px 0}
  .ha .bo{display:none}
  .b-nm{font-size:20px;max-width:210px}
  .hf,.svg,.fg4,.pg,.frw{grid-template-columns:1fr}
  .pnl,.rp,.sp,.spn{padding:22px}
  .ofc{padding:22px 22px 22px 25px}
  .md{position:fixed;left:12px;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:50;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:7px;background:var(--dk);box-shadow:0 14px 34px #0004}
  .md a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:8px 4px;color:#fff;font-size:11px}
  .md a.dp{background:var(--a);color:var(--oa)}
}
@media(prefers-reduced-motion:reduce){
  html{scroll-behavior:auto}
  .js-r [data-r]{opacity:1;transform:none;transition:none}
  .acs .fl,.ain{animation:none}
  .btn,.pf img,.pm img,.adv [role=tab]{transition:none}
}
@media print{
  @page{size:A4;margin:14mm}
  *,::before{background:#fff!important;color:#000!important;box-shadow:none!important}
  body{padding:0!important}
  .ub,.hd,.md,.lb,.pvw,form,.vb,.cb,.flk,.oft,.ha,.br,.pf,.atb{display:none!important}
  .hr,.sn,.sec,.sec-w{padding:12px 0!important;border-color:#ccc!important}
  .js-r [data-r]{opacity:1!important;transform:none!important}
}
`);

const CSS_PREVIEW = minifyCss(`.pvw{background:#292524;color:#fde68a;text-align:center;font-size:12px;padding:5px 12px}`);
const CSS_SEASON = minifyCss(`.sb{color:#fff;padding:10px 16px;text-align:center;font-size:13px}`);
const CSS_LOGO_IMG = minifyCss(`.bi{width:38px;height:38px;object-fit:contain;border-radius:8px;flex-shrink:0}`);
const CSS_LOGO_BAR = minifyCss(`.bb{width:3px;height:34px;border-radius:3px;flex-shrink:0;background:linear-gradient(180deg,var(--g),var(--a))}`);
const CSS_HERO_ART = minifyCss(`
.sa{height:100%;padding:22px;justify-content:space-between;background:radial-gradient(circle at 50% 38%,#f0c49726,#0000 62%),#181a1e}
.sa svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.st,.sf1{z-index:2}
.sc1{font-size:11.5px;color:#f5f3efc2}
.sf1{align-items:flex-end;padding:14px 16px;border-radius:14px;background:#101113bd;border:1px solid #fff2}
.sf1 strong{font:500 18px/1.15 var(--fd);color:#fff}
.sf1 span{font-size:12px;color:#f5f3efbd;margin-top:2px}
`);
const CSS_AUDIO = minifyCss(`.abx{margin-top:18px;padding:16px 18px}.al{gap:8px;font-size:13px}.ae{width:100%;margin-top:10px}`);
const CSS_CANDLES = minifyCss(`
.sn{padding:84px 0;background:radial-gradient(circle at 20% 0,#d4a85324,#0000 60%),#0e1114;color:#f5f2eb;border-bottom:1px solid #fff1}
.sng{grid-template-columns:.95fr 1.05fr;gap:40px;align-items:start}
.sn h2{font-size:clamp(32px,3.8vw,46px);line-height:1.08;color:#fff}
.sl{margin:0 0 24px;color:#f5f2ebd1;font-size:15px}
.abr{justify-content:center;padding:18px 16px 10px;background:#fff1;border:1px solid #d4a85338}
.acs rect{fill:#fffbeb;opacity:.95}
.acs .fl{transform-box:fill-box;transform-origin:50% 75%;animation:flk 2.6s ease-in-out infinite}
.acs g:nth-child(2n) .fl{animation-delay:.5s}
.acs g:nth-child(3n) .fl{animation-delay:1s}
@keyframes flk{0%,100%{transform:scale(1) rotate(-1deg);opacity:.95}50%{transform:scale(1.06,1.12) rotate(1.5deg);opacity:1}}
.ct{display:inline-flex;align-items:baseline;gap:8px;font-size:28px;color:#f6d38b}
.ct span:last-child{font-family:var(--fs);font-size:13px;color:#fffc}
.ch{color:#f5f2ebc2;font-size:14px}
.spn{background:#1b1e23;border:1px solid #fff2;padding:28px}
.spn .pt{color:#fff}
.cl{margin-top:20px;gap:10px}
.cl li{padding:12px 14px;background:#1b1e23;border:1px solid #fff2}
.af button{gap:6px;padding:6px 13px;border:1px solid #d4a8536b;background:#d4a8531f;color:#f6d38b;font-size:12px}
.af button:hover,.af button.done{background:#d4a853;color:#141210}
.sn .fst label>span{color:#f5f2eb}
.sn .fst input{background:#121519;border-color:#fff4;color:#fff}
.sn .fst input::placeholder{color:#fff9}
.sn .okb{background:#10b98129;border-color:#34d39966;color:#a7f3d0}
`);
const CSS_CUSTOM_BLOCKS = minifyCss(`.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}@media(max-width:980px){.g3{grid-template-columns:1fr 1fr}}@media(max-width:680px){.g3{grid-template-columns:1fr}}`);
const CSS_PHOTOS = minifyCss(`.pc{background:var(--sf);box-shadow:var(--sh);border:1px solid var(--l);border-radius:16px;overflow:hidden}.pm{aspect-ratio:4/3;background:var(--sw);overflow:hidden}.pc figcaption{padding:14px 16px;font-size:13.5px;color:var(--is);line-height:1.55}`);
const CSS_PHOTO_SLOTS = minifyCss(`.ps{border:1.5px dashed var(--ls);padding:28px 24px;justify-content:center;min-height:210px}`);
const CSS_ZOOM = minifyCss(`
.pf img,.pm img{width:100%;height:100%;object-fit:cover;cursor:zoom-in;transition:transform .5s}
.pf:hover img,.pc:hover .pm img{transform:scale(1.03)}
.lb{position:fixed;inset:0;z-index:100;background:#0a0a0ae6;display:none;align-items:center;justify-content:center;padding:24px}
.lb.open{display:flex}
.lb img{max-width:92vw;max-height:86vh;border-radius:12px;box-shadow:0 24px 60px #0008}
.lx{position:absolute;top:20px;right:24px;background:#fff2;color:#fff;border:0;width:44px;height:44px;border-radius:50%;font-size:22px}
`);
const CSS_GIVING = minifyCss(`.mb{gap:10px;margin-top:16px}.mr{padding:14px 16px}.mr strong{font-size:17px;word-break:break-all}.cb{padding:7px 15px;border:1px solid var(--ls);font-size:12px}`);
const CSS_GIVING_QR = minifyCss(`.gqr{display:flex;align-items:center;gap:14px;margin-top:14px;padding:12px;background:var(--sw);border:1px solid var(--l);border-radius:16px}.gqr img{width:132px;height:132px;border-radius:10px;background:#fff;flex-shrink:0}.gqr strong{display:block;font-size:14px}.gqr p{font-size:12.5px;color:var(--m);margin:3px 0 8px;line-height:1.45}`);
const CSS_PROJECT = minifyCss(`.pbx{margin-top:18px;padding:16px 18px;background:var(--sw);border:1px solid var(--l);border-radius:16px}.phd{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin:0 0 8px}.ptk{height:8px;background:var(--l);border-radius:999px;overflow:hidden;margin:0 0 8px}.pfl{height:100%;border-radius:999px;background:linear-gradient(90deg,var(--a),var(--g))}.pmt{font-size:12.5px;color:var(--m)}`);
const CSS_LIVESTREAM = minifyCss(`.ls{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:18px;padding-top:16px;border-top:1px solid var(--l);font-size:13.5px;color:var(--is)}`);

const SCRIPT_GIVING = minifyJs(`
  qa('.cb').forEach(b=>b.onclick=()=>{
    const v=b.dataset.copy,N=navigator.clipboard;
    if(N&&v)N.writeText(v).then(()=>{const o=b.textContent;b.textContent=I[6];setTimeout(()=>b.textContent=o,1600);});
  });
`);
const SCRIPT_ZOOM = minifyJs(`
  const lb=q('lb'),li=q('lb-i');
  if(lb&&li){
    qa('.zimg').forEach(im=>im.onclick=()=>{li.src=im.src;li.alt=im.alt;lb.classList.add('open');});
    lb.onclick=e=>{if(e.target===lb||e.target.id==='lb-x')lb.classList.remove('open');};
  }
`);
const SCRIPT_CORE_HEAD = minifyJs(`
  const d=document,B=d.body,q=s=>d.getElementById(s),qa=s=>d.querySelectorAll(s),pd=e=>e.preventDefault(),
    H=(t,c,x)=>Object.assign(d.createElement(t),c?{className:c}:{},x?{textContent:x}:{}),
    S=(s,v)=>{const e=q(s);if(e)e.style.display=v;},X=(s,v)=>{const e=q(s);if(e)e.textContent=v;},
    R=(s,o)=>s.replace(/\\{(\\w+)\\}/g,(_,k)=>o[k]);
  if(window.IntersectionObserver){
    const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});d.documentElement.classList.add('js-r');},{rootMargin:'120px'});
    qa('[data-r]').forEach(e=>io.observe(e));
  }
  const cd=q('sunday-countdown'),sv=JSON.parse(cd&&cd.dataset.svc||'[]');
  if(sv.length){
    let fmt;
    const up=()=>{
      if(!fmt)try{fmt=new Intl.DateTimeFormat('en-US',{timeZone:cd.dataset.iana||cd.dataset.tz||'Africa/Nairobi',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:!1});}catch{return;}
      const m=fmt.format(new Date()).match(/([A-Z][a-z])\\w*\\W+(\\d+):(\\d+)/);if(!m)return;
      const w=Math.max(0,'SuMoTuWeThFrSa'.indexOf(m[1])/2),n=+m[2]%24*60+ +m[3],W=10080,nw=w*1440+n;
      let lv=0,b,bm=W;
      sv.forEach(s=>{const x=s[0]*1440+s[1],u=(x-nw+W)%W;if((nw-x+20+W)%W<20+(s[2]||120))lv=1;else if(u<bm){bm=u;b=s;}});
      let tx=lv?I[0]:'';
      if(!lv&&b){
        const h=bm/60|0,r=bm%60;
        tx=b[0]===w&&b[1]>n?R(I[1],{duration:[h&&R(I[2],{h}),(r||!h)&&R(I[3],{m:r})].filter(Boolean).join(' ')}):b[0]===(w+1)%7&&bm<=2880?R(I[4],{service:b[3],time:b[4]}):R(I[5],{day:new Intl.DateTimeFormat(d.documentElement.lang||'en',{weekday:'long'}).format(new Date(2023,0,1+b[0])),time:b[4]});
      }
      if(tx){cd.textContent=tx;X('hero-pulse',tx);qa('.ld').forEach(x=>x.classList.toggle('live',!!lv));}
    },v=()=>!d.hidden&&up();
    setTimeout(up,90);setInterval(v,6e4);d.addEventListener('visibilitychange',v);
  }
  const av=q('visitor-advisor');
  if(av){
    const T=av.querySelectorAll('[role=tab]'),P=av.querySelectorAll('[role=tabpanel]'),wa=q('adv-wa'),pl=q('adv-plan'),K={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1};
    let c=0;
    const pk=(x,fc)=>{
      c=(x+T.length)%T.length;
      T.forEach((t,i)=>{t.setAttribute('aria-selected',i===c);t.tabIndex=i===c?0:-1;P[i].hidden=i!==c;P[i].classList.toggle('ain',i===c);});
      if(wa&&wa.dataset.ph)wa.href='https://wa.me/'+wa.dataset.ph+'?text='+encodeURIComponent(T[c].textContent+' — '+d.title);
      if(fc)T[c].focus();
    };
    T.forEach((t,i)=>{t.onclick=()=>pk(i);t.onkeydown=e=>{const k=e.key,s=K[k];if(s||k==='Home'||k==='End'){pd(e);pk(s?i+s:k<'H'?T.length-1:0,1);}};});
    if(pl)pl.onclick=()=>{const f=q('visit-form');if(f){if(!f.notes.value||[...T].some(t=>f.notes.value===t.textContent))f.notes.value=T[c].textContent;f.party_size.value=P[c].dataset.party||1;setTimeout(()=>f.visitor_name.focus(),80);}};
  }
  const ot=q('of-en'),ob=q('our-father');if(ot&&ob)ot.onchange=()=>ob.classList.toggle('on',ot.checked);
`);
const SCRIPT_CORE_TAIL = minifyJs(`
  const M={cf:'c-ok','visit-form':'v-ok',pf:'p-ok',tf1:'t-ok','of-f':'of-ok'};
  d.addEventListener('submit',e=>{
    const f=e.target;if(!window.fetch||!f||f.tagName!=='FORM')return;
    const id=f.id,A=f.classList.contains('af'),P=f.classList.contains('pf1');
    if(!M[id]&&!A&&!P)return;
    pd(e);
    const b=f.querySelector('button');
    if((A||P)&&b&&b.classList.contains('done'))return;
    if(!A&&!P&&b)b.disabled=!0;
    fetch(f.action,{method:'POST',body:A||P||id==='of-f'?void 0:new FormData(f),headers:{Accept:'application/json'}}).then(r=>r.json()).then(x=>{
      if(A||P){if(x&&x.ok&&b){b.classList.add('done');const n=b.querySelector('span');if(n)n.textContent=x[A?'amen_count':'praise_count'];}return;}
      if(!x||!x.ok){if(id==='of-f')f.submit();return;}
      if(id!=='of-f')f.reset();
      S(M[id],'block');
      if(id==='of-f')X('of-c',x.label);
      else if(id==='cf'){
        const ul=q('c-ls'),c=x.candle;
        X('c-num',x.total||1);X('c-lbl',x.total===1?I[7]:I[8]);S('c-eh','none');
        if(ul&&c){
          ul.style.display='flex';const it=H('li'),sp=H('span');
          sp.append(H('strong','',c.first_name||I[9]),c.intention?' — '+c.intention:' '+I[10]);
          it.append(sp);ul.prepend(it);
        }
      }else if(id==='tf1'&&x.testimony){
        const ls=q('t-ls'),t=x.testimony;S('t-em','none');
        if(ls){
          const a=H('article','ti'),ft=H('div','tf');
          ft.append(H('strong','','— '+(t.author_name||I[11])));
          a.append(H('p','','“'+t.body+'”'),ft);ls.prepend(a);
        }
      }
    }).catch(()=>{if(!A&&!P)f.submit();}).finally(()=>{if(!A&&!P&&b)b.disabled=!1;});
  });
  const vb=q('v-dl');
  if(vb)vb.onclick=()=>{
    const Z=1080,cv=H('canvas'),c=cv.getContext('2d');cv.width=cv.height=Z;if(!c)return;
    const cs=getComputedStyle(B),sf=cs.fontFamily,df=cs.getPropertyValue('--fd'),
      T=s=>(d.querySelector(s)||{}).textContent||'',W=(k,f,t,y)=>{c.fillStyle=k;c.font=f;c.fillText(t,540,y);};
    c.fillStyle='#181512';c.fillRect(0,0,Z,Z);c.strokeStyle='#d4a853';c.lineWidth=4;c.strokeRect(48,48,984,984);c.textAlign='center';
    W('#d4a853','700 24px '+sf,T('.sp .eys').toUpperCase(),150);
    let l='',y=330;c.fillStyle='#fff';c.font='500 50px '+df;
    T('.sq').trim().split(/\\s+/).forEach(w=>{const t=l?l+' '+w:w;c.measureText(t).width>820&&l?(c.fillText(l,540,y),l=w,y+=68):l=t;});
    c.fillText(l,540,y);W('#e3b98a','600 32px '+sf,T('.sr1'),y+86);W('#fffe','600 30px '+df,T('.b-nm'),910);W('#fffa','500 22px '+sf,vb.dataset.city||'',952);
    Object.assign(H('a'),{download:'verse.png',href:cv.toDataURL()}).click();
  };
})();
`);

/**
 * Rewrites root-relative church links, media assets, and form actions to absolute `${origin}/...` URLs
 * so a downloaded `.html` file works standalone anywhere forever — 100% church ownership, zero lock-in.
 */
export function buildStandaloneChurchHtml(html: string, origin: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  if (!cleanOrigin) return html;
  const safeOrigin = escapeHtml(cleanOrigin);
  return html.replace(/\b(href|src|action)="\/(?!\/)/g, `$1="${safeOrigin}/`);
}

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
  locale = 'en',
  preview?: boolean | PreviewOptions
): string {
  const allowPreview = typeof preview === 'boolean' ? preview : Boolean(preview?.allowPreview);
  const opts = allowPreview ? { allowPreview: true } : undefined;
  const loc = resolveLocale(locale, opts);
  const bundle = getLocaleBundle(loc, opts);
  const th = (key: MessageKey, vars?: TranslationVars) => escapeHtml(t(loc, key, vars, opts));
  const tph = (base: PluralBaseKey, count: number, vars?: TranslationVars) =>
    escapeHtml(tp(loc, base, count, vars, opts));
  const langAmp = `${loc !== 'en' ? `&lang=${encodeURIComponent(loc)}` : ''}${allowPreview && loc !== 'en' ? '&preview=1' : ''}`;
  const hideLocation = isProtectedLocationHidden(church);

  const p = getArchPalette(church);
  const services = parseServices(church.services_json);
  const ministries = parseMinistries(church.ministries_json);
  const telHref = hideLocation ? '' : cleanTelHref(church.phone);
  const waHref = hideLocation ? '' : cleanWhatsAppHref(church.whatsapp || church.phone, church.name);
  const waDigits = hideLocation ? '' : String(church.whatsapp || church.phone || '').replace(/\D/g, '');
  const waShortHref = waDigits ? `https://wa.me/${waDigits}` : '';
  const liveUrl = sanitizeUrl(church.livestream_url);
  const mapsQuery = encodeURIComponent(`${church.name}, ${church.area || church.city}, ${church.country}`);
  const mapsHref = hideLocation ? '' : `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
  const googleReviewHref = hideLocation ? '' : buildGoogleReviewUrl(church);
  const updatedText = formatLastUpdated(church.updated_at);
  const timeZone = resolveChurchTimeZone(church.country);
  const tzOffset = getCountryUtcOffsetHours(church.country);
  const isSdaChurch = /\b(adventist|sda)\b/i.test(`${church.denomination || ''} ${church.name || ''}`);
  const pulseSlots = parsePulseSchedule(church.services_json, church);
  const scheduleJson = serializeScheduleForClient(pulseSlots);
  const pulse = computeServicePulse(pulseSlots, {
    timeZone,
    locale: loc,
    isSda: isSdaChurch,
    opts
  });
  const dotClass = pulse.isLive ? 'ld live' : 'ld';
  const advisorHtml = renderVisitorAdvisorModernHtml(church, loc, opts);
  const hasZoomPhotos = Boolean(church.hero_photo_key || photos.length > 0);
  const iconSpriteHtml = renderIconSprite({
    candles: Boolean(church.show_candles),
    audio: Boolean(church.audio_mime),
    mega: !waHref
  });
  const shareUrl = church.short_code > 0 ? `${origin}/${church.short_code}` : `${origin}/c/${church.slug}`;
  const waShareChurchHref = `https://wa.me/?text=${encodeURIComponent(
    t(loc, 'share.whatsappInvite', { church: church.name, city: church.city, url: shareUrl }, opts)
  )}`;
  const heroPos = church.hero_focus === 'top' ? 'top' : church.hero_focus === 'bottom' ? 'bottom' : 'center';
  const publicNeighbourhood = hideLocation
    ? `${church.city}, ${church.country}`
    : church.area || `${church.city}, ${church.country}`;
  const publicDirections = hideLocation
    ? `${church.city}, ${church.country}`
    : church.directions || church.area || `${church.city}, ${church.country}`;

  const heroImgHtml = church.hero_photo_key
    ? `<img src="/media/${escapeHtml(church.hero_photo_key)}" alt="${escapeHtml(church.name)}" style="object-position:${heroPos}" class="zimg" loading="eager">`
    : `<div class="sa">
        <svg viewBox="0 0 400 300" fill="none" stroke="#f0c497" aria-hidden="true">
          <path d="M110 290V145a90 98 0 0 1 180 0v145" stroke-opacity=".3"/>
          <path d="M138 290V152a62 76 0 0 1 124 0v138" stroke-opacity=".2" stroke-dasharray="3 5"/>
          <path d="M200 108v84m-32-52h64" stroke-width="2.2"/>
          <circle cx="200" cy="140" r="56" stroke-opacity=".16"/>
        </svg>
        <div class="st">
          <span class="gp">${escapeHtml(church.local_greeting || t(loc, 'common.welcomeHome', undefined, opts))}</span>
          <span class="sc1">${escapeHtml(church.city)}, ${escapeHtml(church.country)}</span>
        </div>
        <div class="sf1">
          <div>
            <strong>${escapeHtml(church.name)}</strong>
            <span>${escapeHtml(church.denomination || t(loc, 'common.christianFellowship', undefined, opts))}</span>
          </div>
          <a class="gp" href="#visit">${th('nav.planVisitArrow')}</a>
        </div>
      </div>`;

  const logoHtml = church.logo_photo_key
    ? `<img class="bi" src="/media/${escapeHtml(church.logo_photo_key)}" alt="${th('brand.logoAlt', { church: church.name })}">`
    : '<span class="bb" aria-hidden="true"></span>';

  const primaryService = services[0]
    ? `${services[0].day} · ${services[0].time}`
    : t(loc, 'hero.primaryServiceFallback', undefined, opts);

  const servicesCardsHtml =
    services.length > 0
      ? services
          .map(
            (s, i) => `
          <article class="sc" data-r>
            <div class="snm">0${i + 1}</div>
            <h3>${escapeHtml(s.day)}</h3>
            <p class="stm">${escapeHtml(s.time)}</p>
            <p class="snt">${th('services.cardNote')}</p>
          </article>`
          )
          .join('')
      : `<article class="sc" data-r>
          <div class="snm">01</div>
          <h3>${th('services.fallbackTitle')}</h3>
          <p class="stm">${th('services.fallbackTime')}</p>
          <p class="snt">${th('services.fallbackNote')}</p>
        </article>`;

  const noticesListHtml =
    notices.length > 0
      ? notices
          .slice(0, 5)
          .map(
            (n) => `
          <article class="nr">
            <div class="nh">
              <strong>${escapeHtml(n.title)}</strong>
              ${n.event_date ? `<span class="tag">${escapeHtml(n.event_date)}</span>` : n.month_label ? `<span class="tag">${escapeHtml(n.month_label)}</span>` : ''}
            </div>
            ${n.body ? `<p>${escapeHtml(n.body)}</p>` : ''}
          </article>`
          )
          .join('')
      : `<p class="en">${th('notices.empty')}</p>`;

  const sermonsListHtml =
    sermons.length > 0
      ? sermons
          .slice(0, 4)
          .map((s) => {
            const mediaHref = sanitizeUrl(s.media_url);
            return `
            <article class="sr">
              <div class="nh">
                <strong>${escapeHtml(s.title)}</strong>
                ${s.preached_date ? `<span class="tag">${escapeHtml(s.preached_date)}</span>` : ''}
              </div>
              <div class="sm">${escapeHtml([s.speaker, s.scripture].filter(Boolean).join(' · '))}</div>
              ${s.summary ? `<p>${escapeHtml(s.summary)}</p>` : ''}
              ${mediaHref ? `<a class="tl" href="${escapeHtml(mediaHref)}" target="_blank" rel="noopener">${th('sermons.listenWatch')}</a>` : ''}
            </article>`;
          })
          .join('')
      : `<p class="en">${th('sermons.empty')}</p>`;

  const ministriesListHtml =
    ministries.length > 0
      ? ministries
          .map(
            (m) => `
          <article class="fc" data-r>
            <span class="ft">${escapeHtml(m.schedule || t(loc, 'common.fellowship', undefined, opts))}</span>
            <h3>${escapeHtml(m.name)}</h3>
            <p>${escapeHtml(m.description || t(loc, 'ministries.openToAll', undefined, opts))}</p>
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
            <span class="ft">${th(sKey)}</span>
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
            <span class="slb">${th(lKey)}</span>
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
        <span><strong>${escapeHtml(c.first_name || t(loc, 'common.anonymous', undefined, opts))}</strong>${c.intention ? ` — ${escapeHtml(c.intention)}` : ` ${th('prayer.litInPrayer')}`}</span>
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
            <div class="tf">
              <strong>&mdash; ${escapeHtml(tItem.author_name || t(loc, 'common.churchMember', undefined, opts))}</strong>
              <form class="pf1" method="POST" action="/c/${escapeHtml(church.slug)}/testimony/${escapeHtml(tItem.id)}/praise">
                <button>${icons.amen(13)} ${th('testimonies.praiseBtn')} <span>${tItem.praise_count || 0}</span></button>
              </form>
            </div>
          </article>`
          )
          .join('')
      : `<p id="t-em" class="en">${th('testimonies.empty')}</p>`;

  const audioHtml = church.audio_mime
    ? `<div class="abx">
        <div class="al">${icons.mic(15)} <span>${escapeHtml(church.audio_title || t(loc, 'spotlight.audioFallbackTitle', undefined, opts))}</span></div>
        <audio controls class="ae" preload="none" src="/audio/${escapeHtml(church.slug)}"></audio>
      </div>`
    : '';

  const verseText = church.verse_text || 'The Lord bless you and keep you; the Lord make his face shine upon you and give you peace.';
  const verseRef = church.verse_ref || 'Numbers 6:24–26';

  const giving = resolveChurchGiving(church, loc, opts);
  const projectTitle = (church.project_title || '').trim();
  const projectGoal = Number(church.project_goal || 0);
  const projectRaised = Number(church.project_raised || 0);
  const projectPct = projectGoal > 0 ? Math.min(100, Math.round((projectRaised / projectGoal) * 100)) : 0;
  const fmtAmt = (n: number) => formatGivingAmount(n, giving.currencyCode, loc, giving.countryAlpha2);
  const hasGiving = Boolean(church.show_giving && (church.mpesa_paybill || church.mpesa_account || projectTitle));
  const hasGivingAccounts = Boolean(hasGiving && (church.mpesa_paybill || church.mpesa_account));
  const hasProject = Boolean(hasGiving && projectTitle);
  const hasLivestream = Boolean(church.show_livestream && liveUrl);
  const projectBarHtml = projectTitle
    ? `<div class="pbx">
        <div class="phd">
          <strong>${escapeHtml(projectTitle)}</strong>
          ${projectGoal > 0 ? `<span class="tag">${th('giving.projectReached', { pct: projectPct })}</span>` : ''}
        </div>
        ${
          projectGoal > 0
            ? `<div class="ptk"><div class="pfl" style="width:${projectPct}%"></div></div>
               <div class="pmt">${th('giving.projectProgress', { raised: fmtAmt(projectRaised), goal: fmtAmt(projectGoal) })}</div>`
            : ''
        }
        ${church.project_note ? `<p class="pmt">${escapeHtml(church.project_note)}</p>` : ''}
      </div>`
    : '';

  const qrBlockHtml =
    church.mpesa_paybill || church.mpesa_account
      ? `<div class="gqr">
          <img src="/c/${escapeHtml(church.slug)}/giving-qr.svg" alt="${th('giving.qrAlt', { method: giving.methodLabel, church: church.name })}" width="132" height="132" loading="lazy">
          <div>
            <strong>${th(giving.qrTitleKey, { method: giving.methodLabel })}</strong>
            <p>${th(giving.qrHintKey, { method: giving.methodLabel })}</p>
            ${giving.upiUri ? `<a class="btn bp" href="${escapeHtml(giving.upiUri)}">${th('giving.openUpiApp')}</a>` : ''}
          </div>
        </div>`
      : '';

  const givingPanelHtml = hasGiving
    ? `<div id="giving" class="pnl" data-r>
          <span class="eys">${th('giving.eyebrow')}</span>
          <h3 class="pt">${th('giving.title', { method: giving.methodLabel })}</h3>
          <p class="pl">${th('giving.lead', { method: giving.methodLabel })}</p>
          ${projectBarHtml}
          <div class="mb">
            ${
              church.mpesa_paybill
                ? `<div class="mr">
                    <div><span class="ml">${escapeHtml(giving.primaryLabel)}</span><strong>${escapeHtml(church.mpesa_paybill)}</strong></div>
                    <button type="button" class="cb" data-copy="${escapeHtml(church.mpesa_paybill)}">${th('common.copy')}</button>
                  </div>`
                : ''
            }
            ${
              church.mpesa_account
                ? `<div class="mr">
                    <div><span class="ml">${escapeHtml(giving.accountLabel)}</span><strong>${escapeHtml(church.mpesa_account)}</strong></div>
                    <button type="button" class="cb" data-copy="${escapeHtml(church.mpesa_account)}">${th('common.copy')}</button>
                  </div>`
                : ''
            }
          </div>
          ${qrBlockHtml}
          ${
            hasLivestream
              ? `<div class="ls"><span>${th('giving.unableInPerson')}</span><a class="tl" href="${escapeHtml(liveUrl)}" target="_blank">${th('giving.openLivestreamArrow')}</a></div>`
              : ''
          }
        </div>`
    : `<div class="pnl" data-r>
          <span class="eys">${th('connect.eyebrow')}</span>
          <h3 class="pt">${th('connect.title')}</h3>
          <p class="pl">${th('connect.lead')}</p>
          <div class="br mt">
            ${hideLocation ? '' : `<a class="btn bp" href="/c/${escapeHtml(church.slug)}/contact.vcf">${icons.phone(15)} ${th('findUs.saveContactBtn')}</a>`}
            <a class="btn bo" href="/c/${escapeHtml(church.slug)}/calendar.ics">${icons.calendar(15)} ${th('connect.addSundayBtn')}</a>
            <a class="btn bo" href="${escapeHtml(waShareChurchHref)}" target="_blank">${icons.whatsapp(15)} ${th('connect.shareWhatsappBtn')}</a>
          </div>
          ${
            hasLivestream
              ? `<div class="ls"><span>${th('connect.watchOnline')}</span><a class="tl" href="${escapeHtml(liveUrl)}" target="_blank">${th('giving.openLivestreamArrow')}</a></div>`
              : ''
          }
        </div>`;

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Church',
    name: church.name,
    address: {
      '@type': 'PostalAddress',
      streetAddress: hideLocation ? undefined : church.area || church.directions || church.city,
      addressLocality: church.city,
      addressCountry: church.country
    },
    telephone: hideLocation ? undefined : church.phone || undefined,
    url: `${origin}/c/${church.slug}`
  }).replace(/</g, '\\u003c');

  const rootVarsCss = minifyCss(`:root{
    --bg:${p.bg};--sf:${p.surface};--sw:${p.surfaceWarm};
    --a:${p.accent};--ad:${p.accentDeep};--as:${p.accentSoft};--oa:${p.onAccent};
    --g:${p.gold};--gi:${p.goldInk};
    --i:${p.ink};--is:${p.inkSoft};--m:${p.muted};
    --l:${p.line};--ls:${p.lineStrong};--hb:${p.headerBg};
    --ub:${p.dark ? '#070c0a' : '#141311'};
    --dk:${p.dark ? '#111c18f0' : '#141311f0'};
    --fd:'Iowan Old Style',Palatino,Georgia,serif;
    --fs:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;
    --sh:0 10px 30px ${p.dark ? '#0f0f0f47' : '#0f0f0f0d'}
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
    ? `<div class="sb" style="background:${seasonInfo.bg}"><strong>${th(seasonInfo.label)}</strong> &nbsp;&middot;&nbsp; <span>${th(seasonInfo.sub)}</span></div>`
    : '';
  const draftBannerHtml =
    church.status === 'draft'
      ? `<div class="pvw" role="note">${th('draft.unclaimedNotice')}</div>`
      : '';
  const previewBannerHtml =
    bundle.review === 'needs-review'
      ? `<div class="pvw" role="status">${escapeHtml(PREVIEW_NOTICE_TEXT)}</div>`
      : '';
  const downloadQuery = loc !== 'en' ? `?lang=${encodeURIComponent(loc)}${allowPreview ? '&preview=1' : ''}` : '';

  const pageCss = [
    rootVarsCss,
    BASE_MODERN_CSS,
    draftBannerHtml || previewBannerHtml ? CSS_PREVIEW : '',
    seasonInfo ? CSS_SEASON : '',
    church.logo_photo_key ? CSS_LOGO_IMG : CSS_LOGO_BAR,
    church.hero_photo_key ? '' : CSS_HERO_ART,
    church.audio_mime ? CSS_AUDIO : '',
    church.show_candles ? CSS_CANDLES : '',
    customBlocks.length > 0 ? CSS_CUSTOM_BLOCKS : '',
    photos.length > 0 ? CSS_PHOTOS : CSS_PHOTO_SLOTS,
    hasZoomPhotos ? CSS_ZOOM : '',
    hasGivingAccounts ? CSS_GIVING : '',
    hasGivingAccounts ? CSS_GIVING_QR : '',
    hasProject ? CSS_PROJECT : '',
    hasLivestream ? CSS_LIVESTREAM : ''
  ].join('');
  const i18nJson = JSON.stringify([
    t(loc, 'pulse.live', undefined, opts),
    t(loc, 'pulse.todayIn', undefined, opts),
    t(loc, 'pulse.h', undefined, opts),
    t(loc, 'pulse.m', undefined, opts),
    t(loc, 'pulse.tomorrowAt', undefined, opts),
    t(loc, 'pulse.nextAt', undefined, opts),
    hasGivingAccounts ? t(loc, 'common.copied', undefined, opts) : '',
    church.show_candles ? t(loc, 'prayer.candleLitLabel.one', undefined, opts) : '',
    church.show_candles ? t(loc, 'prayer.candleLitLabel.other', undefined, opts) : '',
    church.show_candles ? t(loc, 'common.anonymous', undefined, opts) : '',
    church.show_candles ? t(loc, 'prayer.litInPrayer', undefined, opts) : '',
    t(loc, 'common.churchMember', undefined, opts)
  ]).replace(/</g, '\\u003c');
  const pageScript = `(()=>{const I=${i18nJson};${SCRIPT_CORE_HEAD}${hasGivingAccounts ? SCRIPT_GIVING : ''}${hasZoomPhotos ? SCRIPT_ZOOM : ''}${SCRIPT_CORE_TAIL}`;

  const dirAttr = bundle.dir === 'rtl' ? ' dir="rtl"' : '';

  const findUsActionsHtml = hideLocation
    ? ''
    : `<div class="br mt">
          <a class="btn bp" href="${escapeHtml(mapsHref)}" target="_blank">${icons.mapPin(15)} ${th('findUs.openMapsBtn')}</a>
          ${telHref ? `<a class="btn bo" href="tel:${escapeHtml(telHref)}">${icons.phone(15)} ${escapeHtml(church.phone)}</a>` : ''}
          <a class="btn bo" href="/c/${escapeHtml(church.slug)}/contact.vcf">${th('findUs.saveContactBtn')}</a>
        </div>`;

  return compactHtml(`<!DOCTYPE html>
<html lang="${escapeHtml(bundle.code)}"${dirAttr}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="${p.accent}">
<link rel="manifest" href="/c/${escapeHtml(church.slug)}/manifest.webmanifest">
${robotsMeta(church)}
<title>${escapeHtml(church.name)} — ${escapeHtml(church.city)}, ${escapeHtml(church.country)}</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><rect width='16' height='16' rx='4' fill='%23141311'/><path d='M8 3v10M5 6h6' stroke='%23d4a853' stroke-width='1.4'/></svg>">
<meta name="description" content="${escapeHtml(
    church.welcome_text || t(loc, 'meta.descriptionFallback', { church: church.name, city: church.city, country: church.country }, opts)
  )}">
<script type="application/ld+json">${jsonLd}</script>
<style>${pageCss}</style>
</head>
<body>
${iconSpriteHtml}
${draftBannerHtml}
${previewBannerHtml}
<div class="ub">
  <div class="w ui">
    <div class="ul">
      <span class="${dotClass}" aria-hidden="true"></span>
      <span id="sunday-countdown" data-iana="${escapeHtml(timeZone)}" data-tz="${escapeHtml(timeZone)}" data-svc="${escapeHtml(scheduleJson)}">${escapeHtml(pulse.text)}</span>
      <span>· ${th('common.updated', { date: updatedText })}</span>
    </div>
    <div class="ur">
      <a href="/c/${escapeHtml(church.slug)}/resources">${th('common.hymnsLessons')}</a>
      <a href="/c/${escapeHtml(church.slug)}?lite=1${escapeHtml(langAmp)}">${th('common.oldNokiaLite')}</a>
      <a href="/c/${escapeHtml(church.slug)}/poster">${th('common.a4Poster')}</a>
    </div>
  </div>
</div>
${seasonBannerHtml}
<header class="hd">
  <div class="w hi">
    <a class="bk" href="#top">
      ${logoHtml}
      <div class="bt">
        <span class="b-nm">${escapeHtml(church.name)}</span>
        <span class="bs">${escapeHtml(church.denomination || t(loc, 'common.communityChurch', undefined, opts))} · ${escapeHtml(church.city)}</span>
      </div>
    </a>
    <nav class="nl" aria-label="${th('nav.ariaLabel')}">
      <a href="#services">${th('nav.services')}</a>
      <a href="#notices">${th('nav.noticeboard')}</a>
      <a href="#ministries">${th('nav.ministries')}</a>
      <a href="#our-father">${th('nav.ourFather')}</a>
      <a href="#prayer">${th('nav.prayerCandles')}</a>
      <a href="#find-us">${th('nav.findUs')}</a>
    </nav>
    <div class="ha">
      ${waShortHref ? `<a class="btn bo" href="${escapeHtml(waShortHref)}" target="_blank">${icons.whatsapp(15)} ${th('common.whatsapp')}</a>` : ''}
      <a class="btn bp" href="#visit">${th('nav.planVisit')}</a>
    </div>
  </div>
</header>
<main id="top">
  <section class="hr">
    <div class="w hg">
      <div>
        <div class="ey">
          <span>${escapeHtml(church.city)}, ${escapeHtml(church.country)}</span>
          ${church.local_greeting ? `<span class="gp">${escapeHtml(church.local_greeting)}</span>` : ''}
        </div>
        <div class="hp">
          <span class="${dotClass}" aria-hidden="true"></span>
          <span id="hero-pulse" data-tz="${tzOffset}">${escapeHtml(pulse.text)}</span>
        </div>
        <h1>${splitHeroHeadline(church.name)}</h1>
        <p class="hl">${escapeHtml(
          church.welcome_text || t(loc, 'hero.welcomeFallback', { church: church.name, city: church.city }, opts)
        )}</p>
        <div class="br">
          <a class="btn bp" href="#visit">${th('hero.planFirstVisit')}</a>
          ${waShortHref ? `<a class="btn bo" href="${escapeHtml(waShortHref)}" target="_blank">${icons.whatsapp(15)} ${th('hero.whatsappChurch')}</a>` : telHref ? `<a class="btn bo" href="tel:${escapeHtml(telHref)}">${icons.phone(15)} ${th('hero.callChurch')}</a>` : ''}
          <a class="btn bg" href="/c/${escapeHtml(church.slug)}/calendar.ics">${icons.calendar(15)} ${th('hero.saveSunday')}</a>
        </div>
        <div class="hf">
          <div>
            <span class="fl1">${th('hero.factGathering')}</span>
            <span class="fv">${escapeHtml(primaryService)}</span>
          </div>
          <div>
            <span class="fl1">${th('hero.factNeighbourhood')}</span>
            <span class="fv">${escapeHtml(publicNeighbourhood)}</span>
          </div>
          <div>
            <span class="fl1">${th('hero.factPrayerWall')}</span>
            <span class="fv">${tph('hero.candlesBurning', candles.length)}</span>
          </div>
        </div>
      </div>
      <div class="pf">
        ${heroImgHtml}
      </div>
    </div>
  </section>
  <section class="sec-w">
    <div class="w sg">
      <div class="pnl" data-r>
        <span class="eys">${th('spotlight.pastorEyebrow')}</span>
        <h2 class="pt">${th('spotlight.thisWeekAt', { church: church.name })}</h2>
        <p class="at">${escapeHtml(church.announcement || t(loc, 'spotlight.announcementFallback', undefined, opts))}</p>
        ${audioHtml}
      </div>
      <aside class="sp" data-r>
        <span class="eys">${th('spotlight.scriptureEyebrow')}</span>
        <blockquote class="sq">&ldquo;${escapeHtml(verseText)}&rdquo;</blockquote>
        <div class="sr1">— ${escapeHtml(verseRef)}</div>
        <button id="v-dl" class="btn bo vb" data-city="${escapeHtml(`${church.city}, ${church.country}`)}">${th('spotlight.downloadVerseCard')}</button>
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
      <div class="svg">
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
      <div class="bg2">
        <div class="pnl" data-r>
          <span class="eys">${th('notices.upcomingEyebrow')}</span>
          <h3 class="pt">${th('notices.panelTitle')}</h3>
          ${noticesListHtml}
          <a class="tl" href="/c/${escapeHtml(church.slug)}/notices">${th('notices.viewArchive')}</a>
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
      <div class="fg4">
        ${ministriesListHtml}
      </div>
    </div>
  </section>
  ${renderOurFatherModernSection(church, ourFather || { total: 0, justPrayed: false, globeUrl: '' }, loc, opts)}
  ${
    church.show_candles
      ? `<section id="prayer" class="sn">
          <div class="w sng">
            <div data-r>
              <span class="ey">${th('prayer.eyebrow')}</span>
              <h2>${th('prayer.title')}</h2>
              <p class="sl">${th('prayer.lead', { city: church.city })}</p>
              <div class="abr" aria-hidden="true">${altarSvgHtml}</div>
              <div class="ct">
                <span id="c-num">${candles.length}</span>
                <span id="c-lbl">${tph('prayer.candleLitLabel', candles.length)}</span>
              </div>
              <p id="c-eh" class="ch" style="${candles.length > 0 ? 'display:none' : ''}">${th('prayer.emptyHint')}</p>
              <ul id="c-ls" class="cl" style="${candles.length > 0 ? '' : 'display:none'}">
                ${candleItemsHtml}
              </ul>
            </div>
            <div class="spn" data-r>
              <span class="eys">${th('prayer.formEyebrow')}</span>
              <h3 class="pt">${th('prayer.formTitle')}</h3>
              <div id="c-ok" class="okb" style="${candleJustLit ? 'display:block' : ''}">${th('prayer.litBanner')}</div>
              <form id="cf" class="fst" method="POST" action="/c/${escapeHtml(church.slug)}/candle">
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
      <div class="g3">
        ${customBlocks
          .slice(0, 6)
          .map(
            (b) => `<article class="sc" data-r>
          <span class="eys">${escapeHtml(b.badge || t(loc, 'customBlocks.defaultBadge', undefined, opts))}</span>
          <h3>${escapeHtml(b.title)}</h3>
          <p class="snt">${escapeHtml(b.body)}</p>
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
        <p>${photos.length > 0 ? th('gallery.leadWithPhotos') : th('gallery.leadEmpty')}</p>
      </div>
      <div class="pg">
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
      <div class="bg2">
        <div class="pnl" data-r>
          <span class="eys">${th('visit.guestsEyebrow')}</span>
          <h3 class="pt">${th('visit.title')}</h3>
          <p class="pl">${th('visit.lead')}</p>
          <div id="v-ok" class="okb">${th('visit.okBanner')}</div>
          <form id="visit-form" class="fst" method="POST" action="/c/${escapeHtml(church.slug)}/visit">
            <div class="frw">
              <label>
                <span>${th('visit.nameLabel')}</span>
                <input name="visitor_name" required maxlength="60" placeholder="${th('visit.namePlaceholder')}">
              </label>
              <label>
                <span>${th('visit.phoneLabel')}</span>
                <input name="visitor_phone" maxlength="32" placeholder="${th('visit.phonePlaceholder')}">
              </label>
            </div>
            <div class="frw">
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
          <div id="p-ok" class="okb">${th('care.okBanner')}</div>
          <form id="pf" class="fst" method="POST" action="/c/${escapeHtml(church.slug)}/care">
            <div class="frw">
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
    <div class="w bg2">
      <div class="pnl" data-r>
        <span class="eys">${th('testimonies.eyebrow')}</span>
        <h3 class="pt">${th('testimonies.title')}</h3>
        <div id="t-ls">${testimoniesHtml}</div>
        <div id="t-ok" class="okb">${th('testimonies.okBanner')}</div>
        <form id="tf1" class="fst fsp" method="POST" action="/c/${escapeHtml(church.slug)}/testimony">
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
      <div class="rp" data-r>
        <span class="eys">${th('review.eyebrow')}</span>
        ${renderFiveStarsSvg(t(loc, 'review.starsAria', undefined, opts))}
        <h3 class="pt">${th('review.title', { church: church.name })}</h3>
        <p class="pl">${th('review.lead', { city: church.city })}</p>
        <div class="br mt">
          ${googleReviewHref ? `<a class="btn bp" href="${escapeHtml(googleReviewHref)}" target="_blank">${th('review.leaveReviewBtn')}</a>` : ''}
          <a class="btn bo" href="${escapeHtml(waShareChurchHref)}" target="_blank">${icons.whatsapp(15)} ${th('review.inviteFriendBtn')}</a>
        </div>
      </div>
    </div>
  </section>
  <section id="find-us" class="sec">
    <div class="w bg2">
      <div class="pnl" data-r>
        <span class="eys">${th('findUs.eyebrow')}</span>
        <h3 class="pt">${th('findUs.title')}</h3>
        <p class="pl">${escapeHtml(publicDirections)}</p>
        ${findUsActionsHtml}
      </div>
      ${givingPanelHtml}
    </div>
  </section>
</main>
<footer class="ftr">
  <div class="w fg">
    <div>
      <div class="fb">${escapeHtml(church.name)}</div>
      <div>${th('footer.tagline', { location: publicNeighbourhood })}</div>
    </div>
    <div class="flk">
      <a href="/c/${escapeHtml(church.slug)}?lite=1${escapeHtml(langAmp)}">${th('common.oldNokiaLiteView')}</a>
      <a href="/c/${escapeHtml(church.slug)}/notices">${th('footer.monthlyNoticeboard')}</a>
      <a href="/c/${escapeHtml(church.slug)}/poster">${th('common.printPoster')}</a>
      <a href="/c/${escapeHtml(church.slug)}/download.html${escapeHtml(downloadQuery)}">${th('footer.downloadHtml')}</a>
      <a href="/manage/${escapeHtml(church.slug)}">${th('common.pastorLogin')}</a>
    </div>
  </div>
</footer>
<nav class="md" aria-label="${th('dock.ariaLabel')}">
  ${telHref ? `<a href="tel:${escapeHtml(telHref)}">${icons.phone(16)}<span>${th('dock.call')}</span></a>` : `<a href="#find-us">${icons.mapPin(16)}<span>${th('dock.findUs')}</span></a>`}
  ${waShortHref ? `<a href="${escapeHtml(waShortHref)}" target="_blank">${icons.whatsapp(16)}<span>${th('common.whatsapp')}</span></a>` : `<a href="#notices">${icons.megaphone(16)}<span>${th('dock.notices')}</span></a>`}
  <a href="#prayer">${icons.candle(16)}<span>${th('dock.prayer')}</span></a>
  <a class="dp" href="#visit">${icons.calendar(16)}<span>${th('dock.visit')}</span></a>
</nav>
${
  hasZoomPhotos
    ? `<div id="lb" class="lb" role="dialog" aria-modal="true" aria-label="${th('lightbox.ariaLabel')}"><button id="lb-x" class="lx" type="button" aria-label="${th('lightbox.closeAria')}">&times;</button><img id="lb-i" alt=""></div>`
    : ''
}
<script>${pageScript}</script>
</body>
</html>`);
}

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
    const delay = +((i % 5) * 0.35).toFixed(2);
    const h = 22 + (i % 3) * 5;
    const x = i * 32;
    return `<use class="fl" x="${x}" style="animation-delay:${delay}s" href="#i-fl" width="26" height="20"/><rect x="${x + 7}" y="${44 - h}" width="12" height="${h}" rx="3"/>`;
  }).join('');
  return `<svg class="acs" width="${w}" height="46" viewBox="0 0 ${w} 46" aria-hidden="true">${items}</svg>`;
}

function renderFiveStarsSvg(ariaLabel: string): string {
  return `<svg class="str" width="102" height="18" viewBox="0 0 108 24" role="img" aria-label="${escapeHtml(ariaLabel)}" fill="#d4a853" stroke="#b5893e" stroke-width="1.2"><defs><polygon id="i-st" points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3"/></defs><use href="#i-st"/><use href="#i-st" x="21"/><use href="#i-st" x="42"/><use href="#i-st" x="63"/><use href="#i-st" x="84"/></svg>`;
}

function splitHeroHeadline(name: string): string {
  const words = name.trim().split(/\s+/);
  if (words.length <= 1) return escapeHtml(name);
  const last = words.pop() || '';
  return `${escapeHtml(words.join(' '))} <em>${escapeHtml(last)}</em>`;
}

const STATIC_MODERN_CSS = minifyCss(`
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
.ab .ic,.pb .ic{width:13px;height:13px}
.md .ic,.bgd .ic{width:16px;height:16px}
.w{width:min(1160px,calc(100% - 40px));margin:0 auto}
.b-nm,.sf1 strong,.sq,.snm,.ct,.ti p,.fb{font-family:var(--fd);font-weight:600}
.bs,.ey,.gp,.fl1,.sp1,.eys,.sref,.ft,.ct span:last-child,.slb,.ml{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
.bgd,.sb1,.al,.stm,.tag,.tlink,.ab,.pb,.cbtn{font-weight:700}
.btn,.fv,.sc1,.sm,.fd>span,.ok-banner,.md a{font-weight:600}
.b-nm,.bs,.fl1,.fv,.sf1 strong,.sf1 span,.eys,.ft,.slb,.fd,.fd>span,.str,.ml{display:block}
.ui,.hi,.st,.sf1,.nh,.cl li,.tfoot,.phd,.mr,.ls,.fg{display:flex;justify-content:space-between;align-items:center;gap:12px}
.ul,.ur,.nl,.ha,.br,.al,.abr,.flk,.gqr{display:flex}
.ul,.ur,.nl,.ha,.br,.al,.gqr{align-items:center}
.ui,.ul,.ur,.br,.fg,.flk{flex-wrap:wrap}
.bk,.btn,.ey,.sb1,.tlink,.ab,.pb,.flk a,.of-toggle,.of-globe{display:inline-flex;align-items:center}
.hg,.hf,.shd,.sg,.svg,.bg2,.fg4,.sng,.pg,.g3,.frw,.of-grid{display:grid}
.sa,.spanel,.cl,.ps,.fst,.mb,.of-lines{display:flex;flex-direction:column}
.snt,.nr p,.sr p,.fc p,.ps p,.pc figcaption{font-size:13.5px;color:var(--is);line-height:1.55}
.nl a,.btn,.fv,.cl li,.tlink,.ok-banner,.ls,.ftr,.of-toggle,.of-count{font-size:13.5px}
.nl a,.bg,.shd p,.pl,.fd>span,.ls,.flk a{color:var(--is)}
.bs,.en,.tfoot,.pmt,.ml,.ftr{color:var(--mu)}
.eys,.ft,.slb,.sref,.snm,.sm{color:var(--gi)}
.ey,.stm,.tag,.tlink,.pb,.nl a:hover,.flk a:hover,.bo:hover,.cbtn:hover{color:var(--ac)}
.pnl,.spanel,.sc,.fc,.pc,.rp{background:var(--sf);box-shadow:var(--sh)}
.pnl,.spanel,.sc,.fc,.pc,.rp,.abx,.pbx,.mr,.gqr{border:1px solid var(--ln)}
.hd,.sec,.sec-w,.nr,.sr,.ti{border-bottom:1px solid var(--ln)}
.fsp,.ls{border-top:1px solid var(--ln)}
.sec-w,.abx,.pbx,.pb,.pm,.mr,.gqr{background:var(--sw)}
.gp,.sp1,.sb1,.btn,.tag,.ab,.pb,.ptk,.pfl,.cbtn,.md,.md a{border-radius:999px}
.abx,.pbx,.sc,.fc,.abr,.pc,.ps,.gqr{border-radius:16px}
.cl li,.inp,.ta,.ok-banner,.mr,.lb img{border-radius:12px}
.pnl,.spanel,.rp,.pf,.spn{border-radius:22px}
.hr,.hg,.pf,.sa,.st,.sf1{position:relative}
.b-nm,.hr,.pf,.abr,.pc,.pm,.ptk{overflow:hidden}
.b-nm,.bs,.nl a,.btn,.sb1,.tag,.ab,.pb{white-space:nowrap}

.pvw{background:#292524;color:#fde68a;text-align:center;font-size:12px;padding:5px 12px}
.ub{background:var(--ub);color:#fffd;font-size:12px}
.ui{padding:6px 0}
.ul,.ur{gap:12px}
.ld{width:7px;height:7px;border-radius:50%;background:#34d399;box-shadow:0 0 0 3px #34d39938;flex-shrink:0}
.ur a{display:inline-flex;align-items:center;min-height:28px;padding:2px 4px;color:#fffd}
.ur a:hover{color:#fff}
.sb{color:#fff;padding:10px 16px;text-align:center;font-size:13px}

.hd{position:sticky;top:0;z-index:40;background:var(--hb)}
@media(min-width:681px){.hd{backdrop-filter:blur(12px)}}
.hi{min-height:74px;padding:10px 0;gap:20px}
.bk{gap:12px;min-width:0}
.bb{width:3px;height:34px;border-radius:3px;flex-shrink:0;background:linear-gradient(180deg,var(--gd),var(--ac))}
.bi{width:38px;height:38px;object-fit:contain;border-radius:8px;flex-shrink:0}
.bt{min-width:0}
.b-nm{font-size:23px;line-height:1.05;text-overflow:ellipsis;max-width:360px}
.bs{margin-top:2px}
.nl{gap:18px}
.nl a{font-weight:500}
.ha{gap:10px;flex-shrink:0}
section[id],#giving{scroll-margin-top:96px}
#notices,#ministries,#our-father,#prayer,#visit,#find-us{content-visibility:auto;contain-intrinsic-size:auto 600px}

.btn{justify-content:center;gap:8px;min-height:44px;padding:11px 22px;font-family:var(--fs);border:1px solid #0000;transition:transform .2s var(--ez),background .2s}
.btn:hover{transform:translateY(-1px)}
.bp{background:var(--ac);color:var(--oa);box-shadow:0 8px 20px #0002}
.bp:hover{background:var(--ad)}
.bo,.cbtn{background:var(--sf);color:var(--ink)}
.bo{border-color:var(--ls)}
.bo:hover,.cbtn:hover{border-color:var(--ac)}
.bg{background:#0000;border-color:var(--ln);padding:10px 16px;font-size:13px}
.bg:hover{border-color:var(--ls);color:var(--ink)}
.bgd{background:var(--gd);color:#141210}
.bgd:hover{filter:brightness(1.06)}
.br{gap:10px}
.mt{margin-top:18px}

.hr{padding:68px 0 78px;background:radial-gradient(840px 480px at 84% 12%,#b8834a29,#0000 64%),linear-gradient(160deg,#1b1d21,#101113);color:#f5f3ef;border-bottom:1px solid #ffffff14}
.hg{z-index:2;grid-template-columns:minmax(0,1.06fr) minmax(0,.94fr);gap:52px;align-items:center}
.ey{gap:12px;letter-spacing:.17em;margin:0 0 14px}
.hr .ey,.sn .ey,.sn .eys{color:#e5b784}
.ey::before{content:'';width:22px;height:2px;background:var(--ac)}
.gp{margin-left:6px;padding:4px 11px;background:#f0c49724;border:1px solid #f0c49747;color:#f0c497}
.hr h1{margin:0 0 18px;font-size:clamp(38px,4.8vw,62px);font-weight:500;line-height:1.05;letter-spacing:-.025em;color:#fff}
.hr h1 em{font-style:italic;color:#f0c497;font-weight:400}
.hl{margin:0 0 26px;font-size:16.5px;line-height:1.68;color:#f5f3efd6;max-width:540px}
.hr .bo{background:#ffffff12;color:#f5f3ef;border-color:#ffffff38}
.hr .bg{color:#f5f3efe6;border-color:#ffffff38;background:#ffffff0a}
.hr .bo:hover,.hr .bg:hover{background:#ffffff24;border-color:#f0c4978c;color:#fff}
.hf{grid-template-columns:repeat(3,1fr);gap:18px;margin-top:34px;padding-top:22px;border-top:1px solid #fff2}
.fl1{font-size:10.5px;color:#f5f3efb3;margin:0 0 4px}
.fv{color:#f5f3ef;line-height:1.38}

.pf{aspect-ratio:4/3;background:#1c1e22;border:1px solid #ffffff24;box-shadow:0 42px 90px -44px #000e}
.pf img,.pm img{width:100%;height:100%;object-fit:cover;cursor:zoom-in;transition:transform .5s var(--ez)}
.pf:hover img,.pc:hover .pm img{transform:scale(1.03)}
.sa{height:100%;padding:22px;justify-content:space-between;background:radial-gradient(circle at 50% 38%,#f0c49726,#0000 62%),linear-gradient(155deg,#212328,#141518)}
.ss{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.st,.sf1{z-index:2}
.sp1{padding:5px 12px;background:#151618b8;border:1px solid #f0c49752;color:#f0c497}
.sc1{font-size:11.5px;color:#f5f3efc2}
.sf1{align-items:flex-end;padding:14px 16px;border-radius:14px;background:#101113bd;border:1px solid #ffffff1a}
.sf1 strong{font-size:18px;font-weight:500;color:#fff;line-height:1.15}
.sf1 span{font-size:12px;color:#f5f3efbd;margin-top:2px}
.sb1{min-height:34px;font-size:12px;color:#f0c497;padding:6px 12px;border:1px solid #f0c49752;background:#f0c49714}

.sec,.sec-w{padding:76px 0}
.sec{background:var(--bg)}
.shd{grid-template-columns:1fr .85fr;gap:32px;align-items:end;margin:0 0 42px}
.shd h2{font-size:clamp(30px,3.6vw,44px);line-height:1.08;letter-spacing:-.015em}
.shd p{font-size:15px}

.sg{grid-template-columns:1.1fr .9fr;gap:28px}
.pnl,.spanel,.rp{padding:32px}
.eys,.ft,.slb{margin:0 0 10px}
.pt{margin:0 0 10px;font-size:28px;line-height:1.12}
.pl{margin:0 0 18px;font-size:14.5px;line-height:1.6}
.at{font-size:17px;margin:0 0 18px}
.spanel{border-left:3px solid var(--gd);justify-content:center}
.sq{margin:0 0 14px;font-style:italic;font-weight:400;font-size:clamp(24px,2.6vw,31px);line-height:1.28}
.sref{font-size:13px}
.vb{margin-top:16px;border-color:#b5893e80;align-self:flex-start}
.abx,.pbx{margin-top:18px;padding:16px 18px}
.al{gap:8px;font-size:13px}
.ae{width:100%;margin-top:10px}

.svg{grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:22px}
.sc{border-top:3px solid var(--ac);padding:28px 24px}
.snm{font-style:italic;font-size:32px;line-height:1;margin:0 0 14px}
.sc h3{margin:0 0 6px;font-size:25px}
.stm{margin:0 0 12px;font-size:15px}

.bg2{grid-template-columns:repeat(2,1fr);gap:28px;align-items:start}
.nr,.sr,.ti{padding:15px 0}
.nr:last-child,.sr:last-child,.ti:last-child{border-bottom:0;padding-bottom:0}
.nh{align-items:flex-start}
.nh strong{font-size:15px;line-height:1.35}
.tag{flex-shrink:0;font-size:11px;padding:4px 10px;background:var(--as)}
.nr p,.sr p{margin-top:6px}
.sm{font-size:12.5px;margin-top:4px}
.tlink{min-height:36px;margin-top:8px}
.tlink:hover{text-decoration:underline}
.en{font-size:14px;font-style:italic}
.fg4{grid-template-columns:repeat(4,1fr);gap:18px}
.fc{border-top:3px solid var(--gd);padding:24px 20px}
.fc h3,.ps h3{margin:0 0 8px;font-size:23px;line-height:1.15}

.sn{padding:84px 0;background:radial-gradient(60% 80% at 20% 0%,#d4a85324,#0000 65%),#0e1114;color:#f5f2eb;border-bottom:1px solid #ffffff14}
.sng{grid-template-columns:.95fr 1.05fr;gap:40px;align-items:start}
.sn h2{margin:0 0 12px;font-size:clamp(32px,3.8vw,46px);line-height:1.08;color:#fff}
.sl{margin:0 0 24px;color:#f5f2ebd1;font-size:15px}
.abr{justify-content:center;padding:18px 16px 10px;background:#ffffff0a;border:1px solid #d4a85338;margin:0 0 18px}
.acs rect{fill:#fffbeb;opacity:.95}
.acs .fl{transform-box:fill-box;transform-origin:50% 75%;animation:flk 2.6s ease-in-out infinite}
@keyframes flk{0%,100%{transform:scale(1) rotate(-1deg);opacity:.95}50%{transform:scale(1.06,1.12) rotate(1.5deg);opacity:1}}
.ct{display:inline-flex;align-items:baseline;gap:8px;margin:0 0 18px;font-size:28px;color:#f6d38b}
.ct span:last-child{font-family:var(--fs);font-size:13px;color:#fffc}
.ch{color:#f5f2ebc2;font-size:14px}
.spn{background:#ffffff0d;border:1px solid #fff2;padding:28px}
.spn .pt{color:#fff}
.cl{margin-top:20px;gap:10px}
.cl li{padding:12px 14px;background:#ffffff0d;border:1px solid #ffffff17}
.ab,.pb{gap:6px;min-height:36px;padding:6px 13px;border:1px solid #d4a8536b;background:#d4a8531f;color:#f6d38b;font-size:12px}
.ab:hover,.ab.done{background:#d4a853;color:#141210}
.pb{border-color:var(--ls)}
.pb:hover,.pb.done{background:var(--ac);color:var(--oa);border-color:var(--ac)}

.pg,.g3{grid-template-columns:repeat(3,1fr);gap:22px}
.pm{aspect-ratio:4/3}
.pc figcaption{padding:14px 16px}
.ps{border:1.5px dashed var(--ls);background:var(--sf);justify-content:center;min-height:210px;padding:28px 24px}

.fst{gap:12px}
.fsp{margin-top:18px;padding-top:18px}
.frw{grid-template-columns:1fr 1fr;gap:12px}
.fd>span{font-size:12px;margin:0 0 5px}
.sn .fd>span{color:#f5f2ebd9}
.inp,.ta{width:100%;padding:12px 14px;border:1px solid var(--ls);background:var(--bg);color:var(--ink);font:14px var(--fs);outline:0}
.inp:focus,.ta:focus{border-color:var(--ac)}
.sn .inp{background:#ffffff12;border-color:#ffffff38;color:#fff}
.sn .inp::placeholder{color:#ffffff94}
.ta{min-height:84px;resize:vertical}
.ok-banner{display:none;padding:12px 14px;margin:0 0 14px;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46}
.sn .ok-banner{background:#10b98129;border-color:#34d39966;color:#a7f3d0}

.ti p{margin:0 0 10px;font-style:italic;font-weight:400;font-size:21px;line-height:1.35}
.tfoot{font-size:13px}
.str{margin:0 0 12px}
.rp{background:linear-gradient(155deg,var(--sf),var(--sw));border-top:3px solid var(--gd)}
.phd{align-items:baseline;margin:0 0 8px}
.ptk{height:8px;background:var(--ln);margin:0 0 8px}
.pfl{height:100%;background:linear-gradient(90deg,var(--ac),var(--gd))}
.pmt{font-size:12.5px}
.mb{gap:10px;margin-top:16px}
.mr{padding:14px 16px}
.mr strong{font-size:17px;word-break:break-all}
.cbtn{min-height:36px;padding:7px 15px;border:1px solid var(--ls);font-size:12px}
.gqr{gap:14px;margin-top:14px;padding:12px}
.gqr img{width:132px;height:132px;border-radius:10px;background:#fff;flex-shrink:0}
.gqr strong{display:block;font-size:14px}
.gqr p{font-size:12.5px;color:var(--mu);margin:3px 0 8px;line-height:1.45}
.ls{margin-top:18px;padding-top:16px}

.ftr{padding:48px 0 64px}
.fg{align-items:flex-start;gap:24px}
.fb{font-size:24px;color:var(--ink);margin:0 0 6px}
.flk{gap:16px}
.flk a{min-height:32px;padding:4px 0;font-weight:500}
.lb{position:fixed;inset:0;z-index:100;background:#0a0a0ae6;display:none;align-items:center;justify-content:center;padding:24px}
.lb.open{display:flex}
.lb img{max-width:92vw;max-height:86vh;box-shadow:0 24px 60px #0008}
.lx{position:absolute;top:20px;right:24px;background:#ffffff24;color:#fff;border:0;width:44px;height:44px;border-radius:50%;font-size:22px}
.md{display:none}
.js-r [data-r]{opacity:0;transform:translateY(16px);transition:opacity .65s var(--ez),transform .65s var(--ez)}
.js-r [data-r].in{opacity:1;transform:none}

${PLAYBRAND_SIGNATURE_CSS}
${OUR_FATHER_CSS}

@media(max-width:980px){
  .nl{display:none}
  .hg,.shd,.sg,.sng,.bg2{grid-template-columns:1fr;gap:28px}
  .svg,.pg,.g3,.fg4{grid-template-columns:1fr 1fr}
}
@media(max-width:680px){
  body{padding-bottom:84px}
  .w{width:calc(100% - 28px)}
  .hr{padding:36px 0 48px}
  .sec,.sec-w,.sn{padding:52px 0}
  .ha .bo{display:none}
  .b-nm{font-size:20px;max-width:210px}
  .hf,.svg,.fg4,.pg,.g3,.frw{grid-template-columns:1fr}
  .pnl,.rp,.spanel,.spn{padding:22px}
  .md{position:fixed;left:12px;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:50;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:7px;background:var(--dk);backdrop-filter:blur(12px);box-shadow:0 14px 34px #0004}
  .md a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:44px;padding:8px 4px;color:#fff;font-size:11px}
  .md a.dp{background:var(--ac);color:var(--oa)}
}
@media(prefers-reduced-motion:reduce){
  html{scroll-behavior:auto}
  .js-r [data-r]{opacity:1;transform:none;transition:none}
  .acs .fl,.adv-in{animation:none}
  .btn,.pf img,.pm img,.adv [role=tab]{transition:none}
}
@media print{
  @page{size:A4;margin:14mm}
  body,.hr,.sn,.sec,.sec-w,.hr *,.sn *{background:#fff!important;color:#000!important}
  body{padding:0!important}
  .ub,.hd,.md,.lb,.pvw,form,.vb,.cbtn,.flk,.of-toggle,.ha,.br,.pf,.adv-tabs{display:none!important}
  .hr,.sn,.sec,.sec-w{padding:12px 0!important;border-color:#ccc!important}
  .js-r [data-r]{opacity:1!important;transform:none!important}
}
`);

const MODERN_CLIENT_SCRIPT = minifyJs(`
(()=>{
  const d=document,q=s=>d.getElementById(s),qa=s=>d.querySelectorAll(s),E=t=>d.createElement(t),pd=e=>e.preventDefault(),
    R=(s,o)=>s.replace(/\\{(\\w+)\\}/g,(_,k)=>o[k]),X=(s,v)=>{const e=q(s);if(e)e.textContent=v;},
    J={Accept:'application/json'},I=JSON.parse(d.body.dataset.i||'{}');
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
      if(!fmt)try{fmt=new Intl.DateTimeFormat('en-US',{timeZone:cd.dataset.iana||cd.dataset.tz||'Africa/Nairobi',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:!1});}catch{return;}
      const m=fmt.format(new Date()).match(/([A-Z][a-z])\\w*\\W+(\\d+):(\\d+)/);if(!m)return;
      const wd=Math.max(0,'SuMoTuWeThFrSa'.indexOf(m[1])/2),mn=+m[2]%24*60+ +m[3],W=10080,nw=wd*1440+mn;
      let lv=0,b=null,bm=W;
      sv.forEach(s=>{const sw=s[0]*1440+s[1];if((nw-sw+20+W)%W<20+(s[2]||120))lv=1;else{const u=(sw-nw+W)%W;if(u<bm){bm=u;b=s;}}});
      let tx=lv?(I.pLv||'Doors Open · Worship in Progress'):'';
      if(!lv&&b){
        if(b[0]===wd&&b[1]>mn){
          const h=bm/60|0,r=bm%60,u=[h&&R(I.pH||'{h}h',{h}),(r||!h)&&R(I.pM||'{m}m',{m:r})].filter(Boolean).join(' ');
          tx=R(I.pTd||'Today · Service starts in {duration}',{duration:u});
        }else tx=b[0]===(wd+1)%7&&bm<=2880?R(I.pTm||'Tomorrow · {service} at {time}',{service:b[3],time:b[4]}):R(I.pNx||'Next Gathering · {day} {time}',{day:DN[b[0]],time:b[4]});
      }
      if(tx){cd.textContent=tx;X('hero-pulse',tx);qa('.ld').forEach(x=>x.classList.toggle('live',!!lv));}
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
  qa('.cbtn').forEach(b=>b.onclick=()=>{
    const v=b.dataset.copy||'',N=navigator.clipboard;
    if(N&&v)N.writeText(v).then(()=>{const o=b.textContent;b.textContent=I.cp||'Copied';setTimeout(()=>b.textContent=o,1600);});
  });
  const lb=q('lightbox'),li=q('lb-i');
  if(lb&&li){
    qa('.zimg').forEach(im=>im.onclick=()=>{li.src=im.src;li.alt=im.alt;lb.classList.add('open');});
    lb.onclick=e=>{if(e.target===lb||e.target.id==='lb-x')lb.classList.remove('open');};
  }
  const M={'c-fm':'c-ok','visit-form':'v-ok','p-fm':'p-ok','t-fm':'t-ok','of-form':'of-thanks'};
  d.addEventListener('submit',e=>{
    const f=e.target;if(!window.fetch||!f||f.tagName!=='FORM')return;
    const id=f.id,A=f.matches('.amen-form'),P=f.matches('.praise-form');
    if(!M[id]&&!A&&!P)return;
    pd(e);
    const b=f.querySelector('button');
    if(A||P){
      if(b&&b.matches('.done'))return;
      fetch(f.action,{method:'POST',headers:J}).then(r=>r.json()).then(x=>{
        if(x&&x.ok&&b){b.classList.add('done');const n=b.querySelector('span');if(n)n.textContent=String(x[A?'amen_count':'praise_count']);}
      }).catch(()=>{});
      return;
    }
    if(b)b.disabled=true;
    fetch(f.action,{method:'POST',body:id==='of-form'?undefined:new FormData(f),headers:J}).then(r=>r.json()).then(x=>{
      if(!x||!x.ok){if(id==='of-form')f.submit();return;}
      if(id!=='of-form')f.reset();
      const ok=q(M[id]);if(ok)ok.style.display='block';
      if(id==='of-form')X('of-count',x.label);
      else if(id==='c-fm'){
        const eh=q('c-eh'),ul=q('c-ls');
        X('c-num',String(x.total||1));X('c-lbl',x.total===1?(I.c1||'Candle Lit'):(I.cN||'Candles Lit'));if(eh)eh.style.display='none';
        if(ul&&x.candle){
          ul.style.display='flex';const it=E('li'),sp=E('span'),st=E('strong');
          st.textContent=x.candle.first_name||I.an||'Anonymous';
          sp.append(st,x.candle.intention?' — '+x.candle.intention:' '+(I.lp||'lit a candle in prayer'));it.append(sp);ul.prepend(it);
        }
      }else if(id==='t-fm'&&x.testimony){
        const em=q('t-em'),ls=q('t-ls');if(em)em.style.display='none';
        if(ls){
          const a=E('article'),p=E('p'),ft=E('div'),st=E('strong');
          a.className='ti';p.textContent='“'+x.testimony.body+'”';ft.className='tfoot';st.textContent='— '+(x.testimony.author_name||I.cm||'Church Member');
          ft.append(st);a.append(p,ft);ls.prepend(a);
        }
      }
    }).catch(()=>f.submit()).finally(()=>{if(b)b.disabled=false;});
  });
  const vb=q('v-dl');
  if(vb)vb.onclick=()=>{
    const cv=E('canvas');cv.width=cv.height=1080;const c=cv.getContext('2d');if(!c)return;
    const g=c.createLinearGradient(0,0,1080,1080);g.addColorStop(0,'#141311');g.addColorStop(1,'#241d17');
    c.fillStyle=g;c.fillRect(0,0,1080,1080);c.strokeStyle='#d4a853';c.lineWidth=4;c.strokeRect(48,48,984,984);
    c.textAlign='center';
    const cs=getComputedStyle(d.body),sf=cs.getPropertyValue('--fs'),df=cs.getPropertyValue('--fd');
    const T=s=>(d.querySelector(s)||{}).textContent||'',F=(col,fnt,txt,y)=>{c.fillStyle=col;c.font=fnt;c.fillText(txt,540,y);};
    F('#d4a853','700 24px '+sf,I.sw||T('.spanel .eys').toUpperCase()||'SCRIPTURE OF THE WEEK',150);
    c.fillStyle='#fff';c.font='500 50px '+df;
    let ln='',y=330;
    T('.sq').trim().split(/\\s+/).forEach(w=>{const t=ln?ln+' '+w:w;if(c.measureText(t).width>820&&ln){c.fillText(ln,540,y);ln=w;y+=68;}else ln=t;});
    if(ln)c.fillText(ln,540,y);
    F('#e3b98a','600 32px '+sf,T('.sref'),y+86);
    F('#ffffffe0','600 30px '+df,T('.b-nm'),910);
    F('#ffffff9e','500 22px '+sf,vb.dataset.city||'',952);
    const a=E('a');a.download='verse-of-the-week.png';a.href=cv.toDataURL();a.click();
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
        <svg class="ss" viewBox="0 0 400 300" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="gA" y2="1">
              <stop offset="0" stop-color="#f0c497" stop-opacity=".48"/>
              <stop offset="1" stop-color="#b8834a" stop-opacity=".08"/>
            </linearGradient>
          </defs>
          <path d="M110 290V145c0-61 40-103 90-103s90 42 90 103v145" stroke="url(#gA)" stroke-width="1.4"/>
          <path d="M138 290V152c0-46 28-80 62-80s62 34 62 80v138" stroke="url(#gA)" stroke-dasharray="3 5"/>
          <path d="M200 108v84m-32-52h64" stroke="#f0c497" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="200" cy="140" r="56" stroke="#f0c497" stroke-opacity=".16"/>
        </svg>
        <div class="st">
          <span class="sp1">${escapeHtml(church.local_greeting || t(loc, 'common.welcomeHome', undefined, opts))}</span>
          <span class="sc1">${escapeHtml(church.city)}, ${escapeHtml(church.country)}</span>
        </div>
        <div class="sf1">
          <div>
            <strong>${escapeHtml(church.name)}</strong>
            <span>${escapeHtml(church.denomination || t(loc, 'common.christianFellowship', undefined, opts))}</span>
          </div>
          <a class="sb1" href="#visit">${th('nav.planVisitArrow')}</a>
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
              ${mediaHref ? `<a class="tlink" href="${escapeHtml(mediaHref)}" target="_blank" rel="noopener">${th('sermons.listenWatch')}</a>` : ''}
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
        <form class="amen-form" method="POST" action="/c/${escapeHtml(church.slug)}/candle/${escapeHtml(c.id)}/amen">
          <button class="ab">${icons.amen(13)} ${th('common.amen')} <span class="amen-num">${c.amen_count || 0}</span></button>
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
              <strong>&mdash; ${escapeHtml(tItem.author_name || t(loc, 'common.churchMember', undefined, opts))}</strong>
              <form class="praise-form" method="POST" action="/c/${escapeHtml(church.slug)}/testimony/${escapeHtml(tItem.id)}/praise">
                <button class="pb">${icons.amen(13)} ${th('testimonies.praiseBtn')} <span>${tItem.praise_count || 0}</span></button>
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

  const givingPanelHtml =
    church.show_giving && (church.mpesa_paybill || church.mpesa_account || projectTitle)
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
                    <button type="button" class="cbtn" data-copy="${escapeHtml(church.mpesa_paybill)}">${th('common.copy')}</button>
                  </div>`
                : ''
            }
            ${
              church.mpesa_account
                ? `<div class="mr">
                    <div><span class="ml">${escapeHtml(giving.accountLabel)}</span><strong>${escapeHtml(church.mpesa_account)}</strong></div>
                    <button type="button" class="cbtn" data-copy="${escapeHtml(church.mpesa_account)}">${th('common.copy')}</button>
                  </div>`
                : ''
            }
          </div>
          ${qrBlockHtml}
          ${
            church.show_livestream && liveUrl
              ? `<div class="ls"><span>${th('giving.unableInPerson')}</span><a class="tlink" href="${escapeHtml(liveUrl)}" target="_blank">${th('giving.openLivestreamArrow')}</a></div>`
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
            church.show_livestream && liveUrl
              ? `<div class="ls"><span>${th('connect.watchOnline')}</span><a class="tlink" href="${escapeHtml(liveUrl)}" target="_blank">${th('giving.openLivestreamArrow')}</a></div>`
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
    --ac:${p.accent};--ad:${p.accentDeep};--as:${p.accentSoft};--oa:${p.onAccent};
    --gd:${p.gold};--gi:${p.goldInk};
    --ink:${p.ink};--is:${p.inkSoft};--mu:${p.muted};
    --ln:${p.line};--ls:${p.lineStrong};--hb:${p.headerBg};
    --ub:${p.dark ? '#070c0a' : '#141311'};
    --dk:${p.dark ? '#111c18f0' : '#141311f0'};
    --fd:'Iowan Old Style','Palatino Linotype',Palatino,'Book Antiqua',Georgia,serif;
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

  const dirAttr = bundle.dir === 'rtl' ? ' dir="rtl"' : '';
  const bodyI18nAttr =
    loc === 'en'
      ? ''
      : ` data-i="${escapeHtml(
          JSON.stringify({
            wd: t(loc, 'pulse.weekdays', undefined, opts),
            pLv: t(loc, 'pulse.live', undefined, opts),
            pTd: t(loc, 'pulse.todayIn', undefined, opts),
            pH: t(loc, 'pulse.h', undefined, opts),
            pM: t(loc, 'pulse.m', undefined, opts),
            pTm: t(loc, 'pulse.tomorrowAt', undefined, opts),
            pNx: t(loc, 'pulse.nextAt', undefined, opts),
            cp: t(loc, 'common.copied', undefined, opts),
            c1: t(loc, 'prayer.candleLitLabel.one', undefined, opts),
            cN: t(loc, 'prayer.candleLitLabel.other', undefined, opts),
            an: t(loc, 'common.anonymous', undefined, opts),
            lp: t(loc, 'prayer.litInPrayer', undefined, opts),
            cm: t(loc, 'common.churchMember', undefined, opts),
            sw: t(loc, 'spotlight.scriptureCanvasHeading', undefined, opts)
          })
        )}"`;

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
<meta name="apple-mobile-web-app-capable" content="yes">
<link rel="manifest" href="/c/${escapeHtml(church.slug)}/manifest.webmanifest">
${robotsMeta(church)}
<title>${escapeHtml(church.name)} — ${escapeHtml(church.city)}, ${escapeHtml(church.country)}</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='%23141311'/><path d='M16 6v20M10 12h12' stroke='%23d4a853' stroke-width='2.6'/></svg>">
<meta name="description" content="${escapeHtml(
    church.welcome_text || t(loc, 'meta.descriptionFallback', { church: church.name, city: church.city, country: church.country }, opts)
  )}">
<script type="application/ld+json">${jsonLd}</script>
<style>${rootVarsCss}${STATIC_MODERN_CSS}</style>
</head>
<body${bodyI18nAttr}>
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
      ${waHref ? `<a class="btn bo" href="${escapeHtml(waHref)}" target="_blank">${icons.whatsapp(15)} ${th('common.whatsapp')}</a>` : ''}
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
        <div class="hpulse">
          <span class="${dotClass}" aria-hidden="true"></span>
          <span id="hero-pulse" data-tz="${tzOffset}">${escapeHtml(pulse.text)}</span>
        </div>
        <h1>${splitHeroHeadline(church.name)}</h1>
        <p class="hl">${escapeHtml(
          church.welcome_text || t(loc, 'hero.welcomeFallback', { church: church.name, city: church.city }, opts)
        )}</p>
        <div class="br">
          <a class="btn bp" href="#visit">${th('hero.planFirstVisit')}</a>
          ${waHref ? `<a class="btn bo" href="${escapeHtml(waHref)}" target="_blank">${icons.whatsapp(15)} ${th('hero.whatsappChurch')}</a>` : telHref ? `<a class="btn bo" href="tel:${escapeHtml(telHref)}">${icons.phone(15)} ${th('hero.callChurch')}</a>` : ''}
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
      <aside class="spanel" data-r>
        <span class="eys">${th('spotlight.scriptureEyebrow')}</span>
        <blockquote class="sq">&ldquo;${escapeHtml(verseText)}&rdquo;</blockquote>
        <div class="sref">— ${escapeHtml(verseRef)}</div>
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
              <div id="c-ok" class="ok-banner" style="${candleJustLit ? 'display:block' : ''}">${th('prayer.litBanner')}</div>
              <form id="c-fm" class="fst" method="POST" action="/c/${escapeHtml(church.slug)}/candle">
                <label class="fd">
                  <span>${th('prayer.firstNameLabel')}</span>
                  <input class="inp" name="first_name" maxlength="40" placeholder="${th('prayer.firstNamePlaceholder')}">
                </label>
                <label class="fd">
                  <span>${th('prayer.intentionLabel')}</span>
                  <input class="inp" name="intention" maxlength="120" placeholder="${th('prayer.intentionPlaceholder')}">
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
          <div id="v-ok" class="ok-banner">${th('visit.okBanner')}</div>
          <form id="visit-form" class="fst" method="POST" action="/c/${escapeHtml(church.slug)}/visit">
            <div class="frw">
              <label class="fd">
                <span>${th('visit.nameLabel')}</span>
                <input class="inp" name="visitor_name" required maxlength="60" placeholder="${th('visit.namePlaceholder')}">
              </label>
              <label class="fd">
                <span>${th('visit.phoneLabel')}</span>
                <input class="inp" name="visitor_phone" maxlength="32" placeholder="${th('visit.phonePlaceholder')}">
              </label>
            </div>
            <div class="frw">
              <label class="fd">
                <span>${th('visit.dateLabel')}</span>
                <input class="inp" name="visit_date" maxlength="40" placeholder="${th('visit.datePlaceholder')}">
              </label>
              <label class="fd">
                <span>${th('visit.guestsLabel')}</span>
                <input class="inp" name="party_size" type="number" min="1" max="20" value="1">
              </label>
            </div>
            <label class="fd">
              <span>${th('visit.notesLabel')}</span>
              <input class="inp" name="notes" maxlength="160" placeholder="${th('visit.notesPlaceholder')}">
            </label>
            <button class="btn bp">${th('visit.submitBtn')}</button>
          </form>
        </div>
        <div id="pastor-care" class="pnl" data-r>
          <span class="eys">${th('care.eyebrow')}</span>
          <h3 class="pt">${th('care.title')}</h3>
          <p class="pl">${th('care.lead')}</p>
          <div id="p-ok" class="ok-banner">${th('care.okBanner')}</div>
          <form id="p-fm" class="fst" method="POST" action="/c/${escapeHtml(church.slug)}/care">
            <div class="frw">
              <label class="fd">
                <span>${th('visit.nameLabel')}</span>
                <input class="inp" name="sender_name" required maxlength="60" placeholder="${th('care.namePlaceholder')}">
              </label>
              <label class="fd">
                <span>${th('visit.phoneLabel')}</span>
                <input class="inp" name="sender_phone" maxlength="32" placeholder="${th('visit.phonePlaceholder')}">
              </label>
            </div>
            <label class="fd">
              <span>${th('care.topicLabel')}</span>
              <select class="inp" name="topic">
                <option>${th('care.topic1')}</option>
                <option>${th('care.topic2')}</option>
                <option>${th('care.topic3')}</option>
                <option>${th('care.topic4')}</option>
                <option>${th('care.topic5')}</option>
                <option>${th('care.topic6')}</option>
                <option>${th('care.topic7')}</option>
              </select>
            </label>
            <label class="fd">
              <span>${th('care.messageLabel')}</span>
              <textarea class="ta" name="message" required maxlength="500" placeholder="${th('care.messagePlaceholder')}"></textarea>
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
        <div id="t-ok" class="ok-banner">${th('testimonies.okBanner')}</div>
        <form id="t-fm" class="fst fsp" method="POST" action="/c/${escapeHtml(church.slug)}/testimony">
          <label class="fd">
            <span>${th('testimonies.firstNameLabel')}</span>
            <input class="inp" name="author_name" maxlength="50" placeholder="${th('testimonies.firstNamePlaceholder')}">
          </label>
          <label class="fd">
            <span>${th('testimonies.bodyLabel')}</span>
            <textarea class="ta" name="body" required maxlength="320" placeholder="${th('testimonies.bodyPlaceholder')}"></textarea>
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
  ${waHref ? `<a href="${escapeHtml(waHref)}" target="_blank">${icons.whatsapp(16)}<span>${th('common.whatsapp')}</span></a>` : `<a href="#notices">${icons.megaphone(16)}<span>${th('dock.notices')}</span></a>`}
  <a href="#prayer">${icons.candle(16)}<span>${th('dock.prayer')}</span></a>
  <a class="dp" href="#visit">${icons.calendar(16)}<span>${th('dock.visit')}</span></a>
</nav>
${
  hasZoomPhotos
    ? `<div id="lightbox" class="lb" role="dialog" aria-modal="true" aria-label="${th('lightbox.ariaLabel')}"><button id="lb-x" class="lx" type="button" aria-label="${th('lightbox.closeAria')}">&times;</button><img id="lb-i" alt=""></div>`
    : ''
}
<script>${MODERN_CLIENT_SCRIPT}</script>
</body>
</html>`);
}

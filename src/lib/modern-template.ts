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
import { ICON_SPRITE, spriteIcons as icons } from './icons';
import { compactHtml, minifyCss, minifyJs } from './minify';
import {
  OUR_FATHER_CSS,
  renderOurFatherModernSection,
  type OurFatherViewState
} from './our-father';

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
    const delay = ((i % 5) * 0.35).toFixed(2);
    const h = 22 + (i % 3) * 5;
    return `<g transform="translate(${i * 32},0)"><use class="fl" style="animation-delay:${delay}s" href="#i-fl" width="26" height="20"/><rect x="7" y="${44 - h}" width="12" height="${h}" rx="3" fill="#fffbeb" opacity=".95"/></g>`;
  }).join('');
  return `<svg class="ac-svg" width="${w}" height="46" viewBox="0 0 ${w} 46" aria-hidden="true">${items}</svg>`;
}

function renderFiveStarsSvg(): string {
  return '<svg class="stars" width="102" height="18" viewBox="0 0 108 24" role="img" aria-label="5 out of 5 stars" fill="#d4a853" stroke="#b5893e" stroke-width="1.2"><defs><polygon id="i-st" points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3"/></defs><use href="#i-st"/><use href="#i-st" x="21"/><use href="#i-st" x="42"/><use href="#i-st" x="63"/><use href="#i-st" x="84"/></svg>';
}

function splitHeroHeadline(name: string): string {
  const words = name.trim().split(/\s+/);
  if (words.length <= 1) return escapeHtml(name);
  const last = words.pop() || '';
  return `${escapeHtml(words.join(' '))} <em>${escapeHtml(last)}</em>`;
}

const STATIC_MODERN_CSS = minifyCss(`
*,*::before,*::after{box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:15.5px/1.65 var(--fs);overflow-x:hidden}
h1,h2,h3{margin:0;font-family:var(--fd);font-weight:600}
p,blockquote,ul,ol,figure{margin:0;padding:0}
ul,ol{list-style:none}
img{max-width:100%;display:block}
a{color:inherit;text-decoration:none}
button{cursor:pointer}
.ic{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0}
.amen-btn .ic,.praise-btn .ic{width:13px;height:13px}
.mdock .ic,.bgd .ic{width:16px;height:16px}
.w{width:min(1160px,calc(100% - 40px));margin:0 auto}
.b-nm,.sa-ft strong,.sq,.snum,.cnum,.cstat,.ti p,.f-br{font-family:var(--fd);font-weight:600}
.b-sb,.ey,.gp,.flbl,.sa-pl,.eys,.sref,.ftag,.cstat span:last-child,.slbl,.mlbl{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
.bgd,.sa-btn,.albl,.stime,.tag,.tlink,.amen-btn,.praise-btn,.cbtn{font-weight:700}
.btn,.fval,.sa-ct,.smeta,.fld>span,.ok-banner,.mdock a{font-weight:600}
.b-nm,.b-sb,.flbl,.fval,.sa-ft strong,.sa-ft span,.eys,.ftag,.slbl,.cstep strong,.cstep span,.fld,.fld>span,.stars,.mlbl{display:block}
.ub-in,.hd-in,.sa-tp,.sa-ft,.nhd,.clist li,.tfoot,.phead,.mrow,.lstrip,.fgrid{display:flex;justify-content:space-between;align-items:center;gap:12px}
.ub-l,.ub-r,.nlinks,.hact,.br,.albl,.cstep,.abar,.flinks{display:flex}
.ub-l,.ub-r,.nlinks,.hact,.br,.albl{align-items:center}
.ub-in,.ub-l,.ub-r,.br,.fgrid,.flinks{flex-wrap:wrap}
.blink,.btn,.ey,.sa-btn,.tlink,.amen-btn,.praise-btn,.flinks a,.of-toggle,.of-globe{display:inline-flex;align-items:center}
.hgrid,.hfacts,.shd,.sgrid,.svc-g,.csteps,.bgrid,.fgrid4,.sanc-g,.pgrid,.grid-3,.frow,.of-grid{display:grid}
.sart,.spanel,.clist,.ps,.fstack,.mbox,.of-lines{display:flex;flex-direction:column}
.snote,.nrow p,.srow p,.fc p,.ps p,.pc figcaption{font-size:13.5px;color:var(--is);line-height:1.55}
.nlinks a,.btn,.fval,.clist li,.tlink,.ok-banner,.lstrip,.sftr,.of-toggle,.of-count{font-size:13.5px}
.nlinks a,.bg,.shd p,.pl,.cstep span,.fld>span,.lstrip,.flinks a{color:var(--is)}
.b-sb,.enote,.tfoot,.pmeta,.mlbl,.sftr{color:var(--mu)}
.eys,.ftag,.slbl,.sref,.snum,.cnum,.smeta{color:var(--gi)}
.ey,.stime,.tag,.tlink,.praise-btn,.nlinks a:hover,.flinks a:hover,.bo:hover,.cbtn:hover{color:var(--ac)}
.pnl,.spanel,.sc,.fc,.pc,.rpanel{background:var(--sf);box-shadow:var(--sh)}
.pnl,.spanel,.sc,.fc,.pc,.rpanel,.abox,.pbox,.cstep,.mrow{border:1px solid var(--ln)}
.shdr,.sec,.sec-w,.nrow,.srow,.ti{border-bottom:1px solid var(--ln)}
.csteps,.fsep,.lstrip{border-top:1px solid var(--ln)}
.sec-w,.abox,.pbox,.cstep,.praise-btn,.pm,.mrow{background:var(--sw)}
.gp,.sa-pl,.sa-btn,.btn,.tag,.amen-btn,.praise-btn,.ptrack,.pfill,.cbtn,.mdock,.mdock a{border-radius:999px}
.abox,.pbox,.sc,.cstep,.fc,.abar,.pc,.ps{border-radius:16px}
.clist li,.inp,.ta,.ok-banner,.mrow,.lbox img{border-radius:12px}
.pnl,.spanel,.rpanel,.pframe,.spnl{border-radius:22px}
.hero,.hgrid,.pframe,.sart,.sa-tp,.sa-ft{position:relative}
.b-nm,.hero,.pframe,.abar,.pc,.pm,.ptrack{overflow:hidden}
.b-nm,.b-sb,.nlinks a,.btn,.sa-btn,.tag,.amen-btn,.praise-btn{white-space:nowrap}

.ubar{background:var(--ub);color:#fffd;font-size:12px}
.ub-in{padding:6px 0}
.ub-l,.ub-r{gap:12px}
.ldot{width:7px;height:7px;border-radius:50%;background:#34d399;box-shadow:0 0 0 3px #34d39938}
.ub-r a{display:inline-flex;align-items:center;min-height:28px;padding:2px 4px;color:#fffd}
.ub-r a:hover{color:#fff}
.sbar{color:#fff;padding:10px 16px;text-align:center;font-size:13px}

.shdr{position:sticky;top:0;z-index:40;background:var(--hb);backdrop-filter:blur(16px)}
.hd-in{min-height:74px;padding:10px 0;gap:20px}
.blink{gap:12px;min-width:0}
.b-bar{width:3px;height:34px;border-radius:3px;flex-shrink:0;background:linear-gradient(180deg,var(--gd),var(--ac))}
.b-img{width:38px;height:38px;object-fit:contain;border-radius:8px;flex-shrink:0}
.b-txt{min-width:0}
.b-nm{font-size:23px;line-height:1.05;text-overflow:ellipsis;max-width:360px}
.b-sb{margin-top:2px}
.nlinks{gap:18px}
.nlinks a{font-weight:500}
.hact{gap:10px;flex-shrink:0}
section[id]{scroll-margin-top:96px}

.btn{justify-content:center;gap:8px;min-height:44px;padding:11px 22px;font-family:var(--fs);border:1px solid #0000;transition:transform .2s var(--ez),background .2s}
.btn:hover{transform:translateY(-1px)}
.bp{background:var(--ac);color:var(--oa);box-shadow:0 8px 20px #0002}
.bp:hover{background:var(--ad)}
.bo{background:var(--sf);color:var(--ink);border-color:var(--ls)}
.bo:hover,.cbtn:hover{border-color:var(--ac)}
.bg{background:#0000;border-color:var(--ln);padding:10px 16px;font-size:13px}
.bg:hover{border-color:var(--ls);color:var(--ink)}
.bgd{background:var(--gd);color:#141210}
.bgd:hover{filter:brightness(1.06)}
.br{gap:10px}
.mt{margin-top:18px}

.hero{padding:74px 0 82px;background:radial-gradient(880px 500px at 84% 12%,#b8834a29,#0000 64%),radial-gradient(640px 440px at 14% 88%,#b8834a1a,#0000 60%),linear-gradient(160deg,#1b1d21,#101113);color:#f5f3ef;border-bottom:1px solid #ffffff14}
.hero::before{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,#ffffff08 1px,#0000 1px),linear-gradient(#ffffff08 1px,#0000 1px);background-size:60px 60px}
.hgrid{z-index:2;grid-template-columns:minmax(0,1.06fr) minmax(0,.94fr);gap:52px;align-items:center}
.ey{gap:12px;letter-spacing:.17em;margin:0 0 16px}
.hero .ey,.sanc .ey,.sanc .eys{color:#e5b784}
.ey::before{content:'';width:22px;height:2px;background:var(--ac)}
.gp{margin-left:6px;padding:4px 11px;background:#f0c49724;border:1px solid #f0c49747;color:#f0c497}
.hero h1{margin:0 0 18px;font-size:clamp(38px,4.8vw,62px);font-weight:500;line-height:1.05;letter-spacing:-.025em;color:#fff}
.hero h1 em{font-style:italic;color:#f0c497;font-weight:400}
.hlead{margin:0 0 28px;font-size:16.5px;line-height:1.68;color:#f5f3efd6;max-width:540px}
.hero .bo{background:#ffffff12;color:#f5f3ef;border-color:#ffffff38}
.hero .bg{color:#f5f3efe6;border-color:#ffffff38;background:#ffffff0a}
.hero .bo:hover,.hero .bg:hover{background:#ffffff24;border-color:#f0c4978c;color:#fff}
.hfacts{grid-template-columns:repeat(3,1fr);gap:18px;margin-top:36px;padding-top:24px;border-top:1px solid #fff2}
.flbl{font-size:10.5px;color:#f5f3efb3;margin:0 0 4px}
.fval{color:#f5f3ef;line-height:1.38}

.pframe{aspect-ratio:4/3;background:#1c1e22;border:1px solid #ffffff24;box-shadow:0 42px 90px -44px #000e}
.pframe img,.pm img{width:100%;height:100%;object-fit:cover;cursor:zoom-in;transition:transform .5s var(--ez)}
.pframe:hover img,.pc:hover .pm img{transform:scale(1.03)}
.sart{height:100%;padding:22px;justify-content:space-between;background:radial-gradient(circle at 50% 38%,#f0c49726,#0000 62%),linear-gradient(155deg,#212328,#141518)}
.sa-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.sa-tp,.sa-ft{z-index:2}
.sa-pl{padding:5px 12px;background:#151618b8;border:1px solid #f0c49752;color:#f0c497}
.sa-ct{font-size:11.5px;color:#f5f3efc2}
.sa-ft{align-items:flex-end;padding:14px 16px;border-radius:14px;background:#101113bd;border:1px solid #ffffff1a}
.sa-ft strong{font-size:18px;font-weight:500;color:#fff;line-height:1.15}
.sa-ft span{font-size:12px;color:#f5f3efbd;margin-top:2px}
.sa-btn{min-height:34px;font-size:12px;color:#f0c497;padding:6px 12px;border:1px solid #f0c49752;background:#f0c49714}

.sec,.sec-w{padding:76px 0}
.sec{background:var(--bg)}
.shd{grid-template-columns:1fr .85fr;gap:32px;align-items:end;margin:0 0 42px}
.shd h2{font-size:clamp(30px,3.6vw,44px);line-height:1.08;letter-spacing:-.015em}
.shd p{font-size:15px}

.sgrid{grid-template-columns:1.1fr .9fr;gap:28px}
.pnl,.spanel,.rpanel{padding:32px}
.eys,.ftag,.slbl{margin:0 0 10px}
.pt{margin:0 0 10px;font-size:28px;line-height:1.12}
.pl{margin:0 0 18px;font-size:14.5px;line-height:1.6}
.atext{font-size:17px;margin:0 0 18px}
.spanel{border-left:3px solid var(--gd);justify-content:center}
.sq{margin:0 0 14px;font-style:italic;font-weight:400;font-size:clamp(24px,2.6vw,31px);line-height:1.28}
.sref{font-size:13px}
.vbtn{margin-top:16px;border-color:#b5893e80;align-self:flex-start}
.abox,.pbox{margin-top:18px;padding:16px 18px}
.albl{gap:8px;font-size:13px}
.ael{width:100%;margin-top:10px}

.svc-g{grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:22px}
.sc{border-top:3px solid var(--ac);padding:28px 24px}
.snum{font-style:italic;font-size:32px;line-height:1;margin:0 0 14px}
.sc h3{margin:0 0 6px;font-size:25px}
.stime{margin:0 0 12px;font-size:15px}
.csteps{grid-template-columns:repeat(3,1fr);gap:18px;margin-top:32px;padding-top:32px}
.cstep{gap:14px;padding:18px 20px}
.cnum{font-size:24px;line-height:1}
.cstep strong{font-size:14.5px;margin:0 0 3px}
.cstep span{font-size:13px;line-height:1.5}

.bgrid{grid-template-columns:repeat(2,1fr);gap:28px;align-items:start}
.nrow,.srow,.ti{padding:15px 0}
.nrow:last-child,.srow:last-child,.ti:last-child{border-bottom:0;padding-bottom:0}
.nhd{align-items:flex-start}
.nhd strong{font-size:15px;line-height:1.35}
.tag{flex-shrink:0;font-size:11px;padding:4px 10px;background:var(--as)}
.nrow p,.srow p{margin-top:6px}
.smeta{font-size:12.5px;margin-top:4px}
.tlink{min-height:36px;margin-top:8px}
.tlink:hover{text-decoration:underline}
.enote{font-size:14px;font-style:italic}
.fgrid4{grid-template-columns:repeat(4,1fr);gap:18px}
.fc{border-top:3px solid var(--gd);padding:24px 20px}
.fc h3,.ps h3{margin:0 0 8px;font-size:23px;line-height:1.15}

.sanc{padding:84px 0;background:radial-gradient(60% 80% at 20% 0%,#d4a85324,#0000 65%),#0e1114;color:#f5f2eb;border-bottom:1px solid #ffffff14}
.sanc-g{grid-template-columns:.95fr 1.05fr;gap:40px;align-items:start}
.sanc h2{margin:0 0 12px;font-size:clamp(32px,3.8vw,46px);line-height:1.08;color:#fff}
.slead{margin:0 0 24px;color:#f5f2ebd1;font-size:15px}
.abar{justify-content:center;padding:18px 16px 10px;background:#ffffff0a;border:1px solid #d4a85338;margin:0 0 18px}
.ac-svg .fl{transform-origin:13px 15px;animation:flk 2.6s ease-in-out infinite}
@keyframes flk{0%,100%{transform:scale(1) rotate(-1deg);opacity:.95}50%{transform:scale(1.06,1.12) rotate(1.5deg);opacity:1}}
.cstat{display:inline-flex;align-items:baseline;gap:8px;margin:0 0 18px;font-size:28px;color:#f6d38b}
.cstat span:last-child{font-family:var(--fs);font-size:13px;color:#fffc}
.chint{color:#f5f2ebc2;font-size:14px}
.spnl{background:#ffffff0d;border:1px solid #fff2;padding:28px}
.spnl .pt{color:#fff}
.clist{margin-top:20px;gap:10px}
.clist li{padding:12px 14px;background:#ffffff0d;border:1px solid #ffffff17}
.amen-btn,.praise-btn{gap:6px;min-height:36px;padding:6px 13px;border:1px solid #d4a8536b;background:#d4a8531f;color:#f6d38b;font-size:12px}
.amen-btn:hover,.amen-btn.done{background:#d4a853;color:#141210}
.praise-btn{border-color:var(--ls)}
.praise-btn:hover,.praise-btn.done{background:var(--ac);color:var(--oa);border-color:var(--ac)}

.pgrid,.grid-3{grid-template-columns:repeat(3,1fr);gap:22px}
.pm{aspect-ratio:4/3}
.pc figcaption{padding:14px 16px}
.ps{border:1.5px dashed var(--ls);padding:28px 24px;background:var(--sf);justify-content:center;min-height:210px}

.fstack{gap:12px}
.fsep{margin-top:18px;padding-top:18px}
.frow{grid-template-columns:1fr 1fr;gap:12px}
.fld>span{font-size:12px;margin:0 0 5px}
.sanc .fld>span{color:#f5f2ebd9}
.inp,.ta{width:100%;padding:12px 14px;border:1px solid var(--ls);background:var(--bg);color:var(--ink);font:14px var(--fs);outline:0}
.inp:focus,.ta:focus{border-color:var(--ac)}
.sanc .inp{background:#ffffff12;border-color:#ffffff38;color:#fff}
.sanc .inp::placeholder{color:#ffffff94}
.ta{min-height:84px;resize:vertical}
.ok-banner{display:none;padding:12px 14px;margin:0 0 14px;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46}
.sanc .ok-banner{background:#10b98129;border-color:#34d39966;color:#a7f3d0}

.ti p{margin:0 0 10px;font-style:italic;font-weight:400;font-size:21px;line-height:1.35}
.tfoot{font-size:13px}
.stars{margin:0 0 12px}
.rpanel{background:linear-gradient(155deg,var(--sf),var(--sw));border-top:3px solid var(--gd)}
.phead{align-items:baseline;margin:0 0 8px}
.ptrack{height:8px;background:var(--ln);margin:0 0 8px}
.pfill{height:100%;background:linear-gradient(90deg,var(--ac),var(--gd))}
.pmeta{font-size:12.5px}
.mbox{gap:10px;margin-top:16px}
.mrow{padding:14px 16px}
.mrow strong{font-size:17px}
.cbtn{min-height:36px;padding:7px 15px;border:1px solid var(--ls);background:var(--sf);color:var(--ink);font-size:12px}
.lstrip{margin-top:18px;padding-top:16px}

.sftr{padding:48px 0 64px}
.fgrid{align-items:flex-start;gap:24px}
.f-br{font-size:24px;color:var(--ink);margin:0 0 6px}
.flinks{gap:16px}
.flinks a{min-height:32px;padding:4px 0;font-weight:500}
.lbox{position:fixed;inset:0;z-index:100;background:#0a0a0ae6;display:none;align-items:center;justify-content:center;padding:24px}
.lbox.open{display:flex}
.lbox img{max-width:92vw;max-height:86vh;box-shadow:0 24px 60px #0008}
.lb-x{position:absolute;top:20px;right:24px;background:#ffffff24;color:#fff;border:0;width:44px;height:44px;border-radius:50%;font-size:22px}
.mdock{display:none}
.js-r [data-r]{opacity:0;transform:translateY(16px);transition:opacity .65s var(--ez),transform .65s var(--ez)}
.js-r [data-r].in{opacity:1;transform:none}

@media (max-width:980px){
  .nlinks{display:none}
  .hgrid,.shd,.sgrid,.sanc-g,.bgrid{grid-template-columns:1fr;gap:28px}
  .svc-g,.csteps,.pgrid,.grid-3,.fgrid4{grid-template-columns:1fr 1fr}
}
@media (max-width:680px){
  body{padding-bottom:84px}
  .w{width:calc(100% - 28px)}
  .hero{padding:36px 0 48px}
  .sec,.sec-w,.sanc{padding:52px 0}
  .hact .bo{display:none}
  .b-nm{font-size:20px;max-width:210px}
  .hfacts,.svc-g,.csteps,.fgrid4,.pgrid,.grid-3,.frow{grid-template-columns:1fr}
  .pnl,.rpanel,.spanel,.spnl{padding:22px}
  .mdock{position:fixed;left:12px;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:50;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:7px;background:var(--dk);backdrop-filter:blur(12px);box-shadow:0 14px 34px #0004}
  .mdock a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:44px;padding:8px 4px;color:#fff;font-size:11px}
  .mdock a.dp{background:var(--ac);color:var(--oa)}
}
@media (prefers-reduced-motion:reduce){
  html{scroll-behavior:auto}
  .js-r [data-r]{opacity:1;transform:none;transition:none}
  .ac-svg .fl{animation:none}
  .btn,.pframe img,.pm img{transition:none}
}
${OUR_FATHER_CSS}
`);

const MODERN_CLIENT_SCRIPT = minifyJs(`
(()=>{
  const d=document,q=s=>d.getElementById(s),qa=s=>d.querySelectorAll(s),E=t=>d.createElement(t),J={Accept:'application/json'};
  d.documentElement.classList.add('js-r');
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>es.forEach(en=>{
      if(en.isIntersecting||en.boundingClientRect.top<innerHeight){en.target.classList.add('in');io.unobserve(en.target);}
    }),{threshold:.01,rootMargin:'120px 0px'});
    qa('[data-r]').forEach(el=>io.observe(el));
  }else qa('[data-r]').forEach(el=>el.classList.add('in'));
  const cd=q('sunday-countdown');
  if(cd){
    const w=(7-new Date(Date.now()+(+(cd.dataset.tz||3))*36e5).getUTCDay())%7;
    cd.textContent=w===0?'Sunday Worship Today · Welcome!':w===1?'Next Sunday Worship: Tomorrow':'Next Sunday Worship in '+w+' days';
  }
  const oft=q('of-show-en'),ofb=q('our-father');
  if(oft&&ofb)oft.onchange=()=>ofb.classList.toggle('show-en',oft.checked);
  qa('.cbtn').forEach(b=>b.onclick=()=>{
    const v=b.dataset.copy||'';
    if(navigator.clipboard&&v)navigator.clipboard.writeText(v).then(()=>{const o=b.textContent;b.textContent='Copied';setTimeout(()=>b.textContent=o,1600);});
  });
  const lb=q('lightbox'),li=q('lightbox-img');
  if(lb&&li){
    qa('.zimg').forEach(im=>im.onclick=()=>{li.src=im.src;li.alt=im.alt;lb.classList.add('open');});
    lb.onclick=e=>{if(e.target===lb||e.target.id==='lb-x')lb.classList.remove('open');};
  }
  const M={'candle-form':'candle-lit-banner','visit-form':'visit-ok','care-form':'care-ok','testimony-form':'testimony-ok','of-form':'of-thanks'};
  d.addEventListener('submit',e=>{
    const f=e.target;if(!window.fetch||!f||f.tagName!=='FORM')return;
    const id=f.id,A=f.classList.contains('amen-form'),P=f.classList.contains('praise-form');
    if(!M[id]&&!A&&!P)return;
    e.preventDefault();
    const b=f.querySelector('button');
    if(A||P){
      if(b&&b.classList.contains('done'))return;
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
      if(id==='of-form'){const c=q('of-count');if(c)c.textContent=x.label;}
      else if(id==='candle-form'){
        const n=q('candle-count-num'),l=q('candle-count-lbl'),eh=q('candle-empty-hint'),ul=q('candle-list');
        if(n)n.textContent=String(x.total||1);if(l)l.textContent=x.total===1?'Candle Lit':'Candles Lit';if(eh)eh.style.display='none';
        if(ul&&x.candle){
          ul.style.display='flex';const it=E('li'),sp=E('span'),st=E('strong');
          st.textContent=x.candle.first_name||'Anonymous';
          sp.append(st,x.candle.intention?' — '+x.candle.intention:' lit a candle in prayer');it.append(sp);ul.prepend(it);
        }
      }else if(id==='testimony-form'&&x.testimony){
        const em=q('testimony-empty'),ls=q('testimony-list');if(em)em.style.display='none';
        if(ls){
          const a=E('article'),p=E('p'),ft=E('div'),st=E('strong');
          a.className='ti';p.textContent='“'+x.testimony.body+'”';ft.className='tfoot';st.textContent='— '+(x.testimony.author_name||'Church Member');
          ft.append(st);a.append(p,ft);ls.prepend(a);
        }
      }
    }).catch(()=>f.submit()).finally(()=>{if(b)b.disabled=false;});
  });
  const vb=q('dl-verse-card-btn');
  if(vb)vb.onclick=()=>{
    const cv=E('canvas');cv.width=cv.height=1080;const c=cv.getContext('2d');if(!c)return;
    const g=c.createLinearGradient(0,0,1080,1080);g.addColorStop(0,'#141311');g.addColorStop(1,'#241d17');
    c.fillStyle=g;c.fillRect(0,0,1080,1080);c.strokeStyle='#d4a853';c.lineWidth=4;c.strokeRect(48,48,984,984);
    c.textAlign='center';
    const sf='system-ui,-apple-system,"Segoe UI",Roboto,sans-serif',df='"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif';
    const T=s=>(d.querySelector(s)||{}).textContent||'',F=(col,fnt,txt,y)=>{c.fillStyle=col;c.font=fnt;c.fillText(txt,540,y);};
    F('#d4a853','700 24px '+sf,'SCRIPTURE OF THE WEEK',150);
    c.fillStyle='#fff';c.font='500 50px '+df;
    let ln='',y=330;
    T('.sq').trim().split(/\\s+/).forEach(w=>{const t=ln?ln+' '+w:w;if(c.measureText(t).width>820&&ln){c.fillText(ln,540,y);ln=w;y+=68;}else ln=t;});
    if(ln)c.fillText(ln,540,y);
    F('#e3b98a','600 32px '+sf,T('.sref'),y+86);
    F('#ffffffe0','600 30px '+df,T('.b-nm'),910);
    F('#ffffff9e','500 22px '+sf,vb.dataset.city||'',952);
    const a=E('a');a.download='verse-of-the-week.png';a.href=cv.toDataURL('image/png');a.click();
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
  ourFather?: OurFatherViewState
): string {
  const p = getArchPalette(church);
  const services = parseServices(church.services_json);
  const ministries = parseMinistries(church.ministries_json);
  const telHref = cleanTelHref(church.phone);
  const waHref = cleanWhatsAppHref(church.whatsapp || church.phone, church.name);
  const liveUrl = sanitizeUrl(church.livestream_url);
  const mapsQuery = encodeURIComponent(`${church.name}, ${church.area || church.city}, ${church.country}`);
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
  const googleReviewHref = buildGoogleReviewUrl(church);
  const updatedText = formatLastUpdated(church.updated_at);
  const tzOffset = getCountryUtcOffsetHours(church.country);
  const shareUrl = church.short_code > 0 ? `${origin}/${church.short_code}` : `${origin}/c/${church.slug}`;
  const waShareChurchHref = `https://wa.me/?text=${encodeURIComponent(`Join us at ${church.name} in ${church.city}! Service times, monthly notices & prayer wall: ${shareUrl}`)}`;
  const heroPos = church.hero_focus === 'top' ? 'top' : church.hero_focus === 'bottom' ? 'bottom' : 'center';

  const heroImgHtml = church.hero_photo_key
    ? `<img src="/media/${escapeHtml(church.hero_photo_key)}" alt="${escapeHtml(church.name)}" style="object-position:${heroPos}" class="zimg" loading="eager">`
    : `<div class="sart">
        <svg class="sa-svg" viewBox="0 0 400 300" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="gArch" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#f0c497" stop-opacity=".48"/>
              <stop offset="100%" stop-color="#b8834a" stop-opacity=".08"/>
            </linearGradient>
          </defs>
          <path d="M110 290V145c0-61 40-103 90-103s90 42 90 103v145" stroke="url(#gArch)" stroke-width="1.4"/>
          <path d="M138 290V152c0-46 28-80 62-80s62 34 62 80v138" stroke="url(#gArch)" stroke-dasharray="3 5"/>
          <path d="M200 108v84m-32-52h64" stroke="#f0c497" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="200" cy="140" r="56" stroke="#f0c497" stroke-opacity=".16"/>
        </svg>
        <div class="sa-tp">
          <span class="sa-pl">${escapeHtml(church.local_greeting || 'Welcome Home')}</span>
          <span class="sa-ct">${escapeHtml(church.city)}, ${escapeHtml(church.country)}</span>
        </div>
        <div class="sa-ft">
          <div>
            <strong>${escapeHtml(church.name)}</strong>
            <span>${escapeHtml(church.denomination || 'Christian Fellowship')}</span>
          </div>
          <a class="sa-btn" href="#visit">Plan a Visit &rarr;</a>
        </div>
      </div>`;

  const logoHtml = church.logo_photo_key
    ? `<img class="b-img" src="/media/${escapeHtml(church.logo_photo_key)}" alt="${escapeHtml(church.name)} logo">`
    : '<span class="b-bar" aria-hidden="true"></span>';

  const primaryService = services[0]
    ? `${services[0].day} · ${services[0].time}`
    : 'Sunday Worship · All Welcome';

  const servicesCardsHtml =
    services.length > 0
      ? services
          .map(
            (s, i) => `
          <article class="sc" data-r>
            <div class="snum">0${i + 1}</div>
            <h3>${escapeHtml(s.day)}</h3>
            <p class="stime">${escapeHtml(s.time)}</p>
            <p class="snote">Doors open 20 minutes early. Families, children, and first-time visitors are warmly welcomed.</p>
          </article>`
          )
          .join('')
      : `<article class="sc" data-r>
          <div class="snum">01</div>
          <h3>Sunday Worship Service</h3>
          <p class="stime">Times updated weekly by the Pastor</p>
          <p class="snote">Call or message the church on WhatsApp to confirm this Sunday's gathering time.</p>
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
      : '<p class="enote">No monthly notices posted yet. The Pastor can publish monthly village events directly by voice or phone in Pastor Studio.</p>';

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
              ${mediaHref ? `<a class="tlink" href="${escapeHtml(mediaHref)}" target="_blank" rel="noopener">Listen / Watch Recording &rarr;</a>` : ''}
            </article>`;
          })
          .join('')
      : '<p class="enote">Weekly sermon outlines and scripture notes will appear here as the Pastor shares them.</p>';

  const ministriesListHtml =
    ministries.length > 0
      ? ministries
          .map(
            (m) => `
          <article class="fc" data-r>
            <span class="ftag">${escapeHtml(m.schedule || 'Fellowship')}</span>
            <h3>${escapeHtml(m.name)}</h3>
            <p>${escapeHtml(m.description || 'Open to all church members and neighbours.')}</p>
          </article>`
          )
          .join('')
      : [
          { name: 'Sunday Worship & Choir', schedule: 'Sundays', desc: 'Congregational worship, choir ministry, and joyful praise.' },
          { name: 'Youth & Young Adults', schedule: 'Saturdays', desc: 'Scripture study, mentorship, music, and community friendship.' },
          { name: 'Women & Men Fellowships', schedule: 'Midweek', desc: 'Prayer circles, family encouragement, and neighbourhood support.' },
          { name: 'Children & Sunday School', schedule: 'During Service', desc: 'Safe, welcoming Bible stories and songs for children.' }
        ]
          .map(
            (m) => `
          <article class="fc" data-r>
            <span class="ftag">${escapeHtml(m.schedule)}</span>
            <h3>${escapeHtml(m.name)}</h3>
            <p>${escapeHtml(m.desc)}</p>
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
      : [
          { label: '01 · Sanctuary & Choir', title: 'Sunday Worship Atmosphere', desc: 'Add a real photo of the sanctuary, choir, or congregation gathered in worship.' },
          { label: '02 · Fellowship & Tea', title: 'Community After Service', desc: 'Show families, elders, and youth greeting one another outside the church.' },
          { label: '03 · Village Outreach', title: 'Serving Our Neighbours', desc: 'Share moments from food drives, youth days, or prayer walks in the area.' }
        ]
          .map(
            (slot) => `
          <div class="ps" data-r>
            <span class="slbl">${escapeHtml(slot.label)}</span>
            <h3>${escapeHtml(slot.title)}</h3>
            <p>${escapeHtml(slot.desc)}</p>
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
        <span><strong>${escapeHtml(c.first_name || 'Anonymous')}</strong>${c.intention ? ` — ${escapeHtml(c.intention)}` : ' lit a candle in prayer'}</span>
        <form class="amen-form" method="POST" action="/c/${escapeHtml(church.slug)}/candle/${escapeHtml(c.id)}/amen">
          <button class="amen-btn">${icons.amen(13)} Amen <span class="amen-num">${c.amen_count || 0}</span></button>
        </form>
      </li>`
    )
    .join('');

  const testimoniesHtml =
    testimonies.length > 0
      ? testimonies
          .slice(0, 5)
          .map(
            (t) => `
          <article class="ti">
            <p>&ldquo;${escapeHtml(t.body)}&rdquo;</p>
            <div class="tfoot">
              <strong>&mdash; ${escapeHtml(t.author_name || 'Church Member')}</strong>
              <form class="praise-form" method="POST" action="/c/${escapeHtml(church.slug)}/testimony/${escapeHtml(t.id)}/praise">
                <button class="praise-btn">${icons.amen(13)} Praise God <span>${t.praise_count || 0}</span></button>
              </form>
            </div>
          </article>`
          )
          .join('')
      : '<p id="testimony-empty" class="enote">Be the first in our congregation to share a short praise report or answered prayer.</p>';

  const audioHtml = church.audio_mime
    ? `<div class="abox">
        <div class="albl">${icons.mic(15)} <span>${escapeHtml(church.audio_title || "Pastor's Weekly Voice Encouragement")}</span></div>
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
  const projectBarHtml = projectTitle
    ? `<div class="pbox">
        <div class="phead">
          <strong>${escapeHtml(projectTitle)}</strong>
          ${projectGoal > 0 ? `<span class="tag">${projectPct}% reached</span>` : ''}
        </div>
        ${
          projectGoal > 0
            ? `<div class="ptrack"><div class="pfill" style="width:${projectPct}%"></div></div>
               <div class="pmeta"><strong>${escapeHtml(currencyCode)} ${projectRaised.toLocaleString('en-US')}</strong> raised of ${escapeHtml(currencyCode)} ${projectGoal.toLocaleString('en-US')} goal</div>`
            : ''
        }
        ${church.project_note ? `<p class="pmeta">${escapeHtml(church.project_note)}</p>` : ''}
      </div>`
    : '';

  const givingPanelHtml =
    church.show_giving && (church.mpesa_paybill || church.mpesa_account || projectTitle)
      ? `<div class="pnl" data-r>
          <span class="eys">Supporting the Ministry</span>
          <h3 class="pt">${escapeHtml(mobileMoneyLabel)} &amp; Community Giving</h3>
          <p class="pl">Give directly to the church through official ${escapeHtml(mobileMoneyLabel)}. Zero middlemen, zero fees taken by this website.</p>
          ${projectBarHtml}
          <div class="mbox">
            ${
              church.mpesa_paybill
                ? `<div class="mrow">
                    <div><span class="mlbl">${escapeHtml(mobileMoneyLabel)} Paybill / Number</span><strong>${escapeHtml(church.mpesa_paybill)}</strong></div>
                    <button type="button" class="cbtn" data-copy="${escapeHtml(church.mpesa_paybill)}">Copy</button>
                  </div>`
                : ''
            }
            ${
              church.mpesa_account
                ? `<div class="mrow">
                    <div><span class="mlbl">Account / Reference</span><strong>${escapeHtml(church.mpesa_account)}</strong></div>
                    <button type="button" class="cbtn" data-copy="${escapeHtml(church.mpesa_account)}">Copy</button>
                  </div>`
                : ''
            }
          </div>
          ${
            church.show_livestream && liveUrl
              ? `<div class="lstrip"><span>Unable to attend in person?</span><a class="tlink" href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener">Open Church Livestream &rarr;</a></div>`
              : ''
          }
        </div>`
      : `<div class="pnl" data-r>
          <span class="eys">Stay Connected</span>
          <h3 class="pt">Share &amp; Save Church Details</h3>
          <p class="pl">Save our phone number directly to your contacts, add Sunday worship to your calendar, or invite a neighbour via WhatsApp.</p>
          <div class="br mt">
            <a class="btn bp" href="/c/${escapeHtml(church.slug)}/contact.vcf">${icons.phone(15)} Save Church Contact</a>
            <a class="btn bo" href="/c/${escapeHtml(church.slug)}/calendar.ics">${icons.calendar(15)} Add Sunday to Calendar</a>
            <a class="btn bo" href="${escapeHtml(waShareChurchHref)}" target="_blank" rel="noopener">${icons.whatsapp(15)} Share on WhatsApp</a>
          </div>
          ${
            church.show_livestream && liveUrl
              ? `<div class="lstrip"><span>Watch Online</span><a class="tlink" href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener">Open Church Livestream &rarr;</a></div>`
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
    --fd:'Iowan Old Style','Palatino Linotype',Palatino,'Book Antiqua',Georgia,serif;
    --fs:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;
    --sh:0 10px 30px ${p.dark ? '#0f0f0f47' : '#0f0f0f0d'};
    --ez:cubic-bezier(.22,1,.36,1)
  }`);

  const seasonKey = (church.church_season || 'normal').toLowerCase();
  const seasons: Record<string, { label: string; sub: string; bg: string }> = {
    easter: { label: 'He Is Risen · Easter Celebration Season', sub: 'Join us for Resurrection Worship & Fellowship', bg: 'linear-gradient(90deg,#5b21b6,#8c6d32)' },
    christmas: { label: 'Christmas & Advent Season', sub: 'Celebrating the Birth of Christ — All Families Welcome', bg: 'linear-gradient(90deg,#7f1d1d,#14532d)' },
    harvest: { label: 'Harvest & Thanksgiving Season', sub: 'Giving Thanks Together for God’s Faithfulness', bg: 'linear-gradient(90deg,#78350f,#b45309)' },
    fasting: { label: '21-Day Fasting & Prayer Season', sub: 'Seeking God Together in Prayer, Scripture & Unity', bg: 'linear-gradient(90deg,#1e3a5f,#334155)' },
    revival: { label: 'Revival & Youth Conference Week', sub: 'Special Evening Services — Invite a Friend or Neighbour', bg: 'linear-gradient(90deg,#8c4427,#141311)' }
  };
  const seasonInfo = seasons[seasonKey];
  const seasonBannerHtml = seasonInfo
    ? `<div class="sbar" style="background:${seasonInfo.bg}"><strong>${escapeHtml(seasonInfo.label)}</strong> &nbsp;&middot;&nbsp; <span>${escapeHtml(seasonInfo.sub)}</span></div>`
    : '';

  return compactHtml(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="${p.accent}">
<meta name="apple-mobile-web-app-capable" content="yes">
<link rel="manifest" href="/c/${escapeHtml(church.slug)}/manifest.webmanifest">
${robotsMeta(church)}
<title>${escapeHtml(church.name)} — ${escapeHtml(church.city)}, ${escapeHtml(church.country)}</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23141311'/%3E%3Cpath d='M16 6v20M10 12h12' stroke='%23d4a853' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E">
<meta name="description" content="${escapeHtml(church.welcome_text || `Welcome to ${church.name} in ${church.city}, ${church.country}. Service times, monthly village notices, and free prayer candles.`)}">
<script type="application/ld+json">${jsonLd}</script>
<style>${rootVarsCss}${STATIC_MODERN_CSS}</style>
</head>
<body>
${ICON_SPRITE}
<div class="ubar">
  <div class="w ub-in">
    <div class="ub-l">
      <span class="ldot" aria-hidden="true"></span>
      <span id="sunday-countdown" data-tz="${tzOffset}">Sunday Worship · ${escapeHtml(church.city)}, ${escapeHtml(church.country)}</span>
      <span>&middot; Updated ${escapeHtml(updatedText)}</span>
    </div>
    <div class="ub-r">
      <a href="/c/${escapeHtml(church.slug)}/resources">Hymns &amp; Lessons</a>
      <a href="/c/${escapeHtml(church.slug)}?lite=1">Old Nokia Lite</a>
      <a href="/c/${escapeHtml(church.slug)}/poster">A4 Poster</a>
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
        <span class="b-sb">${escapeHtml(church.denomination || 'Community Church')} &middot; ${escapeHtml(church.city)}</span>
      </div>
    </a>
    <nav class="nlinks" aria-label="Church navigation">
      <a href="#services">Services</a>
      <a href="#notices">Noticeboard</a>
      <a href="#ministries">Ministries</a>
      <a href="#our-father">Our Father</a>
      <a href="#prayer">Prayer Candles</a>
      <a href="#find-us">Find Us</a>
    </nav>
    <div class="hact">
      ${waHref ? `<a class="btn bo" href="${escapeHtml(waHref)}" target="_blank" rel="noopener">${icons.whatsapp(15)} WhatsApp</a>` : ''}
      <a class="btn bp" href="#visit">Plan a Visit</a>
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
        <h1>${splitHeroHeadline(church.name)}</h1>
        <p class="hlead">${escapeHtml(church.welcome_text || `Welcome to ${church.name} in ${church.city}. Whether you are visiting for the first time or looking for a church home, there is a place for you here.`)}</p>
        <div class="br">
          <a class="btn bp" href="#visit">Plan Your First Visit</a>
          ${waHref ? `<a class="btn bo" href="${escapeHtml(waHref)}" target="_blank" rel="noopener">${icons.whatsapp(15)} WhatsApp Church</a>` : telHref ? `<a class="btn bo" href="tel:${escapeHtml(telHref)}">${icons.phone(15)} Call Church</a>` : ''}
          <a class="btn bg" href="/c/${escapeHtml(church.slug)}/calendar.ics">${icons.calendar(15)} Save Sunday</a>
        </div>
        <div class="hfacts">
          <div>
            <span class="flbl">Main Gathering</span>
            <span class="fval">${escapeHtml(primaryService)}</span>
          </div>
          <div>
            <span class="flbl">Neighbourhood</span>
            <span class="fval">${escapeHtml(church.area || `${church.city}, ${church.country}`)}</span>
          </div>
          <div>
            <span class="flbl">Prayer Wall</span>
            <span class="fval">${candles.length} ${candles.length === 1 ? 'Candle Burning' : 'Candles Burning'}</span>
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
        <span class="eys">From the Pastor&rsquo;s Desk</span>
        <h2 class="pt">This Week at ${escapeHtml(church.name)}</h2>
        <p class="atext">${escapeHtml(church.announcement || 'Join us this Sunday for worship, scripture, and warm fellowship. Everyone in the neighbourhood is welcome.')}</p>
        ${audioHtml}
      </div>
      <aside class="spanel" data-r>
        <span class="eys">Scripture of the Week</span>
        <blockquote class="sq">&ldquo;${escapeHtml(verseText)}&rdquo;</blockquote>
        <div class="sref">&mdash; ${escapeHtml(verseRef)}</div>
        <button type="button" id="dl-verse-card-btn" class="btn bo vbtn" data-city="${escapeHtml(`${church.city}, ${church.country}`)}">Download Verse Card (WhatsApp Status)</button>
      </aside>
    </div>
  </section>
  <section id="services" class="sec">
    <div class="w">
      <div class="shd" data-r>
        <div>
          <span class="ey">Worship With Us</span>
          <h2>Weekly Service Times</h2>
        </div>
        <p>Come just as you are. Our services are joyful, scripture-centred, and welcoming to families, students, elders, and first-time guests.</p>
      </div>
      <div class="svc-g">
        ${servicesCardsHtml}
      </div>
      <div class="csteps" data-r>
        <div class="cstep">
          <span class="cnum">01</span>
          <div><strong>Arrive as you are</strong><span>No formal dress code required — simply come with an open heart.</span></div>
        </div>
        <div class="cstep">
          <span class="cnum">02</span>
          <div><strong>Warm welcome at the door</strong><span>Our ushers will greet you and help your family find comfortable seats.</span></div>
        </div>
        <div class="cstep">
          <span class="cnum">03</span>
          <div><strong>Fellowship after service</strong><span>Stay for a few minutes after worship to meet the Pastor and neighbours.</span></div>
        </div>
      </div>
    </div>
  </section>
  <section id="notices" class="sec-w">
    <div class="w">
      <div class="shd" data-r>
        <div>
          <span class="ey">Community Bulletin</span>
          <h2>Monthly Village Noticeboard &amp; Sermons</h2>
        </div>
        <p>Stay updated on monthly community events, choir practices, outreach days, and recent Sunday sermon notes — readable on every phone.</p>
      </div>
      <div class="bgrid">
        <div class="pnl" data-r>
          <span class="eys">Upcoming Events</span>
          <h3 class="pt">Monthly Village Noticeboard</h3>
          ${noticesListHtml}
          <a class="tlink" href="/c/${escapeHtml(church.slug)}/notices">View Full Noticeboard Archive &rarr;</a>
        </div>
        <div class="pnl" data-r>
          <span class="eys">Sunday Messages</span>
          <h3 class="pt">Weekly Sermon Notes</h3>
          ${sermonsListHtml}
        </div>
      </div>
    </div>
  </section>
  <section id="ministries" class="sec">
    <div class="w">
      <div class="shd" data-r>
        <div>
          <span class="ey">Belong &amp; Serve</span>
          <h2>Ministries &amp; Fellowships</h2>
        </div>
        <p>Church is a family throughout the week. Join a fellowship group to grow in faith, share life, and serve our community together.</p>
      </div>
      <div class="fgrid4">
        ${ministriesListHtml}
      </div>
    </div>
  </section>
  ${renderOurFatherModernSection(church, ourFather || { total: 0, justPrayed: false, globeUrl: '' })}
  ${
    church.show_candles
      ? `<section id="prayer" class="sanc">
          <div class="w sanc-g">
            <div data-r>
              <span class="ey">Free Digital Prayer Wall</span>
              <h2>Light a Free Prayer Candle</h2>
              <p class="slead">Anyone — whether in ${escapeHtml(church.city)} or far from home — can light a free prayer candle here. Our church family reads these intentions and prays together.</p>
              <div class="abar" aria-hidden="true">${altarSvgHtml}</div>
              <div class="cstat">
                <span id="candle-count-num">${candles.length}</span>
                <span id="candle-count-lbl">${candles.length === 1 ? 'Candle Lit' : 'Candles Lit'}</span>
              </div>
              <p id="candle-empty-hint" class="chint" style="${candles.length > 0 ? 'display:none' : ''}">Be the first to light a prayer candle for your family or village today.</p>
              <ul id="candle-list" class="clist" style="${candles.length > 0 ? '' : 'display:none'}">
                ${candleItemsHtml}
              </ul>
            </div>
            <div class="spnl" data-r>
              <span class="eys">Share a Prayer Intention</span>
              <h3 class="pt">Add Your Candle to the Altar</h3>
              <div id="candle-lit-banner" class="ok-banner" style="${candleJustLit ? 'display:block' : ''}">Your prayer candle is now lit. May God&rsquo;s peace be with you.</div>
              <form id="candle-form" class="fstack" method="POST" action="/c/${escapeHtml(church.slug)}/candle">
                <label class="fld">
                  <span>First Name (optional)</span>
                  <input class="inp" name="first_name" maxlength="40" placeholder="e.g. Grace or Anonymous">
                </label>
                <label class="fld">
                  <span>Short Prayer Intention (optional)</span>
                  <input class="inp" name="intention" maxlength="120" placeholder="e.g. Peace, healing, or thanksgiving for our family">
                </label>
                <button class="btn bgd">${icons.candle(16)} Light a Free Prayer Candle</button>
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
          <span class="ey">Featured Church Initiatives</span>
          <h2>Community &amp; Ministry Highlights</h2>
        </div>
        <p>Special programs, outreach initiatives, and vision updates shared by ${escapeHtml(church.name)}.</p>
      </div>
      <div class="grid-3">
        ${customBlocks
          .slice(0, 6)
          .map(
            (b) => `<article class="sc" data-r>
          <span class="eys">${escapeHtml(b.badge || 'Church Feature')}</span>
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
          <span class="ey">Life Together</span>
          <h2>Moments from Our Congregation</h2>
        </div>
        <p>${photos.length > 0 ? 'Tap any photo to view full size.' : 'Real photos of our church family and community — uploaded directly by the Pastor with zero generic stock imagery.'}</p>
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
          <span class="ey">You Are Welcome Here</span>
          <h2>Plan a Visit or Reach the Pastor</h2>
        </div>
        <p>Let us know you are coming so we can greet you personally at the door, or send a confidential note directly to the Pastor.</p>
      </div>
      <div class="bgrid">
        <div class="pnl" data-r>
          <span class="eys">First-Time Guests</span>
          <h3 class="pt">Plan Your First Sunday Visit</h3>
          <p class="pl">Leave your name and we will reserve a warm welcome for you and your family.</p>
          <div id="visit-ok" class="ok-banner">Thank you! The Pastor has received your visit note and looks forward to welcoming you.</div>
          <form id="visit-form" class="fstack" method="POST" action="/c/${escapeHtml(church.slug)}/visit">
            <div class="frow">
              <label class="fld">
                <span>Your Name</span>
                <input class="inp" name="visitor_name" required maxlength="60" placeholder="Full name">
              </label>
              <label class="fld">
                <span>Phone / WhatsApp (optional)</span>
                <input class="inp" name="visitor_phone" maxlength="32" placeholder="+254 / +256 ...">
              </label>
            </div>
            <div class="frow">
              <label class="fld">
                <span>Which Sunday?</span>
                <input class="inp" name="visit_date" maxlength="40" placeholder="e.g. This Sunday">
              </label>
              <label class="fld">
                <span>People Coming</span>
                <input class="inp" name="party_size" type="number" min="1" max="20" value="1">
              </label>
            </div>
            <label class="fld">
              <span>Anything we should know? (optional)</span>
              <input class="inp" name="notes" maxlength="160" placeholder="e.g. Bringing 2 children for Sunday school">
            </label>
            <button class="btn bp">Confirm My Visit</button>
          </form>
        </div>
        <div id="pastor-care" class="pnl" data-r>
          <span class="eys">Pastoral Care &amp; Life Events</span>
          <h3 class="pt">Private Message to the Pastor</h3>
          <p class="pl">Need private prayer, a wedding or baptism inquiry, bereavement support, or a hospital visit? Only the Pastor sees this message.</p>
          <div id="care-ok" class="ok-banner">Your private message has been delivered to the Pastor&rsquo;s inbox.</div>
          <form id="care-form" class="fstack" method="POST" action="/c/${escapeHtml(church.slug)}/care">
            <div class="frow">
              <label class="fld">
                <span>Your Name</span>
                <input class="inp" name="sender_name" required maxlength="60" placeholder="Your name">
              </label>
              <label class="fld">
                <span>Phone / WhatsApp (optional)</span>
                <input class="inp" name="sender_phone" maxlength="32" placeholder="+254 / +256 ...">
              </label>
            </div>
            <label class="fld">
              <span>How Can the Pastor Help?</span>
              <select class="inp" name="topic">
                <option value="Prayer & Counseling">Prayer &amp; Private Counseling</option>
                <option>Wedding &amp; Premarital Blessing</option>
                <option>Baptism / Child Dedication</option>
                <option>Funeral &amp; Bereavement Support</option>
                <option>Hospital or Home Visit</option>
                <option>House Blessing / Thanksgiving</option>
                <option>Joining a Ministry / New Member</option>
              </select>
            </label>
            <label class="fld">
              <span>Private Message or Prayer Request</span>
              <textarea class="ta" name="message" required maxlength="500" placeholder="Write your confidential message to the Pastor..."></textarea>
            </label>
            <button class="btn bo">Send Private Message</button>
          </form>
        </div>
      </div>
    </div>
  </section>
  <section class="sec-w">
    <div class="w bgrid">
      <div class="pnl" data-r>
        <span class="eys">Stories of Faith</span>
        <h3 class="pt">Community Praise &amp; Testimonies</h3>
        <div id="testimony-list">${testimoniesHtml}</div>
        <div id="testimony-ok" class="ok-banner">Praise God! Your testimony has been shared with the church family.</div>
        <form id="testimony-form" class="fstack fsep" method="POST" action="/c/${escapeHtml(church.slug)}/testimony">
          <label class="fld">
            <span>Your First Name (optional)</span>
            <input class="inp" name="author_name" maxlength="50" placeholder="e.g. Mary">
          </label>
          <label class="fld">
            <span>Share a Praise Report or Thanksgiving</span>
            <textarea class="ta" name="body" required maxlength="320" placeholder="Share what you are thankful for this week..."></textarea>
          </label>
          <button class="btn bp">Share Testimony</button>
        </form>
      </div>
      <div class="rpanel" data-r>
        <span class="eys">Help Neighbours Find Us</span>
        ${renderFiveStarsSvg()}
        <h3 class="pt">Blessed by ${escapeHtml(church.name)}?</h3>
        <p class="pl">A short 5-star review on Google Maps helps new families, students, and travellers in ${escapeHtml(church.city)} discover a welcoming church home this Sunday.</p>
        <div class="br mt">
          <a class="btn bp" href="${escapeHtml(googleReviewHref)}" target="_blank" rel="noopener">Leave a Google Review &rarr;</a>
          <a class="btn bo" href="${escapeHtml(waShareChurchHref)}" target="_blank" rel="noopener">${icons.whatsapp(15)} Invite a Friend</a>
        </div>
      </div>
    </div>
  </section>
  <section id="find-us" class="sec">
    <div class="w bgrid">
      <div class="pnl" data-r>
        <span class="eys">Location &amp; Contact</span>
        <h3 class="pt">How to Find Us</h3>
        <p class="pl">${escapeHtml(church.directions || church.area || `${church.city}, ${church.country}`)}</p>
        <div class="br mt">
          <a class="btn bp" href="${escapeHtml(mapsHref)}" target="_blank" rel="noopener">${icons.mapPin(15)} Open in Google Maps</a>
          ${telHref ? `<a class="btn bo" href="tel:${escapeHtml(telHref)}">${icons.phone(15)} ${escapeHtml(church.phone)}</a>` : ''}
          <a class="btn bo" href="/c/${escapeHtml(church.slug)}/contact.vcf">Save Church Contact</a>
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
      <div>${escapeHtml(church.area || `${church.city}, ${church.country}`)} &middot; Zero ads &middot; Free church website</div>
    </div>
    <div class="flinks">
      <a href="/c/${escapeHtml(church.slug)}?lite=1">Old Nokia Lite View</a>
      <a href="/c/${escapeHtml(church.slug)}/notices">Monthly Noticeboard</a>
      <a href="/c/${escapeHtml(church.slug)}/poster">Print A4 Poster</a>
      <a href="/manage/${escapeHtml(church.slug)}">Pastor Login</a>
    </div>
  </div>
</footer>
<nav class="mdock" aria-label="Quick church actions">
  ${telHref ? `<a href="tel:${escapeHtml(telHref)}">${icons.phone(16)}<span>Call</span></a>` : `<a href="#find-us">${icons.mapPin(16)}<span>Find Us</span></a>`}
  ${waHref ? `<a href="${escapeHtml(waHref)}" target="_blank" rel="noopener">${icons.whatsapp(16)}<span>WhatsApp</span></a>` : `<a href="#notices">${icons.megaphone(16)}<span>Notices</span></a>`}
  <a href="#prayer">${icons.candle(16)}<span>Prayer</span></a>
  <a class="dp" href="#visit">${icons.calendar(16)}<span>Visit</span></a>
</nav>
<div id="lightbox" class="lbox" role="dialog" aria-modal="true" aria-label="Photo preview">
  <button id="lb-x" class="lb-x" type="button" aria-label="Close photo">&times;</button>
  <img id="lightbox-img" src="" alt="">
</div>
<script>${MODERN_CLIENT_SCRIPT}</script>
</body>
</html>`);
}

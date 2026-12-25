var gt=Object.defineProperty;var p=(e,a)=>gt(e,"name",{value:a,configurable:!0});var ht=/nokia|kaios|opera mini|operamini|ucbrowser|ucweb|blackberry|symbian|series40|s40|midp|cldc|wap|netfront|obigo|dorado|maui/i;function pe(e,a){let r=a.searchParams.get("lite");if(r==="1"||r==="true")return!0;if(r==="0"||r==="false")return!1;let n=e.headers.get("user-agent")||"";return ht.test(n)}p(pe,"isLiteRequest");function t(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}p(t,"escapeHtml");function q(e){let a=String(e||"").trim();return a&&/^https?:\/\//i.test(a)?a:""}p(q,"sanitizeUrl");function j(e){try{let a=JSON.parse(e);return Array.isArray(a)?a.filter(r=>r&&typeof r.day=="string"&&typeof r.time=="string").map(r=>({day:r.day.trim(),time:r.time.trim()})).filter(r=>r.day.length>0&&r.time.length>0):[]}catch{return[]}}p(j,"parseServices");function me(e){return String(e||"").replace(/[^\d+]/g,"")}p(me,"cleanTelHref");function Pe(e,a){let r=String(e||"").replace(/\D/g,"");if(!r)return"";let n=encodeURIComponent(`Hello ${a}, I found your church website and would like to connect.`);return`https://wa.me/${r}?text=${n}`}p(Pe,"cleanWhatsAppHref");function ie(e){let a=new Date(e||Date.now());return Number.isNaN(a.getTime())?"Recently updated":a.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}p(ie,"formatLastUpdated");function ne(e){let a=j(e.services_json),r=a[0]?` ${a[0].day}: ${a[0].time}.`:"",n=e.area?` Loc: ${e.area}.`:"",d=e.phone?` Call ${e.phone}`:"",f=e.announcement?` ${e.announcement}`:"",g=`${e.name}:${f}${r}${n}${d}`.replace(/\s+/g," ").trim();return g.length<=160?g:`${g.slice(0,157)}...`}p(ne,"buildSmsBulletin");function se(e,a){if(a.length===0)return[ne(e)];let r=a.slice(0,6).map(k=>{let S=k.event_date?` (${k.event_date})`:"",u=k.body?` - ${k.body}`:"";return`${k.title}${S}${u}`.replace(/\s+/g," ").trim()}),n=`${e.name} Monthly Notices: ${r.join(" | ")}`;if(n.length<=160)return[n];let d=[],f=`${e.name} Notices:`;for(let k of r){let S=`${f} ${k};`;S.length<=152?f=S:(f.length>`${e.name} Notices:`.length&&d.push(f.trim()),f=`${e.name}: ${k};`.slice(0,152))}f.trim()&&d.push(f.trim());let g=d.length;return d.map((k,S)=>g>1?`(${S+1}/${g}) ${k}`.slice(0,160):k.slice(0,160))}p(se,"buildMonthlySmsBroadcast");function _e(e){let a=String(e||"").trim().toLowerCase();return a.includes("kenya")||a.includes("uganda")||a.includes("tanzania")||a.includes("ethiopia")?3:a.includes("south africa")||a.includes("zambia")||a.includes("zimbabwe")||a.includes("malawi")||a.includes("rwanda")||a.includes("botswana")||a.includes("namibia")?2:a.includes("nigeria")||a.includes("cameroon")?1:a.includes("ghana")||a.includes("sierra leone")||a.includes("liberia")||a.includes("gambia")?0:3}p(_e,"getCountryUtcOffsetHours");function Re(e,a=[]){let r=j(e.services_json),n=/adventist|sda/i.test(`${e.denomination} ${e.name}`),d=n?6:0,f=n?"Sabbath Worship":"Sunday Worship",g=`${e.name} \u2014 ${f}`,k=e.directions||e.area||`${e.city}, ${e.country}`,S=[e.announcement,r.length>0?`Services: ${r.map(N=>`${N.day} ${N.time}`).join(", ")}`:"",e.phone?`Phone: ${e.phone}`:""].filter(Boolean).join("\\n"),u=_e(e.country),x=Math.max(0,9-u),A=new Date,b=(d-A.getUTCDay()+7)%7||7,_=new Date(Date.UTC(A.getUTCFullYear(),A.getUTCMonth(),A.getUTCDate()+b,x,0,0)),D=new Date(_.getTime()+7200*1e3),T=p(N=>N.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z"),"fmt"),L=p(N=>String(N||"").replace(/[\r\n]+/g," ").replace(/([,;])/g,"\\$1"),"cleanIcs"),B=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//OpenChurch Africa//EN","CALSCALE:GREGORIAN","METHOD:PUBLISH",`X-WR-CALNAME:${L(e.name)}`,"BEGIN:VEVENT",`UID:${e.slug}-weekly-worship@openchurch-africa`,`DTSTAMP:${T(A)}`,`DTSTART:${T(_)}`,`DTEND:${T(D)}`,`RRULE:FREQ=WEEKLY;BYDAY=${n?"SA":"SU"}`,`SUMMARY:${L(g)}`,`LOCATION:${L(k)}`,`DESCRIPTION:${S.replace(/[\r\n]+/g," ")}`,"BEGIN:VALARM","TRIGGER:-PT24H","ACTION:DISPLAY",`DESCRIPTION:Tomorrow: ${L(g)}`,"END:VALARM","BEGIN:VALARM","TRIGGER:-PT2H","ACTION:DISPLAY",`DESCRIPTION:In 2 hours: ${L(g)}`,"END:VALARM","END:VEVENT"];for(let N=0;N<Math.min(a.length,12);N++){let z=a[N],M=z.event_date?new Date(z.event_date):null,o=M&&!isNaN(M.getTime())?new Date(Date.UTC(M.getUTCFullYear(),M.getUTCMonth(),M.getUTCDate(),x,0,0)):new Date(_.getTime()+(N+1)*7*24*60*60*1e3),l=new Date(o.getTime()+7200*1e3);B.push("BEGIN:VEVENT",`UID:${e.slug}-notice-${z.id}@openchurch-africa`,`DTSTAMP:${T(A)}`,`DTSTART:${T(o)}`,`DTEND:${T(l)}`,`SUMMARY:${L(`${e.name}: ${z.title}`)}`,`LOCATION:${L(k)}`,`DESCRIPTION:${L(z.body||z.event_date||z.month_label||e.name)}`,"BEGIN:VALARM","TRIGGER:-PT24H","ACTION:DISPLAY",`DESCRIPTION:Reminder: ${L(z.title)}`,"END:VALARM","END:VEVENT")}return B.push("END:VCALENDAR"),B.join(`\r
`)}p(Re,"buildSundayIcs");function Me(e,a){let r=e.trim(),n=a.map(_=>({..._})),d=[],f=p((_,D,T)=>{let L=n.findIndex(B=>_.test(B.day));L>=0?n[L].time=T:n.push({day:D,time:T})},"upsertService"),g=p((_,D)=>{let T=_.trim().toUpperCase().replace(/\s+/g," ");return T.includes("AM")||T.includes("PM")?T:`${T} ${D}`},"normalizeTime"),k=r.match(/(?:sunday|next\s+mass|\bmass\b)[^0-9]{0,30}(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i);if(k){let _=g(k[1],"AM");f(/sunday|mass/i,"Sunday Service",_),d.push(`Sunday Service \u2192 ${_}`)}let S=r.match(/(?:wednesday|midweek|prayer)[^0-9]{0,25}(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i);if(S){let _=g(S[1],"PM");f(/wednesday|prayer|midweek/i,"Wednesday Prayer",_),d.push(`Wednesday Prayer \u2192 ${_}`)}let u=r.match(/(?:saturday|youth|choir)[^0-9]{0,25}(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i);if(u){let _=g(u[1],"PM");f(/saturday|youth|choir/i,"Saturday Youth & Choir",_),d.push(`Saturday Youth & Choir \u2192 ${_}`)}let m,x=r.match(/paybill\s*(?:number|is|to)?\s*(\d{5,8})/i);x&&(m=x[1],d.push(`M-Pesa Paybill \u2192 ${m}`));let A,b=r.match(/account\s+(?:name\s+)?(?:is\s+|to\s+)?([a-z0-9\s-]{2,28})/i);return b&&(A=b[1].split(/[.,;!?]/)[0].trim().toUpperCase().replace(/\s+/g,"-"),d.push(`M-Pesa Account \u2192 ${A}`)),d.unshift("Weekly announcement updated"),{announcement:r,services:n,mpesa_paybill:m,mpesa_account:A,summary:d}}p(Me,"parsePastorVoiceCommand");function Le(e){if(!e)return[];try{let a=JSON.parse(e);return Array.isArray(a)?a.filter(r=>r&&typeof r.name=="string"&&r.name.trim()).map(r=>({name:String(r.name).trim().slice(0,60),schedule:String(r.schedule||"").trim().slice(0,60),description:String(r.description||"").trim().slice(0,180)})).slice(0,10):[]}catch{return[]}}p(Le,"parseMinistries");function Ee(e){let a=q(e.google_review_url||"");return a||`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.name}, ${e.city}, ${e.country}`)}`}p(Ee,"buildGoogleReviewUrl");function ue(e,a){let r=Ee(e);return`Thank you for worshipping with ${e.name} in ${e.city}! If our church blessed you or your family, a quick Google review helps neighbours and newcomers find us: ${r} \u2014 God bless you! (${a}/c/${e.slug})`}p(ue,"buildReviewInviteMessage");function Ne(e,a){let r=p(f=>(f||"").replace(/[\r\n,;]/g," ").trim(),"esc"),n=e.short_code>0?`${a}/${e.short_code}`:`${a}/c/${e.slug}`;return`${["BEGIN:VCARD","VERSION:3.0",`FN:${r(e.name)}`,`ORG:${r(e.name)}`,e.phone?`TEL;TYPE=CELL,VOICE:${r(e.phone)}`:"",`ADR;TYPE=WORK:;;${r(e.area||e.directions)};${r(e.city)};;;${r(e.country)}`,`URL:${n}`,`NOTE:Sunday worship & Monthly Village Noticeboard at ${n}`,"END:VCARD"].filter(Boolean).join(`\r
`)}\r
`}p(Ne,"buildChurchVCard");var K=p((e,a)=>`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${a}</svg>`,"base"),O={phone:p((e=16)=>K(e,'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>'),"phone"),whatsapp:p((e=16)=>K(e,'<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>'),"whatsapp"),mapPin:p((e=16)=>K(e,'<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'),"mapPin"),calendar:p((e=16)=>K(e,'<rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>'),"calendar"),candle:p((e=16)=>K(e,'<path d="M12 2c1.8 2.4 2.2 4.5 0 6.5-2.2-2-1.8-4.1 0-6.5Z"/><rect x="8.5" y="10.5" width="7" height="11.5" rx="1.5"/>'),"candle"),mic:p((e=16)=>K(e,'<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>'),"mic"),megaphone:p((e=16)=>K(e,'<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>'),"megaphone"),sanctuary:p((e=22)=>K(e,'<path d="M12 3v4"/><path d="M10 5h4"/><path d="M5 21V11l7-4 7 4v10"/><path d="M9 21v-5a3 3 0 0 1 6 0v5"/><path d="M3 21h18"/>'),"sanctuary"),community:p((e=22)=>K(e,'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),"community"),amen:p((e=14)=>K(e,'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'),"amen")};var Oe={"warm-community":{label:"Warm Community",bg:"#fbfaf7",surface:"#ffffff",surfaceWarm:"#f4efe6",accent:"#8c4427",accentDeep:"#5c2814",accentSoft:"#f9ede6",gold:"#b5893e",goldSoft:"rgba(181, 137, 62, 0.14)",ink:"#171513",inkSoft:"#49433d",muted:"#736c64",line:"rgba(23, 21, 19, 0.09)",lineStrong:"rgba(23, 21, 19, 0.18)",headerBg:"rgba(251, 250, 247, 0.88)",dark:!1},"classic-sanctuary":{label:"Classic Sanctuary",bg:"#f8f7f3",surface:"#ffffff",surfaceWarm:"#efede6",accent:"#1b365d",accentDeep:"#10223d",accentSoft:"#eaf0f7",gold:"#a67c37",goldSoft:"rgba(166, 124, 55, 0.14)",ink:"#121620",inkSoft:"#404856",muted:"#68707f",line:"rgba(18, 22, 32, 0.09)",lineStrong:"rgba(18, 22, 32, 0.18)",headerBg:"rgba(248, 247, 243, 0.88)",dark:!1},"modern-worship":{label:"Modern Worship & Youth",bg:"#0b1210",surface:"#111c18",surfaceWarm:"#16241f",accent:"#10b981",accentDeep:"#059669",accentSoft:"rgba(16, 185, 129, 0.14)",gold:"#d4a853",goldSoft:"rgba(212, 168, 83, 0.16)",ink:"#f3f7f4",inkSoft:"#c2d3c9",muted:"#8aa195",line:"rgba(255, 255, 255, 0.10)",lineStrong:"rgba(255, 255, 255, 0.20)",headerBg:"rgba(11, 18, 16, 0.86)",dark:!0}};function ft(e){let a=Oe[e.template]||Oe["warm-community"],r=/^#[0-9a-fA-F]{6}$/.test(e.accent_color||"")?e.accent_color:"";return r?{...a,accent:r,accentDeep:r}:a}p(ft,"getArchPalette");function bt(e){return e.status==="live"?'<meta name="robots" content="index, follow">':'<meta name="robots" content="noindex, nofollow">'}p(bt,"robotsMeta");function yt(e){let a=(e%5*.35).toFixed(2),r=22+e%3*5;return`<svg class="altar-candle" width="26" height="46" viewBox="0 0 26 46" aria-hidden="true">
    <ellipse cx="13" cy="11" rx="9" ry="9" fill="#fbbf24" opacity="0.24"/>
    <path class="flame" style="animation-delay:${a}s" d="M13 3 C16 7.5, 16.5 12, 13 15.5 C9.5 12, 10 7.5, 13 3 Z" fill="#f59e0b"/>
    <path d="M13 7.5 C14.5 10, 14.5 12.5, 13 14.5 C11.5 12.5, 11.5 10, 13 7.5 Z" fill="#fef3c7"/>
    <rect x="12.3" y="15.5" width="1.4" height="3" fill="#78716c"/>
    <rect x="7" y="${44-r}" width="12" height="${r}" rx="3" fill="#fffbeb" opacity="0.95"/>
  </svg>`}p(yt,"renderMiniCandleSvg");function vt(){let e='<svg width="18" height="18" viewBox="0 0 24 24" fill="#d4a853" stroke="#b5893e" stroke-width="1.2" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';return`<span class="stars-row" aria-label="5 out of 5 stars">${e}${e}${e}${e}${e}</span>`}p(vt,"renderFiveStarsSvg");function xt(e){let a=e.trim().split(/\s+/);if(a.length<=1)return t(e);let r=a.pop()||"";return`${t(a.join(" "))} <em>${t(r)}</em>`}p(xt,"splitHeroHeadline");function ge(e,a,r,n=[],d=!1,f=[],g=[],k=[]){let S=ft(e),u=j(e.services_json),m=Le(e.ministries_json),x=me(e.phone),A=Pe(e.whatsapp||e.phone,e.name),b=q(e.livestream_url),D=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.name}, ${e.area||e.city}, ${e.country}`)}`,T=Ee(e),L=ie(e.updated_at),B=_e(e.country),N=e.short_code>0?`${r}/${e.short_code}`:`${r}/c/${e.slug}`,z=`https://wa.me/?text=${encodeURIComponent(`Join us at ${e.name} in ${e.city}! Service times, monthly notices & prayer wall: ${N}`)}`,M=e.hero_focus==="top"?"top":e.hero_focus==="bottom"?"bottom":"center",o=e.hero_photo_key?`<img src="/media/${t(e.hero_photo_key)}" alt="${t(e.name)}" style="object-position:${M}" class="zoomable-img" loading="eager">`:`<div class="sanctuary-art">
        <svg class="sanctuary-arch-svg" viewBox="0 0 400 300" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="gArch" x1="0" y1="0" x2="400" y2="300" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#f0c497" stop-opacity="0.48"/>
              <stop offset="100%" stop-color="#b8834a" stop-opacity="0.08"/>
            </linearGradient>
          </defs>
          <path d="M110 290V145C110 84 150 42 200 42C250 42 290 84 290 145V290" stroke="url(#gArch)" stroke-width="1.4"/>
          <path d="M138 290V152C138 106 166 72 200 72C234 72 262 106 262 152V290" stroke="url(#gArch)" stroke-width="1" stroke-dasharray="3 5"/>
          <path d="M200 108V192M168 140H232" stroke="#f0c497" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="200" cy="140" r="56" stroke="#f0c497" stroke-opacity="0.16" stroke-width="1"/>
        </svg>
        <div class="sanctuary-art-top">
          <span class="sanctuary-art-pill">${t(e.local_greeting||"Welcome Home")}</span>
          <span class="sanctuary-art-city">${t(e.city)}, ${t(e.country)}</span>
        </div>
        <div class="sanctuary-art-foot">
          <div>
            <strong>${t(e.name)}</strong>
            <span>${t(e.denomination||"Christian Fellowship")}</span>
          </div>
          <a class="sanctuary-art-btn" href="/manage/${t(e.slug)}#photos">Add Photo &rarr;</a>
        </div>
      </div>`,l=e.logo_photo_key?`<img class="brand-logo-img" src="/media/${t(e.logo_photo_key)}" alt="${t(e.name)} logo">`:'<span class="brand-wordmark-line" aria-hidden="true"></span>',s=u[0]?`${u[0].day} \xB7 ${u[0].time}`:"Sunday Worship \xB7 All Welcome",c=u.length>0?u.map((w,ee)=>`
          <article class="service-card" data-reveal>
            <div class="service-num">0${ee+1}</div>
            <h3>${t(w.day)}</h3>
            <p class="service-time">${t(w.time)}</p>
            <p class="service-note">Doors open 20 minutes early. Families, children, and first-time visitors are warmly welcomed.</p>
          </article>`).join(""):`<article class="service-card" data-reveal>
          <div class="service-num">01</div>
          <h3>Sunday Worship Service</h3>
          <p class="service-time">Times updated weekly by the Pastor</p>
          <p class="service-note">Call or message the church on WhatsApp to confirm this Sunday's gathering time.</p>
        </article>`,y=f.length>0?f.slice(0,5).map(w=>`
          <article class="notice-row">
            <div class="notice-head">
              <strong>${t(w.title)}</strong>
              ${w.event_date?`<span class="tag">${t(w.event_date)}</span>`:w.month_label?`<span class="tag">${t(w.month_label)}</span>`:""}
            </div>
            ${w.body?`<p>${t(w.body)}</p>`:""}
          </article>`).join(""):'<p class="empty-note">No monthly notices posted yet. The Pastor can publish monthly village events directly by voice or phone in Pastor Studio.</p>',i=g.length>0?g.slice(0,4).map(w=>{let ee=q(w.media_url);return`
            <article class="sermon-row">
              <div class="notice-head">
                <strong>${t(w.title)}</strong>
                ${w.preached_date?`<span class="tag">${t(w.preached_date)}</span>`:""}
              </div>
              <div class="sermon-meta">${t([w.speaker,w.scripture].filter(Boolean).join(" \xB7 "))}</div>
              ${w.summary?`<p>${t(w.summary)}</p>`:""}
              ${ee?`<a class="text-link" href="${t(ee)}" target="_blank" rel="noopener">Listen / Watch Recording &rarr;</a>`:""}
            </article>`}).join(""):'<p class="empty-note">Weekly sermon outlines and scripture notes will appear here as the Pastor shares them.</p>',v=m.length>0?m.map(w=>`
          <article class="focus-card" data-reveal>
            ${w.schedule?`<span class="focus-tag">${t(w.schedule)}</span>`:'<span class="focus-tag">Fellowship</span>'}
            <h3>${t(w.name)}</h3>
            <p>${t(w.description||"Open to all church members and neighbours.")}</p>
          </article>`).join(""):[{name:"Sunday Worship & Choir",schedule:"Sundays",desc:"Congregational worship, choir ministry, and joyful praise."},{name:"Youth & Young Adults",schedule:"Saturdays",desc:"Scripture study, mentorship, music, and community friendship."},{name:"Women & Men Fellowships",schedule:"Midweek",desc:"Prayer circles, family encouragement, and neighbourhood support."},{name:"Children & Sunday School",schedule:"During Service",desc:"Safe, welcoming Bible stories and songs for children."}].map(w=>`
          <article class="focus-card" data-reveal>
            <span class="focus-tag">${t(w.schedule)}</span>
            <h3>${t(w.name)}</h3>
            <p>${t(w.desc)}</p>
          </article>`).join(""),C=a.length>0?a.slice(0,6).map(w=>`
          <figure class="project-card" data-reveal>
            <div class="project-media">
              <img src="/media/${t(w.r2_key)}" alt="${t(w.caption||e.name)}" class="zoomable-img" loading="lazy">
            </div>
            ${w.caption?`<figcaption>${t(w.caption)}</figcaption>`:""}
          </figure>`).join(""):[{label:"01 \xB7 Sanctuary & Choir",title:"Sunday Worship Atmosphere",desc:"Add a real photo of the sanctuary, choir, or congregation gathered in worship."},{label:"02 \xB7 Fellowship & Tea",title:"Community After Service",desc:"Show families, elders, and youth greeting one another outside the church."},{label:"03 \xB7 Village Outreach",title:"Serving Our Neighbours",desc:"Share moments from food drives, youth days, or prayer walks in the area."}].map(w=>`
          <div class="project-slot" data-reveal>
            <span class="slot-label">${t(w.label)}</span>
            <h3>${t(w.title)}</h3>
            <p>${t(w.desc)}</p>
          </div>`).join(""),$=Math.min(Math.max(n.length,3),10),P=Array.from({length:$},(w,ee)=>yt(ee)).join(""),R=n.slice(0,8).map(w=>`
      <li>
        <div class="c-text">
          <span><strong>${t(w.first_name||"Anonymous")}</strong>${w.intention?` \u2014 ${t(w.intention)}`:" lit a candle in prayer"}</span>
        </div>
        <form class="amen-form" method="POST" action="/c/${t(e.slug)}/candle/${t(w.id)}/amen">
          <button type="submit" class="amen-btn">${O.amen(13)} Amen <span class="amen-num">${w.amen_count||0}</span></button>
        </form>
      </li>`).join(""),E=k.length>0?k.slice(0,5).map(w=>`
          <article class="testimony-item">
            <p>&ldquo;${t(w.body)}&rdquo;</p>
            <div class="testimony-foot">
              <strong>&mdash; ${t(w.author_name||"Church Member")}</strong>
              <form class="praise-form" method="POST" action="/c/${t(e.slug)}/testimony/${t(w.id)}/praise">
                <button type="submit" class="praise-btn">${O.amen(13)} Praise God <span class="praise-num">${w.praise_count||0}</span></button>
              </form>
            </div>
          </article>`).join(""):'<p id="testimony-empty" class="empty-note">Be the first in our congregation to share a short praise report or answered prayer.</p>',U=e.audio_mime?`<div class="audio-box">
        <div class="audio-label">${O.mic(15)} <span>${t(e.audio_title||"Pastor's Weekly Voice Encouragement")}</span></div>
        <audio controls preload="none" src="/audio/${t(e.slug)}" style="width:100%;margin-top:10px"></audio>
      </div>`:"",W=e.verse_text||"The Lord bless you and keep you; the Lord make his face shine upon you and give you peace.",G=e.verse_ref||"Numbers 6:24\u201326",Y=e.mobile_money_label||"M-Pesa",Z=e.currency_code||"KES",X=(e.project_title||"").trim(),Q=Number(e.project_goal||0),le=Number(e.project_raised||0),ce=Q>0?Math.min(100,Math.round(le/Q*100)):0,we=X?`<div style="margin-top:16px;padding:16px 18px;border-radius:14px;background:var(--surface-warm);border:1px solid var(--line)">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:8px">
          <strong style="font-size:14.5px;color:var(--ink)">${t(X)}</strong>
          ${Q>0?`<span style="font-size:12px;font-weight:700;color:var(--accent)">${ce}% reached</span>`:""}
        </div>
        ${Q>0?`<div style="height:8px;border-radius:999px;background:var(--line);overflow:hidden;margin-bottom:8px"><div style="height:100%;width:${ce}%;background:linear-gradient(90deg,var(--accent),var(--gold));border-radius:999px"></div></div>
               <div style="font-size:12.5px;color:var(--muted)"><strong>${t(Z)} ${le.toLocaleString("en-US")}</strong> raised of ${t(Z)} ${Q.toLocaleString("en-US")} goal</div>`:""}
        ${e.project_note?`<p style="margin:6px 0 0;font-size:13px;color:var(--muted)">${t(e.project_note)}</p>`:""}
      </div>`:"",Se=e.show_giving&&(e.mpesa_paybill||e.mpesa_account||X)?`<div class="panel" data-reveal>
          <span class="eyebrow-sm">Supporting the Ministry</span>
          <h3 class="panel-title">${t(Y)} &amp; Community Giving</h3>
          <p class="panel-lead">Give directly to the church through official ${t(Y)}. Zero middlemen, zero fees taken by this website.</p>
          ${we}
          <div class="mpesa-box">
            ${e.mpesa_paybill?`<div class="mpesa-row">
                    <div><span class="mpesa-lbl">${t(Y)} Paybill / Number</span><strong>${t(e.mpesa_paybill)}</strong></div>
                    <button type="button" class="copy-btn" data-copy="${t(e.mpesa_paybill)}">Copy</button>
                  </div>`:""}
            ${e.mpesa_account?`<div class="mpesa-row">
                    <div><span class="mpesa-lbl">Account / Reference</span><strong>${t(e.mpesa_account)}</strong></div>
                    <button type="button" class="copy-btn" data-copy="${t(e.mpesa_account)}">Copy</button>
                  </div>`:""}
          </div>
          ${e.show_livestream&&b?`<div class="live-strip"><span>Unable to attend in person?</span><a class="text-link" href="${t(b)}" target="_blank" rel="noopener">Open Church Livestream &rarr;</a></div>`:""}
        </div>`:`<div class="panel" data-reveal>
          <span class="eyebrow-sm">Stay Connected</span>
          <h3 class="panel-title">Share &amp; Save Church Details</h3>
          <p class="panel-lead">Save our phone number directly to your contacts, add Sunday worship to your calendar, or invite a neighbour via WhatsApp.</p>
          <div class="btn-row" style="margin-top:18px">
            <a class="btn btn-primary" href="/c/${t(e.slug)}/contact.vcf">${O.phone(15)} Save Church Contact</a>
            <a class="btn btn-outline" href="/c/${t(e.slug)}/calendar.ics">${O.calendar(15)} Add Sunday to Calendar</a>
            <a class="btn btn-outline" href="${t(z)}" target="_blank" rel="noopener">${O.whatsapp(15)} Share on WhatsApp</a>
          </div>
          ${e.show_livestream&&b?`<div class="live-strip"><span>Watch Online</span><a class="text-link" href="${t(b)}" target="_blank" rel="noopener">Open Church Livestream &rarr;</a></div>`:""}
        </div>`,de=JSON.stringify({"@context":"https://schema.org","@type":"Church",name:e.name,address:{"@type":"PostalAddress",streetAddress:e.area||e.directions||e.city,addressLocality:e.city,addressCountry:e.country},telephone:e.phone||void 0,url:`${r}/c/${e.slug}`}).replace(/</g,"\\u003c");return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="${S.accent}">
<meta name="apple-mobile-web-app-capable" content="yes">
<link rel="manifest" href="/c/${t(e.slug)}/manifest.webmanifest">
${bt(e)}
<title>${t(e.name)} \u2014 ${t(e.city)}, ${t(e.country)}</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23141311'/%3E%3Cpath d='M16 6v20M10 12h12' stroke='%23d4a853' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E">
<meta name="description" content="${t(e.welcome_text||`Welcome to ${e.name} in ${e.city}, ${e.country}. Service times, monthly village notices, and free prayer candles.`)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<script type="application/ld+json">${de}<\/script>
<style>
:root{
  --bg:${S.bg};
  --surface:${S.surface};
  --surface-warm:${S.surfaceWarm};
  --accent:${S.accent};
  --accent-deep:${S.accentDeep};
  --accent-soft:${S.accentSoft};
  --gold:${S.gold};
  --gold-soft:${S.goldSoft};
  --ink:${S.ink};
  --ink-soft:${S.inkSoft};
  --muted:${S.muted};
  --line:${S.line};
  --line-strong:${S.lineStrong};
  --header-bg:${S.headerBg};
  --font-display:'Fraunces',Georgia,'Times New Roman',serif;
  --font-sans:'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',sans-serif;
  --radius-xl:22px;
  --radius-lg:16px;
  --radius-md:12px;
  --radius-pill:999px;
  --shadow-soft:0 10px 30px rgba(15,15,15,${S.dark?"0.28":"0.05"});
  --shadow-card:0 18px 44px rgba(15,15,15,${S.dark?"0.35":"0.08"});
  --ease:cubic-bezier(.22,1,.36,1);
}
*,*::before,*::after{box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{
  margin:0;
  background:var(--bg);
  color:var(--ink);
  font-family:var(--font-sans);
  font-size:15.5px;
  line-height:1.65;
  overflow-x:hidden;
}
img{max-width:100%;display:block}
a{color:inherit}
.container{width:min(1160px,calc(100% - 40px));margin:0 auto}

/* Utility Bar */
.utility-bar{
  background:${S.dark?"#070c0a":"#141311"};
  color:rgba(255,255,255,.82);
  font-size:12px;
  letter-spacing:.02em;
}
.utility-inner{
  display:flex;align-items:center;justify-content:space-between;gap:14px;
  padding:8px 0;flex-wrap:wrap;
}
.utility-left{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.live-dot{
  width:7px;height:7px;border-radius:50%;background:#34d399;display:inline-block;
  box-shadow:0 0 0 3px rgba(52,211,153,.22);
}
.utility-links{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.utility-links a{color:rgba(255,255,255,.78);text-decoration:none;transition:color .2s}
.utility-links a:hover{color:#fff}

/* Sticky Frosted Site Header */
.site-header{
  position:sticky;top:0;z-index:40;
  background:var(--header-bg);
  backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);
  border-bottom:1px solid var(--line);
}
.header-inner{
  min-height:74px;display:flex;align-items:center;justify-content:space-between;gap:20px;
  padding:10px 0;
}
.brand-link{display:inline-flex;align-items:center;gap:12px;text-decoration:none;min-width:0}
.brand-wordmark-line{
  width:3px;height:34px;border-radius:3px;flex-shrink:0;
  background:linear-gradient(180deg,var(--gold),var(--accent));
}
.brand-logo-img{width:38px;height:38px;object-fit:contain;border-radius:8px;flex-shrink:0}
.brand-text{min-width:0}
.brand-name{
  display:block;font-family:var(--font-display);font-size:23px;font-weight:600;
  line-height:1.05;letter-spacing:-.01em;color:var(--ink);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:300px;
}
.brand-sub{
  display:block;font-size:11px;font-weight:600;letter-spacing:.12em;
  text-transform:uppercase;color:var(--muted);margin-top:2px;
}
.nav-links{display:flex;align-items:center;gap:22px}
.nav-links a{
  font-size:13.5px;font-weight:500;color:var(--ink-soft);text-decoration:none;
  transition:color .2s;white-space:nowrap;
}
.nav-links a:hover{color:var(--accent)}
.header-actions{display:flex;align-items:center;gap:10px;flex-shrink:0}

/* Buttons */
.btn{
  display:inline-flex;align-items:center;justify-content:center;gap:8px;
  padding:12px 22px;border-radius:var(--radius-pill);
  font-family:var(--font-sans);font-size:13.5px;font-weight:600;
  text-decoration:none;cursor:pointer;border:1px solid transparent;
  transition:transform .22s var(--ease),background .22s var(--ease),border-color .22s,box-shadow .22s;
  white-space:nowrap;
}
.btn:hover{transform:translateY(-1px)}
.btn-primary{
  background:var(--accent);color:#fff;
  box-shadow:0 8px 20px rgba(0,0,0,${S.dark?"0.32":"0.12"});
}
.btn-primary:hover{background:var(--accent-deep)}
.btn-outline{
  background:var(--surface);color:var(--ink);border-color:var(--line-strong);
}
.btn-outline:hover{border-color:var(--accent);color:var(--accent)}
.btn-ghost{
  background:transparent;color:var(--ink-soft);border-color:var(--line);
  padding:10px 16px;font-size:13px;
}
.btn-ghost:hover{border-color:var(--line-strong);color:var(--ink)}
.btn-gold{background:var(--gold);color:#141210;font-weight:700}
.btn-gold:hover{filter:brightness(1.06)}
.btn-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}

/* SonH\xF8j-Grade Dark Graphite Architectural Hero */
.hero{
  position:relative;overflow:hidden;
  padding:74px 0 82px;
  background:
    radial-gradient(880px 500px at 84% 12%,rgba(184,131,74,.16),transparent 64%),
    radial-gradient(640px 440px at 14% 88%,rgba(184,131,74,.10),transparent 60%),
    linear-gradient(160deg,#1b1d21 0%,#141518 60%,#101113 100%);
  color:#f5f3ef;
  border-bottom:1px solid rgba(255,255,255,.08);
}
.hero::before{
  content:'';position:absolute;inset:0;pointer-events:none;
  background-image:
    linear-gradient(to right,rgba(255,255,255,.032) 1px,transparent 1px),
    linear-gradient(to bottom,rgba(255,255,255,.032) 1px,transparent 1px);
  background-size:60px 60px;
  mask-image:radial-gradient(ellipse at 72% 42%,#000 18%,transparent 76%);
}
.hero-grid{
  position:relative;z-index:2;
  display:grid;grid-template-columns:minmax(0,1.06fr) minmax(0,.94fr);
  gap:52px;align-items:center;
}
.eyebrow{
  display:inline-flex;align-items:center;gap:12px;
  font-size:11px;font-weight:700;letter-spacing:.17em;text-transform:uppercase;
  color:#e5b784;margin-bottom:16px;
}
.eyebrow::before{content:'';width:22px;height:2px;background:var(--accent);display:inline-block}
.greeting-pill{
  display:inline-block;margin-left:6px;padding:4px 11px;border-radius:var(--radius-pill);
  background:rgba(240,196,151,.14);border:1px solid rgba(240,196,151,.28);
  color:#f0c497;font-size:11px;font-weight:700;letter-spacing:.08em;
}
.hero h1{
  margin:0 0 18px;
  font-family:var(--font-display);
  font-size:clamp(38px,4.8vw,62px);
  font-weight:500;line-height:1.05;letter-spacing:-.025em;color:#ffffff;
}
.hero h1 em{font-style:italic;color:#f0c497;font-weight:400}
.hero-lead{
  margin:0 0 28px;font-size:16.5px;line-height:1.68;color:rgba(245,243,239,.80);max-width:540px;
}
.hero .btn-outline{
  background:rgba(255,255,255,.07);color:#f5f3ef;border-color:rgba(255,255,255,.22);
}
.hero .btn-outline:hover{
  background:rgba(255,255,255,.14);border-color:rgba(240,196,151,.55);color:#ffffff;
}
.hero .btn-ghost{
  color:rgba(245,243,239,.88);border-color:rgba(255,255,255,.22);background:rgba(255,255,255,.04);
}
.hero .btn-ghost:hover{
  color:#ffffff;border-color:rgba(240,196,151,.55);background:rgba(255,255,255,.11);
}
.hero-facts{
  display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;
  margin-top:36px;padding-top:24px;border-top:1px solid rgba(255,255,255,.12);
}
.fact-label{
  display:block;font-size:10.5px;font-weight:700;letter-spacing:.14em;
  text-transform:uppercase;color:rgba(245,243,239,.52);margin-bottom:4px;
}
.fact-val{
  display:block;font-size:13.5px;font-weight:600;color:#f5f3ef;line-height:1.38;
}

/* Hero Photo Frame & Architectural Sanctuary Card */
.photo-frame{
  position:relative;aspect-ratio:4/3;border-radius:var(--radius-xl);overflow:hidden;
  background:#1c1e22;border:1px solid rgba(255,255,255,.14);
  box-shadow:0 42px 90px -44px rgba(0,0,0,.92);
}
.photo-frame img{width:100%;height:100%;object-fit:cover;cursor:zoom-in;transition:transform .8s var(--ease)}
.photo-frame:hover img{transform:scale(1.025)}
.sanctuary-art{
  position:relative;width:100%;height:100%;padding:22px;
  display:flex;flex-direction:column;justify-content:space-between;
  background:
    radial-gradient(circle at 50% 38%,rgba(240,196,151,.15),transparent 62%),
    linear-gradient(155deg,#212328 0%,#141518 100%);
}
.sanctuary-arch-svg{
  position:absolute;inset:0;width:100%;height:100%;pointer-events:none;
}
.sanctuary-art-top{
  position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:10px;
}
.sanctuary-art-pill{
  padding:5px 12px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;
  background:rgba(21,22,24,.72);backdrop-filter:blur(10px);border:1px solid rgba(240,196,151,.32);color:#f0c497;
}
.sanctuary-art-city{
  font-size:11.5px;font-weight:600;color:rgba(245,243,239,.68);letter-spacing:.04em;
}
.sanctuary-art-foot{
  position:relative;z-index:2;
  display:flex;justify-content:space-between;align-items:flex-end;gap:12px;
  padding:14px 16px;border-radius:14px;
  background:rgba(16,17,19,.74);backdrop-filter:blur(12px);
  border:1px solid rgba(255,255,255,.10);
}
.sanctuary-art-foot strong{
  display:block;font-family:var(--font-display);font-size:18px;font-weight:500;color:#fff;line-height:1.15;
}
.sanctuary-art-foot span{
  display:block;font-size:12px;color:rgba(245,243,239,.66);margin-top:2px;
}
.sanctuary-art-btn{
  font-size:12px;font-weight:700;color:#f0c497;text-decoration:none;white-space:nowrap;
  padding:6px 12px;border-radius:999px;border:1px solid rgba(240,196,151,.32);
  background:rgba(240,196,151,.08);transition:background .2s;
}
.sanctuary-art-btn:hover{background:rgba(240,196,151,.18)}
.photo-guide{
  width:100%;height:100%;padding:22px;display:flex;align-items:center;justify-content:center;
  background:
    radial-gradient(circle at 85% 15%,var(--gold-soft),transparent 55%),
    linear-gradient(160deg,var(--surface) 0%,var(--surface-warm) 100%);
}
.photo-guide-inner{
  width:100%;height:100%;border:1.5px dashed var(--line-strong);border-radius:16px;
  padding:28px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;
}
.guide-badge{
  display:inline-flex;align-items:center;gap:8px;padding:5px 12px;border-radius:var(--radius-pill);
  background:var(--gold-soft);color:var(--gold);font-size:11px;font-weight:700;
  letter-spacing:.1em;text-transform:uppercase;margin-bottom:14px;
}
.guide-dot{width:6px;height:6px;border-radius:50%;background:var(--gold)}
.photo-guide h3{
  margin:0 0 8px;font-family:var(--font-display);font-size:28px;font-weight:600;
  line-height:1.15;color:var(--ink);
}
.photo-guide p{margin:0 0 18px;font-size:13.5px;color:var(--ink-soft);line-height:1.6;max-width:340px}
.guide-link{font-size:13px;font-weight:700;color:var(--accent);text-decoration:none}
.guide-link:hover{text-decoration:underline}

/* Architectural Sections */
.section{padding:76px 0;background:var(--bg);border-bottom:1px solid var(--line)}
.section-warm{padding:76px 0;background:var(--surface-warm);border-bottom:1px solid var(--line)}
.section-head{
  display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.85fr);
  gap:32px;align-items:end;margin-bottom:42px;
}
.section-head h2{
  margin:0;font-family:var(--font-display);font-size:clamp(30px,3.6vw,44px);
  font-weight:600;line-height:1.08;letter-spacing:-.015em;color:var(--ink);
}
.section-head p{margin:0;font-size:15px;color:var(--ink-soft);line-height:1.65}

/* Weekly Announcement + Scripture Band */
.spotlight-grid{display:grid;grid-template-columns:1.1fr .9fr;gap:28px;align-items:stretch}
.panel{
  background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-xl);
  padding:32px;box-shadow:var(--shadow-soft);
}
.eyebrow-sm{
  display:block;font-size:11px;font-weight:700;letter-spacing:.14em;
  text-transform:uppercase;color:var(--gold);margin-bottom:10px;
}
.panel-title{
  margin:0 0 10px;font-family:var(--font-display);font-size:28px;font-weight:600;
  line-height:1.12;color:var(--ink);
}
.panel-lead{margin:0 0 18px;font-size:14.5px;color:var(--ink-soft);line-height:1.6}
.announcement-text{font-size:17px;line-height:1.65;color:var(--ink);margin:0 0 18px}
.scripture-panel{
  background:var(--surface);border:1px solid var(--line);border-left:3px solid var(--gold);
  border-radius:var(--radius-xl);padding:32px;display:flex;flex-direction:column;justify-content:center;
  box-shadow:var(--shadow-soft);
}
.scripture-quote{
  margin:0 0 14px;font-family:var(--font-display);font-style:italic;
  font-size:clamp(24px,2.6vw,31px);line-height:1.28;color:var(--ink);
}
.scripture-ref{font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--gold)}
.audio-box{
  margin-top:18px;padding:16px 18px;border-radius:var(--radius-lg);
  background:var(--surface-warm);border:1px solid var(--line);
}
.audio-label{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;color:var(--ink)}

/* Service Cards (responsive numbered Danish cards) */
.service-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:22px}
.service-card{
  background:var(--surface);border:1px solid var(--line);border-top:3px solid var(--accent);
  border-radius:var(--radius-lg);padding:28px 24px;box-shadow:var(--shadow-soft);
}
.service-num{
  font-family:var(--font-display);font-style:italic;font-size:32px;font-weight:600;
  color:var(--gold);line-height:1;margin-bottom:14px;
}
.service-card h3{margin:0 0 6px;font-family:var(--font-display);font-size:25px;font-weight:600;color:var(--ink)}
.service-time{margin:0 0 12px;font-size:15px;font-weight:700;color:var(--accent)}
.service-note{margin:0;font-size:13.5px;color:var(--ink-soft);line-height:1.55}

/* Calm Steps (First-Visit Newcomer Guide) */
.calm-steps{
  display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;
  margin-top:32px;padding-top:32px;border-top:1px solid var(--line);
}
.calm-step{
  display:flex;gap:14px;align-items:flex-start;
  padding:18px 20px;border-radius:var(--radius-lg);background:var(--surface-warm);border:1px solid var(--line);
}
.calm-num{
  font-family:var(--font-display);font-size:24px;font-weight:600;color:var(--gold);line-height:1;flex-shrink:0;
}
.calm-step strong{display:block;font-size:14.5px;margin-bottom:3px;color:var(--ink)}
.calm-step span{display:block;font-size:13px;color:var(--ink-soft);line-height:1.5}

/* 2-Col Booking / Editorial Panels */
.booking-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px;align-items:start}
.notice-row,.sermon-row{padding:15px 0;border-bottom:1px solid var(--line)}
.notice-row:last-child,.sermon-row:last-child{border-bottom:0;padding-bottom:0}
.notice-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.notice-head strong{font-size:15px;color:var(--ink);line-height:1.35}
.tag{
  flex-shrink:0;font-size:11px;font-weight:700;padding:4px 10px;border-radius:var(--radius-pill);
  background:var(--accent-soft);color:var(--accent);white-space:nowrap;
}
.notice-row p,.sermon-row p{margin:6px 0 0;font-size:13.5px;color:var(--ink-soft);line-height:1.55}
.sermon-meta{font-size:12.5px;font-weight:600;color:var(--gold);margin-top:4px}
.text-link{display:inline-block;margin-top:12px;font-size:13.5px;font-weight:700;color:var(--accent);text-decoration:none}
.text-link:hover{text-decoration:underline}
.empty-note{margin:0;font-size:14px;color:var(--muted);font-style:italic}

/* 4-Col Ministries Focus Grid */
.focus-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
.focus-card{
  background:var(--surface);border:1px solid var(--line);border-top:3px solid var(--gold);
  border-radius:var(--radius-lg);padding:24px 20px;box-shadow:var(--shadow-soft);
}
.focus-tag{
  display:inline-block;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;
  color:var(--gold);margin-bottom:10px;
}
.focus-card h3{margin:0 0 8px;font-family:var(--font-display);font-size:23px;font-weight:600;line-height:1.15;color:var(--ink)}
.focus-card p{margin:0;font-size:13.5px;color:var(--ink-soft);line-height:1.55}

/* Full-Width Dark Obsidian Prayer Candle Sanctuary Band */
.sanctuary-band{
  padding:84px 0;
  background:
    radial-gradient(60% 80% at 20% 0%,rgba(212,168,83,.14),transparent 65%),
    radial-gradient(50% 60% at 85% 100%,rgba(181,137,62,.10),transparent 65%),
    #0e1114;
  color:#f5f2eb;
  border-bottom:1px solid rgba(255,255,255,.08);
}
.sanctuary-grid{display:grid;grid-template-columns:.95fr 1.05fr;gap:40px;align-items:start}
.sanctuary-band h2{
  margin:0 0 12px;font-family:var(--font-display);font-size:clamp(32px,3.8vw,46px);
  font-weight:600;line-height:1.08;color:#fff;
}
.sanctuary-lead{margin:0 0 24px;color:rgba(245,242,235,.78);font-size:15px;line-height:1.65}
.altar-bar{
  display:flex;align-items:flex-end;justify-content:center;gap:6px;
  padding:18px 16px 10px;border-radius:var(--radius-lg);
  background:rgba(255,255,255,.04);border:1px solid rgba(212,168,83,.22);margin-bottom:18px;
}
.altar-candle .flame{transform-origin:13px 15px;animation:flicker 2.6s ease-in-out infinite}
@keyframes flicker{0%,100%{transform:scale(1) rotate(-1deg);opacity:.95}50%{transform:scale(1.06,1.12) rotate(1.5deg);opacity:1}}
.candle-stat{
  display:inline-flex;align-items:baseline;gap:8px;margin-bottom:18px;
  font-family:var(--font-display);font-size:28px;color:#f6d38b;
}
.candle-stat span:last-child{font-family:var(--font-sans);font-size:13px;text-transform:uppercase;letter-spacing:.12em;color:rgba(255,255,255,.72)}
.sanctuary-panel{
  background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);
  border-radius:var(--radius-xl);padding:28px;
}
.candle-list{list-style:none;margin:20px 0 0;padding:0;display:flex;flex-direction:column;gap:10px}
.candle-list li{
  display:flex;justify-content:space-between;align-items:center;gap:12px;
  padding:12px 14px;border-radius:12px;background:rgba(255,255,255,.05);
  border:1px solid rgba(255,255,255,.09);font-size:13.5px;color:#f5f2eb;
}
.amen-btn,.praise-btn{
  display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:var(--radius-pill);
  border:1px solid rgba(212,168,83,.42);background:rgba(212,168,83,.12);color:#f6d38b;
  font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;transition:background .2s;
}
.amen-btn:hover,.amen-btn.done{background:#d4a853;color:#141210}
.praise-btn{border-color:var(--line-strong);background:var(--surface-warm);color:var(--accent)}
.praise-btn:hover,.praise-btn.done{background:var(--accent);color:#fff;border-color:var(--accent)}

/* Gallery 3-Col Grid */
.project-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
.project-card{margin:0;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-lg);overflow:hidden;box-shadow:var(--shadow-soft)}
.project-media{aspect-ratio:4/3;overflow:hidden;background:var(--surface-warm)}
.project-media img{width:100%;height:100%;object-fit:cover;cursor:zoom-in;transition:transform .5s var(--ease)}
.project-card:hover .project-media img{transform:scale(1.03)}
.project-card figcaption{padding:14px 16px;font-size:13.5px;color:var(--ink-soft)}
.project-slot{
  border:1.5px dashed var(--line-strong);border-radius:var(--radius-lg);padding:28px 24px;
  background:var(--surface);display:flex;flex-direction:column;justify-content:center;min-height:210px;
}
.slot-label{font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);margin-bottom:10px}
.project-slot h3{margin:0 0 8px;font-family:var(--font-display);font-size:24px;font-weight:600;color:var(--ink)}
.project-slot p{margin:0;font-size:13.5px;color:var(--ink-soft);line-height:1.55}

/* Forms */
.form-stack{display:flex;flex-direction:column;gap:12px}
.form-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.field label{display:block;font-size:12px;font-weight:600;color:var(--ink-soft);margin-bottom:5px}
.sanctuary-band .field label{color:rgba(245,242,235,.8)}
.input,.textarea{
  width:100%;padding:12px 14px;border-radius:var(--radius-md);
  border:1px solid var(--line-strong);background:var(--bg);color:var(--ink);
  font-family:var(--font-sans);font-size:14px;outline:none;transition:border-color .2s;
}
.input:focus,.textarea:focus{border-color:var(--accent)}
.sanctuary-band .input{
  background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.18);color:#fff;
}
.sanctuary-band .input::placeholder{color:rgba(255,255,255,.5)}
.textarea{min-height:84px;resize:vertical}
.ok-banner{
  display:none;padding:12px 14px;border-radius:12px;margin-bottom:14px;
  background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;font-size:13.5px;font-weight:600;
}
.sanctuary-band .ok-banner{background:rgba(16,185,129,.16);border-color:rgba(52,211,153,.4);color:#a7f3d0}

/* Testimonies & 5-Star Google Review */
.testimony-item{padding:16px 0;border-bottom:1px solid var(--line)}
.testimony-item:last-child{border-bottom:0}
.testimony-item p{margin:0 0 10px;font-family:var(--font-display);font-style:italic;font-size:21px;line-height:1.35;color:var(--ink)}
.testimony-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:13px;color:var(--muted)}
.stars-row{display:inline-flex;gap:3px;align-items:center;margin-bottom:12px}
.review-panel{
  background:linear-gradient(155deg,var(--surface) 0%,var(--surface-warm) 100%);
  border:1px solid var(--line);border-top:3px solid var(--gold);
  border-radius:var(--radius-xl);padding:32px;box-shadow:var(--shadow-soft);
}

/* M-Pesa & Directions */
.mpesa-box{display:flex;flex-direction:column;gap:10px;margin-top:16px}
.mpesa-row{
  display:flex;justify-content:space-between;align-items:center;gap:12px;
  padding:14px 16px;border-radius:var(--radius-md);background:var(--surface-warm);border:1px solid var(--line);
}
.mpesa-lbl{display:block;font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.mpesa-row strong{font-size:17px;letter-spacing:.03em;color:var(--ink)}
.copy-btn{
  padding:7px 14px;border-radius:var(--radius-pill);border:1px solid var(--line-strong);
  background:var(--surface);color:var(--ink);font-size:12px;font-weight:700;cursor:pointer;
}
.copy-btn:hover{border-color:var(--accent);color:var(--accent)}
.live-strip{
  margin-top:18px;padding-top:16px;border-top:1px solid var(--line);
  display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:13.5px;color:var(--ink-soft);
}

/* Footer */
.site-footer{padding:48px 0 64px;background:var(--bg);font-size:13.5px;color:var(--muted)}
.footer-grid{display:flex;justify-content:space-between;align-items:flex-start;gap:24px;flex-wrap:wrap}
.footer-brand{font-family:var(--font-display);font-size:24px;font-weight:600;color:var(--ink);margin-bottom:6px}
.footer-links{display:flex;flex-wrap:wrap;gap:16px}
.footer-links a{text-decoration:none;color:var(--ink-soft);font-weight:500}
.footer-links a:hover{color:var(--accent)}

/* Lightbox */
.lightbox{
  position:fixed;inset:0;z-index:100;background:rgba(10,10,10,.9);
  display:none;align-items:center;justify-content:center;padding:24px;
}
.lightbox.open{display:flex}
.lightbox img{max-width:92vw;max-height:86vh;border-radius:12px;box-shadow:0 24px 60px rgba(0,0,0,.5)}
.lightbox-close{
  position:absolute;top:20px;right:24px;background:rgba(255,255,255,.14);color:#fff;
  border:0;width:42px;height:42px;border-radius:50%;font-size:22px;cursor:pointer;
}

/* Floating Pure Circular Pastor & Staff App Button (SonH\xF8j Emblem Style) */
.pastor-orb-btn{
  position:fixed;right:20px;bottom:20px;z-index:45;
  width:54px;height:54px;border-radius:50%;
  background:linear-gradient(145deg,#1b1d21,#101113);color:#f0c497;text-decoration:none;
  border:1.5px solid rgba(240,196,151,.55);
  box-shadow:0 14px 32px rgba(0,0,0,.32),0 0 0 4px rgba(240,196,151,.12);
  display:grid;place-items:center;
  transition:transform .24s var(--ease),box-shadow .24s var(--ease);
}
.pastor-orb-btn:hover{transform:scale(1.07);box-shadow:0 18px 38px rgba(0,0,0,.4),0 0 0 6px rgba(240,196,151,.22)}

/* Mobile Floating Pill Dock */
.mobile-dock{display:none}

/* Progressive Scroll Reveal */
.js-reveal [data-reveal]{opacity:0;transform:translateY(16px);transition:opacity .65s var(--ease),transform .65s var(--ease)}
.js-reveal [data-reveal].in{opacity:1;transform:none}

@media (max-width:980px){
  .nav-links{display:none}
  .hero-grid,.section-head,.spotlight-grid,.sanctuary-grid,.booking-grid{grid-template-columns:1fr;gap:28px}
  .service-grid,.calm-steps,.project-grid{grid-template-columns:1fr 1fr}
  .focus-grid{grid-template-columns:1fr 1fr}
}
@media (max-width:680px){
  body{padding-bottom:84px}
  .container{width:calc(100% - 28px)}
  .hero{padding:36px 0 48px}
  .section,.section-warm,.sanctuary-band{padding:52px 0}
  .header-actions .btn-outline{display:none}
  .brand-name{font-size:20px;max-width:210px}
  .hero-facts,.service-grid,.calm-steps,.focus-grid,.project-grid,.form-row{grid-template-columns:1fr}
  .panel,.review-panel,.scripture-panel,.sanctuary-panel{padding:22px}
  .mobile-dock{
    position:fixed;left:12px;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:50;
    display:grid;grid-template-columns:repeat(4,1fr);gap:6px;
    padding:7px;border-radius:var(--radius-pill);
    background:${S.dark?"rgba(17,28,24,.94)":"rgba(20,19,17,.94)"};
    backdrop-filter:blur(12px);box-shadow:0 14px 34px rgba(0,0,0,.28);
  }
  .mobile-dock a{
    display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;
    padding:8px 4px;border-radius:var(--radius-pill);text-decoration:none;
    color:#fff;font-size:11px;font-weight:600;
  }
  .mobile-dock a.dock-primary{background:var(--accent);color:#fff}
  .pastor-orb-btn{right:14px;bottom:84px;width:48px;height:48px}
}
@media (prefers-reduced-motion:reduce){
  .js-reveal [data-reveal]{opacity:1;transform:none;transition:none}
  .altar-candle .flame{animation:none}
}
</style>
</head>
<body>
<div class="utility-bar">
  <div class="container utility-inner">
    <div class="utility-left">
      <span class="live-dot" aria-hidden="true"></span>
      <span id="sunday-countdown" data-tz="${B}">Sunday Worship \xB7 ${t(e.city)}, ${t(e.country)}</span>
      <span>&middot; Updated ${t(L)}</span>
    </div>
    <div class="utility-links">
      <a href="/c/${t(e.slug)}/resources">Hymns &amp; Lessons</a>
      <a href="/c/${t(e.slug)}?lite=1">Old Nokia Lite</a>
      <a href="/c/${t(e.slug)}/poster">A4 Poster</a>
      <a href="/manage/${t(e.slug)}">Pastor &amp; Staff App</a>
    </div>
  </div>
</div>
${(()=>{let w=(e.church_season||"normal").toLowerCase(),re={easter:{label:"He Is Risen \xB7 Easter Celebration Season",sub:"Join us for Resurrection Worship & Fellowship",bg:"linear-gradient(90deg,#5b21b6,#8c6d32)"},christmas:{label:"Christmas & Advent Season",sub:"Celebrating the Birth of Christ \u2014 All Families Welcome",bg:"linear-gradient(90deg,#7f1d1d,#14532d)"},harvest:{label:"Harvest & Thanksgiving Season",sub:"Giving Thanks Together for God\u2019s Faithfulness",bg:"linear-gradient(90deg,#78350f,#b45309)"},fasting:{label:"21-Day Fasting & Prayer Season",sub:"Seeking God Together in Prayer, Scripture & Unity",bg:"linear-gradient(90deg,#1e3a5f,#334155)"},revival:{label:"Revival & Youth Conference Week",sub:"Special Evening Services \u2014 Invite a Friend or Neighbour",bg:"linear-gradient(90deg,#8c4427,#141311)"}}[w];return re?`<div style="background:${re.bg};color:#fff;padding:10px 16px;text-align:center;font-size:13px;letter-spacing:.01em"><strong>${t(re.label)}</strong> &nbsp;&middot;&nbsp; <span style="opacity:.9">${t(re.sub)}</span></div>`:""})()}

<header class="site-header">
  <div class="container header-inner">
    <a class="brand-link" href="#top">
      ${l}
      <div class="brand-text">
        <span class="brand-name">${t(e.name)}</span>
        <span class="brand-sub">${t(e.denomination||"Community Church")} &middot; ${t(e.city)}</span>
      </div>
    </a>
    <nav class="nav-links" aria-label="Church navigation">
      <a href="#services">Services</a>
      <a href="#notices">Noticeboard</a>
      <a href="#ministries">Ministries</a>
      <a href="#prayer">Prayer Candles</a>
      <a href="#visit">Plan a Visit</a>
      <a href="#find-us">Find Us</a>
    </nav>
    <div class="header-actions">
      ${A?`<a class="btn btn-outline" href="${t(A)}" target="_blank" rel="noopener">${O.whatsapp(15)} WhatsApp</a>`:""}
      <a class="btn btn-primary" href="#visit">Plan a Visit</a>
    </div>
  </div>
</header>

<main id="top">
  <!-- 1. 2-COLUMN ARCHITECTURAL SPLIT HERO -->
  <section class="hero">
    <div class="container hero-grid">
      <div>
        <div class="eyebrow">
          <span>${t(e.city)}, ${t(e.country)}</span>
          ${e.local_greeting?`<span class="greeting-pill">${t(e.local_greeting)}</span>`:""}
        </div>
        <h1>${xt(e.name)}</h1>
        <p class="hero-lead">${t(e.welcome_text||`Welcome to ${e.name} in ${e.city}. Whether you are visiting for the first time or looking for a church home, there is a place for you here.`)}</p>
        <div class="btn-row">
          <a class="btn btn-primary" href="#visit">Plan Your First Visit</a>
          ${A?`<a class="btn btn-outline" href="${t(A)}" target="_blank" rel="noopener">${O.whatsapp(15)} WhatsApp Church</a>`:x?`<a class="btn btn-outline" href="tel:${t(x)}">${O.phone(15)} Call Church</a>`:""}
          <a class="btn btn-ghost" href="/c/${t(e.slug)}/calendar.ics">${O.calendar(15)} Save Sunday</a>
        </div>
        <div class="hero-facts">
          <div>
            <span class="fact-label">Main Gathering</span>
            <span class="fact-val">${t(s)}</span>
          </div>
          <div>
            <span class="fact-label">Neighbourhood</span>
            <span class="fact-val">${t(e.area||`${e.city}, ${e.country}`)}</span>
          </div>
          <div>
            <span class="fact-label">Prayer Wall</span>
            <span class="fact-val">${n.length} ${n.length===1?"Candle Burning":"Candles Burning"}</span>
          </div>
        </div>
      </div>
      <div class="photo-frame">
        ${o}
      </div>
    </div>
  </section>

  <!-- 2. THIS WEEK'S ANNOUNCEMENT & SCRIPTURE OF THE WEEK -->
  <section class="section-warm">
    <div class="container spotlight-grid">
      <div class="panel" data-reveal>
        <span class="eyebrow-sm">From the Pastor&rsquo;s Desk</span>
        <h2 class="panel-title">This Week at ${t(e.name)}</h2>
        <p class="announcement-text">${t(e.announcement||"Join us this Sunday for worship, scripture, and warm fellowship. Everyone in the neighbourhood is welcome.")}</p>
        ${U}
      </div>
      <aside class="scripture-panel" data-reveal>
        <span class="eyebrow-sm">Scripture of the Week</span>
        <blockquote class="scripture-quote">&ldquo;${t(W)}&rdquo;</blockquote>
        <div class="scripture-ref">&mdash; ${t(G)}</div>
        <button type="button" id="dl-verse-card-btn" class="btn btn-outline btn-sm" style="margin-top:16px;border-color:rgba(212,168,83,.45);color:inherit" data-verse="${t(W)}" data-ref="${t(G)}" data-church="${t(e.name)}" data-city="${t(`${e.city}, ${e.country}`)}">Download Verse Card (WhatsApp Status)</button>
      </aside>
    </div>
  </section>

  <!-- 3. SERVICE TIMES & FIRST-VISIT CALM GUIDE -->
  <section id="services" class="section">
    <div class="container">
      <div class="section-head" data-reveal>
        <div>
          <span class="eyebrow">Worship With Us</span>
          <h2>Weekly Service Times</h2>
        </div>
        <p>Come just as you are. Our services are joyful, scripture-centred, and welcoming to families, students, elders, and first-time guests.</p>
      </div>
      <div class="service-grid">
        ${c}
      </div>
      <div class="calm-steps" data-reveal>
        <div class="calm-step">
          <span class="calm-num">01</span>
          <div><strong>Arrive as you are</strong><span>No formal dress code required \u2014 simply come with an open heart.</span></div>
        </div>
        <div class="calm-step">
          <span class="calm-num">02</span>
          <div><strong>Warm welcome at the door</strong><span>Our ushers will greet you and help your family find comfortable seats.</span></div>
        </div>
        <div class="calm-step">
          <span class="calm-num">03</span>
          <div><strong>Fellowship after service</strong><span>Stay for a few minutes after worship to meet the Pastor and neighbours.</span></div>
        </div>
      </div>
    </div>
  </section>

  <!-- 4. MONTHLY VILLAGE NOTICEBOARD & SERMON NOTES -->
  <section id="notices" class="section-warm">
    <div class="container">
      <div class="section-head" data-reveal>
        <div>
          <span class="eyebrow">Community Bulletin</span>
          <h2>Monthly Village Noticeboard &amp; Sermons</h2>
        </div>
        <p>Stay updated on monthly community events, choir practices, outreach days, and recent Sunday sermon notes \u2014 readable on every phone.</p>
      </div>
      <div class="booking-grid">
        <div class="panel" data-reveal>
          <span class="eyebrow-sm">Upcoming Events</span>
          <h3 class="panel-title">Monthly Village Noticeboard</h3>
          ${y}
          <a class="text-link" href="/c/${t(e.slug)}/notices">View Full Noticeboard Archive &rarr;</a>
        </div>
        <div class="panel" data-reveal>
          <span class="eyebrow-sm">Sunday Messages</span>
          <h3 class="panel-title">Weekly Sermon Notes</h3>
          ${i}
        </div>
      </div>
    </div>
  </section>

  <!-- 5. MINISTRIES & FELLOWSHIPS -->
  <section id="ministries" class="section">
    <div class="container">
      <div class="section-head" data-reveal>
        <div>
          <span class="eyebrow">Belong &amp; Serve</span>
          <h2>Ministries &amp; Fellowships</h2>
        </div>
        <p>Church is a family throughout the week. Join a fellowship group to grow in faith, share life, and serve our community together.</p>
      </div>
      <div class="focus-grid">
        ${v}
      </div>
    </div>
  </section>

  <!-- 6. FULL-WIDTH DARK OBSIDIAN PRAYER CANDLE SANCTUARY -->
  ${e.show_candles?`<section id="prayer" class="sanctuary-band">
          <div class="container sanctuary-grid">
            <div data-reveal>
              <span class="eyebrow">Free Digital Prayer Wall</span>
              <h2>Light a Free Prayer Candle</h2>
              <p class="sanctuary-lead">Anyone \u2014 whether in ${t(e.city)} or far from home \u2014 can light a free prayer candle here. Our church family reads these intentions and prays together.</p>
              <div class="altar-bar" aria-hidden="true">${P}</div>
              <div class="candle-stat">
                <span id="candle-count-num">${n.length}</span>
                <span id="candle-count-lbl">${n.length===1?"Candle Lit":"Candles Lit"}</span>
              </div>
              <p id="candle-empty-hint" style="${n.length>0?"display:none":"color:rgba(245,242,235,.65);font-size:14px"}">Be the first to light a prayer candle for your family or village today.</p>
              <ul id="candle-list" class="candle-list" style="${n.length>0?"":"display:none"}">
                ${R}
              </ul>
            </div>
            <div class="sanctuary-panel" data-reveal>
              <span class="eyebrow-sm">Share a Prayer Intention</span>
              <h3 class="panel-title" style="color:#fff">Add Your Candle to the Altar</h3>
              <div id="candle-lit-banner" class="ok-banner" style="${d?"display:block":""}">Your prayer candle is now lit. May God&rsquo;s peace be with you.</div>
              <form id="candle-form" class="form-stack" method="POST" action="/c/${t(e.slug)}/candle">
                <div class="field">
                  <label for="c-name">First Name (optional)</label>
                  <input id="c-name" class="input" name="first_name" maxlength="40" placeholder="e.g. Grace or Anonymous">
                </div>
                <div class="field">
                  <label for="c-intent">Short Prayer Intention (optional)</label>
                  <input id="c-intent" class="input" name="intention" maxlength="120" placeholder="e.g. Peace, healing, or thanksgiving for our family">
                </div>
                <button type="submit" class="btn btn-gold" style="margin-top:4px">${O.candle(16)} Light a Free Prayer Candle</button>
              </form>
            </div>
          </div>
        </section>`:""}

  <!-- 7. CHURCH GALLERY (REAL PHOTOS OR ARCHITECTURAL GUIDED SLOTS) -->
  <section class="section-warm">
    <div class="container">
      <div class="section-head" data-reveal>
        <div>
          <span class="eyebrow">Life Together</span>
          <h2>Moments from Our Congregation</h2>
        </div>
        <p>${a.length>0?"Tap any photo to view full size.":"Real photos of our church family and community \u2014 uploaded directly by the Pastor with zero generic stock imagery."}</p>
      </div>
      <div class="project-grid">
        ${C}
      </div>
    </div>
  </section>

  <!-- 8. PLAN YOUR FIRST SUNDAY VISIT & PRIVATE MESSAGE TO PASTOR -->
  <section id="visit" class="section">
    <div class="container">
      <div class="section-head" data-reveal>
        <div>
          <span class="eyebrow">You Are Welcome Here</span>
          <h2>Plan a Visit or Reach the Pastor</h2>
        </div>
        <p>Let us know you are coming so we can greet you personally at the door, or send a confidential note directly to the Pastor.</p>
      </div>
      <div class="booking-grid">
        <div class="panel" data-reveal>
          <span class="eyebrow-sm">First-Time Guests</span>
          <h3 class="panel-title">Plan Your First Sunday Visit</h3>
          <p class="panel-lead">Leave your name and we will reserve a warm welcome for you and your family.</p>
          <div id="visit-ok" class="ok-banner">Thank you! The Pastor has received your visit note and looks forward to welcoming you.</div>
          <form id="visit-form" class="form-stack" method="POST" action="/c/${t(e.slug)}/visit">
            <div class="form-row">
              <div class="field">
                <label for="v-name">Your Name</label>
                <input id="v-name" class="input" name="visitor_name" required maxlength="60" placeholder="Full name">
              </div>
              <div class="field">
                <label for="v-phone">Phone / WhatsApp (optional)</label>
                <input id="v-phone" class="input" name="visitor_phone" maxlength="32" placeholder="+254 / +256 ...">
              </div>
            </div>
            <div class="form-row">
              <div class="field">
                <label for="v-date">Which Sunday?</label>
                <input id="v-date" class="input" name="visit_date" maxlength="40" placeholder="e.g. This Sunday">
              </div>
              <div class="field">
                <label for="v-guests">People Coming</label>
                <input id="v-guests" class="input" name="party_size" type="number" min="1" max="20" value="1">
              </div>
            </div>
            <div class="field">
              <label for="v-note">Anything we should know? (optional)</label>
              <input id="v-note" class="input" name="notes" maxlength="160" placeholder="e.g. Bringing 2 children for Sunday school">
            </div>
            <button type="submit" class="btn btn-primary">Confirm My Visit</button>
          </form>
        </div>

        <div id="pastor-care" class="panel" data-reveal>
          <span class="eyebrow-sm">Pastoral Care &amp; Life Events</span>
          <h3 class="panel-title">Private Message to the Pastor</h3>
          <p class="panel-lead">Need private prayer, a wedding or baptism inquiry, bereavement support, or a hospital visit? Only the Pastor sees this message.</p>
          <div id="care-ok" class="ok-banner">Your private message has been delivered to the Pastor&rsquo;s inbox.</div>
          <form id="care-form" class="form-stack" method="POST" action="/c/${t(e.slug)}/care">
            <div class="form-row">
              <div class="field">
                <label for="m-name">Your Name</label>
                <input id="m-name" class="input" name="sender_name" required maxlength="60" placeholder="Your name">
              </div>
              <div class="field">
                <label for="m-phone">Phone / WhatsApp (optional)</label>
                <input id="m-phone" class="input" name="sender_phone" maxlength="32" placeholder="+254 / +256 ...">
              </div>
            </div>
            <div class="field">
              <label for="m-topic">How Can the Pastor Help?</label>
              <select id="m-topic" class="input" name="topic">
                <option value="Prayer & Counseling">Prayer &amp; Private Counseling</option>
                <option value="Wedding & Premarital Blessing">Wedding &amp; Premarital Blessing</option>
                <option value="Baptism / Child Dedication">Baptism / Child Dedication</option>
                <option value="Funeral & Bereavement Support">Funeral &amp; Bereavement Support</option>
                <option value="Hospital or Home Visit">Hospital or Home Visit</option>
                <option value="House Blessing / Thanksgiving">House Blessing / Thanksgiving</option>
                <option value="Joining a Ministry / New Member">Joining a Ministry / New Member</option>
              </select>
            </div>
            <div class="field">
              <label for="m-msg">Private Message or Prayer Request</label>
              <textarea id="m-msg" class="textarea" name="message" required maxlength="500" placeholder="Write your confidential message to the Pastor..."></textarea>
            </div>
            <button type="submit" class="btn btn-outline">Send Private Message</button>
          </form>
        </div>
      </div>
    </div>
  </section>

  <!-- 9. COMMUNITY PRAISE & TESTIMONIES + 5-STAR GOOGLE REVIEW ENGINE -->
  <section class="section-warm">
    <div class="container booking-grid">
      <div class="panel" data-reveal>
        <span class="eyebrow-sm">Stories of Faith</span>
        <h3 class="panel-title">Community Praise &amp; Testimonies</h3>
        <div id="testimony-list">${E}</div>
        <div id="testimony-ok" class="ok-banner" style="margin-top:16px">Praise God! Your testimony has been shared with the church family.</div>
        <form id="testimony-form" class="form-stack" style="margin-top:18px;padding-top:18px;border-top:1px solid var(--line)" method="POST" action="/c/${t(e.slug)}/testimony">
          <div class="field">
            <label for="t-name">Your First Name (optional)</label>
            <input id="t-name" class="input" name="author_name" maxlength="50" placeholder="e.g. Mary">
          </div>
          <div class="field">
            <label for="t-body">Share a Praise Report or Thanksgiving</label>
            <textarea id="t-body" class="textarea" name="body" required maxlength="320" placeholder="Share what you are thankful for this week..."></textarea>
          </div>
          <button type="submit" class="btn btn-primary">Share Testimony</button>
        </form>
      </div>

      <div class="review-panel" data-reveal>
        <span class="eyebrow-sm">Help Neighbours Find Us</span>
        ${vt()}
        <h3 class="panel-title">Blessed by ${t(e.name)}?</h3>
        <p class="panel-lead">A short 5-star review on Google Maps helps new families, students, and travellers in ${t(e.city)} discover a welcoming church home this Sunday.</p>
        <div class="btn-row" style="margin-top:20px">
          <a class="btn btn-primary" href="${t(T)}" target="_blank" rel="noopener">Leave a Google Review &rarr;</a>
          <a class="btn btn-outline" href="${t(z)}" target="_blank" rel="noopener">${O.whatsapp(15)} Invite a Friend</a>
        </div>
      </div>
    </div>
  </section>

  <!-- 10. HOW TO FIND US & MOBILE MONEY GIVING -->
  <section id="find-us" class="section">
    <div class="container booking-grid">
      <div class="panel" data-reveal>
        <span class="eyebrow-sm">Location &amp; Contact</span>
        <h3 class="panel-title">How to Find Us</h3>
        <p class="panel-lead">${t(e.directions||e.area||`${e.city}, ${e.country}`)}</p>
        <div class="btn-row" style="margin-top:16px">
          <a class="btn btn-primary" href="${t(D)}" target="_blank" rel="noopener">${O.mapPin(15)} Open in Google Maps</a>
          ${x?`<a class="btn btn-outline" href="tel:${t(x)}">${O.phone(15)} ${t(e.phone)}</a>`:""}
          <a class="btn btn-outline" href="/c/${t(e.slug)}/contact.vcf">Save Church Contact</a>
        </div>
      </div>
      ${Se}
    </div>
  </section>
</main>

<footer class="site-footer">
  <div class="container footer-grid">
    <div>
      <div class="footer-brand">${t(e.name)}</div>
      <div>${t(e.area||`${e.city}, ${e.country}`)} &middot; Zero ads &middot; Free church website</div>
    </div>
    <div class="footer-links">
      <a href="/c/${t(e.slug)}?lite=1">Old Nokia Lite View</a>
      <a href="/c/${t(e.slug)}/notices">Monthly Noticeboard</a>
      <a href="/c/${t(e.slug)}/poster">Print A4 Poster</a>
      <a href="/manage/${t(e.slug)}">Pastor &amp; Staff App</a>
    </div>
  </div>
</footer>

<a class="pastor-orb-btn" href="/manage/${t(e.slug)}" title="Open Pastor &amp; Staff App" aria-label="Open Pastor and Staff App to update website or upload photos">
  <svg width="22" height="22" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 5v22M9 12h14" stroke="#f0c497" stroke-width="2.6" stroke-linecap="round"/></svg>
</a>

<nav class="mobile-dock" aria-label="Quick church actions">
  ${x?`<a href="tel:${t(x)}">${O.phone(16)}<span>Call</span></a>`:`<a href="#find-us">${O.mapPin(16)}<span>Find Us</span></a>`}
  ${A?`<a href="${t(A)}" target="_blank" rel="noopener">${O.whatsapp(16)}<span>WhatsApp</span></a>`:`<a href="#notices">${O.megaphone(16)}<span>Notices</span></a>`}
  <a href="#prayer">${O.candle(16)}<span>Prayer</span></a>
  <a class="dock-primary" href="#visit">${O.calendar(16)}<span>Visit</span></a>
</nav>

<div id="lightbox" class="lightbox" role="dialog" aria-modal="true" aria-label="Photo preview">
  <button id="lightbox-close" class="lightbox-close" type="button" aria-label="Close photo">&times;</button>
  <img id="lightbox-img" src="" alt="">
</div>

<script>
(function(){
  document.documentElement.classList.add('js-reveal');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){if(en.isIntersecting||en.boundingClientRect.top<window.innerHeight){en.target.classList.add('in');io.unobserve(en.target);}});
    },{threshold:0.01,rootMargin:'120px 0px 120px 0px'});
    document.querySelectorAll('[data-reveal]').forEach(function(el){
      if(el.getBoundingClientRect().top<window.innerHeight+120){el.classList.add('in');}
      else{io.observe(el);}
    });
  }else{
    document.querySelectorAll('[data-reveal]').forEach(function(el){el.classList.add('in');});
  }
  var cd=document.getElementById('sunday-countdown');
  if(cd){
    var tz=parseInt(cd.getAttribute('data-tz')||'3',10);
    var now=new Date(Date.now()+tz*3600000);
    var day=now.getUTCDay();
    var daysUntil=(7-day)%7;
    if(daysUntil===0){cd.textContent='Sunday Worship Today \xB7 Welcome!';}
    else if(daysUntil===1){cd.textContent='Next Sunday Worship: Tomorrow';}
    else{cd.textContent='Next Sunday Worship in '+daysUntil+' days';}
  }
  document.querySelectorAll('.copy-btn').forEach(function(btn){
    btn.addEventListener('click',function(){
      var val=btn.getAttribute('data-copy')||'';
      if(navigator.clipboard&&val){navigator.clipboard.writeText(val).then(function(){var old=btn.textContent;btn.textContent='Copied';setTimeout(function(){btn.textContent=old;},1600);});}
    });
  });
  var lb=document.getElementById('lightbox'),lbImg=document.getElementById('lightbox-img');
  if(lb&&lbImg){
    document.querySelectorAll('.zoomable-img').forEach(function(im){
      im.addEventListener('click',function(){lbImg.src=im.src;lbImg.alt=im.alt;lb.classList.add('open');});
    });
    lb.addEventListener('click',function(e){if(e.target===lb||e.target.id==='lightbox-close')lb.classList.remove('open');});
  }
  function bindAsyncForm(formId,okId,onOk){
    var f=document.getElementById(formId);
    if(!f||!window.fetch)return;
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var btn=f.querySelector('button[type="submit"]');
      if(btn)btn.disabled=true;
      fetch(f.action,{method:'POST',body:new FormData(f),headers:{'Accept':'application/json'}})
        .then(function(r){return r.json();})
        .then(function(d){
          if(!d||!d.ok)return;
          f.reset();
          var ok=document.getElementById(okId);if(ok)ok.style.display='block';
          if(onOk)onOk(d);
        })
        .catch(function(){f.submit();})
        .finally(function(){if(btn)btn.disabled=false;});
    });
  }
  bindAsyncForm('candle-form','candle-lit-banner',function(d){
    var n=document.getElementById('candle-count-num');if(n)n.textContent=String(d.total||1);
    var l=document.getElementById('candle-count-lbl');if(l)l.textContent=(d.total===1?'Candle Lit':'Candles Lit');
    var eh=document.getElementById('candle-empty-hint');if(eh)eh.style.display='none';
    var ul=document.getElementById('candle-list');
    if(ul&&d.candle){
      ul.style.display='flex';
      var li=document.createElement('li');
      var left=document.createElement('div');left.className='c-text';
      var strong=document.createElement('strong');strong.textContent=d.candle.first_name||'Anonymous';
      var span=document.createElement('span');span.appendChild(strong);
      span.appendChild(document.createTextNode(d.candle.intention?' \u2014 '+d.candle.intention:' lit a candle in prayer'));
      left.appendChild(span);li.appendChild(left);
      ul.insertBefore(li,ul.firstChild);
    }
  });
  bindAsyncForm('visit-form','visit-ok');
  bindAsyncForm('care-form','care-ok');
  bindAsyncForm('testimony-form','testimony-ok',function(d){
    var em=document.getElementById('testimony-empty');if(em)em.style.display='none';
    var list=document.getElementById('testimony-list');
    if(list&&d.testimony){
      var art=document.createElement('article');art.className='testimony-item';
      var p=document.createElement('p');p.textContent='\u201C'+d.testimony.body+'\u201D';
      var foot=document.createElement('div');foot.className='testimony-foot';
      var st=document.createElement('strong');st.textContent='\u2014 '+(d.testimony.author_name||'Church Member');
      foot.appendChild(st);art.appendChild(p);art.appendChild(foot);
      list.insertBefore(art,list.firstChild);
    }
  });
  document.querySelectorAll('.amen-form').forEach(function(af){
    af.addEventListener('submit',function(e){
      if(!window.fetch)return;e.preventDefault();
      var b=af.querySelector('.amen-btn');if(b&&b.classList.contains('done'))return;
      fetch(af.action,{method:'POST',headers:{'Accept':'application/json'}})
        .then(function(r){return r.json();})
        .then(function(d){if(d&&d.ok&&b){b.classList.add('done');var num=b.querySelector('.amen-num');if(num)num.textContent=String(d.amen_count);}}).catch(function(){});
    });
  });
  document.querySelectorAll('.praise-form').forEach(function(pf){
    pf.addEventListener('submit',function(e){
      if(!window.fetch)return;e.preventDefault();
      var b=pf.querySelector('.praise-btn');if(b&&b.classList.contains('done'))return;
      fetch(pf.action,{method:'POST',headers:{'Accept':'application/json'}})
        .then(function(r){return r.json();})
        .then(function(d){if(d&&d.ok&&b){b.classList.add('done');var num=b.querySelector('.praise-num');if(num)num.textContent=String(d.praise_count);}}).catch(function(){});
    });
  });
  var vBtn=document.getElementById('dl-verse-card-btn');
  if(vBtn){
    vBtn.addEventListener('click',function(){
      var cv=document.createElement('canvas');cv.width=1080;cv.height=1080;
      var ctx=cv.getContext('2d');if(!ctx)return;
      var g=ctx.createLinearGradient(0,0,1080,1080);g.addColorStop(0,'#141311');g.addColorStop(1,'#241d17');
      ctx.fillStyle=g;ctx.fillRect(0,0,1080,1080);
      ctx.strokeStyle='#d4a853';ctx.lineWidth=4;ctx.strokeRect(48,48,984,984);
      ctx.fillStyle='#d4a853';ctx.textAlign='center';
      ctx.font='700 24px "Plus Jakarta Sans",sans-serif';
      ctx.fillText('SCRIPTURE OF THE WEEK',540,150);
      ctx.fillStyle='#ffffff';ctx.font='500 50px "Fraunces",Georgia,serif';
      var words=('\u201C'+(vBtn.getAttribute('data-verse')||'')+'\u201D').split(/s+/);
      var line='',y=330,maxW=820;
      for(var i=0;i<words.length;i++){
        var test=line?line+' '+words[i]:words[i];
        if(ctx.measureText(test).width>maxW&&line){ctx.fillText(line,540,y);line=words[i];y+=68;}
        else{line=test;}
      }
      if(line)ctx.fillText(line,540,y);
      ctx.fillStyle='#e3b98a';ctx.font='600 32px "Plus Jakarta Sans",sans-serif';
      ctx.fillText('\u2014 '+(vBtn.getAttribute('data-ref')||''),540,y+86);
      ctx.fillStyle='rgba(255,255,255,0.88)';ctx.font='600 30px "Fraunces",Georgia,serif';
      ctx.fillText(vBtn.getAttribute('data-church')||'',540,910);
      ctx.fillStyle='rgba(255,255,255,0.62)';ctx.font='500 22px "Plus Jakarta Sans",sans-serif';
      ctx.fillText(vBtn.getAttribute('data-city')||'',540,952);
      var a=document.createElement('a');a.download='verse-of-the-week.png';a.href=cv.toDataURL('image/png');a.click();
    });
  }
})();
<\/script>
</body>
</html>`}p(ge,"renderChurchModernHtml");var De={"warm-community":{pageBg:"#fbfaf7",cardBg:"#ffffff",cardBorder:"#e8e2d8",accent:"#8c4427",accentSoft:"#f9ede6",ink:"#171513",muted:"#6c655d"},"classic-sanctuary":{pageBg:"#f8f7f3",cardBg:"#ffffff",cardBorder:"#e3dfd4",accent:"#1b365d",accentSoft:"#eaf0f7",ink:"#121620",muted:"#5d6574"},"modern-worship":{pageBg:"#0b1210",cardBg:"#111c18",cardBorder:"#1f332c",accent:"#10b981",accentSoft:"rgba(16, 185, 129, 0.14)",ink:"#f3f7f4",muted:"#95aca0"}};function wt(e){let a=De[e.template]||De["warm-community"],r=/^#[0-9a-fA-F]{6}$/.test(e.accent_color||"")?e.accent_color:"";return r?{...a,accent:r}:a}p(wt,"getPalette");function $e(e){return e.status==="live"?'<meta name="robots" content="index, follow">':'<meta name="robots" content="noindex, nofollow">'}p($e,"robotsMeta");function Ce(e,a,r=[],n=!1,d=[]){let f=j(e.services_json),g=me(e.phone),k=q(e.livestream_url),S=ie(e.updated_at),u=f.length>0?f.map(M=>`<li><b>${t(M.day)}:</b> ${t(M.time)}</li>`).join(""):"<li>Service times will be confirmed by the pastor soon.</li>",m=d.length>0?`<hr><h2>MONTHLY VILLAGE NOTICEBOARD</h2><ul>${d.slice(0,6).map(M=>`<li><b>${t(M.title)}</b>${M.event_date?` (${t(M.event_date)})`:""}${M.body?`<br>${t(M.body)}`:""}</li>`).join("")}</ul><p><a href="/c/${t(e.slug)}/notices?lite=1">View All Monthly Notices</a></p>`:"",x=(e.mobile_money_label||"Mobile Money").toUpperCase(),A=e.currency_code||"KES",b=(e.project_title||"").trim(),_=Number(e.project_goal||0),D=Number(e.project_raised||0),T=_>0?Math.min(100,Math.round(D/_*100)):0,L=b?`<p><b>PROJECT:</b> ${t(b)}${_>0?` (${T}% \u2014 ${t(A)} ${D.toLocaleString("en-US")} / ${_.toLocaleString("en-US")})`:""}${e.project_note?`<br>${t(e.project_note)}`:""}</p>`:"",B=e.show_giving&&(e.mpesa_paybill||e.mpesa_account||b)?`<hr><h2>GIVING (${t(x)})</h2>${L}${e.mpesa_paybill||e.mpesa_account?`<p>Paybill/Number: <b>${t(e.mpesa_paybill||"-")}</b><br>Account: <b>${t(e.mpesa_account||"-")}</b></p>`:""}`:"",N=e.show_livestream&&k?`<hr><h2>WATCH ONLINE</h2><p><a href="${t(k)}">Open Church Livestream</a></p>`:"",z=e.show_candles?`<hr><h2>LIGHT A FREE PRAYER CANDLE</h2>
${n?'<div class="box"><b>Your prayer candle is now lit. May peace be with you.</b></div>':""}
<p>${r.length} candle(s) burning in prayer at ${t(e.name)}.</p>
<form method="POST" action="/c/${t(e.slug)}/candle?lite=1">
<p>First Name (optional):<br><input name="first_name" maxlength="40" style="width:95%"></p>
<p>Short Prayer (optional):<br><input name="intention" maxlength="120" style="width:95%"></p>
<p><button type="submit" class="btn">Light a Free Candle</button></p>
</form>
${r.length>0?`<ul>${r.slice(0,5).map(M=>`<li><b>${t(M.first_name||"Anonymous")}</b>${M.intention?`: ${t(M.intention)}`:" lit a candle"} <form method="POST" action="/c/${t(e.slug)}/candle/${t(M.id)}/amen?lite=1" style="display:inline"><button type="submit" class="sm">Amen (${M.amen_count||0})</button></form></li>`).join("")}</ul>`:""}`:"";return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${$e(e)}
<title>${t(e.name)} - ${t(e.city)}</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23141311'/%3E%3Cpath d='M16 6v20M10 12h12' stroke='%23d4a853' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E">
<style>body{font-family:sans-serif;background:#fff;color:#000;margin:10px;line-height:1.45;font-size:15px}h1{font-size:19px;margin:0 0 4px}h2{font-size:14px;margin:12px 0 4px;text-transform:uppercase}p,ul{margin:4px 0 8px}ul{padding-left:18px}.box{border:1px solid #000;background:#fff8dc;padding:8px;margin:10px 0}.btn{display:inline-block;padding:6px 10px;border:1px solid #000;background:#eee;color:#000;text-decoration:none;font-weight:bold;margin:4px 4px 4px 0}.sm{font-size:12px;padding:1px 6px;border:1px solid #444;background:#f5f5f5}hr{border:0;border-top:1px solid #888;margin:12px 0}.foot{font-size:12px;color:#444}</style>
</head>
<body>
${e.church_season&&e.church_season!=="normal"?`<div class="box"><b>SEASON: ${t(e.church_season.toUpperCase())}</b></div>`:""}
${e.local_greeting?`<p><b>${t(e.local_greeting)}</b></p>`:""}
<h1>${t(e.name)}</h1>
<p>${t(e.denomination?`${e.denomination} - `:"")}${t(e.city)}, ${t(e.country)} (Lite View \xB7 Updated ${t(S)})</p>
${e.announcement?`<div class="box"><b>THIS WEEK:</b><br>${t(e.announcement)}</div>`:""}
${m}
<h2>SERVICE TIMES</h2>
<ul>${u}</ul>
<h2>HOW TO FIND US</h2>
<p>${t(e.directions||e.area||`${e.city}, ${e.country}`)}</p>
${g?`<h2>CALL CHURCH</h2><p><a class="btn" href="tel:${t(g)}">Call ${t(e.phone)}</a></p>`:""}
${z}
${B}
${N}
<hr>
<p class="foot">Images skipped to save mobile data.<br>
<a href="${t(a)}?lite=0">Full Smartphone View</a> | <a href="/c/${t(e.slug)}/poster">Print A4 Poster</a> | <a href="/manage/${t(e.slug)}">Pastor Update</a></p>
</body>
</html>`}p(Ce,"renderChurchLiteHtml");function Ie(e,a,r){let n=a.length>0?a.map(f=>`
          <article class="item">
            <div class="item-head">
              <strong>${t(f.title)}</strong>
              ${f.event_date?`<span class="dt">${t(f.event_date)}</span>`:f.month_label?`<span class="dt">${t(f.month_label)}</span>`:""}
            </div>
            ${f.body?`<p>${t(f.body)}</p>`:""}
          </article>`).join(""):"<p>No monthly notices have been posted yet. Check back soon or call the church.</p>";if(r)return`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${$e(e)}<title>Monthly Notices - ${t(e.name)}</title><style>body{font-family:sans-serif;margin:10px;font-size:15px;line-height:1.45}.item{border-bottom:1px solid #999;padding:8px 0}.dt{font-size:12px;color:#444}</style></head><body><h1>${t(e.name)} \u2014 Monthly Notices</h1><p><a href="/c/${t(e.slug)}?lite=1">&larr; Back to Church Page</a></p>${n}</body></html>`;let d=wt(e);return`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${$e(e)}<title>Monthly Notices \u2014 ${t(e.name)}</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet"><style>*{box-sizing:border-box}body{margin:0;font-family:'Plus Jakarta Sans',system-ui,sans-serif;background:${d.pageBg};color:${d.ink};line-height:1.6}.wrap{max-width:740px;margin:0 auto;padding:36px 20px 64px}.back{display:inline-block;margin-bottom:18px;font-size:13px;font-weight:700;color:${d.accent};text-decoration:none}h1{margin:0 0 6px;font-family:'Cormorant Garamond',Georgia,serif;font-size:38px;font-weight:600;line-height:1.08}.sub{margin:0 0 26px;font-size:14px;color:${d.muted}}.item{background:${d.cardBg};border:1px solid ${d.cardBorder};border-radius:16px;padding:20px 22px;margin-bottom:14px}.item-head{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:15.5px}.dt{font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;background:${d.accentSoft};color:${d.accent};white-space:nowrap}.item p{margin:8px 0 0;font-size:14px;color:${d.muted}}</style></head><body><main class="wrap"><a class="back" href="/c/${t(e.slug)}">&larr; Back to ${t(e.name)}</a><h1>Monthly Village Noticeboard</h1><p class="sub">${t(e.city)}, ${t(e.country)} \xB7 Updated ${t(ie(e.updated_at))}</p>${n}</main></body></html>`}p(Ie,"renderChurchNoticesHtml");function Be(e,a,r=[]){let n=j(e.services_json),d=n.length>0?n.map(g=>`<li><span>${t(g.day)}</span><strong>${t(g.time)}</strong></li>`).join(""):"<li><span>Sunday Worship</span><strong>Ask Pastor / Check Noticeboard</strong></li>",f=r.length>0?`<div class="box"><h2>Monthly Village Notices</h2><ul>${r.slice(0,4).map(g=>`<li style="display:block;padding:4px 0"><strong>${t(g.title)}</strong>${g.event_date?` (${t(g.event_date)})`:""}${g.body?` \u2014 ${t(g.body)}`:""}</li>`).join("")}</ul></div>`:"";return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Printable A4 Poster \u2014 ${t(e.name)}</title>
<style>
*{box-sizing:border-box}
body{margin:0;padding:24px;font-family:system-ui,-apple-system,sans-serif;background:#f3f4f6;color:#000}
.bar{max-width:720px;margin:0 auto 16px;display:flex;justify-content:space-between;align-items:center;gap:12px}
.bar button,.bar a{padding:10px 16px;border-radius:10px;font-size:14px;font-weight:700;cursor:pointer;text-decoration:none}
.bar button{background:#000;color:#fff;border:0}
.bar a{background:#fff;color:#000;border:1px solid #000}
.sheet{max-width:720px;margin:0 auto;background:#fff;border:3px solid #000;padding:36px;display:flex;flex-direction:column;gap:20px}
.head{text-align:center;border-bottom:4px solid #000;padding-bottom:16px}
.head small{font-size:13px;font-weight:800;letter-spacing:.2em;text-transform:uppercase}
.head h1{margin:6px 0 4px;font-size:34px;line-height:1.1;text-transform:uppercase}
.head p{margin:0;font-size:16px;font-weight:600}
.box{border:2px solid #000;padding:14px 16px}
.box h2{margin:0 0 6px;font-size:13px;letter-spacing:.1em;text-transform:uppercase}
.box p{margin:0;font-size:16px;font-weight:600;line-height:1.4}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:24px}
.col h2{margin:0 0 10px;font-size:13px;letter-spacing:.1em;text-transform:uppercase;border-bottom:2px solid #000;padding-bottom:4px}
ul{list-style:none;padding:0;margin:0}
li{display:flex;justify-content:space-between;padding:5px 0;font-size:15px}
.foot{border-top:2px solid #000;padding-top:16px;font-size:14px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px}
@media print{body{background:#fff;padding:0}.bar{display:none}.sheet{border:2px solid #000;max-width:none}}
@media(max-width:600px){.cols{grid-template-columns:1fr}.sheet{padding:20px}}
</style>
</head>
<body>
<div class="bar">
  <a href="/c/${t(e.slug)}">&larr; Back to Website</a>
  <button onclick="window.print()">Print / Save A4 PDF</button>
</div>
<article class="sheet">
  <div class="head">
    <small>Welcome To</small>
    <h1>${t(e.name)}</h1>
    <p>${t(e.city)}, ${t(e.country)} &middot; Everyone Welcome</p>
  </div>
  ${e.announcement?`<div class="box"><h2>This Week's Announcement</h2><p>${t(e.announcement)}</p></div>`:""}
  ${f}
  <div class="cols">
    <div class="col">
      <h2>Service Times</h2>
      <ul>${d}</ul>
    </div>
    <div class="col">
      <h2>How to Find Us</h2>
      <p style="margin:0 0 10px;font-size:15px;line-height:1.45">${t(e.directions||e.area||`${e.city}, ${e.country}`)}</p>
      ${e.phone?`<p style="margin:0;font-size:15px"><strong>Call Church:</strong> ${t(e.phone)}</p>`:""}
    </div>
  </div>
  <div class="foot">
    <div>
      ${e.show_giving&&(e.mpesa_paybill||e.mpesa_account)?`<div><strong>Mobile Money:</strong> Paybill ${t(e.mpesa_paybill||"-")} &middot; Account ${t(e.mpesa_account||"-")}</div>`:""}
      ${e.short_code>0?`<div style="margin-top:4px;font-family:monospace;font-size:15px"><strong>Short Phone / Old Nokia Link:</strong> ${t(a.replace(/\/c\/.*$/,`/${e.short_code}`))}</div>`:""}
      <div style="margin-top:4px;font-family:monospace"><strong>Full Website:</strong> ${t(a)}</div>
    </div>
  </div>
</article>
</body>
</html>`}p(Be,"renderChurchPosterHtml");function ze(e){let a=e.map((r,n)=>`
      <article class="card">
        <div class="row-top">
          <div>
            <span class="card-num">0${n+1} &middot; ${t(r.template)}</span>
            <h3>${t(r.name)}</h3>
            <div class="meta">${t(r.area||`${r.city}, ${r.country}`)}${r.short_code>0?` &middot; Short URL <strong>/${r.short_code}</strong>`:""}</div>
          </div>
          <span class="pill ${r.status==="live"?"pill-live":""}">${r.status==="live"?"LIVE":"DRAFT"}</span>
        </div>
        <div class="links">
          <a class="btn-sm btn-dark" href="/c/${t(r.slug)}">Smartphone Site</a>
          <a class="btn-sm" href="${r.short_code>0?`/${r.short_code}?lite=1`:`/c/${t(r.slug)}?lite=1`}">Old Nokia${r.short_code>0?` (/${r.short_code})`:""}</a>
          <a class="btn-sm" href="/c/${t(r.slug)}/notices">Notices</a>
          <a class="btn-sm" href="/c/${t(r.slug)}/poster">A4 Poster</a>
          <a class="btn-sm btn-accent" href="/manage/${t(r.slug)}">Pastor Studio</a>
        </div>
      </article>`).join("");return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>OpenChurch Africa \u2014 Free Church Websites for Africa</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}
body{margin:0;font-family:'Plus Jakarta Sans',system-ui,sans-serif;background:#fbfaf7;color:#171513;line-height:1.6}
.container{width:min(1160px,calc(100% - 40px));margin:0 auto}
.site-header{background:rgba(251,250,247,.9);backdrop-filter:blur(14px);border-bottom:1px solid rgba(23,21,19,.09);position:sticky;top:0;z-index:20}
.header-inner{min-height:72px;display:flex;align-items:center;justify-content:space-between;gap:16px}
.brand{display:inline-flex;align-items:center;gap:12px;text-decoration:none;color:#171513}
.brand-bar{width:3px;height:30px;border-radius:3px;background:linear-gradient(180deg,#b5893e,#8c4427)}
.brand-title{font-family:'Cormorant Garamond',Georgia,serif;font-size:24px;font-weight:600;letter-spacing:-.01em}
.hero{padding:64px 0 56px;border-bottom:1px solid rgba(23,21,19,.09)}
.eyebrow{display:inline-flex;align-items:center;gap:12px;font-size:11.5px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#b5893e;margin-bottom:14px}
.eyebrow::before{content:'';width:26px;height:1px;background:#b5893e}
.hero h1{margin:0 0 16px;font-family:'Cormorant Garamond',Georgia,serif;font-size:clamp(38px,5vw,58px);font-weight:600;line-height:1.05;letter-spacing:-.02em;max-width:780px}
.hero h1 em{font-style:italic;color:#8c4427;font-weight:500}
.hero p{margin:0 0 28px;color:#49433d;font-size:16.5px;max-width:680px;line-height:1.7}
.hero-actions{display:flex;flex-wrap:wrap;gap:12px}
.btn{display:inline-flex;align-items:center;gap:8px;padding:12px 22px;border-radius:999px;font-weight:600;font-size:14px;text-decoration:none;transition:transform .2s}
.btn:hover{transform:translateY(-1px)}
.btn-primary{background:#8c4427;color:#fff}
.btn-outline{background:#fff;color:#171513;border:1px solid rgba(23,21,19,.18)}
.section{padding:56px 0 80px;background:#f4efe6}
.sec-label{font-size:11.5px;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:#736c64;margin:0 0 22px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:20px}
.card{background:#fff;border:1px solid rgba(23,21,19,.09);border-top:3px solid #b5893e;border-radius:18px;padding:24px;display:flex;flex-direction:column;gap:16px;box-shadow:0 10px 28px rgba(15,15,15,.04)}
.row-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.card-num{display:block;font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#b5893e;margin-bottom:4px}
h3{margin:0 0 4px;font-family:'Cormorant Garamond',Georgia,serif;font-size:25px;font-weight:600;line-height:1.12}
.meta{font-size:13px;color:#6c655d}
.pill{font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;background:#f3f1ec;color:#5d574f}
.pill-live{background:#dcfce7;color:#166534}
.links{display:flex;flex-wrap:wrap;gap:8px}
.btn-sm{font-size:12.5px;font-weight:600;padding:8px 13px;border-radius:999px;text-decoration:none;border:1px solid rgba(23,21,19,.16);color:#171513;background:#fff}
.btn-dark{background:#171513;color:#fff;border-color:#171513}
.btn-accent{background:#8c4427;color:#fff;border-color:#8c4427}
@media(max-width:640px){.container{width:calc(100% - 28px)}.grid{grid-template-columns:1fr}}
</style>
</head>
<body>
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="/">
      <span class="brand-bar" aria-hidden="true"></span>
      <span class="brand-title">OpenChurch Africa</span>
    </a>
    <div class="hero-actions">
      <a class="btn btn-outline" href="/admin" style="padding:9px 16px;font-size:13px">Give-Away CRM</a>
      <a class="btn btn-primary" href="/new" style="padding:9px 18px;font-size:13px">Claim Free Website</a>
    </div>
  </div>
</header>
<section class="hero">
  <div class="container">
    <div class="eyebrow">100% Free Community Craft &middot; Zero Ads</div>
    <h1>Architectural websites for <em>every church</em> across Africa.</h1>
    <p>Fast, dignified, world-class websites for English-speaking churches that do not have one yet. Every site works beautifully on modern smartphones and old Nokias (~4 KB), includes a Monthly Village Noticeboard, a dark obsidian Prayer Candle Sanctuary, 5-star Google Review engine, and a phone-first Pastor Voice &amp; Photo Studio.</p>
    <div class="hero-actions">
      <a class="btn btn-primary" href="/new">Claim a Free Church Website (2 Mins)</a>
      <a class="btn btn-outline" href="/admin">Open Give-Away Admin CRM</a>
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    <h2 class="sec-label">Pilot Churches &middot; Nakuru, Kenya (${e.length})</h2>
    <div class="grid">${a}</div>
  </div>
</section>
</body>
</html>`}p(ze,"renderDirectoryHomeHtml");function He(e,a,r,n=[],d=[],f="",g=[],k=[],S=[],u=[],m=[],x=""){let A=j(e.services_json),b=ne(e),_=se(e,n),D=ue(e,r),T=!!(x&&e.helper_token&&x===e.helper_token),L=!!(f&&e.magic_token&&f===e.magic_token)||T,B=JSON.stringify({church:{slug:e.slug,short_code:e.short_code||0,name:e.name,denomination:e.denomination,country:e.country,city:e.city,area:e.area,directions:e.directions,phone:e.phone,whatsapp:e.whatsapp,template:e.template,accent_color:e.accent_color,welcome_text:e.welcome_text,announcement:e.announcement,services:A,mpesa_paybill:e.mpesa_paybill,mpesa_account:e.mpesa_account,livestream_url:e.livestream_url,show_giving:!!e.show_giving,show_livestream:!!e.show_livestream,show_candles:!!e.show_candles,hero_photo_key:e.hero_photo_key,logo_photo_key:e.logo_photo_key,hero_focus:e.hero_focus||"center",local_greeting:e.local_greeting||"",audio_title:e.audio_title||"",has_audio:!!e.audio_mime,google_review_url:e.google_review_url||"",verse_text:e.verse_text||"",verse_ref:e.verse_ref||"",ministries:(()=>{try{let N=JSON.parse(e.ministries_json||"[]");return Array.isArray(N)?N:[]}catch{return[]}})(),project_title:e.project_title||"",project_goal:Number(e.project_goal||0),project_raised:Number(e.project_raised||0),project_note:e.project_note||"",currency_code:e.currency_code||"KES",mobile_money_label:e.mobile_money_label||"M-Pesa",church_season:e.church_season||"normal",helper_token:T?"":e.helper_token||"",status:e.status,custom_domain:e.custom_domain},photos:a,notices:n,candles:d,sermons:g,testimonies:k,visits:S,careMessages:u,careChecklist:m,origin:r,smsText:b,monthlySmsParts:_,reviewInviteText:D,magicKey:!T&&L?f:"",helperKey:T?x:"",isHelperMode:T}).replace(/</g,"\\u003c");return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<meta name="theme-color" content="#0d0d0d">
<meta name="apple-mobile-web-app-capable" content="yes">
<link rel="manifest" href="/manage/${t(e.slug)}/manifest.webmanifest">
<meta name="robots" content="noindex, nofollow">
<title>Pastor App \u2014 ${t(e.name)}</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23141311'/%3E%3Cpath d='M16 6v20M10 12h12' stroke='%23d4a853' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}
body{margin:0;font-family:'Plus Jakarta Sans',system-ui,-apple-system,sans-serif;background:#fbfaf7;color:#171513;line-height:1.55;-webkit-font-smoothing:antialiased;padding-bottom:92px}
.wrap{max-width:920px;margin:0 auto;padding:20px 16px 88px}
.top{background:linear-gradient(145deg,#141311 0%,#231f1b 100%);color:#fff;border-radius:22px;padding:24px 22px;margin-bottom:16px;border:1px solid rgba(212,168,83,.28);box-shadow:0 18px 42px rgba(15,15,15,.18)}
.top-row{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.top h1{margin:4px 0 2px;font-family:'Fraunces',Georgia,serif;font-size:28px;font-weight:500;line-height:1.12;letter-spacing:-.02em}
.top p{margin:0;font-size:13px;color:rgba(255,255,255,.78)}
.badge{font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;background:rgba(212,168,83,.2);color:#f6d38b;white-space:nowrap}
.badge-live{background:#16a34a;color:#fff}
.quick-links{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.quick-links a{font-size:12px;font-weight:600;padding:7px 12px;border-radius:999px;background:rgba(255,255,255,.12);color:#fff;text-decoration:none;border:1px solid rgba(255,255,255,.14)}
.card{background:#fff;border:1px solid rgba(23,21,19,.09);border-radius:18px;padding:22px;margin-bottom:14px;box-shadow:0 8px 24px rgba(15,15,15,.04)}
.card h2{margin:0 0 4px;font-family:'Fraunces',Georgia,serif;font-size:23px;font-weight:500;line-height:1.16;letter-spacing:-.015em}
.hint{margin:0 0 12px;font-size:13px;color:#6c655d}
.dharma{background:#f9f4ea;border:1px solid rgba(181,137,62,.35)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:12px 16px;border-radius:999px;border:0;font-size:13.5px;font-weight:600;cursor:pointer;text-decoration:none;transition:transform .18s ease}
.btn:active{transform:scale(.98)}
.btn-primary{background:#8c4427;color:#fff}
.btn-dark{background:#1c1917;color:#fff}
.btn-green{background:#15803d;color:#fff}
.btn-soft{background:#f3f2ee;color:#1c1917;border:1px solid #dcd9d0}
.btn-danger{background:#fef2f2;color:#b91c1c;border:1px solid #fecaca}
.btn-sm{padding:7px 11px;font-size:12px;width:auto}
.mic-btn{background:#b91c1c;color:#fff;padding:15px;font-size:15px}
.mic-btn.listening{box-shadow:0 0 0 8px rgba(185,28,28,.2)}
.tabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;margin-bottom:14px}
@media(min-width:720px){.tabs{flex-wrap:wrap;overflow-x:visible}}
.tab{flex:0 0 auto;padding:9px 13px;border-radius:999px;border:1px solid #dcd9d0;background:#fff;color:#44403c;font-size:12px;font-weight:700;cursor:pointer;transition:background .2s,color .2s}
.tab.active{background:#141311;color:#f3dfc1;border-color:#141311}
.panel{display:none}
.panel.active{display:block}
label.lbl{display:block;font-size:12px;font-weight:700;color:#44403c;margin:10px 0 4px}
input[type="text"],input[type="url"],input[type="tel"],input[type="password"],input[type="number"],textarea,select{width:100%;padding:10px 12px;border-radius:10px;border:1px solid #d6d3cd;font-size:14px;font-family:inherit;background:#fff;color:#1c1917}
textarea{min-height:76px;resize:vertical}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.preset{display:block;width:100%;text-align:left;padding:9px 11px;margin-top:6px;border-radius:10px;border:1px solid #e5e2dc;background:#faf9f6;font-size:12px;color:#292524;cursor:pointer}
.photo-slots{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}
.upload-box{border:2px dashed #c2590a;border-radius:12px;padding:14px 10px;text-align:center;background:#fff7ed;cursor:pointer;display:block;font-size:13px;font-weight:700;color:#9a3412}
.upload-box input{display:none}
.gallery-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin-top:12px}
.g-item{border:1px solid #e5e2dc;border-radius:12px;overflow:hidden;background:#faf9f6}
.g-item img{width:100%;height:105px;object-fit:cover;display:block}
.g-meta{padding:7px;font-size:11px;display:flex;flex-direction:column;gap:5px}
.g-actions{display:flex;gap:4px}
.g-actions button{flex:1;padding:5px;font-size:11px;font-weight:700;border-radius:6px;border:1px solid #d6d3cd;background:#fff;cursor:pointer}
.svc-row{display:grid;grid-template-columns:1.2fr minmax(150px,0.9fr) 36px;gap:8px;margin-bottom:8px;align-items:center}
.svc-row button{height:40px;border-radius:10px;border:1px solid #d6d3cd;background:#fff;cursor:pointer;font-weight:700}
.tpl-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.tpl-card{border:2px solid #e5e2dc;border-radius:12px;padding:10px 8px;text-align:center;cursor:pointer;background:#fff;font-size:12px;font-weight:700}
.tpl-card.selected{border-color:#c2590a;background:#fff7ed}
.swatch{height:22px;border-radius:6px;margin-bottom:6px}
/* SonH\xF8j-Style Living Voice Orb */
.oc-orb-fab{position:fixed;right:18px;bottom:20px;z-index:998;width:60px;height:60px;padding:0;border-radius:50%;background:linear-gradient(145deg,#181613,#0d0c0a);border:2px solid rgba(212,168,83,.68);box-shadow:0 14px 32px rgba(0,0,0,.38),0 0 0 4px rgba(212,168,83,.16);cursor:pointer;display:grid;place-items:center;transition:transform .28s cubic-bezier(.22,1,.36,1),box-shadow .28s ease}
.oc-orb-fab:hover{transform:scale(1.07);box-shadow:0 18px 38px rgba(0,0,0,.46),0 0 0 6px rgba(212,168,83,.25)}
.oc-orb-bg{position:fixed;inset:0;background:rgba(12,13,16,.84);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);z-index:999;display:none;align-items:center;justify-content:center;padding:18px}
.oc-orb-bg.open{display:flex}
.oc-orb-sheet{width:100%;max-width:400px;background:linear-gradient(165deg,#1a1b1f 0%,#101114 100%);color:#f6f4f0;border:1px solid rgba(227,185,138,.3);border-radius:28px;padding:26px 22px 22px;box-shadow:0 36px 90px -18px rgba(0,0,0,.85);display:flex;flex-direction:column;align-items:center;text-align:center;gap:16px}
.oc-orb-kicker{font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#e3b98a}
.oc-orb-stage{position:relative;width:152px;height:152px;display:grid;place-items:center;cursor:pointer}
.oc-orb-ring{position:absolute;inset:0;border-radius:50%;border:1.5px solid rgba(212,168,83,.28);pointer-events:none}
.oc-orb-ring.r2{inset:12px;border-color:rgba(227,185,138,.36)}
.oc-orb-ring.r3{inset:24px;border-color:rgba(212,168,83,.5)}
.oc-orb-core{position:relative;z-index:2;width:90px;height:90px;border-radius:50%;background:#141311;border:2.5px solid #d4a853;box-shadow:0 0 36px rgba(212,168,83,.34),0 12px 26px rgba(0,0,0,.45);display:grid;place-items:center;transition:transform .25s cubic-bezier(.22,1,.36,1)}
.oc-orb-stage.is-listening .oc-orb-ring{animation:ocOrbPulse 1.5s ease-out infinite}
.oc-orb-stage.is-listening .oc-orb-ring.r2{animation-delay:.35s}
.oc-orb-stage.is-listening .oc-orb-ring.r3{animation-delay:.7s}
.oc-orb-stage.is-listening .oc-orb-core{transform:scale(1.08);box-shadow:0 0 48px rgba(212,168,83,.68),0 0 0 8px rgba(212,168,83,.18)}
.oc-orb-stage.is-thinking .oc-orb-core{animation:ocOrbBreathe 1.1s ease-in-out infinite}
@keyframes ocOrbPulse{0%{transform:scale(.84);opacity:.85}100%{transform:scale(1.26);opacity:0}}
@keyframes ocOrbBreathe{0%,100%{transform:scale(1)}50%{transform:scale(1.09)}}
.oc-orb-reply{font-family:'Fraunces',Georgia,serif;font-size:18px;line-height:1.42;color:#fff;margin:0;min-height:48px}
.oc-orb-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:7px;width:100%}
.oc-orb-chip{padding:7px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:rgba(255,255,255,.92);font-size:12px;font-weight:600;cursor:pointer;font-family:inherit}
.oc-orb-chip:hover{border-color:#e3b98a;background:rgba(227,185,138,.16);color:#f7e7cf}
.oc-orb-actions{display:flex;align-items:center;justify-content:center;gap:10px;width:100%}
.oc-orb-primary{padding:11px 18px;border-radius:999px;border:0;background:#d4a853;color:#141311;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit}
.oc-orb-close{padding:11px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#f6f4f0;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit}
@media(prefers-reduced-motion:reduce){.oc-orb-ring,.oc-orb-core{animation:none!important;transition:none!important}}
.toggle-row{display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid #efede8;font-size:13px;font-weight:600}
.sms-box{font-family:ui-monospace,monospace;font-size:12px;background:#faf9f6;border:1px solid #e5e2dc;border-radius:10px;padding:10px;word-break:break-word}
.list-row{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding:10px;border:1px solid #e5e2dc;border-radius:12px;background:#faf9f6;margin-top:8px;font-size:13px}
.preview-grid{display:grid;grid-template-columns:1.25fr 1fr;gap:12px}
.preview-frame{border:3px solid #1e293b;border-radius:20px;overflow:hidden;background:#fff}
.preview-frame iframe{width:100%;height:460px;border:0;display:block}
.preview-bar{background:#1e293b;color:#fff;padding:6px 10px;font-size:11px;font-weight:700;display:flex;justify-content:space-between}
.toast{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);background:#1c1917;color:#fff;padding:10px 16px;border-radius:12px;font-size:13px;font-weight:700;display:none;z-index:99;max-width:90%}
.pin-overlay{position:fixed;inset:0;background:rgba(15,23,42,.75);display:${L?"none":"flex"};align-items:center;justify-content:center;padding:16px;z-index:50}
.pin-card{background:#fff;border-radius:20px;padding:22px;max-width:360px;width:100%;text-align:center}
.pin-card h2{margin:0 0 6px;font-size:18px}
.pin-card p{margin:0 0 14px;font-size:13px;color:#57534e}
@media(max-width:580px){.row2,.photo-slots,.tpl-grid,.preview-grid{grid-template-columns:1fr}}
</style>
</head>
<body>
<div id="pin-overlay" class="pin-overlay">
  <div class="pin-card">
    <h2>Pastor Studio PIN</h2>
    <p>Enter your 4-digit Pastor PIN for <strong>${t(e.name)}</strong> to edit your website, post monthly village notices, speak updates, and upload photos.</p>
    <form id="pin-form">
      <input id="pin-input" type="password" inputmode="numeric" maxlength="8" placeholder="Enter 4-digit PIN" required style="text-align:center;font-size:18px;letter-spacing:.2em;margin-bottom:12px">
      <button type="submit" class="btn btn-primary">Unlock Pastor Studio</button>
    </form>
    <p id="pin-err" style="color:#b91c1c;margin-top:10px;display:none"></p>
  </div>
</div>

<div class="wrap">
  <header class="top">
    <div class="top-row">
      <div>
        <div style="font-size:11px;opacity:.8;font-family:monospace">/manage/${t(e.slug)}</div>
        <h1 id="hdr-name">${t(e.name)}</h1>
        <p>${t(e.city)}, ${t(e.country)} \xB7 ${T?"Church Staff Media App":"Pastor &amp; Staff App"}</p>
      </div>
      <span id="hdr-status" class="badge ${e.status==="live"?"badge-live":""}">${e.status==="live"?"LIVE":"DRAFT"}</span>
    </div>
    <div class="quick-links">
      <a href="/c/${t(e.slug)}" target="_blank">Smartphone Site</a>
      <a href="/c/${t(e.slug)}?lite=1" target="_blank">Old Nokia View</a>
      <a href="/c/${t(e.slug)}/notices" target="_blank">Monthly Notices</a>
      <a href="/c/${t(e.slug)}/poster" target="_blank">A4 Gate Poster</a>
      <button id="install-app-btn" type="button" style="border:1px solid rgba(200,169,110,.55);background:rgba(200,169,110,.16);color:#f3dfc1;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:700;cursor:pointer">+ Install App</button>
    </div>
  </header>

  <section class="card dharma">
    <h2>${T?"Church Staff App \u2014 Smartphone Website Editor":"Your Free Church Website &amp; Pastor / Staff App"}</h2>
    <p class="hint" style="color:#451a03"><strong>${T?"You can update the church website right from your smartphone through this Staff App":"You can edit everything yourself right from your smartphone through this Pastor &amp; Staff App"}</strong> \u2014 no computer, no coding, and 100% free forever. Every photo, notice, or time change you save here updates both your <strong>Modern Smartphone Website</strong> and your <strong>Old Nokia / 2G Lite Website</strong> automatically.</p>
    <details style="margin:10px 0 12px;background:rgba(255,255,255,.78);border:1px solid #e7d7b9;border-radius:12px;padding:10px 12px">
      <summary style="font-weight:700;font-size:13px;color:#78350f;cursor:pointer">Quick Start Guide: What Your Website &amp; Pastor/Staff App Can Do (Tap to Read)</summary>
      <div style="font-size:12.5px;color:#292524;margin-top:8px;display:grid;gap:7px;line-height:1.45">
        <div><strong>1. Edit Anytime From Your Phone:</strong> Use the tabs below to change Sunday times, welcome message, directions, M-Pesa / MoMo giving, or church season theme in seconds.</div>
        <div><strong>2. Upload Your Own Photos &amp; Logo:</strong> Open <em>Photos &amp; Logo</em> to snap photos on your smartphone and put them straight onto your website.</div>
        <div><strong>3. Speak Updates by Voice:</strong> Open <em>Voice Update</em> (or tap the gold orb at the bottom-right) to speak your Sunday announcement or record a 60-second audio blessing.</div>
        <div><strong>4. Reach Old Nokia &amp; Feature Phones:</strong> Post in <em>Monthly Notices</em> \u2014 it updates your website AND writes a ready-to-send 160-character SMS for villagers without smartphones.</div>
        <div><strong>5. Print A4 Certificates &amp; Church Docs:</strong> Open <em>Certificates &amp; Docs</em> to create printable Baptism, Child Dedication, Membership, Volunteer Appreciation, and Funeral Programs in 1 tap.</div>
        <div><strong>6. Offline Hymns &amp; Sunday School Hub:</strong> Your website includes built-in classic hymns, custom local songs, 8 Sunday School lessons, an 8-week New Believer course, and a 21-day fasting guide.</div>
        <div><strong>7. Treasury, Welfare, Attendance &amp; Sermon Prep:</strong> Track offerings &amp; expenses (Pastor-only), welfare drives, Sunday headcounts, home cells, duty rosters, and offline sermon outlines.</div>
        <div><strong>8. Safe Youth / Secretary Helper Link:</strong> In <em>Flyer, Staff &amp; SMS</em>, share a helper link so a secretary or youth leader can upload photos &amp; notices while your private pastor inbox, members, and finances stay locked to you.</div>
        <div><strong>9. Install Like a Real App:</strong> Tap <strong>+ Install App</strong> at the top to save this Pastor Studio to your phone's home screen.</div>
      </div>
    </details>
    <button id="approve-btn" type="button" class="btn ${e.status==="live"?"btn-green":"btn-primary"}">
      ${e.status==="live"?"Website is LIVE on Google":"1-Tap Approve & Publish Website (Free)"}
    </button>
  </section>

  <nav class="tabs">
    <button class="tab active" data-panel="voice">Voice Update</button>
    <button class="tab" data-panel="grow">Reviews, Sermons &amp; Care</button>
    <button class="tab" data-panel="notices">Monthly Notices</button>
    <button class="tab" data-panel="photos">Photos &amp; Logo</button>
    <button class="tab" data-panel="edit">Edit Info</button>
    <button class="tab" data-panel="docs">Certificates &amp; Docs</button>
    <button class="tab" data-panel="treasury">Treasury &amp; Welfare</button>
    <button class="tab" data-panel="os">Members, Cells &amp; Prep</button>
    <button class="tab" data-panel="style">Style &amp; Season</button>
    <button class="tab" data-panel="preview">Live Preview</button>
    <button class="tab" data-panel="share">Flyer, Staff &amp; SMS</button>
  </nav>

  <!-- PANEL 1: VOICE UPDATE + AI TRANSCRIPTION + PASTOR AUDIO -->
  <section id="panel-voice" class="panel active card">
    <h2>Speak to Update Your Website</h2>
    <p class="hint">Tap live speech (Android Chrome) OR record a voice clip (works on iPhone, Opera &amp; all African accents).</p>
    <div class="row2">
      <button id="mic-btn" type="button" class="btn mic-btn">Live Mic Update</button>
      <button id="whisper-rec-btn" type="button" class="btn btn-dark">Record Voice Clip</button>
    </div>
    <div id="voice-status" class="hint" style="margin-top:8px;text-align:center">Ready (English \u2014 Kenya / Africa)</div>
    <form id="voice-text-form" style="margin-top:10px;display:flex;gap:8px">
      <input id="voice-text-input" type="text" placeholder="Or type update: Sunday service 9:30 AM, youth choir Saturday 4 PM...">
      <button type="submit" class="btn btn-dark btn-sm">Publish</button>
    </form>
    <div style="margin-top:12px">
      <div class="hint" style="margin-bottom:4px">Quick examples (tap to try):</div>
      <button type="button" class="preset" data-cmd="Sunday service starts at 9:30 AM. Youth choir practice is Saturday at 4:00 PM. All are welcome!">
        "Sunday service starts at 9:30 AM. Youth choir practice is Saturday at 4:00 PM."
      </button>
      <button type="button" class="preset" data-cmd="Harvest Thanksgiving this Sunday at 10:00 AM with fellowship lunch after service. Invite a neighbour!">
        "Harvest Thanksgiving this Sunday at 10:00 AM with fellowship lunch after service."
      </button>
      <button type="button" class="preset" data-cmd="Wednesday prayer meeting is at 6:00 PM. M-Pesa Paybill 247247, account Church Building Fund.">
        "Wednesday prayer meeting is at 6:00 PM. M-Pesa Paybill 247247, account Church Building Fund."
      </button>
    </div>
    <div id="voice-receipt" class="sms-box" style="margin-top:12px;display:none"></div>

    <div style="margin-top:18px;padding-top:14px;border-top:1px solid #efede8">
      <h2>Weekly Voice Encouragement (Audio Player on Site)</h2>
      <p class="hint">Record a 30\u201360 second blessing or prayer note for members to play right on the church website (under 650 KB for fast 3G).</p>
      <label class="lbl" for="audio-title">Voice Note Title</label>
      <input id="audio-title" type="text" placeholder="e.g. Sunday Blessing from Pastor James" style="margin-bottom:8px">
      <div class="row2">
        <button id="audio-rec-btn" type="button" class="btn btn-primary">Record Voice Blessing</button>
        <button id="audio-del-btn" type="button" class="btn btn-danger" style="display:none">Remove Voice Note</button>
      </div>
      <div id="audio-status" class="hint" style="margin-top:6px"></div>
    </div>
  </section>

  <!-- PANEL 1B: GOOGLE 5-STAR REVIEWS, SCRIPTURE, SERMONS & PASTOR INBOXES -->
  <section id="panel-grow" class="panel card">
    <h2>1-Tap Google Reviews Booster</h2>
    <p class="hint">Most local churches only have 2\u20133 Google ratings. Invite happy members after Sunday service to share an honest Google review so newcomers in your city can find you.</p>
    <label class="lbl" for="f-google-review">Direct Google Review Link (Optional \u2014 leave blank to auto-open your Google Maps listing)</label>
    <input id="f-google-review" type="url" placeholder="https://g.page/r/.../review">
    <div class="row2" style="margin-top:8px">
      <button id="save-grow-btn" type="button" class="btn btn-primary">Save Review Link &amp; Verse</button>
      <a id="wa-review-invite-btn" class="btn btn-green" href="#" target="_blank" rel="noopener noreferrer">Send Review Invite on WhatsApp</a>
    </div>
    <button id="copy-review-invite-btn" type="button" class="btn btn-soft" style="margin-top:8px">Copy Review Invite Text (SMS / WhatsApp)</button>

    <div style="margin-top:18px;padding-top:14px;border-top:1px solid #efede8">
      <h2 style="font-size:15px">Scripture of the Week</h2>
      <label class="lbl" for="f-verse-text">Bible Verse Text</label>
      <textarea id="f-verse-text" style="min-height:60px" placeholder="The Lord bless you and keep you..."></textarea>
      <label class="lbl" for="f-verse-ref">Reference</label>
      <input id="f-verse-ref" type="text" placeholder="e.g. Numbers 6:24-25">
    </div>

    <div style="margin-top:18px;padding-top:14px;border-top:1px solid #efede8">
      <h2 style="font-size:15px">Weekly Sermon &amp; Teaching Notes</h2>
      <p class="hint">Post Sunday's sermon title, scripture, and key takeaways so members can study it all week.</p>
      <form id="sermon-form">
        <label class="lbl" for="s-title">Sermon Title *</label>
        <input id="s-title" type="text" required maxlength="90" placeholder="e.g. Walking in Peace During Hard Seasons">
        <div class="row2">
          <div>
            <label class="lbl" for="s-speaker">Speaker</label>
            <input id="s-speaker" type="text" maxlength="60" placeholder="e.g. Pastor Samuel">
          </div>
          <div>
            <label class="lbl" for="s-scripture">Scripture</label>
            <input id="s-scripture" type="text" maxlength="60" placeholder="e.g. Philippians 4:6-7">
          </div>
        </div>
        <div class="row2">
          <div>
            <label class="lbl" for="s-date">Date</label>
            <input id="s-date" type="text" maxlength="30" placeholder="e.g. Sun 21 Dec">
          </div>
          <div>
            <label class="lbl" for="s-media">YouTube / Audio Link (Optional)</label>
            <input id="s-media" type="url" placeholder="https://youtube.com/...">
          </div>
        </div>
        <label class="lbl" for="s-summary">Key Takeaways / Notes</label>
        <textarea id="s-summary" maxlength="400" style="min-height:60px" placeholder="3 short points from Sunday's message..."></textarea>
        <button type="submit" class="btn btn-dark" style="margin-top:8px">Publish Sermon Notes</button>
      </form>
      <div id="sermons-list" style="margin-top:10px"></div>
    </div>

    <div style="margin-top:18px;padding-top:14px;border-top:1px solid #efede8">
      <h2 style="font-size:15px">Upcoming Sunday Visitors Inbox</h2>
      <p class="hint">Newcomers who tapped "Plan My Visit" on your website appear here.</p>
      <div id="visits-list"></div>
    </div>

    <div id="pastor-care-private-block" style="${T?"display:none;":""}margin-top:18px;padding-top:14px;border-top:1px solid #efede8">
      <h2 style="font-size:15px">Private Pastor Care Inbox (Confidential)</h2>
      <p class="hint">Private prayer, hospital visitation, and counseling requests sent directly to you.</p>
      <div id="care-list"></div>

      <div style="margin-top:18px;padding-top:14px;border-top:1px solid #efede8">
        <h2 style="font-size:15px">Hospital &amp; Bereavement Care Checklist (Pastor-Only)</h2>
        <p class="hint">Track sick members, bereaved families, and elders needing visits this week with 1-tap Call &amp; WhatsApp check-ins.</p>
        <form id="care-check-form">
          <div class="row2">
            <div>
              <label class="lbl" for="cc-name">Member / Family Name</label>
              <input id="cc-name" type="text" required maxlength="80" placeholder="e.g. Mama Esther / Brother John">
            </div>
            <div>
              <label class="lbl" for="cc-phone">Phone / WhatsApp (Optional)</label>
              <input id="cc-phone" type="tel" maxlength="40" placeholder="+254 / +233 ...">
            </div>
          </div>
          <div class="row2">
            <div>
              <label class="lbl" for="cc-cat">Care Type</label>
              <select id="cc-cat">
                <option value="Hospital Visit">Hospital Visit</option>
                <option value="Bereavement & Funeral">Bereavement &amp; Funeral</option>
                <option value="Elder Home Visit">Elder Home Visit</option>
                <option value="New Baby & Blessing">New Baby &amp; Blessing</option>
              </select>
            </div>
            <div>
              <label class="lbl" for="cc-notes">Short Note (Optional)</label>
              <input id="cc-notes" type="text" maxlength="200" placeholder="e.g. Ward 4, visit Thursday afternoon">
            </div>
          </div>
          <button type="submit" class="btn btn-dark" style="margin-top:8px">+ Add to Care Visit List</button>
        </form>
        <div id="care-checklist-items" style="margin-top:10px"></div>
      </div>
    </div>

    <div style="margin-top:18px;padding-top:14px;border-top:1px solid #efede8">
      <h2 style="font-size:15px">Moderate Praise Testimonies</h2>
      <div id="testimonies-mod-list"></div>
    </div>
  </section>

  <!-- PANEL 2: MONTHLY VILLAGE NOTICEBOARD -->
  <section id="panel-notices" class="panel card">
    <h2>Monthly Village Noticeboard</h2>
    <p class="hint">Post upcoming events, youth meetings, weddings, or community notices. They appear on Modern Smartphones, Old Nokias (11 KB), and your Printable A4 Gate Poster.</p>
    <form id="notice-form">
      <label class="lbl" for="n-title">Notice Title</label>
      <input id="n-title" type="text" required maxlength="90" placeholder="e.g. Monthly Youth Fellowship &amp; Choir Practice">
      <div class="row2">
        <div>
          <label class="lbl" for="n-date">Event Date (Optional)</label>
          <input id="n-date" type="text" maxlength="40" placeholder="e.g. Sun 12 Jan \xB7 10 AM">
        </div>
        <div>
          <label class="lbl" for="n-month">Month Label</label>
          <input id="n-month" type="text" maxlength="30" placeholder="e.g. January 2027">
        </div>
      </div>
      <label class="lbl" for="n-body">Details (Optional)</label>
      <textarea id="n-body" maxlength="300" style="min-height:60px" placeholder="Short details for village &amp; town members..."></textarea>
      <button type="submit" class="btn btn-primary" style="margin-top:10px">Post to Village Noticeboard</button>
    </form>
    <div id="notices-list" style="margin-top:14px"></div>
  </section>

  <!-- PANEL 3: FULL PHOTO, FRAMING & LOGO CUTOUT TOOLS -->
  <section id="panel-photos" class="panel card">
    <h2>Photos, Cover Framing &amp; Logo Cutout</h2>
    <p class="hint">Every photo is automatically compressed on your phone (~5 MB &rarr; ~80 KB) before uploading.</p>

    <div class="photo-slots">
      <label class="upload-box">
        Upload Cover / Hero Photo
        <div style="font-size:11px;font-weight:500;margin-top:4px">Your church building or worship</div>
        <input id="upload-hero" type="file" accept="image/*">
      </label>
      <label class="upload-box">
        Upload Church Logo
        <div style="font-size:11px;font-weight:500;margin-top:4px">Auto-cutout option below</div>
        <input id="upload-logo" type="file" accept="image/*">
      </label>
    </div>

    <div class="row2" style="margin-bottom:12px">
      <div>
        <label class="lbl" for="f-hero-focus">Cover Photo Framing</label>
        <select id="f-hero-focus">
          <option value="top">Top (Show Roof / Cross)</option>
          <option value="center">Center (Balanced)</option>
          <option value="bottom">Bottom (Show People / Entrance)</option>
        </select>
      </div>
      <div style="display:flex;flex-direction:column;justify-content:flex-end">
        <label class="toggle-row" style="border:1px solid #e5e2dc;border-radius:10px;padding:9px 10px">
          <span style="font-size:12px">Clean White Logo Background</span>
          <input id="logo-cutout-chk" type="checkbox" checked style="width:18px;height:18px">
        </label>
      </div>
    </div>

    <div style="border-top:1px solid #efede8;padding-top:12px">
      <label class="lbl" for="gallery-caption">Add Photo to Community Gallery (up to 15 photos)</label>
      <input id="gallery-caption" type="text" placeholder="Optional caption (e.g. Sunday Choir, Youth Fellowship)" style="margin-bottom:8px">
      <label class="btn btn-primary" style="cursor:pointer">
        Choose / Snap Gallery Photo
        <input id="upload-gallery" type="file" accept="image/*" style="display:none">
      </label>
    </div>

    <div id="upload-status" class="sms-box" style="margin-top:10px;display:none"></div>
    <div id="gallery-list" class="gallery-list"></div>
  </section>

  <!-- PANEL 4: EDIT ALL DETAILS & SERVICE TIMES -->
  <section id="panel-edit" class="panel card">
    <h2>Edit Church Info &amp; Service Times</h2>
    <p class="hint">Changes immediately update your Smartphone site, Old Nokia Lite site, SMS, and A4 Gate Poster.</p>

    <label class="lbl" for="f-greeting">Local Warm Greeting (Optional)</label>
    <input id="f-greeting" type="text" list="greeting-presets" placeholder="e.g. Karibu Sana, Akwaaba, Sawubona">
    <datalist id="greeting-presets">
      <option value="Karibu Sana">
      <option value="Akwaaba">
      <option value="Sawubona">
      <option value="Murakaza Neza">
      <option value="Welcome Home">
    </datalist>

    <label class="lbl" for="f-welcome">Welcome Message</label>
    <textarea id="f-welcome"></textarea>

    <label class="lbl" for="f-announcement">This Week's Announcement</label>
    <textarea id="f-announcement"></textarea>

    <label class="lbl">Service Times</label>
    <div id="services-editor"></div>
    <button id="add-service-btn" type="button" class="btn btn-soft btn-sm" style="margin-bottom:8px">+ Add Service Time</button>

    <label class="lbl" for="f-directions">Directions &amp; Local Landmarks (Helpful for Nokia users)</label>
    <textarea id="f-directions" style="min-height:60px"></textarea>

    <div class="row2">
      <div>
        <label class="lbl" for="f-phone">Church Phone</label>
        <input id="f-phone" type="tel">
      </div>
      <div>
        <label class="lbl" for="f-whatsapp">WhatsApp Number</label>
        <input id="f-whatsapp" type="tel" placeholder="+2547...">
      </div>
    </div>

    <div class="row2">
      <div>
        <label class="lbl" for="f-mm-label">Mobile Money Provider</label>
        <input id="f-mm-label" type="text" placeholder="e.g. M-Pesa, MTN MoMo, EcoCash">
      </div>
      <div>
        <label class="lbl" for="f-currency">Currency Code</label>
        <input id="f-currency" type="text" maxlength="3" placeholder="KES / UGX / GHS / USD">
      </div>
    </div>

    <div class="row2">
      <div>
        <label class="lbl" for="f-paybill">Mobile Money Paybill / Number</label>
        <input id="f-paybill" type="text" placeholder="e.g. 247247">
      </div>
      <div>
        <label class="lbl" for="f-account">Account / Reference</label>
        <input id="f-account" type="text" placeholder="e.g. GRACE-CHURCH">
      </div>
    </div>

    <div style="margin-top:14px;padding-top:12px;border-top:1px solid #efede8">
      <label class="lbl" for="f-proj-title">Community / Building Project Fund (Optional Progress Bar)</label>
      <input id="f-proj-title" type="text" placeholder="e.g. Sanctuary Roof &amp; Chairs Fund or School Fees Drive">
      <div class="row2">
        <div>
          <label class="lbl" for="f-proj-raised">Amount Raised</label>
          <input id="f-proj-raised" type="number" min="0" placeholder="e.g. 120000">
        </div>
        <div>
          <label class="lbl" for="f-proj-goal">Target Goal</label>
          <input id="f-proj-goal" type="number" min="0" placeholder="e.g. 250000">
        </div>
      </div>
      <label class="lbl" for="f-proj-note">Short Project Note (Optional)</label>
      <input id="f-proj-note" type="text" placeholder="e.g. Every gift goes directly to iron sheets &amp; timber.">
    </div>

    <div style="margin-top:14px;padding-top:12px;border-top:1px solid #efede8">
      <label class="lbl">Ministries &amp; Fellowships (Choir, Youth, Women, Men, Sunday School)</label>
      <div id="ministries-editor"></div>
      <button id="add-ministry-btn" type="button" class="btn btn-soft btn-sm" style="margin-top:6px">+ Add Ministry</button>
    </div>

    <label class="lbl" for="f-livestream">YouTube / Facebook Livestream Link (Optional)</label>
    <input id="f-livestream" type="url" placeholder="https://youtube.com/...">

    <button id="save-details-btn" type="button" class="btn btn-primary" style="margin-top:14px">Save All Changes</button>
  </section>

  <!-- PANEL 5: STYLE, SECTIONS & CANDLE MODERATION -->
  <section id="panel-style" class="panel card">
    <h2>Template Style &amp; Sections</h2>
    <p class="hint">Pick the look that fits your church best.</p>

    <div class="tpl-grid" id="tpl-grid">
      <div class="tpl-card" data-tpl="warm-community">
        <div class="swatch" style="background:linear-gradient(90deg,#4a2315,#c2590a)"></div>
        Warm Community
      </div>
      <div class="tpl-card" data-tpl="classic-sanctuary">
        <div class="swatch" style="background:linear-gradient(90deg,#162848,#9c7328)"></div>
        Classic Sanctuary
      </div>
      <div class="tpl-card" data-tpl="modern-worship">
        <div class="swatch" style="background:linear-gradient(90deg,#0b4434,#059669)"></div>
        Modern Worship
      </div>
    </div>

    <label class="lbl" for="f-accent">Custom Accent Colour (Optional)</label>
    <div style="display:flex;gap:8px;align-items:center">
      <input id="f-accent-picker" type="color" value="#c2590a" style="width:48px;height:40px;padding:2px;border-radius:8px;border:1px solid #d6d3cd">
      <input id="f-accent" type="text" placeholder="Leave blank for template default">
    </div>

    <div style="margin-top:12px">
      <label class="toggle-row">
        <span>Show "Light a Free Prayer Candle" Sanctuary</span>
        <input id="f-show-candles" type="checkbox" style="width:20px;height:20px">
      </label>
      <label class="toggle-row">
        <span>Show Mobile Money / M-Pesa Giving Section</span>
        <input id="f-show-giving" type="checkbox" style="width:20px;height:20px">
      </label>
      <label class="toggle-row">
        <span>Show Watch Livestream Online Section</span>
        <input id="f-show-livestream" type="checkbox" style="width:20px;height:20px">
      </label>
    </div>

    <div style="margin-top:14px">
      <label class="lbl" for="f-season">1-Tap Church Season Atmosphere (Shows on Smartphone &amp; Old Nokia)</label>
      <select id="f-season">
        <option value="normal">Normal Sunday (Standard Editorial Look)</option>
        <option value="easter">Easter Celebration ("He Is Risen")</option>
        <option value="christmas">Christmas &amp; Advent Season</option>
        <option value="harvest">Harvest &amp; Thanksgiving Season</option>
        <option value="fasting">21-Day Fasting &amp; Prayer Season</option>
        <option value="revival">Revival &amp; Youth Conference Week</option>
      </select>
    </div>

    <button id="save-style-btn" type="button" class="btn btn-primary" style="margin-top:14px">Save Style &amp; Season</button>

    <div style="margin-top:18px;padding-top:14px;border-top:1px solid #efede8">
      <h2 style="font-size:14px">Moderate Prayer Candles</h2>
      <p class="hint">Remove any spam or unwanted prayer candle entries in 1 tap.</p>
      <div id="candles-mod-list"></div>
    </div>
  </section>

  <!-- PANEL 6: LIVE SMARTPHONE + OLD NOKIA MINI-PREVIEW -->
  <section id="panel-preview" class="panel card">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px">
      <div>
        <h2>Live Smartphone &amp; Old Nokia Preview</h2>
        <p class="hint" style="margin:0">See exactly how members view your site on both new phones and old Nokias.</p>
      </div>
      <button id="refresh-preview-btn" type="button" class="btn btn-soft btn-sm">Refresh</button>
    </div>
    <div class="preview-grid">
      <div class="preview-frame">
        <div class="preview-bar"><span>Modern Smartphone</span><span>4G / 3G</span></div>
        <iframe id="iframe-smart" title="Smartphone preview"></iframe>
      </div>
      <div class="preview-frame">
        <div class="preview-bar"><span>Old Nokia Lite</span><span>2.2 KB \xB7 2G</span></div>
        <iframe id="iframe-nokia" title="Old Nokia preview"></iframe>
      </div>
    </div>
  </section>

  <!-- PANEL 7: WHATSAPP SUNDAY FLYER, DONOR THANK-YOU, STAFF HELPER APP, SMS & REFERRAL -->
  <section id="panel-share" class="panel card">
    <h2>1-Tap WhatsApp Sunday Flyer (PNG)</h2>
    <p class="hint">Automatically creates a clean square Sunday invite image ready to post on WhatsApp Status &amp; Facebook.</p>
    <button id="gen-flyer-btn" type="button" class="btn btn-primary" style="margin-bottom:10px">Download WhatsApp Sunday Flyer (PNG)</button>

    <div id="staff-helper-card" style="${T?"display:none;":""}margin-top:18px;padding-top:16px;border-top:1px solid #efede8">
      <h2>Church Secretary &amp; Youth Media Staff App Link</h2>
      <p class="hint">Share this private link with your church secretary or youth media helper so they can upload photos, change service times, and post notices from their phone \u2014 while your private pastoral care messages stay strictly Pastor-only.</p>
      <div id="helper-link-box" class="sms-box" style="margin-bottom:8px"></div>
      <div class="row2">
        <button id="copy-helper-btn" type="button" class="btn btn-dark">Copy Staff App Link</button>
        <button id="rotate-helper-btn" type="button" class="btn btn-soft">Revoke &amp; New Link</button>
      </div>
    </div>

    <div style="margin-top:18px;padding-top:16px;border-top:1px solid #efede8">
      <h2>1-Tap Offering / Project Donor Thank-You (WhatsApp)</h2>
      <p class="hint">Send a warm, dignified church thank-you &amp; blessing message right after someone supports your church or building fund.</p>
      <div class="row2">
        <div>
          <label class="lbl" for="ty-name">Donor First Name</label>
          <input id="ty-name" type="text" placeholder="e.g. Sister Grace">
        </div>
        <div>
          <label class="lbl" for="ty-phone">Donor WhatsApp (Optional)</label>
          <input id="ty-phone" type="tel" placeholder="+254 / +233 ...">
        </div>
      </div>
      <div class="row2">
        <div>
          <label class="lbl" for="ty-amount">Amount (Optional)</label>
          <input id="ty-amount" type="text" placeholder="e.g. KES 2,000">
        </div>
        <div>
          <label class="lbl" for="ty-project">Project / Purpose</label>
          <input id="ty-project" type="text" placeholder="e.g. Sanctuary Roof Fund">
        </div>
      </div>
      <button id="send-ty-wa-btn" type="button" class="btn btn-green" style="margin-top:10px">Send Thank-You Blessing on WhatsApp</button>
    </div>

    <div style="margin-top:18px;padding-top:14px;border-top:1px solid #efede8">
      <h2>SMS Broadcast for Village / Non-Internet Phones</h2>
      <p class="hint">Auto-formatted into clean 160-character SMS messages so members on basic keypad phones stay informed.</p>
      <div id="monthly-sms-list"></div>
      <div style="display:flex;gap:8px;margin-top:10px">
        <button id="copy-sms-btn" type="button" class="btn btn-soft">Copy All SMS Parts</button>
        <a class="btn btn-soft" href="/c/${t(e.slug)}/poster" target="_blank">Print A4 Noticeboard</a>
      </div>
    </div>

    <div style="margin-top:20px;padding-top:16px;border-top:1px solid #efede8">
      <h2>Gift a Free Website to a Fellow Pastor</h2>
      <p class="hint">Know another church in Africa without a website? Enter their details below and we will build them a free website too.</p>
      <form id="referral-form">
        <label class="lbl" for="r-name">Fellow Church Name</label>
        <input id="r-name" type="text" required placeholder="e.g. Hope Chapel Kisumu">
        <div class="row2">
          <div>
            <label class="lbl" for="r-city">City / Town</label>
            <input id="r-city" type="text" required value="${t(e.city)}">
          </div>
          <div>
            <label class="lbl" for="r-phone">Pastor Phone / WhatsApp</label>
            <input id="r-phone" type="tel" required placeholder="+2547...">
          </div>
        </div>
        <button type="submit" class="btn btn-green" style="margin-top:12px">Request Free Website for Them</button>
      </form>
    </div>
  </section>

  <!-- PANEL: CERTIFICATES, DOCS & BACKUP (Sprint A) -->
  <section id="panel-docs" class="panel">
    <div class="card">
      <h2>Printable A4 Certificates &amp; Church Letters</h2>
      <p class="hint">Generate museum-grade printable A4 certificates and church programs in 1 tap. Print directly or save as PDF to share on WhatsApp.</p>
      <div class="row2">
        <div>
          <label class="lbl" for="doc-recipient">Recipient / Family Name</label>
          <input id="doc-recipient" type="text" placeholder="e.g. Grace Mensah or The Mensah Family">
        </div>
        <div>
          <label class="lbl" for="doc-date">Date</label>
          <input id="doc-date" type="text" placeholder="e.g. Sunday, 28 December 2026">
        </div>
      </div>
      <div class="row2">
        <div>
          <label class="lbl" for="doc-scripture">Scripture Verse (optional)</label>
          <input id="doc-scripture" type="text" placeholder="e.g. Numbers 6:24-26">
        </div>
        <div>
          <label class="lbl" for="doc-pastor">Officiating Pastor / Elder</label>
          <input id="doc-pastor" type="text" placeholder="e.g. Pastor Samuel">
        </div>
      </div>
      <label class="lbl" for="doc-notes">Special Note / Eulogy / Service Order (optional)</label>
      <textarea id="doc-notes" rows="2" placeholder="Optional blessing, transfer note, or funeral order of service"></textarea>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin-top:14px">
        <button type="button" class="btn btn-primary btn-sm" data-doc-type="baptism">Baptism Certificate</button>
        <button type="button" class="btn btn-primary btn-sm" data-doc-type="dedication">Child Dedication</button>
        <button type="button" class="btn btn-soft btn-sm" data-doc-type="membership">Membership / Transfer</button>
        <button type="button" class="btn btn-soft btn-sm" data-doc-type="appreciation">Volunteer Appreciation</button>
        <button type="button" class="btn btn-soft btn-sm" data-doc-type="funeral">Funeral Program A4</button>
        <button type="button" class="btn btn-soft btn-sm" data-doc-type="guides">Pre-Marital &amp; Family Guides</button>
      </div>
    </div>

    <div class="card">
      <h2>Offline Ministry Resource Library</h2>
      <p class="hint">Share your church's built-in classic &amp; custom Hymns, 8 Sunday School Lessons, 8-Week New Believer Course, and 21-Day Fasting Guide with members (includes A+ Large Print &amp; A4 Print).</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <a class="btn btn-green btn-sm" style="width:auto" href="/c/${t(e.slug)}/resources" target="_blank" rel="noopener">Open Hymns &amp; Lessons Hub \u2197</a>
        <a class="btn btn-soft btn-sm" style="width:auto" href="/partners" target="_blank" rel="noopener">Church Council Partner Portal \u2197</a>
      </div>
    </div>

    ${T?"":`<div class="card">
      <h2>1-Click Full Church Data Ownership Backup</h2>
      <p class="hint">Your church owns 100% of its data forever. Download a complete JSON backup of your website, notices, sermons, prayer candles, members, ledger, welfare drives, cells, roster, and hymns anytime.</p>
      <button type="button" id="export-backup-btn" class="btn btn-primary">Download Complete Church Backup (.json)</button>
    </div>`}
  </section>

  <!-- PANEL: TREASURY, WELFARE & ASSETS (Sprint B) -->
  <section id="panel-treasury" class="panel">
    ${T?"":`<div class="card">
      <h2>Simple Treasurer Ledger (Pastor-Only)</h2>
      <p class="hint">Record Sunday offerings, tithes, and church expenses in seconds. Print an A4 transparent monthly financial summary for your elders and congregation.</p>
      <div id="ledger-summary" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px">
        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:10px"><div style="font-size:11px;color:#166534;font-weight:700">INCOME</div><div id="led-in" style="font-size:16px;font-weight:800;color:#14532d">0</div></div>
        <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:10px"><div style="font-size:11px;color:#991b1b;font-weight:700">EXPENSES</div><div id="led-out" style="font-size:16px;font-weight:800;color:#7f1d1d">0</div></div>
        <div style="background:#faf9f6;border:1px solid #e7e5e0;border-radius:10px;padding:10px"><div style="font-size:11px;color:#57534e;font-weight:700">BALANCE</div><div id="led-bal" style="font-size:16px;font-weight:800;color:#1c1917">0</div></div>
      </div>
      <form id="os-ledger-form">
        <div class="row2">
          <div>
            <label class="lbl" for="led-type">Type</label>
            <select id="led-type"><option value="income">Income (Offering / Tithe)</option><option value="expense">Expense (Bill / Support)</option></select>
          </div>
          <div>
            <label class="lbl" for="led-amount">Amount (${t(e.currency_code||"KES")})</label>
            <input id="led-amount" type="number" min="1" required placeholder="e.g. 15000">
          </div>
        </div>
        <div class="row2">
          <div>
            <label class="lbl" for="led-cat">Category</label>
            <input id="led-cat" type="text" value="Sunday Offering" placeholder="Offering, Tithe, Rent, Welfare...">
          </div>
          <div>
            <label class="lbl" for="led-chan">Channel</label>
            <select id="led-chan"><option value="Cash">Cash</option><option value="Mobile Money">Mobile Money</option><option value="Bank">Bank Transfer</option></select>
          </div>
        </div>
        <div class="row2">
          <div>
            <label class="lbl" for="led-date">Date</label>
            <input id="led-date" type="date">
          </div>
          <div>
            <label class="lbl" for="led-note">Short Note</label>
            <input id="led-note" type="text" placeholder="e.g. 1st & 2nd service combined">
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
          <button type="submit" class="btn btn-primary btn-sm" style="width:auto">Add Ledger Entry</button>
          <a class="btn btn-soft btn-sm" style="width:auto" href="/manage/${t(e.slug)}/doc/treasury-report" target="_blank" rel="noopener">Print A4 Monthly Financial Report \u2197</a>
        </div>
      </form>
      <div id="os-ledger-list" style="margin-top:12px"></div>
    </div>`}

    <div class="card">
      <h2>Community Welfare &amp; Harambee Drives</h2>
      <p class="hint">Track active church compassion drives (school fees, hospital bills, widow support, roof repairs) transparently.</p>
      <form id="os-welfare-form">
        <div class="row2">
          <div>
            <label class="lbl" for="wel-title">Drive Title</label>
            <input id="wel-title" type="text" required placeholder="e.g. Youth School Fees Fund">
          </div>
          <div>
            <label class="lbl" for="wel-cat">Category</label>
            <select id="wel-cat"><option value="School Fees">School Fees</option><option value="Medical & Hospital">Medical &amp; Hospital</option><option value="Building & Roof">Building &amp; Roof</option><option value="Widows & Orphans">Widows &amp; Orphans</option><option value="Community Welfare">Community Welfare</option></select>
          </div>
        </div>
        <div class="row2">
          <div>
            <label class="lbl" for="wel-raised">Raised So Far</label>
            <input id="wel-raised" type="number" min="0" value="0">
          </div>
          <div>
            <label class="lbl" for="wel-goal">Goal Amount</label>
            <input id="wel-goal" type="number" min="0" placeholder="e.g. 50000">
          </div>
        </div>
        <label class="lbl" for="wel-note">Note</label>
        <input id="wel-note" type="text" placeholder="e.g. Supporting 4 families this term">
        <button type="submit" class="btn btn-primary btn-sm" style="margin-top:12px;width:auto">Add Welfare Drive</button>
      </form>
      <div id="os-welfare-list" style="margin-top:12px"></div>
    </div>

    ${T?"":`<div class="card">
      <h2>Voluntary Pledge Tracker (Pastor-Only)</h2>
      <p class="hint">Keep private track of voluntary building or harvest pledges with polite 1-tap WhatsApp thank-you notes.</p>
      <form id="os-pledges-form">
        <div class="row2">
          <div>
            <label class="lbl" for="pl-name">Member Name</label>
            <input id="pl-name" type="text" required placeholder="e.g. Elder James Osei">
          </div>
          <div>
            <label class="lbl" for="pl-phone">WhatsApp / Phone</label>
            <input id="pl-phone" type="tel" placeholder="+233...">
          </div>
        </div>
        <div class="row2">
          <div>
            <label class="lbl" for="pl-purpose">Purpose</label>
            <input id="pl-purpose" type="text" value="Building Fund" placeholder="Building Fund, Choir Uniforms...">
          </div>
          <div>
            <label class="lbl" for="pl-pledged">Pledged / Paid</label>
            <div style="display:flex;gap:6px">
              <input id="pl-pledged" type="number" min="0" placeholder="Pledged">
              <input id="pl-paid" type="number" min="0" placeholder="Paid">
            </div>
          </div>
        </div>
        <button type="submit" class="btn btn-primary btn-sm" style="margin-top:12px;width:auto">Save Pledge</button>
      </form>
      <div id="os-pledges-list" style="margin-top:12px"></div>
    </div>`}

    <div class="card">
      <h2>Church Equipment &amp; Asset Inventory</h2>
      <p class="hint">Track microphones, speakers, chairs, keyboards, tents, and who is currently keeping each item.</p>
      <form id="os-assets-form">
        <div class="row2">
          <div>
            <label class="lbl" for="as-name">Equipment / Asset</label>
            <input id="as-name" type="text" required placeholder="e.g. Yamaha Keyboard / Wireless Mic">
          </div>
          <div>
            <label class="lbl" for="as-qty">Quantity</label>
            <input id="as-qty" type="number" min="1" value="1">
          </div>
        </div>
        <div class="row2">
          <div>
            <label class="lbl" for="as-cond">Condition</label>
            <select id="as-cond"><option value="Good">Good</option><option value="Needs Repair">Needs Repair</option><option value="New">New</option></select>
          </div>
          <div>
            <label class="lbl" for="as-cust">Custodian / Room</label>
            <input id="as-cust" type="text" placeholder="e.g. Deacon Peter / Media Desk">
          </div>
        </div>
        <button type="submit" class="btn btn-soft btn-sm" style="margin-top:12px;width:auto">Add Equipment Item</button>
      </form>
      <div id="os-assets-list" style="margin-top:12px"></div>
    </div>
  </section>

  <!-- PANEL: MEMBERS, CELLS, ATTENDANCE, ROSTER & SERMON PREP (Sprints C & D) -->
  <section id="panel-os" class="panel">
    <div class="card">
      <h2>15-Second Sunday Attendance Counter</h2>
      <p class="hint">Log weekly attendance right after service to see your church's growth over time.</p>
      <form id="os-attendance-form">
        <div class="row2">
          <div><label class="lbl" for="at-date">Service Date</label><input id="at-date" type="date"></div>
          <div><label class="lbl" for="at-adults">Adults</label><input id="at-adults" type="number" min="0" value="0"></div>
        </div>
        <div class="row2">
          <div><label class="lbl" for="at-youth">Youth</label><input id="at-youth" type="number" min="0" value="0"></div>
          <div><label class="lbl" for="at-children">Children</label><input id="at-children" type="number" min="0" value="0"></div>
        </div>
        <label class="lbl" for="at-visitors">First-Time Visitors</label>
        <input id="at-visitors" type="number" min="0" value="0">
        <button type="submit" class="btn btn-primary btn-sm" style="margin-top:12px;width:auto">Save Sunday Headcount</button>
      </form>
      <div id="os-attendance-list" style="margin-top:12px"></div>
    </div>

    ${T?"":`<div class="card">
      <h2>Private Member &amp; Birthday Register (Pastor-Only)</h2>
      <p class="hint">Keep families, cell groups, birthdays, and anniversaries close at hand with 1-tap WhatsApp blessings.</p>
      <form id="os-members-form">
        <div class="row2">
          <div><label class="lbl" for="mb-name">Full Name</label><input id="mb-name" type="text" required placeholder="e.g. Sister Abena Boateng"></div>
          <div><label class="lbl" for="mb-phone">Phone / WhatsApp</label><input id="mb-phone" type="tel" placeholder="+233..."></div>
        </div>
        <div class="row2">
          <div><label class="lbl" for="mb-house">Household / Family</label><input id="mb-house" type="text" placeholder="e.g. Boateng Family"></div>
          <div><label class="lbl" for="mb-cell">Home Cell Group</label><input id="mb-cell" type="text" placeholder="e.g. East Legon Cell"></div>
        </div>
        <div class="row2">
          <div><label class="lbl" for="mb-bday">Birthday (MM-DD)</label><input id="mb-bday" type="text" placeholder="e.g. 04-18"></div>
          <div><label class="lbl" for="mb-anniv">Anniversary (MM-DD)</label><input id="mb-anniv" type="text" placeholder="e.g. 11-05"></div>
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-size:13px;margin-top:10px;cursor:pointer">
          <input id="mb-bap" type="checkbox" style="width:18px;height:18px"> Baptized Member
        </label>
        <button type="submit" class="btn btn-primary btn-sm" style="margin-top:10px;width:auto">Add Member</button>
      </form>
      <div id="os-members-list" style="margin-top:12px"></div>
    </div>`}

    <div class="card">
      <h2>Home Cell Groups &amp; Neighbourhood Fellowships</h2>
      <form id="os-cells-form">
        <div class="row2">
          <div><label class="lbl" for="cl-name">Cell Group Name</label><input id="cl-name" type="text" required placeholder="e.g. Victory Home Cell"></div>
          <div><label class="lbl" for="cl-hood">Neighbourhood</label><input id="cl-hood" type="text" placeholder="e.g. Madina / Westlands"></div>
        </div>
        <div class="row2">
          <div><label class="lbl" for="cl-leader">Leader Name</label><input id="cl-leader" type="text" placeholder="e.g. Deaconess Grace"></div>
          <div><label class="lbl" for="cl-phone">Leader Phone</label><input id="cl-phone" type="tel" placeholder="+233..."></div>
        </div>
        <label class="lbl" for="cl-day">Meeting Day &amp; Time</label>
        <input id="cl-day" type="text" value="Wednesday \xB7 6:00 PM">
        <button type="submit" class="btn btn-soft btn-sm" style="margin-top:12px;width:auto">Add Home Cell</button>
      </form>
      <div id="os-cells-list" style="margin-top:12px"></div>
    </div>

    <div class="card">
      <h2>Sunday Duty Roster</h2>
      <p class="hint">Assign Ushers, Choir, Media, Sunday School, and Intercessors \u2014 then send 1-tap WhatsApp reminders.</p>
      <form id="os-roster-form">
        <div class="row2">
          <div><label class="lbl" for="ro-date">Sunday / Event</label><input id="ro-date" type="text" value="This Sunday"></div>
          <div><label class="lbl" for="ro-role">Ministry Role</label><input id="ro-role" type="text" required placeholder="Usher, Worship, Sound, Sunday School..."></div>
        </div>
        <div class="row2">
          <div><label class="lbl" for="ro-person">Volunteer Name</label><input id="ro-person" type="text" required placeholder="e.g. Brother Kwame"></div>
          <div><label class="lbl" for="ro-phone">WhatsApp / Phone</label><input id="ro-phone" type="tel" placeholder="+233..."></div>
        </div>
        <button type="submit" class="btn btn-soft btn-sm" style="margin-top:12px;width:auto">Assign Duty</button>
      </form>
      <div id="os-roster-list" style="margin-top:12px"></div>
    </div>

    <div class="card">
      <h2>3-Point Sermon Prep Notebook (Blackout-Safe Autosave)</h2>
      <p class="hint">Draft your Sunday sermon outline offline on your phone \u2014 automatically saved locally even if power or internet drops.</p>
      <form id="os-sermon-drafts-form">
        <div class="row2">
          <div><label class="lbl" for="sd-title">Sermon Title</label><input id="sd-title" type="text" required placeholder="e.g. Walking in Peace Through the Storm"></div>
          <div><label class="lbl" for="sd-scripture">Main Scripture</label><input id="sd-scripture" type="text" placeholder="e.g. Mark 4:35-41"></div>
        </div>
        <label class="lbl" for="sd-p1">Point 1</label><input id="sd-p1" type="text" placeholder="First key truth...">
        <label class="lbl" for="sd-p2">Point 2</label><input id="sd-p2" type="text" placeholder="Second key truth...">
        <label class="lbl" for="sd-p3">Point 3</label><input id="sd-p3" type="text" placeholder="Third key truth...">
        <label class="lbl" for="sd-prayer">Altar Call / Prayer Focus</label><input id="sd-prayer" type="text" placeholder="Closing prayer point...">
        <button type="submit" class="btn btn-primary btn-sm" style="margin-top:12px;width:auto">Save Sermon Outline</button>
      </form>
      <div id="os-sermon-drafts-list" style="margin-top:12px"></div>
    </div>

    <div class="card">
      <h2>Custom Worship Hymns &amp; Local Choruses</h2>
      <p class="hint">Add songs in English, Swahili, Twi, Luganda, Chichewa, or Shona \u2014 they appear immediately in your church's offline Hymns Hub.</p>
      <form id="os-hymns-form">
        <div class="row2">
          <div><label class="lbl" for="hy-title">Song / Hymn Title</label><input id="hy-title" type="text" required placeholder="e.g. Yesu Ni Bwana"></div>
          <div><label class="lbl" for="hy-lang">Language</label><input id="hy-lang" type="text" value="English" placeholder="English, Swahili, Twi..."></div>
        </div>
        <label class="lbl" for="hy-lyrics">Lyrics / Verses</label>
        <textarea id="hy-lyrics" rows="3" required placeholder="Paste chorus and verses..."></textarea>
        <button type="submit" class="btn btn-soft btn-sm" style="margin-top:12px;width:auto">Publish to Church Hymns Hub</button>
      </form>
      <div id="os-hymns-list" style="margin-top:12px"></div>
    </div>

    <div class="card">
      <h2>Inter-Church Equipment Sharing (${t(e.country)})</h2>
      <p class="hint">List sound systems, tents, chairs, or generators your church can lend to neighbouring fellowships in ${t(e.country)}.</p>
      <form id="os-resource-shares-form">
        <div class="row2">
          <div><label class="lbl" for="rs-item">Item Available</label><input id="rs-item" type="text" required placeholder="e.g. 100-seater Canopy Tent / Portable PA"></div>
          <div><label class="lbl" for="rs-avail">Availability</label><input id="rs-avail" type="text" value="Available weekdays &amp; Saturdays"></div>
        </div>
        <label class="lbl" for="rs-phone">Contact Phone</label>
        <input id="rs-phone" type="tel" value="${t(e.phone||"")}" placeholder="+233...">
        <button type="submit" class="btn btn-soft btn-sm" style="margin-top:12px;width:auto">Share with Fellow Churches</button>
      </form>
      <div id="os-resource-shares-list" style="margin-top:12px"></div>
    </div>
  </section>
</div>

<div id="toast" class="toast"></div>

<script>
const STATE = ${B};
let pastorPin = sessionStorage.getItem('openchurch_pin_' + STATE.church.slug) || '';
let magicKey = STATE.magicKey || '';
let helperKey = STATE.helperKey || '';

const $ = (id) => document.getElementById(id);
function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.style.display = 'none'; }, 2800);
}

async function api(path, opts = {}) {
  const authHeaders = {};
  if (pastorPin) authHeaders['X-Pastor-Pin'] = pastorPin;
  if (magicKey) authHeaders['X-Pastor-Key'] = magicKey;
  if (helperKey) authHeaders['X-Helper-Key'] = helperKey;
  const headers = Object.assign(authHeaders, opts.headers || {});
  const res = await fetch(path, Object.assign({}, opts, { headers }));
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || ('Request failed (' + res.status + ')'));
  return data;
}

// ---- PIN / Magic Link / Staff Helper Gate ----
async function unlockWithPin(pin) {
  pastorPin = pin;
  await api('/api/church/' + STATE.church.slug + '/verify-pin', { method: 'POST' });
  sessionStorage.setItem('openchurch_pin_' + STATE.church.slug, pin);
  $('pin-overlay').style.display = 'none';
}
if (!magicKey && !helperKey && pastorPin) {
  unlockWithPin(pastorPin).catch(() => { pastorPin = ''; });
}
$('pin-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('pin-err').style.display = 'none';
  try {
    await unlockWithPin($('pin-input').value.trim());
    toast('Pastor Studio unlocked!');
  } catch (err) {
    $('pin-err').textContent = 'Incorrect PIN. Please try again.';
    $('pin-err').style.display = 'block';
  }
});

// ---- Tabs ----
function refreshPreviewFrames() {
  const ts = Date.now();
  $('iframe-smart').src = '/c/' + STATE.church.slug + '?lite=0&_=' + ts;
  $('iframe-nokia').src = '/c/' + STATE.church.slug + '?lite=1&_=' + ts;
}
document.querySelectorAll('.tab').forEach(btn => {
  btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-panel');
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === btn));
    document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + id));
    if (id === 'preview') refreshPreviewFrames();
  });
});
const initialHash = (window.location.hash || '').replace('#', '').trim();
if (initialHash) {
  const hashBtn = document.querySelector('.tab[data-panel="' + initialHash + '"]');
  if (hashBtn) hashBtn.click();
}
$('refresh-preview-btn').addEventListener('click', refreshPreviewFrames);

function escapeAttr(s) {
  return String(s || '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
}

function renderStudio() {
  const c = STATE.church;
  $('hdr-status').textContent = c.status === 'live' ? 'LIVE' : 'DRAFT';
  $('hdr-status').className = 'badge ' + (c.status === 'live' ? 'badge-live' : '');
  $('approve-btn').textContent = c.status === 'live' ? 'Website is LIVE on Google' : '1-Tap Approve & Publish Website (Free)';
  $('approve-btn').className = 'btn ' + (c.status === 'live' ? 'btn-green' : 'btn-primary');

  $('f-greeting').value = c.local_greeting || '';
  $('f-welcome').value = c.welcome_text || '';
  $('f-announcement').value = c.announcement || '';
  $('f-directions').value = c.directions || '';
  $('f-phone').value = c.phone || '';
  $('f-whatsapp').value = c.whatsapp || '';
  $('f-mm-label').value = c.mobile_money_label || 'M-Pesa';
  $('f-currency').value = c.currency_code || 'KES';
  $('f-paybill').value = c.mpesa_paybill || '';
  $('f-account').value = c.mpesa_account || '';
  $('f-proj-title').value = c.project_title || '';
  $('f-proj-raised').value = c.project_raised ? String(c.project_raised) : '';
  $('f-proj-goal').value = c.project_goal ? String(c.project_goal) : '';
  $('f-proj-note').value = c.project_note || '';
  $('f-livestream').value = c.livestream_url || '';
  $('f-accent').value = c.accent_color || '';
  if ($('f-season')) $('f-season').value = c.church_season || 'normal';
  if ($('helper-link-box') && c.helper_token) {
    $('helper-link-box').textContent = STATE.origin + '/manage/' + c.slug + '?helper=' + c.helper_token;
  }
  $('f-hero-focus').value = c.hero_focus || 'center';
  $('f-google-review').value = c.google_review_url || '';
  $('f-verse-text').value = c.verse_text || '';
  $('f-verse-ref').value = c.verse_ref || '';
  $('wa-review-invite-btn').href = 'https://wa.me/?text=' + encodeURIComponent(STATE.reviewInviteText || '');
  $('audio-title').value = c.audio_title || '';
  $('audio-del-btn').style.display = c.has_audio ? 'inline-flex' : 'none';
  $('audio-status').textContent = c.has_audio ? 'Voice blessing is live on your website.' : 'No voice blessing uploaded yet.';

  if (/^#[0-9a-fA-F]{6}$/.test(c.accent_color || '')) $('f-accent-picker').value = c.accent_color;
  $('f-show-candles').checked = Boolean(c.show_candles);
  $('f-show-giving').checked = Boolean(c.show_giving);
  $('f-show-livestream').checked = Boolean(c.show_livestream);

  document.querySelectorAll('.tpl-card').forEach(el => {
    el.classList.toggle('selected', el.getAttribute('data-tpl') === c.template);
  });

  renderServicesEditor();
  renderMinistriesEditor();
  renderGallery();
  renderNotices();
  renderCandlesMod();
  renderMonthlySms();
  renderGrowPanels();
  renderCareChecklist();
}

function renderCareChecklist() {
  const el = $('care-checklist-items');
  if (!el || STATE.isHelperMode) return;
  const list = Array.isArray(STATE.careChecklist) ? STATE.careChecklist : [];
  if (!list.length) {
    el.innerHTML = '<p class="hint">No hospital or bereavement visits logged yet. Add a member above to track pastoral visits.</p>';
    return;
  }
  el.innerHTML = list.map(item => {
    const cleanPhone = String(item.member_phone || '').replace(/[^0-9+]/g, '');
    const waDigits = cleanPhone.replace(/[^0-9]/g, '');
    const waMsg = encodeURIComponent('Peace be with you ' + item.member_name + '. We are praying for you from ' + STATE.church.name + ' and checking in on how you are doing.');
    return '<div class="list-row" style="' + (item.visited ? 'opacity:.62;' : '') + '">' +
      '<div><strong>' + escapeAttr(item.member_name) + '</strong> <span style="font-size:11px;padding:2px 8px;border-radius:999px;background:#f3ede2;color:#78350f">' + escapeAttr(item.category) + '</span>' +
      (item.notes ? '<div style="font-size:12px;color:#57534e;margin-top:3px">' + escapeAttr(item.notes) + '</div>' : '') +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">' +
        (cleanPhone ? '<a class="btn btn-soft btn-sm" href="tel:' + cleanPhone + '">Call</a>' : '') +
        (waDigits ? '<a class="btn btn-green btn-sm" target="_blank" rel="noopener" href="https://wa.me/' + waDigits + '?text=' + waMsg + '">WhatsApp</a>' : '') +
        '<button type="button" class="btn btn-soft btn-sm" onclick="toggleCareVisit(\\'' + escapeAttr(item.id) + '\\')">' + (item.visited ? '\u2713 Visited' : 'Mark Visited') + '</button>' +
        '<button type="button" class="btn btn-danger btn-sm" onclick="deleteCareVisit(\\'' + escapeAttr(item.id) + '\\')">Remove</button>' +
      '</div></div></div>';
  }).join('');
}

window.toggleCareVisit = async function(id) {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/care-list/' + encodeURIComponent(id), { method: 'PATCH' });
    STATE.careChecklist = res.careChecklist;
    renderCareChecklist();
    toast('Care visit status updated');
  } catch (err) { toast(err.message); }
};

window.deleteCareVisit = async function(id) {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/care-list/' + encodeURIComponent(id), { method: 'DELETE' });
    STATE.careChecklist = res.careChecklist;
    renderCareChecklist();
    toast('Care visit removed');
  } catch (err) { toast(err.message); }
};

const careCheckForm = $('care-check-form');
if (careCheckForm) {
  careCheckForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await api('/api/church/' + STATE.church.slug + '/care-list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          member_name: $('cc-name').value.trim(),
          member_phone: $('cc-phone').value.trim(),
          category: $('cc-cat').value,
          notes: $('cc-notes').value.trim()
        })
      });
      STATE.careChecklist = res.careChecklist;
      careCheckForm.reset();
      renderCareChecklist();
      toast('Added to Hospital & Bereavement Care List');
    } catch (err) { toast(err.message); }
  });
}

if ($('copy-helper-btn')) {
  $('copy-helper-btn').addEventListener('click', () => {
    const txt = $('helper-link-box').textContent || '';
    if (navigator.clipboard && txt) navigator.clipboard.writeText(txt).then(() => toast('Staff App link copied!'));
  });
}

if ($('rotate-helper-btn')) {
  $('rotate-helper-btn').addEventListener('click', async () => {
    try {
      const res = await api('/api/church/' + STATE.church.slug + '/helper-token', { method: 'POST' });
      STATE.church.helper_token = res.helper_token;
      renderStudio();
      toast('Old Staff App link revoked & new link generated!');
    } catch (err) { toast(err.message); }
  });
}

if ($('send-ty-wa-btn')) {
  $('send-ty-wa-btn').addEventListener('click', () => {
    const name = ($('ty-name').value || 'Dear Friend').trim();
    const phone = ($('ty-phone').value || '').replace(/[^0-9]/g, '');
    const amt = ($('ty-amount').value || '').trim();
    const proj = ($('ty-project').value || STATE.church.project_title || 'our church ministry').trim();
    const msg = 'Dear ' + name + ', thank you so much for your generous gift' + (amt ? ' of ' + amt : '') + ' toward ' + proj + ' at ' + STATE.church.name + '. May the Lord bless you and your family abundantly! \u2014 ' + STATE.church.name + ', ' + STATE.church.city;
    const url = (phone ? 'https://wa.me/' + phone : 'https://wa.me/') + '?text=' + encodeURIComponent(msg);
    window.open(url, '_blank', 'noopener');
  });
}

function renderMinistriesEditor() {
  const box = $('ministries-editor');
  if (!box) return;
  const list = Array.isArray(STATE.church.ministries) ? STATE.church.ministries : [];
  box.innerHTML = list.map((m, idx) =>
    '<div class="ministry-row" style="border:1px solid #e7e5e0;border-radius:10px;padding:10px;margin-bottom:8px;background:#faf9f6">' +
      '<div class="row2">' +
        '<input class="min-name" type="text" value="' + escapeAttr(m.name) + '" placeholder="Ministry (e.g. Youth Fellowship)">' +
        '<input class="min-sched" type="text" value="' + escapeAttr(m.schedule) + '" placeholder="When (e.g. Saturday 3 PM)">' +
      '</div>' +
      '<div style="display:flex;gap:8px;margin-top:6px">' +
        '<input class="min-desc" type="text" value="' + escapeAttr(m.description) + '" placeholder="Short description">' +
        '<button type="button" class="btn btn-soft btn-sm" style="width:auto" onclick="removeMinistry(' + idx + ')">Remove</button>' +
      '</div>' +
    '</div>'
  ).join('');
}

function collectMinistriesFromDom() {
  const rows = document.querySelectorAll('#ministries-editor .ministry-row');
  return Array.from(rows).map(r => ({
    name: r.querySelector('.min-name').value.trim(),
    schedule: r.querySelector('.min-sched').value.trim(),
    description: r.querySelector('.min-desc').value.trim()
  })).filter(m => m.name);
}

window.removeMinistry = function(idx) {
  STATE.church.ministries = collectMinistriesFromDom();
  STATE.church.ministries.splice(idx, 1);
  renderMinistriesEditor();
};

const addMinBtn = $('add-ministry-btn');
if (addMinBtn) {
  addMinBtn.addEventListener('click', () => {
    STATE.church.ministries = collectMinistriesFromDom();
    STATE.church.ministries.push({ name: '', schedule: '', description: '' });
    renderMinistriesEditor();
  });
}

let deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});
const installBtn = $('install-app-btn');
if (installBtn) {
  installBtn.addEventListener('click', async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
    } else {
      toast('Tap your browser menu (\u22EE or Share) \u2192 "Add to Home Screen" to install your Pastor App.');
    }
  });
}

function renderMonthlySms() {
  const parts = STATE.monthlySmsParts && STATE.monthlySmsParts.length ? STATE.monthlySmsParts : [STATE.smsText];
  $('monthly-sms-list').innerHTML = parts.map((txt, idx) =>
    '<div class="sms-box" style="margin-bottom:8px">' +
      '<div style="font-size:11px;color:#57534e;margin-bottom:4px">SMS ' + (idx + 1) + ' (' + txt.length + '/160 chars)</div>' +
      escapeAttr(txt) +
    '</div>'
  ).join('');
}

function renderNotices() {
  const wrap = $('notices-list');
  if (!STATE.notices.length) {
    wrap.innerHTML = '<p class="hint">No monthly notices posted yet. Add your first notice above.</p>';
    return;
  }
  wrap.innerHTML = STATE.notices.map(n =>
    '<div class="list-row">' +
      '<div><strong>' + escapeAttr(n.title) + '</strong>' +
      (n.event_date ? ' <span style="font-size:11px;color:#9a3412">(' + escapeAttr(n.event_date) + ')</span>' : '') +
      (n.body ? '<div style="font-size:12px;color:#57534e;margin-top:2px">' + escapeAttr(n.body) + '</div>' : '') +
      '</div>' +
      '<button type="button" class="btn btn-danger btn-sm" onclick="deleteNotice(\\'' + n.id + '\\')">Delete</button>' +
    '</div>'
  ).join('');
}

function renderCandlesMod() {
  const wrap = $('candles-mod-list');
  if (!STATE.candles.length) {
    wrap.innerHTML = '<p class="hint">No prayer candles lit yet.</p>';
    return;
  }
  wrap.innerHTML = STATE.candles.map(c =>
    '<div class="list-row">' +
      '<div><strong>' + escapeAttr(c.first_name || 'Anonymous') + '</strong>' +
      (c.intention ? ' \u2014 ' + escapeAttr(c.intention) : '') +
      '<div style="font-size:11px;color:#57534e">Amen: ' + (c.amen_count || 0) + '</div></div>' +
      '<button type="button" class="btn btn-danger btn-sm" onclick="deleteCandle(\\'' + c.id + '\\')">Remove</button>' +
    '</div>'
  ).join('');
}

$('notice-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/notices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: $('n-title').value.trim(),
        event_date: $('n-date').value.trim(),
        month_label: $('n-month').value.trim(),
        body: $('n-body').value.trim()
      })
    });
    STATE.notices = res.notices;
    STATE.monthlySmsParts = res.monthlySmsParts;
    $('n-title').value = '';
    $('n-date').value = '';
    $('n-body').value = '';
    renderNotices();
    renderMonthlySms();
    toast('Monthly notice published!');
  } catch (err) { toast(err.message); }
});

window.deleteNotice = async function(id) {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/notices/' + encodeURIComponent(id), { method: 'DELETE' });
    STATE.notices = res.notices;
    STATE.monthlySmsParts = res.monthlySmsParts;
    renderNotices();
    renderMonthlySms();
    toast('Notice deleted');
  } catch (err) { toast(err.message); }
};

window.deleteCandle = async function(id) {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/candles/' + encodeURIComponent(id), { method: 'DELETE' });
    STATE.candles = res.candles;
    renderCandlesMod();
    toast('Prayer candle removed');
  } catch (err) { toast(err.message); }
};

function renderServicesEditor() {
  const wrap = $('services-editor');
  const list = STATE.church.services || [];
  wrap.innerHTML = list.map((s, idx) =>
    '<div class="svc-row">' +
      '<input type="text" data-svc-day="' + idx + '" value="' + escapeAttr(s.day) + '" placeholder="e.g. Sunday 1st Service">' +
      '<input type="text" data-svc-time="' + idx + '" value="' + escapeAttr(s.time) + '" placeholder="9:00 AM">' +
      '<button type="button" onclick="removeService(' + idx + ')">\xD7</button>' +
    '</div>'
  ).join('');
}

window.removeService = function(idx) {
  collectServicesFromDom();
  STATE.church.services.splice(idx, 1);
  renderServicesEditor();
};

function collectServicesFromDom() {
  const rows = document.querySelectorAll('.svc-row');
  const out = [];
  rows.forEach((row) => {
    const day = row.querySelector('[data-svc-day]').value.trim();
    const time = row.querySelector('[data-svc-time]').value.trim();
    if (day && time) out.push({ day, time });
  });
  STATE.church.services = out;
  return out;
}

$('add-service-btn').addEventListener('click', () => {
  collectServicesFromDom();
  STATE.church.services.push({ day: 'Sunday Service', time: '9:00 AM' });
  renderServicesEditor();
});

$('approve-btn').addEventListener('click', async () => {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/approve', { method: 'POST' });
    STATE.church.status = res.status;
    renderStudio();
    toast('Website is now LIVE on Google!');
  } catch (err) { toast(err.message); }
});

async function sendVoiceCommand(text) {
  if (!text.trim()) return;
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ voiceCommand: text.trim() })
    });
    Object.assign(STATE.church, res.church);
    STATE.smsText = res.smsText;
    $('voice-receipt').style.display = 'block';
    $('voice-receipt').textContent = 'Published live: ' + (res.summary || ['Updated']).join(' \xB7 ');
    renderStudio();
    toast('Voice update published!');
  } catch (err) { toast(err.message); }
}

// ---- Browser SpeechRecognition ----
const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;
let listening = false;
$('mic-btn').addEventListener('click', () => {
  if (!SpeechRec) {
    $('voice-status').textContent = 'Browser mic unavailable \u2014 use "Record Whisper AI Clip" right next to it!';
    toast('Use Record Whisper AI Clip for iPhone/all browsers!');
    return;
  }
  if (listening && rec) { rec.stop(); return; }
  rec = new SpeechRec();
  rec.lang = 'en-KE';
  rec.interimResults = false;
  rec.onstart = () => {
    listening = true;
    $('mic-btn').classList.add('listening');
    $('mic-btn').textContent = 'Listening... Tap to stop';
    $('voice-status').textContent = 'Listening (en-KE)...';
  };
  rec.onresult = (ev) => {
    const transcript = ev.results[0][0].transcript;
    $('voice-text-input').value = transcript;
    sendVoiceCommand(transcript);
  };
  rec.onerror = () => { $('voice-status').textContent = 'Mic error \u2014 try Record Whisper AI Clip instead.'; };
  rec.onend = () => {
    listening = false;
    $('mic-btn').classList.remove('listening');
    $('mic-btn').textContent = 'Live Mic Update';
    $('voice-status').textContent = 'Ready';
  };
  rec.start();
});

// ---- Cloudflare Workers AI Whisper Recorder (Works on iPhone Safari & All Accents) ----
let whisperRecorder = null;
let whisperChunks = [];
$('whisper-rec-btn').addEventListener('click', async () => {
  if (whisperRecorder && whisperRecorder.state === 'recording') {
    whisperRecorder.stop();
    return;
  }
  if (!navigator.mediaDevices || !window.MediaRecorder) {
    toast('Audio recording not supported on this browser.');
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    whisperChunks = [];
    whisperRecorder = new MediaRecorder(stream);
    whisperRecorder.ondataavailable = (e) => { if (e.data.size > 0) whisperChunks.push(e.data); };
    whisperRecorder.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      $('whisper-rec-btn').textContent = 'Record Whisper AI Clip';
      $('voice-status').textContent = 'Transcribing with Cloudflare Whisper AI...';
      try {
        const blob = new Blob(whisperChunks, { type: whisperRecorder.mimeType || 'audio/webm' });
        const form = new FormData();
        form.append('audio', blob, 'voice.webm');
        const res = await api('/api/church/' + STATE.church.slug + '/transcribe', { method: 'POST', body: form });
        if (res.text) {
          $('voice-text-input').value = res.text;
          await sendVoiceCommand(res.text);
        } else {
          toast('Could not hear speech clearly \u2014 please try again.');
        }
      } catch (err) { toast(err.message); }
      $('voice-status').textContent = 'Ready';
    };
    whisperRecorder.start();
    $('whisper-rec-btn').textContent = 'Stop & Transcribe';
    $('voice-status').textContent = 'Recording clip for Whisper AI... Tap Stop when done.';
  } catch (err) { toast('Microphone permission denied.'); }
});

// ---- Weekly Pastor Voice Encouragement Recorder ----
let audioRec = null;
let audioChunks = [];
$('audio-rec-btn').addEventListener('click', async () => {
  if (audioRec && audioRec.state === 'recording') {
    audioRec.stop();
    return;
  }
  if (!navigator.mediaDevices || !window.MediaRecorder) {
    toast('Audio recording not supported on this browser.');
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioChunks = [];
    audioRec = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
    audioRec.ondataavailable = (e) => { if (e.data.size > 0) audioChunks.push(e.data); };
    audioRec.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      $('audio-rec-btn').textContent = 'Record Voice Blessing';
      $('audio-status').textContent = 'Uploading voice blessing...';
      try {
        const blob = new Blob(audioChunks, { type: audioRec.mimeType || 'audio/webm' });
        const form = new FormData();
        form.append('audio', blob, 'blessing.webm');
        form.append('title', $('audio-title').value.trim() || 'Weekly Word from the Pastor');
        const res = await api('/api/church/' + STATE.church.slug + '/audio', { method: 'POST', body: form });
        STATE.church.has_audio = res.has_audio;
        STATE.church.audio_title = res.audio_title;
        renderStudio();
        toast('Weekly voice blessing is now live on your site!');
      } catch (err) { toast(err.message); }
    };
    audioRec.start();
    $('audio-rec-btn').textContent = 'Stop & Publish Blessing';
    $('audio-status').textContent = 'Recording blessing (keep under 60 seconds)...';
  } catch (err) { toast('Microphone permission denied.'); }
});

$('audio-del-btn').addEventListener('click', async () => {
  try {
    await api('/api/church/' + STATE.church.slug + '/audio', { method: 'DELETE' });
    STATE.church.has_audio = false;
    STATE.church.audio_title = '';
    renderStudio();
    toast('Voice blessing removed');
  } catch (err) { toast(err.message); }
});

$('voice-text-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = $('voice-text-input').value;
  $('voice-text-input').value = '';
  sendVoiceCommand(v);
});

document.querySelectorAll('.preset').forEach(btn => {
  btn.addEventListener('click', () => sendVoiceCommand(btn.getAttribute('data-cmd')));
});

// ---- Cover Framing Save ----
$('f-hero-focus').addEventListener('change', async () => {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hero_focus: $('f-hero-focus').value })
    });
    Object.assign(STATE.church, res.church);
    toast('Cover photo framing updated!');
  } catch (err) { toast(err.message); }
});

// ---- Client-Side Image Auto-Compression + Optional Clean White Edge Cutout for Logos ----
function removeWhiteEdgeBackground(ctx, w, h) {
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const isNearWhite = (i) => d[i] > 235 && d[i + 1] > 235 && d[i + 2] > 235;
  const visited = new Uint8Array(w * h);
  const queue = [];
  const pushIfWhite = (x, y) => {
    const idx = y * w + x;
    if (visited[idx]) return;
    if (isNearWhite(idx * 4)) {
      visited[idx] = 1;
      queue.push(idx);
    }
  };
  for (let x = 0; x < w; x++) { pushIfWhite(x, 0); pushIfWhite(x, h - 1); }
  for (let y = 0; y < h; y++) { pushIfWhite(0, y); pushIfWhite(w - 1, y); }
  while (queue.length) {
    const idx = queue.pop();
    d[idx * 4 + 3] = 0;
    const x = idx % w, y = (idx - x) / w;
    if (x > 0) pushIfWhite(x - 1, y);
    if (x < w - 1) pushIfWhite(x + 1, y);
    if (y > 0) pushIfWhite(x, y - 1);
    if (y < h - 1) pushIfWhite(x, y + 1);
  }
  ctx.putImageData(imgData, 0, 0);
}

async function compressAndUpload(file, role, caption) {
  if (!file) return;
  const origKB = Math.max(1, Math.round(file.size / 1024));
  const useCutout = role === 'logo' && $('logo-cutout-chk').checked;
  $('upload-status').style.display = 'block';
  $('upload-status').textContent = 'Compressing ' + origKB + ' KB photo on your phone...';

  const blob = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = role === 'logo' ? 360 : 1000;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        if (useCutout) removeWhiteEdgeBackground(ctx, canvas.width, canvas.height);
        const mime = useCutout ? 'image/png' : 'image/jpeg';
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Compression failed'))), mime, 0.76);
      };
      img.onerror = () => reject(new Error('Could not read image'));
      img.src = ev.target.result;
    };
    reader.onerror = () => reject(new Error('File read error'));
    reader.readAsDataURL(file);
  });

  const compKB = Math.max(1, Math.round(blob.size / 1024));
  const form = new FormData();
  form.append('file', blob, role + (useCutout ? '.png' : '.jpg'));
  form.append('role', role);
  form.append('caption', caption || '');
  form.append('size_kb', String(compKB));

  const res = await api('/api/church/' + STATE.church.slug + '/photos', { method: 'POST', body: form });
  STATE.photos = res.photos;
  if (role === 'hero') STATE.church.hero_photo_key = res.r2_key;
  if (role === 'logo') STATE.church.logo_photo_key = res.r2_key;

  $('upload-status').textContent = 'Uploaded! Compressed ' + origKB + ' KB \u2192 ' + compKB + ' KB' + (useCutout ? ' (clean cutout PNG)' : '') + '.';
  renderGallery();
  toast('Photo uploaded (' + compKB + ' KB)!');
}

$('upload-hero').addEventListener('change', (e) => {
  compressAndUpload(e.target.files[0], 'hero', 'Cover Photo').catch(err => toast(err.message));
  e.target.value = '';
});
$('upload-logo').addEventListener('change', (e) => {
  compressAndUpload(e.target.files[0], 'logo', 'Church Logo').catch(err => toast(err.message));
  e.target.value = '';
});
$('upload-gallery').addEventListener('change', (e) => {
  const cap = $('gallery-caption').value.trim();
  compressAndUpload(e.target.files[0], 'gallery', cap).then(() => { $('gallery-caption').value = ''; }).catch(err => toast(err.message));
  e.target.value = '';
});

function renderGallery() {
  const wrap = $('gallery-list');
  if (!STATE.photos.length) {
    wrap.innerHTML = '<p class="hint" style="grid-column:1/-1">No photos uploaded yet. Tap any button above to add real church photos.</p>';
    return;
  }
  wrap.innerHTML = STATE.photos.map(ph =>
    '<div class="g-item">' +
      '<img src="/media/' + encodeURIComponent(ph.r2_key) + '" alt="' + escapeAttr(ph.caption || ph.role) + '">' +
      '<div class="g-meta">' +
        '<div><strong>' + escapeAttr(ph.role.toUpperCase()) + '</strong> \xB7 ' + (ph.size_kb || 0) + 'KB</div>' +
        (ph.caption ? '<div>' + escapeAttr(ph.caption) + '</div>' : '') +
        '<div class="g-actions">' +
          '<button type="button" onclick="deletePhoto(\\'' + ph.id + '\\')">Delete</button>' +
        '</div>' +
      '</div>' +
    '</div>'
  ).join('');
}

window.deletePhoto = async function(id) {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/photos/' + encodeURIComponent(id), { method: 'DELETE' });
    STATE.photos = res.photos;
    renderGallery();
    toast('Photo deleted');
  } catch (err) { toast(err.message); }
};

$('save-details-btn').addEventListener('click', async () => {
  try {
    const services = collectServicesFromDom();
    const ministries = collectMinistriesFromDom();
    const res = await api('/api/church/' + STATE.church.slug + '/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        local_greeting: $('f-greeting').value.trim(),
        welcome_text: $('f-welcome').value.trim(),
        announcement: $('f-announcement').value.trim(),
        services,
        ministries,
        directions: $('f-directions').value.trim(),
        phone: $('f-phone').value.trim(),
        whatsapp: $('f-whatsapp').value.trim(),
        mobile_money_label: $('f-mm-label').value.trim() || 'M-Pesa',
        currency_code: ($('f-currency').value.trim() || 'KES').toUpperCase(),
        mpesa_paybill: $('f-paybill').value.trim(),
        mpesa_account: $('f-account').value.trim(),
        project_title: $('f-proj-title').value.trim(),
        project_raised: Number($('f-proj-raised').value || 0),
        project_goal: Number($('f-proj-goal').value || 0),
        project_note: $('f-proj-note').value.trim(),
        livestream_url: $('f-livestream').value.trim()
      })
    });
    Object.assign(STATE.church, res.church);
    STATE.smsText = res.smsText;
    renderStudio();
    toast('All church details saved!');
  } catch (err) { toast(err.message); }
});

document.querySelectorAll('.tpl-card').forEach(el => {
  el.addEventListener('click', () => {
    STATE.church.template = el.getAttribute('data-tpl');
    document.querySelectorAll('.tpl-card').forEach(x => x.classList.toggle('selected', x === el));
  });
});

$('f-accent-picker').addEventListener('input', (e) => {
  $('f-accent').value = e.target.value;
});

$('save-style-btn').addEventListener('click', async () => {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        template: STATE.church.template,
        accent_color: $('f-accent').value.trim(),
        church_season: $('f-season') ? $('f-season').value : 'normal',
        show_candles: $('f-show-candles').checked,
        show_giving: $('f-show-giving').checked,
        show_livestream: $('f-show-livestream').checked
      })
    });
    Object.assign(STATE.church, res.church);
    renderStudio();
    toast('Style & sections saved!');
  } catch (err) { toast(err.message); }
});

// ---- 1-Tap 1080x1080 WhatsApp Sunday Flyer PNG Generator ----
$('gen-flyer-btn').addEventListener('click', () => {
  const c = STATE.church;
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  const palettes = {
    'warm-community': ['#4a2315', '#9a3412', '#fbbf24'],
    'classic-sanctuary': ['#0f1d36', '#1e3a6d', '#e5c16c'],
    'modern-worship': ['#041f18', '#065f46', '#34d399']
  };
  const pal = palettes[c.template] || palettes['warm-community'];
  const g = ctx.createLinearGradient(0, 0, 1080, 1080);
  g.addColorStop(0, pal[1]);
  g.addColorStop(1, pal[0]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1080, 1080);

  // Architectural arch accent
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(540, 560, 420, Math.PI, 0, false);
  ctx.stroke();

  ctx.fillStyle = pal[2];
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText((c.local_greeting || 'JOIN US THIS SUNDAY').toUpperCase(), 540, 175);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText(c.name.slice(0, 32), 540, 275);

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '32px system-ui, sans-serif';
  ctx.fillText((c.area || (c.city + ', ' + c.country)).slice(0, 50), 540, 340);

  // Announcement box
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(100, 410, 880, 220);
  ctx.fillStyle = '#ffffff';
  ctx.font = '32px system-ui, sans-serif';
  const words = (c.announcement || 'Everyone is welcome to worship with us this Sunday!').split(' ');
  let line = '', y = 485;
  for (const w of words) {
    const test = line + w + ' ';
    if (ctx.measureText(test).width > 800) {
      ctx.fillText(line.trim(), 540, y);
      line = w + ' ';
      y += 48;
      if (y > 600) break;
    } else line = test;
  }
  if (line.trim() && y <= 610) ctx.fillText(line.trim(), 540, y);

  // Services
  ctx.fillStyle = pal[2];
  ctx.font = 'bold 34px system-ui, sans-serif';
  const svcText = (c.services && c.services.length)
    ? c.services.slice(0, 3).map(s => s.day + ': ' + s.time).join('  \xB7  ')
    : 'Everyone Welcome \xB7 Come As You Are';
  ctx.fillText(svcText.slice(0, 58), 540, 740);

  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = 'bold 30px monospace';
  if (c.phone) ctx.fillText('Call: ' + c.phone, 540, 830);
  ctx.font = '26px monospace';
  ctx.fillText((STATE.origin + '/c/' + c.slug).replace(/^https?:\\/\\//, ''), 540, 940);

  const a = document.createElement('a');
  a.download = c.slug + '-sunday-flyer.png';
  a.href = canvas.toDataURL('image/png');
  a.click();
  toast('WhatsApp Sunday Flyer PNG downloaded!');
});

$('copy-sms-btn').addEventListener('click', async () => {
  const parts = STATE.monthlySmsParts && STATE.monthlySmsParts.length ? STATE.monthlySmsParts : [STATE.smsText];
  try { await navigator.clipboard.writeText(parts.join('\\n\\n')); } catch (_) {}
  toast('Monthly SMS Broadcast copied!');
});

$('referral-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await fetch('/api/referrals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        referred_by_slug: STATE.church.slug,
        church_name: $('r-name').value.trim(),
        city: $('r-city').value.trim(),
        country: STATE.church.country,
        pastor_phone: $('r-phone').value.trim()
      })
    });
    $('r-name').value = '';
    $('r-phone').value = '';
    toast('Thank you! We will build a free website for that church too.');
  } catch (err) { toast('Could not save referral'); }
});

function renderGrowPanels() {
  const sWrap = $('sermons-list');
  const sermons = STATE.sermons || [];
  sWrap.innerHTML = sermons.length
    ? sermons.map(s =>
        '<div class="list-row">' +
          '<div><strong>' + escapeAttr(s.title) + '</strong>' +
          (s.preached_date ? ' <span style="font-size:11px;color:#9a3412">(' + escapeAttr(s.preached_date) + ')</span>' : '') +
          '<div style="font-size:12px;color:#57534e">' + escapeAttr([s.speaker, s.scripture].filter(Boolean).join(' \xB7 ')) + '</div>' +
          (s.summary ? '<div style="font-size:12px;margin-top:2px">' + escapeAttr(s.summary) + '</div>' : '') +
          '</div>' +
          '<button type="button" class="btn btn-danger btn-sm" onclick="deleteSermon(\\'' + s.id + '\\')">Delete</button>' +
        '</div>'
      ).join('')
    : '<p class="hint">No sermon notes posted yet.</p>';

  const vWrap = $('visits-list');
  const visits = STATE.visits || [];
  vWrap.innerHTML = visits.length
    ? visits.map(v =>
        '<div class="list-row">' +
          '<div><strong>' + escapeAttr(v.visitor_name) + '</strong> \xB7 ' + escapeAttr(v.visit_date) + ' (' + (v.party_size || 1) + ')' +
          (v.visitor_phone ? '<div style="font-size:12px;color:#15803d"><a href="tel:' + escapeAttr(v.visitor_phone) + '">' + escapeAttr(v.visitor_phone) + '</a></div>' : '') +
          '</div>' +
          '<button type="button" class="btn btn-soft btn-sm" onclick="deleteVisit(\\'' + v.id + '\\')">Done</button>' +
        '</div>'
      ).join('')
    : '<p class="hint">No upcoming visitor notes yet.</p>';

  const cWrap = $('care-list');
  const care = STATE.careMessages || [];
  cWrap.innerHTML = care.length
    ? care.map(m =>
        '<div class="list-row">' +
          '<div><strong>' + escapeAttr(m.sender_name) + '</strong> <span style="font-size:11px;color:#9a3412">[' + escapeAttr(m.topic) + ']</span>' +
          '<div style="font-size:12px;margin-top:3px">' + escapeAttr(m.message) + '</div>' +
          (m.sender_phone ? '<div style="font-size:12px;color:#15803d;margin-top:2px"><a href="tel:' + escapeAttr(m.sender_phone) + '">' + escapeAttr(m.sender_phone) + '</a></div>' : '') +
          '</div>' +
          '<button type="button" class="btn btn-soft btn-sm" onclick="deleteCare(\\'' + m.id + '\\')">Done</button>' +
        '</div>'
      ).join('')
    : '<p class="hint">No private pastor care messages yet.</p>';

  const tWrap = $('testimonies-mod-list');
  const tests = STATE.testimonies || [];
  tWrap.innerHTML = tests.length
    ? tests.map(t =>
        '<div class="list-row">' +
          '<div><strong>' + escapeAttr(t.author_name || 'Church Member') + '</strong> \u2014 ' + escapeAttr(t.body) +
          '<div style="font-size:11px;color:#57534e">Praise God: ' + (t.praise_count || 0) + '</div></div>' +
          '<button type="button" class="btn btn-danger btn-sm" onclick="deleteTestimony(\\'' + t.id + '\\')">Remove</button>' +
        '</div>'
      ).join('')
    : '<p class="hint">No testimonies shared yet.</p>';
}

$('save-grow-btn').addEventListener('click', async () => {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        google_review_url: $('f-google-review').value.trim(),
        verse_text: $('f-verse-text').value.trim(),
        verse_ref: $('f-verse-ref').value.trim()
      })
    });
    STATE.church = res.church;
    if (res.reviewInviteText) STATE.reviewInviteText = res.reviewInviteText;
    renderStudio();
    toast('Google Review link & Scripture saved!');
  } catch (err) { toast(err.message); }
});

$('copy-review-invite-btn').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(STATE.reviewInviteText || ''); } catch (_) {}
  toast('Google Review invite copied!');
});

$('sermon-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/sermons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: $('s-title').value.trim(),
        speaker: $('s-speaker').value.trim(),
        scripture: $('s-scripture').value.trim(),
        preached_date: $('s-date').value.trim(),
        media_url: $('s-media').value.trim(),
        summary: $('s-summary').value.trim()
      })
    });
    STATE.sermons = res.sermons;
    $('sermon-form').reset();
    renderGrowPanels();
    toast('Sermon notes published!');
  } catch (err) { toast(err.message); }
});

window.deleteSermon = async function(id) {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/sermons/' + encodeURIComponent(id), { method: 'DELETE' });
    STATE.sermons = res.sermons;
    renderGrowPanels();
    toast('Sermon deleted');
  } catch (err) { toast(err.message); }
};

window.deleteVisit = async function(id) {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/visits/' + encodeURIComponent(id), { method: 'DELETE' });
    STATE.visits = res.visits;
    renderGrowPanels();
    toast('Visitor marked welcomed');
  } catch (err) { toast(err.message); }
};

window.deleteCare = async function(id) {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/care/' + encodeURIComponent(id), { method: 'DELETE' });
    STATE.careMessages = res.careMessages;
    renderGrowPanels();
    toast('Care message archived');
  } catch (err) { toast(err.message); }
};

window.deleteTestimony = async function(id) {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/testimonies/' + encodeURIComponent(id), { method: 'DELETE' });
    STATE.testimonies = res.testimonies;
    renderGrowPanels();
    toast('Testimony removed');
  } catch (err) { toast(err.message); }
};

renderStudio();

// SonH\xF8j-Style Living Voice Orb for Pastors
(function mountPastorVoiceOrb() {
  const fab = document.createElement('button');
  fab.id = 'ocOrbFab';
  fab.type = 'button';
  fab.className = 'oc-orb-fab';
  fab.setAttribute('aria-label', 'Open Pastor Living Voice Orb');
  fab.innerHTML = '<svg width="26" height="26" viewBox="0 0 32 32" fill="none"><path d="M16 5v22M9 12h14" stroke="#d4a853" stroke-width="2.8" stroke-linecap="round"/></svg>';

  const bg = document.createElement('div');
  bg.id = 'ocOrbBg';
  bg.className = 'oc-orb-bg';
  bg.setAttribute('role', 'dialog');
  bg.setAttribute('aria-modal', 'true');
  bg.innerHTML =
    '<div class="oc-orb-sheet">' +
      '<div class="oc-orb-kicker" id="ocOrbState">PASTOR LIVE VOICE ORB \xB7 READY</div>' +
      '<div class="oc-orb-stage" id="ocOrbStage" role="button" tabindex="0" aria-label="Tap to speak">' +
        '<div class="oc-orb-ring r1"></div>' +
        '<div class="oc-orb-ring r2"></div>' +
        '<div class="oc-orb-ring r3"></div>' +
        '<div class="oc-orb-core"><svg width="36" height="36" viewBox="0 0 32 32" fill="none"><path d="M16 5v22M9 12h14" stroke="#d4a853" stroke-width="2.6" stroke-linecap="round"/></svg></div>' +
      '</div>' +
      '<p class="oc-orb-reply" id="ocOrbReply">Tap the orb and speak to update service times, post a notice, or hear your church briefing.</p>' +
      '<div class="oc-orb-chips">' +
        '<button type="button" class="oc-orb-chip" data-orb-action="briefing">Church Briefing</button>' +
        '<button type="button" class="oc-orb-chip" data-orb-cmd="Next Sunday service is at 10:00 AM. Everyone welcome!">Sunday 10 AM</button>' +
        '<button type="button" class="oc-orb-chip" data-orb-tab="photos">Upload Photos</button>' +
        '<button type="button" class="oc-orb-chip" data-orb-tab="grow">5\u2605 Google Review</button>' +
      '</div>' +
      '<div class="oc-orb-actions">' +
        '<button type="button" class="oc-orb-primary" id="ocOrbSpeakBtn">Tap &amp; Speak</button>' +
        '<button type="button" class="oc-orb-close" id="ocOrbCloseBtn">Close</button>' +
      '</div>' +
    '</div>';

  document.body.appendChild(fab);
  document.body.appendChild(bg);

  const stage = document.getElementById('ocOrbStage');
  const stateEl = document.getElementById('ocOrbState');
  const replyEl = document.getElementById('ocOrbReply');
  const speakBtn = document.getElementById('ocOrbSpeakBtn');
  const closeBtn = document.getElementById('ocOrbCloseBtn');

  function setOrbMode(mode, label, reply) {
    stage.classList.remove('is-listening', 'is-thinking');
    if (mode === 'listening') stage.classList.add('is-listening');
    if (mode === 'thinking') stage.classList.add('is-thinking');
    if (label) stateEl.textContent = label;
    if (reply) replyEl.textContent = reply;
  }

  function runBriefing() {
    const candlesCount = (STATE.candles || []).length;
    const visitsCount = (STATE.visits || []).length;
    const careCount = (STATE.careMessages || []).length;
    const photosCount = (STATE.photos || []).length;
    const msg =
      STATE.church.name + ' is ' + (STATE.church.status === 'live' ? 'LIVE' : 'in Draft') + '. ' +
      candlesCount + ' prayer candle(s) lit, ' + visitsCount + ' planned Sunday visit(s), ' +
      careCount + ' private care message(s), and ' + photosCount + ' church photo(s) uploaded.';
    setOrbMode('idle', 'CHURCH BRIEFING \xB7 LIVE', msg);
  }

  async function publishOrbVoice(transcript) {
    setOrbMode('thinking', 'PUBLISHING TO SMARTPHONE & NOKIA...', '\u201C' + transcript + '\u201D');
    try {
      const res = await api('/api/church/' + STATE.church.slug + '/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ voiceCommand: transcript })
      });
      Object.assign(STATE.church, res.church);
      STATE.smsText = res.smsText;
      renderStudio();
      setOrbMode('idle', 'PUBLISHED LIVE', 'Updated! ' + (res.summary || []).join(' \xB7 '));
      toast('Website updated via Living Voice Orb!');
    } catch (err) {
      setOrbMode('idle', 'COULD NOT PUBLISH', err.message || 'Please unlock Pastor Studio first.');
    }
  }

  function startOrbListening() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setOrbMode('idle', 'USE WHISPER AI CLIP', 'Live mic is not supported in this browser \u2014 tap "Record Whisper AI Clip" in the Voice tab.');
      return;
    }
    const rec = new SR();
    rec.lang = 'en-KE';
    rec.interimResults = false;
    rec.onstart = () => setOrbMode('listening', 'LISTENING TO PASTOR...', 'Speak clearly: e.g. "Next Sunday service is at 10 AM, choir practice Saturday 4 PM"');
    rec.onresult = (e) => {
      const text = e.results[0] && e.results[0][0] ? e.results[0][0].transcript : '';
      if (text) publishOrbVoice(text);
    };
    rec.onerror = () => setOrbMode('idle', 'TRY AGAIN', 'Did not catch that. Tap the orb to speak again or choose a quick action below.');
    rec.start();
  }

  fab.addEventListener('click', () => {
    bg.classList.add('open');
    runBriefing();
  });
  closeBtn.addEventListener('click', () => bg.classList.remove('open'));
  bg.addEventListener('click', (e) => { if (e.target === bg) bg.classList.remove('open'); });
  stage.addEventListener('click', startOrbListening);
  speakBtn.addEventListener('click', startOrbListening);

  bg.querySelectorAll('.oc-orb-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const action = chip.getAttribute('data-orb-action');
      const cmd = chip.getAttribute('data-orb-cmd');
      const tab = chip.getAttribute('data-orb-tab');
      if (action === 'briefing') return runBriefing();
      if (cmd) return publishOrbVoice(cmd);
      if (tab) {
        bg.classList.remove('open');
        const btn = document.querySelector('.tab[data-panel="' + tab + '"]');
        if (btn) btn.click();
      }
    });
  });
})();

// ---- Full Church OS (Sprints A + B + C + D) + Blackout-Safe Offline Autosave ----
(function initChurchOs() {
  const slug = STATE.church.slug;
  const cur = STATE.church.currency_code || 'KES';
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // 1. Printable A4 Certificate & Document Launcher
  document.querySelectorAll('[data-doc-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-doc-type');
      const params = new URLSearchParams();
      const name = ($('doc-recipient') && $('doc-recipient').value || '').trim();
      const date = ($('doc-date') && $('doc-date').value || '').trim();
      const scripture = ($('doc-scripture') && $('doc-scripture').value || '').trim();
      const pastor = ($('doc-pastor') && $('doc-pastor').value || '').trim();
      const notes = ($('doc-notes') && $('doc-notes').value || '').trim();
      if (name) params.set('name', name);
      if (date) params.set('date', date);
      if (scripture) params.set('scripture', scripture);
      if (pastor) params.set('pastor', pastor);
      if (notes) params.set('notes', notes);
      const q = params.toString();
      window.open('/manage/' + encodeURIComponent(slug) + '/doc/' + encodeURIComponent(type) + (q ? '?' + q : ''), '_blank', 'noopener');
    });
  });

  // 2. 1-Click Full Church Data Ownership Backup (.json)
  const expBtn = $('export-backup-btn');
  if (expBtn) {
    expBtn.addEventListener('click', async () => {
      try {
        const authHeaders = {};
        if (pastorPin) authHeaders['X-Pastor-Pin'] = pastorPin;
        if (magicKey) authHeaders['X-Pastor-Key'] = magicKey;
        const res = await fetch('/api/church/' + encodeURIComponent(slug) + '/export', { headers: authHeaders });
        if (!res.ok) throw new Error('Could not export backup (unlock Pastor Studio first)');
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = slug + '-church-backup.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        toast('Full church JSON backup downloaded!');
      } catch (err) { toast(err.message || 'Backup failed'); }
    });
  }

  // 3. Blackout-Safe Offline Draft Autosave (localStorage)
  const draftFields = ['f-welcome', 'f-announcement', 'n-title', 'n-body', 'sd-title', 'sd-scripture', 'sd-p1', 'sd-p2', 'sd-p3', 'sd-prayer'];
  draftFields.forEach((fid) => {
    const el = $(fid);
    if (!el) return;
    const key = 'oc_draft_' + slug + '_' + fid;
    const saved = localStorage.getItem(key);
    if (saved && !el.value) el.value = saved;
    el.addEventListener('input', () => {
      try { localStorage.setItem(key, el.value); } catch (_) {}
    });
  });

  // 4. Generic OS module state + renderers
  const OS_CACHE = {};
  const delBtn = (mod, id) => '<button type="button" class="btn btn-danger btn-sm" data-os-mod="' + esc(mod) + '" data-os-del="' + esc(id) + '">Remove</button>';

  function renderOsModule(mod, items) {
    OS_CACHE[mod] = items || [];
    const list = OS_CACHE[mod];

    if (mod === 'ledger') {
      let inc = 0, exp = 0;
      list.forEach((r) => {
        const amt = Number(r.amount || 0);
        if (r.entry_type === 'expense') exp += amt; else inc += amt;
      });
      if ($('led-in')) $('led-in').textContent = cur + ' ' + inc.toLocaleString();
      if ($('led-out')) $('led-out').textContent = cur + ' ' + exp.toLocaleString();
      if ($('led-bal')) $('led-bal').textContent = cur + ' ' + (inc - exp).toLocaleString();
      const box = $('os-ledger-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) =>
        '<div class="list-row"><div><strong>' + esc(r.category) + '</strong> \xB7 <span style="font-weight:700;color:' + (r.entry_type === 'expense' ? '#991b1b' : '#166534') + '">' +
        (r.entry_type === 'expense' ? '-' : '+') + cur + ' ' + Number(r.amount || 0).toLocaleString() + '</span>' +
        '<div style="font-size:12px;color:#57534e">' + esc(r.entry_date) + ' \xB7 ' + esc(r.channel) + (r.note ? ' \xB7 ' + esc(r.note) : '') + '</div></div>' +
        delBtn('ledger', r.id) + '</div>'
      ).join('') : '<p class="hint">No ledger entries recorded yet.</p>';
      return;
    }

    if (mod === 'welfare') {
      const box = $('os-welfare-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) => {
        const pct = r.goal_amount > 0 ? Math.min(100, Math.round((r.raised_amount / r.goal_amount) * 100)) : 0;
        return '<div class="list-row"><div style="flex:1"><strong>' + esc(r.title) + '</strong> <span style="font-size:11px;color:#78350f;background:#f3ede2;padding:2px 7px;border-radius:999px">' + esc(r.category) + '</span>' +
          '<div style="font-size:12px;color:#57534e;margin-top:3px">' + cur + ' ' + Number(r.raised_amount || 0).toLocaleString() + ' / ' + Number(r.goal_amount || 0).toLocaleString() + ' (' + pct + '%)' + (r.note ? ' \xB7 ' + esc(r.note) : '') + '</div>' +
          '<div style="height:6px;background:#e7e5e0;border-radius:999px;overflow:hidden;margin-top:5px"><div style="height:100%;width:' + pct + '%;background:#b45309"></div></div></div>' +
          delBtn('welfare', r.id) + '</div>';
      }).join('') : '<p class="hint">No community welfare drives yet.</p>';
      return;
    }

    if (mod === 'pledges') {
      const box = $('os-pledges-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) => {
        const wa = String(r.member_phone || '').replace(/[^0-9]/g, '');
        const msg = encodeURIComponent('Peace be with you ' + r.member_name + '! Thank you for your faithful pledge toward ' + r.purpose + ' at ' + STATE.church.name + '. May God bless you abundantly.');
        return '<div class="list-row"><div><strong>' + esc(r.member_name) + '</strong> \xB7 ' + esc(r.purpose) +
          '<div style="font-size:12px;color:#57534e">Paid ' + cur + ' ' + Number(r.paid_amount || 0).toLocaleString() + ' of ' + cur + ' ' + Number(r.pledged_amount || 0).toLocaleString() + '</div>' +
          (wa ? '<div style="margin-top:5px"><a class="btn btn-green btn-sm" target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + msg + '">WhatsApp Thank-You</a></div>' : '') +
          '</div>' + delBtn('pledges', r.id) + '</div>';
      }).join('') : '<p class="hint">No voluntary pledges recorded yet.</p>';
      return;
    }

    if (mod === 'assets') {
      const box = $('os-assets-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) =>
        '<div class="list-row"><div><strong>' + esc(r.item_name) + '</strong> (\xD7' + (r.quantity || 1) + ') \xB7 ' + esc(r.condition) +
        (r.custodian ? '<div style="font-size:12px;color:#57534e">Custodian: ' + esc(r.custodian) + '</div>' : '') +
        '</div>' + delBtn('assets', r.id) + '</div>'
      ).join('') : '<p class="hint">No equipment listed yet.</p>';
      return;
    }

    if (mod === 'attendance') {
      const box = $('os-attendance-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) => {
        const tot = Number(r.adults || 0) + Number(r.youth || 0) + Number(r.children || 0);
        return '<div class="list-row"><div><strong>' + esc(r.service_date) + '</strong> \xB7 Total: <strong>' + tot + '</strong>' +
          '<div style="font-size:12px;color:#57534e">Adults ' + (r.adults || 0) + ' \xB7 Youth ' + (r.youth || 0) + ' \xB7 Children ' + (r.children || 0) + ' \xB7 Visitors ' + (r.visitors || 0) + '</div></div>' +
          delBtn('attendance', r.id) + '</div>';
      }).join('') : '<p class="hint">No Sunday headcounts logged yet.</p>';
      return;
    }

    if (mod === 'members') {
      const box = $('os-members-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) => {
        const wa = String(r.phone || '').replace(/[^0-9]/g, '');
        const msg = encodeURIComponent('Peace and blessings ' + r.full_name + '! Thinking of you and praying for you from ' + STATE.church.name + '.');
        return '<div class="list-row"><div><strong>' + esc(r.full_name) + '</strong>' + (r.baptized ? ' <span style="font-size:11px;color:#166534">\u2713 Baptized</span>' : '') +
          '<div style="font-size:12px;color:#57534e">' + [r.household, r.cell_group, r.birthday ? 'Bday ' + r.birthday : '', r.anniversary ? 'Anniv ' + r.anniversary : ''].filter(Boolean).map(esc).join(' \xB7 ') + '</div>' +
          (wa ? '<div style="margin-top:5px"><a class="btn btn-green btn-sm" target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + msg + '">WhatsApp Blessing</a></div>' : '') +
          '</div>' + delBtn('members', r.id) + '</div>';
      }).join('') : '<p class="hint">No members added yet.</p>';
      return;
    }

    if (mod === 'cells') {
      const box = $('os-cells-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) => {
        const wa = String(r.leader_phone || '').replace(/[^0-9]/g, '');
        return '<div class="list-row"><div><strong>' + esc(r.cell_name) + '</strong>' + (r.neighbourhood ? ' (' + esc(r.neighbourhood) + ')' : '') +
          '<div style="font-size:12px;color:#57534e">' + esc(r.meeting_day) + (r.leader_name ? ' \xB7 Leader: ' + esc(r.leader_name) : '') + '</div>' +
          (wa ? '<div style="margin-top:5px"><a class="btn btn-green btn-sm" target="_blank" rel="noopener" href="https://wa.me/' + wa + '">WhatsApp Leader</a></div>' : '') +
          '</div>' + delBtn('cells', r.id) + '</div>';
      }).join('') : '<p class="hint">No home cell groups yet.</p>';
      return;
    }

    if (mod === 'roster') {
      const box = $('os-roster-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) => {
        const wa = String(r.person_phone || '').replace(/[^0-9]/g, '');
        const msg = encodeURIComponent('Hi ' + r.person_name + ', gentle reminder that you are serving as ' + r.role_name + ' on ' + r.service_date + ' at ' + STATE.church.name + '. Thank you for serving!');
        return '<div class="list-row"><div><strong>' + esc(r.role_name) + '</strong> \u2014 ' + esc(r.person_name) +
          '<div style="font-size:12px;color:#57534e">' + esc(r.service_date) + '</div>' +
          (wa ? '<div style="margin-top:5px"><a class="btn btn-green btn-sm" target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + msg + '">Send Reminder</a></div>' : '') +
          '</div>' + delBtn('roster', r.id) + '</div>';
      }).join('') : '<p class="hint">No Sunday duties assigned yet.</p>';
      return;
    }

    if (mod === 'sermon-drafts') {
      const box = $('os-sermon-drafts-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) =>
        '<div class="list-row"><div><strong>' + esc(r.title) + '</strong>' + (r.scripture ? ' <span style="color:#9a3412">(' + esc(r.scripture) + ')</span>' : '') +
        '<div style="font-size:12px;color:#57534e;margin-top:3px">' + [r.point_1, r.point_2, r.point_3].filter(Boolean).map((p, i) => (i + 1) + '. ' + esc(p)).join('<br>') + '</div>' +
        (r.prayer_focus ? '<div style="font-size:12px;color:#78350f;margin-top:3px">Prayer: ' + esc(r.prayer_focus) + '</div>' : '') +
        '</div>' + delBtn('sermon-drafts', r.id) + '</div>'
      ).join('') : '<p class="hint">No saved sermon outlines yet.</p>';
      return;
    }

    if (mod === 'hymns') {
      const box = $('os-hymns-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) =>
        '<div class="list-row"><div><strong>' + esc(r.title) + '</strong> <span style="font-size:11px;color:#57534e">(' + esc(r.language) + ')</span>' +
        '<div style="font-size:12px;color:#57534e;white-space:pre-line;margin-top:3px">' + esc(String(r.lyrics || '').slice(0, 140)) + '</div></div>' +
        delBtn('hymns', r.id) + '</div>'
      ).join('') : '<p class="hint">No custom hymns added yet (classic hymns are already live on your Hymns Hub).</p>';
      return;
    }

    if (mod === 'resource-shares') {
      const box = $('os-resource-shares-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) =>
        '<div class="list-row"><div><strong>' + esc(r.item_label) + '</strong> \xB7 ' + esc(r.city) +
        '<div style="font-size:12px;color:#57534e">' + esc(r.availability) + (r.contact_phone ? ' \xB7 ' + esc(r.contact_phone) : '') + '</div></div>' +
        (r.church_slug === slug ? delBtn('resource-shares', r.id) : '') + '</div>'
      ).join('') : '<p class="hint">No shared equipment listed in ' + esc(STATE.church.country) + ' yet.</p>';
    }
  }

  async function loadOsGroup(panelId) {
    const mods = panelId === 'treasury'
      ? (STATE.isHelperMode ? ['welfare', 'assets'] : ['ledger', 'welfare', 'pledges', 'assets'])
      : panelId === 'os'
        ? (STATE.isHelperMode ? ['attendance', 'cells', 'roster', 'sermon-drafts', 'hymns', 'resource-shares'] : ['attendance', 'members', 'cells', 'roster', 'sermon-drafts', 'hymns', 'resource-shares'])
        : [];
    await Promise.all(mods.map(async (m) => {
      try {
        const res = await api('/api/church/' + encodeURIComponent(slug) + '/os/' + m);
        renderOsModule(m, res.items || []);
      } catch (_) {}
    }));
  }

  // Lazy-load OS modules when switching to Treasury or OS tabs
  document.querySelectorAll('.tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.getAttribute('data-panel');
      if (p === 'treasury' || p === 'os') loadOsGroup(p);
    });
  });

  // Delegated delete handler (zero nested quotes)
  document.addEventListener('click', async (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('[data-os-del]') : null;
    if (!btn) return;
    const mod = btn.getAttribute('data-os-mod');
    const id = btn.getAttribute('data-os-del');
    try {
      const res = await api('/api/church/' + encodeURIComponent(slug) + '/os/' + encodeURIComponent(mod) + '/' + encodeURIComponent(id), { method: 'DELETE' });
      renderOsModule(mod, res.items || []);
      toast('Removed');
    } catch (err) { toast(err.message || 'Could not remove'); }
  });

  function bindOsForm(formId, mod, getPayload, clearDraftIds) {
    const f = $(formId);
    if (!f) return;
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await api('/api/church/' + encodeURIComponent(slug) + '/os/' + mod, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(getPayload())
        });
        renderOsModule(mod, res.items || []);
        f.reset();
        (clearDraftIds || []).forEach((fid) => { try { localStorage.removeItem('oc_draft_' + slug + '_' + fid); } catch (_) {} });
        toast('Saved!');
      } catch (err) { toast(err.message || 'Could not save'); }
    });
  }

  bindOsForm('os-ledger-form', 'ledger', () => ({
    entry_type: $('led-type').value,
    amount: Number($('led-amount').value || 0),
    category: $('led-cat').value.trim(),
    channel: $('led-chan').value,
    entry_date: $('led-date').value || new Date().toISOString().slice(0, 10),
    note: $('led-note').value.trim()
  }));

  bindOsForm('os-welfare-form', 'welfare', () => ({
    title: $('wel-title').value.trim(),
    category: $('wel-cat').value,
    raised_amount: Number($('wel-raised').value || 0),
    goal_amount: Number($('wel-goal').value || 0),
    note: $('wel-note').value.trim()
  }));

  bindOsForm('os-pledges-form', 'pledges', () => ({
    member_name: $('pl-name').value.trim(),
    member_phone: $('pl-phone').value.trim(),
    purpose: $('pl-purpose').value.trim(),
    pledged_amount: Number($('pl-pledged').value || 0),
    paid_amount: Number($('pl-paid').value || 0)
  }));

  bindOsForm('os-assets-form', 'assets', () => ({
    item_name: $('as-name').value.trim(),
    quantity: Number($('as-qty').value || 1),
    condition: $('as-cond').value,
    custodian: $('as-cust').value.trim()
  }));

  bindOsForm('os-attendance-form', 'attendance', () => ({
    service_date: $('at-date').value || new Date().toISOString().slice(0, 10),
    adults: Number($('at-adults').value || 0),
    youth: Number($('at-youth').value || 0),
    children: Number($('at-children').value || 0),
    visitors: Number($('at-visitors').value || 0)
  }));

  bindOsForm('os-members-form', 'members', () => ({
    full_name: $('mb-name').value.trim(),
    phone: $('mb-phone').value.trim(),
    household: $('mb-house').value.trim(),
    cell_group: $('mb-cell').value.trim(),
    birthday: $('mb-bday').value.trim(),
    anniversary: $('mb-anniv').value.trim(),
    baptized: $('mb-bap').checked
  }));

  bindOsForm('os-cells-form', 'cells', () => ({
    cell_name: $('cl-name').value.trim(),
    neighbourhood: $('cl-hood').value.trim(),
    leader_name: $('cl-leader').value.trim(),
    leader_phone: $('cl-phone').value.trim(),
    meeting_day: $('cl-day').value.trim()
  }));

  bindOsForm('os-roster-form', 'roster', () => ({
    service_date: $('ro-date').value.trim(),
    role_name: $('ro-role').value.trim(),
    person_name: $('ro-person').value.trim(),
    person_phone: $('ro-phone').value.trim()
  }));

  bindOsForm('os-sermon-drafts-form', 'sermon-drafts', () => ({
    title: $('sd-title').value.trim(),
    scripture: $('sd-scripture').value.trim(),
    point_1: $('sd-p1').value.trim(),
    point_2: $('sd-p2').value.trim(),
    point_3: $('sd-p3').value.trim(),
    prayer_focus: $('sd-prayer').value.trim()
  }), ['sd-title', 'sd-scripture', 'sd-p1', 'sd-p2', 'sd-p3', 'sd-prayer']);

  bindOsForm('os-hymns-form', 'hymns', () => ({
    title: $('hy-title').value.trim(),
    language: $('hy-lang').value.trim(),
    lyrics: $('hy-lyrics').value.trim()
  }));

  bindOsForm('os-resource-shares-form', 'resource-shares', () => ({
    item_label: $('rs-item').value.trim(),
    availability: $('rs-avail').value.trim(),
    contact_phone: $('rs-phone').value.trim()
  }));
})();
<\/script>
</body>
</html>`}p(He,"renderPastorStudioHtml");function St(e,a){let r=`${a}/c/${e.slug}`,n=e.short_code>0?`${a}/${e.short_code}`:r,d=e.magic_token?`${a}/manage/${e.slug}?key=${encodeURIComponent(e.magic_token)}`:`${a}/manage/${e.slug}`;return[`Peace and blessings, Pastor of ${e.name}!`,"",`We noticed your church in ${e.city} did not have a website yet, so we built a fast, modern, 100% free website for your congregation \u2014 it works on both modern smartphones and old Nokia phones, includes a Monthly Village Noticeboard, and a Free Digital Prayer Candle Sanctuary.`,"","Your Church Website:",r,e.short_code>0?`Short Old Nokia Link: ${n}`:"","","Update photos, voice announcements & monthly notices from your phone (1-tap Pastor Studio):",d,`Backup 4-digit PIN: ${e.pastor_pin}`,"","This website is a 100% free gift \u2014 no catch, no ads, no subscription, ever. If it blesses your church and community, I only ask that you keep me and the people closest to me in your prayers."].filter((f,g,k)=>!(f===""&&k[g-1]==="")).join(`
`)}p(St,"buildWhatsAppHandoverText");function kt(e){return(e||"").replace(/[^\d]/g,"")}p(kt,"cleanWaPhone");function We(e){return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Claim a Free Church Website \u2014 OpenChurch Africa</title>
<style>
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,-apple-system,sans-serif;background:#f8f7f4;color:#1c1917;line-height:1.5}
.wrap{max-width:640px;margin:0 auto;padding:24px 16px 64px}
.top-back{display:inline-block;margin-bottom:14px;font-size:13px;font-weight:700;color:#b45309;text-decoration:none}
.hero{background:radial-gradient(120% 90% at 85% 0%,#1e3a6d 0%,#122241 55%,#091224 100%);color:#fff;border-radius:20px;padding:24px 22px;margin-bottom:18px}
.hero h1{margin:0 0 6px;font-size:25px;letter-spacing:-0.02em}
.hero p{margin:0;font-size:14px;color:rgba(255,255,255,.88)}
.card{background:#fff;border:1px solid #e5e2dc;border-radius:18px;padding:20px;box-shadow:0 6px 24px rgba(0,0,0,.04)}
label{display:block;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:#57534e;margin:14px 0 5px}
label:first-child{margin-top:0}
input,select,textarea{width:100%;padding:11px 12px;border:1px solid #d6d3cd;border-radius:11px;font:inherit;font-size:15px;background:#fff;color:#1c1917}
input:focus,select:focus,textarea:focus{outline:2px solid #b45309;border-color:#b45309}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media(max-width:520px){.grid2{grid-template-columns:1fr}}
.tpl-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:4px}
@media(max-width:520px){.tpl-grid{grid-template-columns:1fr}}
.tpl-opt{border:2px solid #e5e2dc;border-radius:12px;padding:10px;cursor:pointer;display:flex;flex-direction:column;gap:4px}
.tpl-opt input{width:auto;margin:0 6px 0 0}
.tpl-opt.active{border-color:#b45309;background:#fffbeb}
.tpl-title{font-size:13px;font-weight:800;display:flex;align-items:center}
.tpl-sub{font-size:11px;color:#57534e}
.btn-submit{margin-top:18px;width:100%;padding:14px;border:0;border-radius:12px;background:#b45309;color:#fff;font-weight:800;font-size:15px;cursor:pointer}
.btn-submit:disabled{opacity:.6}
.err{margin-top:12px;padding:10px 12px;border-radius:10px;background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;font-size:13px;display:none}
.done-card{display:none;background:#fff;border:2px solid #16a34a;border-radius:18px;padding:22px}
.done-card h2{margin:0 0 8px;color:#15803d;font-size:22px}
.link-box{background:#f8f7f4;border:1px solid #e5e2dc;border-radius:12px;padding:12px 14px;margin:10px 0;word-break:break-all;font-size:13px}
.link-box strong{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:#57534e;margin-bottom:3px}
.link-box a{color:#b45309;font-weight:800;text-decoration:none}
.btn-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.btn-a{flex:1;min-width:140px;text-align:center;padding:12px 14px;border-radius:11px;font-weight:800;font-size:14px;text-decoration:none}
.btn-primary{background:#1c1917;color:#fff}
.btn-accent{background:#b45309;color:#fff}
.hp{position:absolute;left:-9999px;opacity:0;height:0}
</style>
</head>
<body>
<main class="wrap">
  <a class="top-back" href="/">&larr; Back to OpenChurch Africa</a>
  <header class="hero">
    <h1>Claim Your Free Church Website</h1>
    <p>100% free forever, zero ads. Works on both modern smartphones and old Nokia phones, with your own Pastor Voice &amp; Photo Studio.</p>
  </header>

  <section class="card" id="claim-card">
    <form id="claim-form">
      <input class="hp" type="text" name="website_url" tabindex="-1" autocomplete="off">

      <label for="f-name">Church Name *</label>
      <input id="f-name" name="name" required maxlength="90" placeholder="e.g. Grace Community Church">

      <div class="grid2">
        <div>
          <label for="f-city">City / Town *</label>
          <input id="f-city" name="city" required maxlength="60" placeholder="e.g. Nakuru, Kisumu, Kumasi">
        </div>
        <div>
          <label for="f-country">Country *</label>
          <select id="f-country" name="country">
            <option value="Kenya">Kenya</option>
            <option value="Uganda">Uganda</option>
            <option value="Ghana">Ghana</option>
            <option value="Nigeria">Nigeria</option>
            <option value="South Africa">South Africa</option>
            <option value="Zambia">Zambia</option>
            <option value="Zimbabwe">Zimbabwe</option>
            <option value="Malawi">Malawi</option>
            <option value="Tanzania">Tanzania</option>
            <option value="Rwanda">Rwanda</option>
            <option value="Botswana">Botswana</option>
            <option value="Namibia">Namibia</option>
            <option value="Sierra Leone">Sierra Leone</option>
            <option value="Liberia">Liberia</option>
          </select>
        </div>
      </div>

      <div class="grid2">
        <div>
          <label for="f-area">Neighbourhood / Directions</label>
          <input id="f-area" name="area" maxlength="100" placeholder="e.g. Opposite Main Stage, Pipeline">
        </div>
        <div>
          <label for="f-denom">Denomination (Optional)</label>
          <input id="f-denom" name="denomination" maxlength="60" placeholder="e.g. Pentecostal, Anglican, Baptist">
        </div>
      </div>

      <div class="grid2">
        <div>
          <label for="f-phone">Church Phone / WhatsApp</label>
          <input id="f-phone" name="phone" maxlength="40" placeholder="e.g. +254 712 345 678">
        </div>
        <div>
          <label for="f-time">Sunday Service Time</label>
          <input id="f-time" name="sunday_time" maxlength="50" value="9:00 AM" placeholder="e.g. 9:00 AM">
        </div>
      </div>

      <label for="f-greeting">Local Welcome Greeting (Optional)</label>
      <input id="f-greeting" name="local_greeting" maxlength="40" list="greetings" placeholder="e.g. Karibu Sana, Akwaaba, Sawubona">
      <datalist id="greetings">
        <option value="Karibu Sana"></option>
        <option value="Akwaaba"></option>
        <option value="Sawubona"></option>
        <option value="Oli Otya"></option>
        <option value="Barka da Zuwa"></option>
        <option value="Welcome Home"></option>
      </datalist>

      <label>Choose Website Style</label>
      <div class="tpl-grid" id="tpl-grid">
        <label class="tpl-opt active">
          <span class="tpl-title"><input type="radio" name="template" value="warm-community" checked>Warm Community</span>
          <span class="tpl-sub">Terracotta &amp; cream, welcoming</span>
        </label>
        <label class="tpl-opt">
          <span class="tpl-title"><input type="radio" name="template" value="classic-sanctuary">Classic Sanctuary</span>
          <span class="tpl-sub">Royal navy &amp; gold, dignified</span>
        </label>
        <label class="tpl-opt">
          <span class="tpl-title"><input type="radio" name="template" value="modern-worship">Modern Worship</span>
          <span class="tpl-sub">Dark emerald &amp; amber, vibrant</span>
        </label>
      </div>

      <div class="err" id="err-box"></div>
      <button class="btn-submit" id="submit-btn" type="submit">Create My Free Church Website Now</button>
    </form>
  </section>

  <section class="done-card" id="done-card">
    <h2>Your Church Website Is Live!</h2>
    <p style="margin:0 0 12px;font-size:14px;color:#44403c">Save these links right now \u2014 especially your <strong>1-Tap Pastor Studio Magic Link</strong> and <strong>4-digit PIN</strong>.</p>
    <div class="link-box">
      <strong>Your Church Website (Smartphones &amp; Desktop)</strong>
      <a id="res-site" href="#" target="_blank"></a>
    </div>
    <div class="link-box">
      <strong>Short Old Nokia Keypad Link</strong>
      <a id="res-short" href="#" target="_blank"></a>
    </div>
    <div class="link-box">
      <strong>Private 1-Tap Pastor Studio (Voice &amp; Photo Updates)</strong>
      <a id="res-magic" href="#"></a>
      <div style="margin-top:4px;color:#57534e">Backup 4-digit PIN: <strong id="res-pin" style="display:inline;color:#1c1917;font-size:14px"></strong></div>
    </div>
    <div class="btn-row">
      <a class="btn-a btn-accent" id="btn-open-studio" href="#">Open Pastor Studio</a>
      <a class="btn-a btn-primary" id="btn-open-site" href="#" target="_blank">View Live Website</a>
    </div>
  </section>
</main>
<script>
(function(){
  var origin=${JSON.stringify(e)};
  document.querySelectorAll('#tpl-grid input[type="radio"]').forEach(function(r){
    r.addEventListener('change',function(){
      document.querySelectorAll('.tpl-opt').forEach(function(el){el.classList.remove('active');});
      if(r.parentElement&&r.parentElement.parentElement)r.parentElement.parentElement.classList.add('active');
    });
  });
  var f=document.getElementById('claim-form');
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var btn=document.getElementById('submit-btn');
    var err=document.getElementById('err-box');
    err.style.display='none';
    btn.disabled=true;btn.textContent='Creating your church website...';
    var data=Object.fromEntries(new FormData(f).entries());
    fetch('/api/claim',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
      .then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j};});})
      .then(function(res){
        if(!res.ok||!res.j.ok){
          err.textContent=(res.j&&res.j.error)||'Could not create website. Please check your details.';
          err.style.display='block';
          btn.disabled=false;btn.textContent='Create My Free Church Website Now';
          return;
        }
        var d=res.j;
        var siteUrl=origin+'/c/'+d.slug;
        var shortUrl=origin+'/'+d.short_code;
        var magicUrl=origin+'/manage/'+d.slug+'?key='+encodeURIComponent(d.magic_token);
        document.getElementById('res-site').textContent=siteUrl;
        document.getElementById('res-site').href=siteUrl;
        document.getElementById('res-short').textContent=shortUrl;
        document.getElementById('res-short').href=shortUrl+'?lite=1';
        document.getElementById('res-magic').textContent=magicUrl;
        document.getElementById('res-magic').href=magicUrl;
        document.getElementById('res-pin').textContent=d.pastor_pin;
        document.getElementById('btn-open-studio').href=magicUrl;
        document.getElementById('btn-open-site').href=siteUrl;
        document.getElementById('claim-card').style.display='none';
        document.getElementById('done-card').style.display='block';
      })
      .catch(function(){
        err.textContent='Network error. Please try again.';
        err.style.display='block';
        btn.disabled=false;btn.textContent='Create My Free Church Website Now';
      });
  });
})();
<\/script>
</body>
</html>`}p(We,"renderClaimPageHtml");function Te(e=""){return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Admin Login \u2014 OpenChurch Africa</title>
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,-apple-system,sans-serif;background:#0f172a;color:#f8fafc;padding:16px}
.box{width:100%;max-width:380px;background:#1e293b;border:1px solid #334155;border-radius:18px;padding:24px}
h1{margin:0 0 6px;font-size:20px}
p{margin:0 0 16px;font-size:13px;color:#94a3b8}
input{width:100%;padding:12px;border-radius:10px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:15px}
button{margin-top:12px;width:100%;padding:12px;border:0;border-radius:10px;background:#f59e0b;color:#0f172a;font-weight:800;font-size:14px;cursor:pointer}
.err{margin-bottom:12px;padding:9px 11px;border-radius:9px;background:#450a0a;color:#fecaca;font-size:13px}
</style>
</head>
<body>
<form class="box" method="GET" action="/admin">
  <h1>OpenChurch Give-Away CRM</h1>
  <p>Enter your Admin Key to manage outreach, referrals, and 1-tap WhatsApp handovers.</p>
  ${e?`<div class="err">${t(e)}</div>`:""}
  <input type="password" name="key" placeholder="Admin Key" required autofocus>
  <button type="submit">Open Give-Away CRM</button>
</form>
</body>
</html>`}p(Te,"renderAdminLoginHtml");function je(e,a,r,n){let d=e.filter(u=>(u.outreach_stage||"ready")==="ready").length,f=e.filter(u=>u.outreach_stage==="messaged").length,g=e.filter(u=>u.outreach_stage==="claimed"||u.outreach_stage==="live"||u.status==="live").length,k=e.map(u=>{let m=St(u,r),x=kt(u.whatsapp||u.phone),A=x?`https://wa.me/${x}?text=${encodeURIComponent(m)}`:`https://wa.me/?text=${encodeURIComponent(m)}`,b=`${r}/manage/${u.slug}?key=${encodeURIComponent(u.magic_token||"")}`,_=u.outreach_stage||"ready";return`
      <article class="row" data-city="${t(u.city.toLowerCase())}" data-stage="${t(_)}" data-search="${t(`${u.name} ${u.city} ${u.country} ${u.area} ${u.phone}`.toLowerCase())}">
        <div class="row-head">
          <div>
            <div class="row-title">
              <span class="sc">/${u.short_code||"-"}</span>
              <strong>${t(u.name)}</strong>
              <span class="badge st-${t(_)}">${t(_.toUpperCase())}</span>
            </div>
            <div class="meta">${t(u.city)}, ${t(u.country)} ${u.area?`&middot; ${t(u.area)}`:""} ${u.phone?`&middot; ${t(u.phone)}`:" &middot; <em>No phone yet</em>"}</div>
          </div>
          <div class="actions">
            <a class="btn btn-wa" href="${t(A)}" target="_blank" rel="noopener noreferrer">WhatsApp Handover</a>
            <button type="button" class="btn copy-btn" data-copy="${t(m)}">Copy Msg</button>
            <button type="button" class="btn copy-btn" data-copy="${t(b)}">Copy Magic</button>
            <a class="btn" href="/c/${t(u.slug)}" target="_blank">Site</a>
            <a class="btn" href="/${u.short_code||`c/${t(u.slug)}`}?lite=1" target="_blank">Nokia</a>
          </div>
        </div>
        <div class="crm-bar">
          <select class="stage-sel" data-slug="${t(u.slug)}">
            <option value="ready" ${_==="ready"?"selected":""}>Ready to Send</option>
            <option value="messaged" ${_==="messaged"?"selected":""}>WhatsApp Sent</option>
            <option value="claimed" ${_==="claimed"?"selected":""}>Pastor Claimed</option>
            <option value="live" ${_==="live"?"selected":""}>Live &amp; Active</option>
            <option value="declined" ${_==="declined"?"selected":""}>Declined / Hold</option>
          </select>
          <input class="note-in" data-slug="${t(u.slug)}" value="${t(u.outreach_notes||"")}" placeholder="Outreach notes (e.g. Spoke with Pastor John, loves template)...">
          <button type="button" class="btn btn-save save-stage-btn" data-slug="${t(u.slug)}">Save</button>
        </div>
      </article>`}).join(""),S=a.length>0?a.map(u=>`
          <div class="ref-card" id="ref-${t(u.id)}">
            <div>
              <strong>${t(u.church_name)}</strong>
              <div class="meta">${t(u.city)}, ${t(u.country)} &middot; Phone: ${t(u.pastor_phone)} ${u.referred_by_slug?`&middot; Referred by ${t(u.referred_by_slug)}`:""}</div>
              ${u.notes?`<div class="meta">${t(u.notes)}</div>`:""}
            </div>
            <button type="button" class="btn btn-wa convert-ref-btn" data-id="${t(u.id)}">Create Free Site Now</button>
          </div>`).join(""):'<p class="meta">No pending pastor referrals yet. Referrals submitted from Pastor Studios appear here.</p>';return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Give-Away CRM \u2014 OpenChurch Africa</title>
<style>
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;color:#0f172a;line-height:1.45}
.wrap{max-width:1100px;margin:0 auto;padding:22px 16px 64px}
.top{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px}
.top h1{margin:0;font-size:24px}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}
@media(max-width:720px){.kpis{grid-template-columns:repeat(2,1fr)}}
.kpi{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:14px}
.kpi small{display:block;font-size:11px;font-weight:700;text-transform:uppercase;color:#64748b}
.kpi strong{font-size:26px}
.panel{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:16px;margin-bottom:18px}
.panel h2{margin:0 0 10px;font-size:15px;text-transform:uppercase;letter-spacing:.05em;color:#475569}
.filters{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
.filters input,.filters select{padding:9px 12px;border:1px solid #cbd5e1;border-radius:10px;font:inherit;font-size:14px}
.row{border:1px solid #e2e8f0;border-radius:14px;padding:14px;margin-bottom:10px;background:#fff}
.row-head{display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px}
.row-title{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:15px}
.sc{font-family:monospace;font-weight:800;font-size:12px;padding:2px 7px;border-radius:6px;background:#0f172a;color:#fff}
.meta{font-size:12px;color:#64748b;margin-top:3px}
.badge{font-size:10px;font-weight:800;padding:2px 7px;border-radius:999px;background:#e2e8f0;color:#334155}
.st-ready{background:#fef3c7;color:#92400e}
.st-messaged{background:#dbeafe;color:#1e40af}
.st-claimed,.st-live{background:#dcfce7;color:#166534}
.st-declined{background:#fee2e2;color:#991b1b}
.actions{display:flex;flex-wrap:wrap;gap:6px}
.btn{padding:7px 11px;border-radius:9px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-weight:700;font-size:12px;text-decoration:none;cursor:pointer}
.btn-wa{background:#16a34a;color:#fff;border-color:#16a34a}
.btn-save{background:#0f172a;color:#fff;border-color:#0f172a}
.crm-bar{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
.crm-bar select{padding:7px 10px;border:1px solid #cbd5e1;border-radius:9px;font-size:13px}
.crm-bar input{flex:1;min-width:200px;padding:7px 10px;border:1px solid #cbd5e1;border-radius:9px;font-size:13px}
.ref-card{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 0;border-bottom:1px solid #f1f5f9}
.ref-card:last-child{border-bottom:0}
.toast{position:fixed;bottom:18px;right:18px;background:#0f172a;color:#fff;padding:10px 14px;border-radius:10px;font-size:13px;font-weight:700;display:none;z-index:99}
</style>
</head>
<body>
<div class="wrap">
  <div class="top">
    <div>
      <h1>OpenChurch Africa \u2014 Give-Away CRM</h1>
      <div class="meta">1-tap WhatsApp handovers include your private prayer note (never printed on public websites).</div>
    </div>
    <div class="actions">
      <a class="btn" href="/">&larr; Public Directory</a>
      <a class="btn btn-wa" href="/new">+ Claim / Add New Church</a>
    </div>
  </div>

  <section class="kpis">
    <div class="kpi"><small>Total Churches</small><strong>${e.length}</strong></div>
    <div class="kpi"><small>Ready to Send</small><strong>${d}</strong></div>
    <div class="kpi"><small>WhatsApp Sent</small><strong>${f}</strong></div>
    <div class="kpi"><small>Claimed / Live</small><strong>${g}</strong></div>
  </section>

  <section class="panel">
    <h2>Fellow Pastor Referrals (${a.length})</h2>
    ${S}
  </section>

  <section class="panel">
    <h2>Church Give-Away Pipeline</h2>
    <div class="filters">
      <input id="q-search" type="search" placeholder="Search church, city, phone..." style="flex:1;min-width:200px">
      <select id="q-stage">
        <option value="">All stages</option>
        <option value="ready">Ready to Send</option>
        <option value="messaged">WhatsApp Sent</option>
        <option value="claimed">Pastor Claimed</option>
        <option value="live">Live &amp; Active</option>
        <option value="declined">Declined / Hold</option>
      </select>
    </div>
    <div id="church-rows">${k}</div>
  </section>
</div>
<div class="toast" id="toast"></div>
<script>
(function(){
  var key=${JSON.stringify(n)};
  function showToast(msg){
    var t=document.getElementById('toast');
    t.textContent=msg;t.style.display='block';
    setTimeout(function(){t.style.display='none';},2400);
  }
  function filterRows(){
    var q=(document.getElementById('q-search').value||'').toLowerCase().trim();
    var st=document.getElementById('q-stage').value||'';
    document.querySelectorAll('#church-rows .row').forEach(function(r){
      var okQ=!q||(r.dataset.search||'').indexOf(q)!==-1;
      var okS=!st||r.dataset.stage===st;
      r.style.display=(okQ&&okS)?'':'none';
    });
  }
  document.getElementById('q-search').addEventListener('input',filterRows);
  document.getElementById('q-stage').addEventListener('change',filterRows);

  document.querySelectorAll('.copy-btn').forEach(function(b){
    b.addEventListener('click',function(){
      navigator.clipboard.writeText(b.dataset.copy||'').then(function(){showToast('Copied to clipboard');});
    });
  });

  document.querySelectorAll('.save-stage-btn').forEach(function(b){
    b.addEventListener('click',function(){
      var slug=b.dataset.slug;
      var sel=document.querySelector('.stage-sel[data-slug="'+slug+'"]');
      var note=document.querySelector('.note-in[data-slug="'+slug+'"]');
      b.disabled=true;
      fetch('/api/admin/church/'+encodeURIComponent(slug)+'/stage',{
        method:'POST',
        headers:{'Content-Type':'application/json','x-admin-key':key},
        body:JSON.stringify({outreach_stage:sel.value,outreach_notes:note.value})
      }).then(function(r){return r.json();}).then(function(d){
        b.disabled=false;
        if(d&&d.ok){
          var row=b.closest('.row');
          if(row){row.dataset.stage=sel.value;}
          showToast('Saved stage: '+sel.value);
        }else{showToast('Save failed');}
      }).catch(function(){b.disabled=false;showToast('Network error');});
    });
  });

  document.querySelectorAll('.convert-ref-btn').forEach(function(b){
    b.addEventListener('click',function(){
      var id=b.dataset.id;
      b.disabled=true;b.textContent='Creating...';
      fetch('/api/admin/referral/'+encodeURIComponent(id)+'/create',{
        method:'POST',
        headers:{'x-admin-key':key}
      }).then(function(r){return r.json();}).then(function(d){
        if(d&&d.ok){
          showToast('Created /'+d.short_code+' ('+d.slug+')!');
          setTimeout(function(){location.reload();},800);
        }else{
          b.disabled=false;b.textContent='Create Free Site Now';
          showToast((d&&d.error)||'Failed');
        }
      });
    });
  });
})();
<\/script>
</body>
</html>`}p(je,"renderAdminCrmHtml");function Fe(e,a,r,n){let d=(r.get("name")||"Member Full Name").trim(),f=(r.get("parents")||r.get("role")||"Parents / Ministry Role").trim(),g=(r.get("date")||new Date().toISOString().slice(0,10)).trim(),k=(r.get("pastor")||"Senior Pastor").trim(),S=(r.get("note")||"").trim(),u=e.logo_photo_key?`<img src="/media/${t(e.logo_photo_key)}" alt="${t(e.name)} logo" style="height:54px;object-fit:contain;margin:0 auto 10px;display:block">`:'<div style="width:44px;height:44px;margin:0 auto 10px;border-radius:10px;background:#141518;display:grid;place-items:center"><svg width="22" height="22" viewBox="0 0 32 32" fill="none"><path d="M16 5v22M9 12h14" stroke="#d4a853" stroke-width="2.6" stroke-linecap="round"/></svg></div>',m="",x=`${e.name} \u2014 Church Document`;if(a==="baptism")x=`Baptism Certificate \u2014 ${d}`,m=`
      <div class="cert-frame">
        ${u}
        <div class="kicker">${t(e.name)} \xB7 ${t(e.city)}, ${t(e.country)}</div>
        <h1>Certificate of Baptism</h1>
        <p class="lead">This certifies that</p>
        <div class="recipient">${t(d)}</div>
        <p class="body-copy">was publicly baptized in the name of the Father, and of the Son, and of the Holy Spirit, professing faith in Jesus Christ our Lord, on <strong>${t(g)}</strong>.</p>
        <blockquote class="verse">&ldquo;Therefore go and make disciples of all nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit.&rdquo; <span>\u2014 Matthew 28:19</span></blockquote>
        <div class="sig-row">
          <div><div class="sig-line"></div><strong>${t(k)}</strong><span>Officiating Pastor</span></div>
          <div><div class="sig-line"></div><strong>Church Elder / Witness</strong><span>${t(e.name)}</span></div>
        </div>
      </div>`;else if(a==="dedication")x=`Child Dedication Certificate \u2014 ${d}`,m=`
      <div class="cert-frame">
        ${u}
        <div class="kicker">${t(e.name)} \xB7 ${t(e.city)}, ${t(e.country)}</div>
        <h1>Certificate of Child Dedication</h1>
        <p class="lead">With thanksgiving to Almighty God, we certify that</p>
        <div class="recipient">${t(d)}</div>
        <p class="body-copy">beloved child of <strong>${t(f)}</strong>, was joyfully presented and dedicated to the Lord before our congregation on <strong>${t(g)}</strong>.</p>
        <blockquote class="verse">&ldquo;The Lord bless you and keep you; the Lord make his face shine on you and be gracious to you.&rdquo; <span>\u2014 Numbers 6:24\u201325</span></blockquote>
        <div class="sig-row">
          <div><div class="sig-line"></div><strong>${t(k)}</strong><span>Officiating Pastor</span></div>
          <div><div class="sig-line"></div><strong>Parents / Guardians</strong><span>${t(g)}</span></div>
        </div>
      </div>`;else if(a==="appreciation")x=`Certificate of Appreciation \u2014 ${d}`,m=`
      <div class="cert-frame">
        ${u}
        <div class="kicker">${t(e.name)} \xB7 ${t(e.city)}, ${t(e.country)}</div>
        <h1>Certificate of Appreciation</h1>
        <p class="lead">Presented with heartfelt gratitude to</p>
        <div class="recipient">${t(d)}</div>
        <p class="body-copy">for faithful, selfless service in <strong>${t(f)}</strong>. Your dedication strengthens our church family and honours Christ. Presented on <strong>${t(g)}</strong>.</p>
        <blockquote class="verse">&ldquo;Well done, good and faithful servant!&rdquo; <span>\u2014 Matthew 25:23</span></blockquote>
        <div class="sig-row">
          <div><div class="sig-line"></div><strong>${t(k)}</strong><span>Senior Pastor</span></div>
          <div><div class="sig-line"></div><strong>Church Leadership</strong><span>${t(e.city)}</span></div>
        </div>
      </div>`;else if(a==="membership")x=`Church Membership & Transfer Letter \u2014 ${d}`,m=`
      <div class="letter-frame">
        <div class="letter-head">
          ${u}
          <h2 style="margin:0;font-family:'Fraunces',Georgia,serif;font-size:24px">${t(e.name)}</h2>
          <p style="margin:2px 0 0;font-size:13px;color:#555">${t(e.area||`${e.city}, ${e.country}`)} ${e.phone?`\xB7 Tel: ${t(e.phone)}`:""}</p>
        </div>
        <p style="text-align:right;font-size:13px">Date: <strong>${t(g)}</strong></p>
        <h1 style="font-size:24px;text-align:left;margin:12px 0 14px">Letter of Church Membership &amp; Commendation</h1>
        <p>Dear Brother / Sister in Christ,</p>
        <p>We write with warm Christian greetings from <strong>${t(e.name)}</strong> in ${t(e.city)}, ${t(e.country)}. This letter confirms that <strong>${t(d)}</strong> has been a faithful member in good standing of our fellowship.</p>
        <p>${S?t(S):"As they relocate or join your congregation, we warmly commend them to your pastoral care, fellowship, and service in the Body of Christ."}</p>
        <p>Please feel free to contact our church office if you wish to verify this letter or connect with our leadership.</p>
        <div class="sig-row" style="margin-top:46px">
          <div><div class="sig-line"></div><strong>${t(k)}</strong><span>Senior Pastor \xB7 ${t(e.name)}</span></div>
          <div><div class="sig-line"></div><strong>Church Stamp / Secretary</strong><span>${t(g)}</span></div>
        </div>
      </div>`;else if(a==="funeral")x=`Memorial Order of Service \u2014 ${d}`,m=`
      <div class="letter-frame">
        <div class="letter-head">
          ${u}
          <div class="kicker">Celebration of Life &amp; Thanksgiving Service</div>
          <h1 style="margin:6px 0 4px;font-size:32px">${t(d)}</h1>
          <p style="margin:0;font-size:14px;color:#444">${t(e.name)} \xB7 ${t(g)}</p>
        </div>
        <div class="two-col">
          <div>
            <h3>Order of Service</h3>
            <ol class="prog-list">
              <li>Opening Prayer &amp; Processional Hymn</li>
              <li>Welcome &amp; Scripture Reading (Psalm 23)</li>
              <li>Choir Tribute &amp; Worship Songs</li>
              <li>Life Biography &amp; Family Eulogies</li>
              <li>Scripture &amp; Message of Hope \u2014 ${t(k)}</li>
              <li>Prayer for the Family &amp; Benediction</li>
              <li>Recessional &amp; Committal</li>
            </ol>
          </div>
          <div>
            <h3>Words of Comfort</h3>
            <blockquote class="verse" style="text-align:left;margin:8px 0 14px">&ldquo;I am the resurrection and the life. The one who believes in me will live, even though they die.&rdquo; <span>\u2014 John 11:25</span></blockquote>
            <h3>Family Note</h3>
            <p style="font-size:13.5px;line-height:1.6">${S?t(S):"The family deeply thanks the church, neighbours, friends, and relatives near and far for standing with us in prayer, love, and support."}</p>
          </div>
        </div>
      </div>`;else if(a==="guides")x=`Wedding, Baptism & Funeral Guides \u2014 ${e.name}`,m=`
      <div class="letter-frame">
        <div class="letter-head">
          ${u}
          <h1 style="margin:4px 0;font-size:28px">Family Life-Events Preparation Guide</h1>
          <p style="margin:0;font-size:13px;color:#555">${t(e.name)} \xB7 ${t(e.city)}, ${t(e.country)}</p>
        </div>
        <div class="guide-block">
          <h3>1. Christian Wedding &amp; Premarital Blessing</h3>
          <ul>
            <li>Notify the Pastor at least <strong>3 months before</strong> your desired wedding date.</li>
            <li>Attend 4\u20136 brief premarital counselling sessions together with the Pastor or marriage mentors.</li>
            <li>Prepare your national IDs and local civil/church marriage notice requirements.</li>
          </ul>
        </div>
        <div class="guide-block">
          <h3>2. Baptism &amp; Child Dedication</h3>
          <ul>
            <li>For believers\u2019 baptism: attend the short baptism foundations class before the next baptism Sunday.</li>
            <li>For child dedication: share the child\u2019s full name and parents\u2019 names with the Pastor 1 week ahead so we can prepare your printed Certificate of Dedication.</li>
          </ul>
        </div>
        <div class="guide-block">
          <h3>3. Funeral &amp; Bereavement Support</h3>
          <ul>
            <li>Call the Pastor immediately so our elders and prayer team can visit the family home.</li>
            <li>Our church office can print your Memorial Order-of-Service program and coordinate home-cell prayer visits.</li>
          </ul>
        </div>
      </div>`;else if(a==="treasury-report"&&n){x=`Monthly Financial Summary \u2014 ${e.name} (${n.month})`;let A=e.currency_code||"KES";m=`
      <div class="letter-frame">
        <div class="letter-head">
          ${u}
          <div class="kicker">Church Financial Transparency Summary</div>
          <h1 style="margin:4px 0;font-size:26px">${t(e.name)}</h1>
          <p style="margin:0;font-size:13px;color:#555">${t(e.city)}, ${t(e.country)} \xB7 Period: ${t(n.month)}</p>
        </div>
        <div class="kpi-row">
          <div class="kpi"><span>Total Income</span><strong>${t(A)} ${n.totalIncome.toLocaleString("en-US")}</strong></div>
          <div class="kpi"><span>Total Expenses</span><strong>${t(A)} ${n.totalExpense.toLocaleString("en-US")}</strong></div>
          <div class="kpi"><span>Net Balance</span><strong>${t(A)} ${n.balance.toLocaleString("en-US")}</strong></div>
        </div>
        <table class="fin-tbl">
          <thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Channel</th><th style="text-align:right">Amount (${t(A)})</th></tr></thead>
          <tbody>
            ${n.rows.length>0?n.rows.map(b=>`<tr><td>${t(b.entry_date||"-")}</td><td>${t(b.entry_type)}</td><td>${t(b.category)}${b.note?` \u2014 ${t(b.note)}`:""}</td><td>${t(b.channel)}</td><td style="text-align:right;font-weight:700">${b.entry_type==="expense"?"-":"+"}${Number(b.amount||0).toLocaleString("en-US")}</td></tr>`).join(""):'<tr><td colspan="5" style="text-align:center;color:#666">No ledger entries recorded yet.</td></tr>'}
          </tbody>
        </table>
        <div class="sig-row" style="margin-top:40px">
          <div><div class="sig-line"></div><strong>Church Treasurer</strong><span>Prepared &amp; Verified</span></div>
          <div><div class="sig-line"></div><strong>Senior Pastor / Elder</strong><span>Approved for Congregation</span></div>
        </div>
      </div>`}return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${t(x)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}
body{margin:0;padding:24px;background:#f3f1ec;color:#141518;font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.bar{max-width:820px;margin:0 auto 16px;display:flex;justify-content:space-between;align-items:center;gap:12px}
.bar button,.bar a{padding:10px 16px;border-radius:999px;font-size:13px;font-weight:700;cursor:pointer;text-decoration:none}
.bar button{background:#141518;color:#fff;border:0}
.bar a{background:#fff;color:#141518;border:1px solid #d6d3cd}
.cert-frame{max-width:820px;margin:0 auto;background:#fff;padding:48px 54px;border:6px double #8c6d32;text-align:center;box-shadow:0 18px 40px rgba(0,0,0,.08)}
.letter-frame{max-width:820px;margin:0 auto;background:#fff;padding:44px 48px;border:1px solid #d6d3cd;box-shadow:0 18px 40px rgba(0,0,0,.06)}
.letter-head{text-align:center;border-bottom:2px solid #141518;padding-bottom:16px;margin-bottom:20px}
.kicker{font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#8c6d32;margin-bottom:8px}
h1{font-family:'Fraunces',Georgia,serif;font-size:40px;font-weight:600;margin:8px 0 14px;line-height:1.1}
.lead{font-size:15px;color:#555;margin:10px 0 8px}
.recipient{font-family:'Fraunces',Georgia,serif;font-style:italic;font-size:36px;color:#141518;border-bottom:1.5px solid #d4a853;display:inline-block;padding:4px 28px 8px;margin:8px 0 18px}
.body-copy{font-size:15.5px;line-height:1.7;max-width:600px;margin:0 auto 22px;color:#2b2b2b}
.verse{font-family:'Fraunces',Georgia,serif;font-style:italic;font-size:16px;color:#444;max-width:560px;margin:0 auto 38px;line-height:1.55}
.verse span{display:block;font-style:normal;font-family:'Plus Jakarta Sans',sans-serif;font-size:12px;font-weight:700;color:#8c6d32;margin-top:6px}
.sig-row{display:grid;grid-template-columns:1fr 1fr;gap:48px;margin-top:36px;text-align:center}
.sig-line{border-bottom:1.5px solid #141518;height:36px;margin-bottom:8px}
.sig-row strong{display:block;font-size:14px}
.sig-row span{font-size:12px;color:#666}
.two-col{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:16px}
.prog-list{padding-left:20px;line-height:1.85;font-size:14px}
.guide-block{margin-bottom:18px;padding-bottom:14px;border-bottom:1px solid #ece8e1}
.guide-block h3{margin:0 0 8px;font-family:'Fraunces',Georgia,serif;font-size:19px}
.guide-block ul{margin:0;padding-left:20px;line-height:1.65;font-size:14px}
.kpi-row{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:18px 0}
.kpi{border:1px solid #d6d3cd;border-radius:10px;padding:12px 14px;text-align:center}
.kpi span{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.1em;color:#666}
.kpi strong{display:block;font-size:20px;margin-top:4px}
.fin-tbl{width:100%;border-collapse:collapse;font-size:13px;margin-top:14px}
.fin-tbl th,.fin-tbl td{border-bottom:1px solid #e5e2dc;padding:8px 6px;text-align:left}
.fin-tbl th{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#555}
@media print{body{background:#fff;padding:0}.bar{display:none}.cert-frame,.letter-frame{box-shadow:none;max-width:none}}
@media(max-width:640px){.sig-row,.two-col,.kpi-row{grid-template-columns:1fr}.cert-frame,.letter-frame{padding:24px 20px}}
</style>
</head>
<body>
<div class="bar">
  <a href="/manage/${t(e.slug)}">&larr; Back to Pastor &amp; Staff App</a>
  <button onclick="window.print()">Print / Save A4 PDF</button>
</div>
${m}
</body>
</html>`}p(Fe,"renderChurchDocumentHtml");function Ue(e,a){return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>National Church Council &amp; Bishop Partners \u2014 OpenChurch Africa</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23141311'/%3E%3Cpath d='M16 6v20M10 12h12' stroke='%23d4a853' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}
body{margin:0;font-family:'Plus Jakarta Sans',system-ui,sans-serif;background:#f6f4f0;color:#18191c;line-height:1.65;-webkit-font-smoothing:antialiased}
.hero{background:linear-gradient(160deg,#1b1d21 0%,#141518 60%,#101113 100%);color:#f5f3ef;padding:72px 20px 64px;text-align:center}
.hero-inner{max-width:820px;margin:0 auto}
.kicker{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.17em;text-transform:uppercase;color:#f0c497;margin-bottom:14px}
h1{font-family:'Fraunces',Georgia,serif;font-size:clamp(34px,5vw,54px);font-weight:500;line-height:1.08;margin:0 0 18px;color:#fff}
h1 em{font-style:italic;color:#f0c497;font-weight:400}
.lead{font-size:17px;color:rgba(245,243,239,.82);max-width:640px;margin:0 auto 28px}
.stats{display:flex;justify-content:center;flex-wrap:wrap;gap:28px;margin-top:24px;padding-top:24px;border-top:1px solid rgba(255,255,255,.12)}
.stat strong{display:block;font-family:'Fraunces',Georgia,serif;font-size:28px;color:#f0c497}
.stat span{font-size:12px;color:rgba(245,243,239,.68);text-transform:uppercase;letter-spacing:.1em}
.wrap{max-width:1040px;margin:0 auto;padding:52px 20px 80px;display:grid;grid-template-columns:1fr 1.05fr;gap:36px;align-items:start}
.card{background:#fff;border:1px solid rgba(24,25,28,.1);border-radius:20px;padding:28px;box-shadow:0 20px 44px -32px rgba(21,22,24,.25)}
h2{font-family:'Fraunces',Georgia,serif;font-size:26px;font-weight:500;margin:0 0 10px}
.list{padding-left:20px;margin:14px 0 20px;font-size:14.5px;color:#3f4248}
.list li{margin-bottom:8px}
label{display:block;font-size:12px;font-weight:700;color:#444;margin:12px 0 4px}
input,select,textarea{width:100%;padding:11px 13px;border-radius:10px;border:1px solid #d6d3cd;font:inherit;font-size:14px;background:#fff}
textarea{min-height:86px;resize:vertical}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:13px 22px;border-radius:999px;font-weight:700;font-size:14px;border:0;cursor:pointer;text-decoration:none;width:100%}
.btn-primary{background:#8c4427;color:#fff;margin-top:16px}
.btn-outline{background:#f6f4f0;color:#141518;border:1px solid #d6d3cd;width:auto}
.ok{display:none;background:#ecfdf5;border:1px solid #16a34a;color:#14532d;padding:14px 16px;border-radius:12px;margin-bottom:14px;font-size:14px;font-weight:600}
@media(max-width:860px){.wrap,.row2{grid-template-columns:1fr}}
</style>
</head>
<body>
<section class="hero">
  <div class="hero-inner">
    <span class="kicker">OpenChurch Africa \xB7 Church Council &amp; Diocese Partnership</span>
    <h1>Free Websites &amp; Phone Apps for <em>Every Member Church</em></h1>
    <p class="lead">Built for National Church Councils, Bishops, and District Superintendents across English-speaking Africa. Zero ads, zero fees, zero middlemen \u2014 working on both modern smartphones and Old Nokia 2G phones.</p>
    <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap">
      <a class="btn btn-outline" style="background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.22)" href="${t(a)}/c/cross-gates-ministries-accra" target="_blank">View Live Smartphone Example</a>
      <a class="btn btn-outline" style="background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.22)" href="${t(a)}/c/cross-gates-ministries-accra?lite=1" target="_blank">View Old Nokia 2G Example</a>
    </div>
    <div class="stats">
      <div class="stat"><strong>${e.toLocaleString("en-US")}</strong><span>Churches Ready Across 9 Nations</span></div>
      <div class="stat"><strong>~2.2 KB</strong><span>Old Nokia 2G Page Size</span></div>
      <div class="stat"><strong>$0 Forever</strong><span>Zero Fees &amp; Zero Ads</span></div>
    </div>
  </div>
</section>

<main class="wrap">
  <section class="card">
    <h2>What Every Member Church Receives</h2>
    <ul class="list">
      <li><strong>Modern Smartphone Website + Old Nokia 2G View</strong> on one shared link so elders on keypad phones and youth on smartphones both stay connected.</li>
      <li><strong>Installable Pastor &amp; Staff Phone App:</strong> Pastors or church secretaries update service times by voice, upload compressed photos, post monthly notices, and share WhatsApp Sunday flyers in seconds.</li>
      <li><strong>Official Printable A4 Documents:</strong> Baptism certificates, Child Dedication certificates, Membership transfer letters, Funeral programs, and Gate posters.</li>
      <li><strong>Transparent Giving &amp; Treasury:</strong> Direct Mobile Money copy (M-Pesa, MTN MoMo, EcoCash, Airtel Money) with zero middlemen + simple monthly financial summary.</li>
      <li><strong>Free Ministry Library:</strong> 52-week Sunday School lessons, 8-week New Believer course, and 21-day fasting prayer guides.</li>
      <li><strong>Optional Council Subdomain:</strong> Point <code>churches.yourcouncil.org</code> to OpenChurch Africa at zero cost so all member churches live under your council's trusted domain.</li>
    </ul>
    <a class="btn btn-outline" href="/">&larr; Browse Live Church Directory</a>
  </section>

  <section class="card">
    <h2>Nominate Member Churches (Free Pilot)</h2>
    <p style="margin:0 0 14px;font-size:14px;color:#555">Represent a National Council, Diocese, or Denomination? Submit your details below and we will set up a free pilot for 10\u2013500 of your churches.</p>
    <div id="partner-ok" class="ok">Thank you! Your partnership request has been received. We will reach out shortly to onboard your member churches.</div>
    <form id="partner-form">
      <label for="p-council">Church Council / Denomination / Diocese Name</label>
      <input id="p-council" required maxlength="120" placeholder="e.g. Christian Council of Ghana / Diocese of Nakuru">
      <div class="row2">
        <div>
          <label for="p-name">Your Name</label>
          <input id="p-name" required maxlength="80" placeholder="e.g. Rev. / Bishop / Secretary">
        </div>
        <div>
          <label for="p-role">Role / Title</label>
          <input id="p-role" maxlength="80" placeholder="e.g. General Secretary">
        </div>
      </div>
      <div class="row2">
        <div>
          <label for="p-country">Country</label>
          <select id="p-country">
            <option>Kenya</option><option>Ghana</option><option>Uganda</option><option>Tanzania</option>
            <option>Zambia</option><option>Zimbabwe</option><option>Malawi</option><option>Nigeria</option>
            <option>South Africa</option><option>Namibia</option><option>Botswana</option><option>Pan-African / Multi-Country</option>
          </select>
        </div>
        <div>
          <label for="p-count">Approx. Churches Needing Websites</label>
          <input id="p-count" type="number" min="1" max="50000" value="25">
        </div>
      </div>
      <div class="row2">
        <div>
          <label for="p-email">Official Email</label>
          <input id="p-email" type="email" maxlength="100" placeholder="office@council.org">
        </div>
        <div>
          <label for="p-phone">WhatsApp / Phone</label>
          <input id="p-phone" type="tel" required maxlength="40" placeholder="+254 / +233 / +256 ...">
        </div>
      </div>
      <label for="p-notes">Churches or Specific Needs (Optional)</label>
      <textarea id="p-notes" maxlength="600" placeholder="Share any cities, districts, or special features your pastors would love..."></textarea>
      <button type="submit" class="btn btn-primary">Request Free Church Rollout</button>
    </form>
  </section>
</main>
<script>
document.getElementById('partner-form').addEventListener('submit', async function(e) {
  e.preventDefault();
  const res = await fetch('/api/partners', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      council_name: document.getElementById('p-council').value.trim(),
      contact_name: document.getElementById('p-name').value.trim(),
      role_title: document.getElementById('p-role').value.trim(),
      country: document.getElementById('p-country').value,
      church_count: Number(document.getElementById('p-count').value || 10),
      email: document.getElementById('p-email').value.trim(),
      phone: document.getElementById('p-phone').value.trim(),
      notes: document.getElementById('p-notes').value.trim()
    })
  });
  if (res.ok) {
    document.getElementById('partner-ok').style.display = 'block';
    this.reset();
  }
});
<\/script>
</body>
</html>`}p(Ue,"renderPartnerPortalHtml");var _t=[{week:1,title:"God Made Everything Good",verse:"Genesis 1:1",story:"God spoke light, sky, rivers, trees, animals, and every child into existence with love and purpose.",q:"What is one part of God\u2019s creation you are thankful for today?"},{week:2,title:"Noah Listens & Builds",verse:"Genesis 6:22",story:"Even when neighbours laughed, Noah trusted God\u2019s word and built the ark that saved his family.",q:"When is it hard to do the right thing even when others laugh?"},{week:3,title:"Young David & Goliath",verse:"1 Samuel 17:47",story:"David was the youngest shepherd boy, yet with faith in God he stood up to a giant everyone feared.",q:"What big problem can we pray about together right now?"},{week:4,title:"Daniel Prays Three Times a Day",verse:"Daniel 6:10",story:"Daniel kept praying faithfully every day, and God shut the mouths of the lions to protect him.",q:"What time each day can you talk to God?"},{week:5,title:"Jesus Calms the Storm",verse:"Mark 4:39",story:'When huge waves scared the disciples in the boat, Jesus spoke "Peace, be still" and the sea became calm.',q:"How does Jesus help us when we feel afraid?"},{week:6,title:"A Boy Shares Five Loaves & Two Fish",verse:"John 6:9",story:"One child offered his small lunch, and Jesus multiplied it to feed over five thousand hungry people.",q:"What small gift or kindness can you share this week?"},{week:7,title:"The Good Samaritan Neighbour",verse:"Luke 10:37",story:"A stranger stopped to care for a hurt traveller when others walked past, showing true neighbourly love.",q:"Who in our school or village needs kindness this week?"},{week:8,title:"The Lost Sheep Found",verse:"Luke 15:6",story:"The Good Shepherd leaves ninety-nine sheep to search for one lost lamb and rejoices when it is safe.",q:"Why does every single person matter so much to God?"}],Et=[{week:1,title:"Knowing God\u2019s Love & Grace",verse:"John 3:16 \xB7 Ephesians 2:8\u20139",summary:"Salvation is God\u2019s free gift received by faith in Jesus Christ \u2014 not earned by perfection."},{week:2,title:"How to Pray Daily",verse:"Matthew 6:9\u201313 \xB7 Philippians 4:6",summary:"Prayer is honest conversation with your Heavenly Father: Thanksgiving, Listening, Asking, and Interceding."},{week:3,title:"Reading the Bible for Yourself",verse:"Psalm 119:105 \xB7 2 Timothy 3:16",summary:"Start with the Gospel of John or Mark \u2014 ask: What does this show about God? What can I obey today?"},{week:4,title:"Baptism & Public Confession",verse:"Romans 6:4 \xB7 Matthew 28:19",summary:"Water baptism declares to your family and community that you belong to Christ and walk in new life."},{week:5,title:"The Power of Church Family & Home Cells",verse:"Hebrews 10:24\u201325 \xB7 Acts 2:42",summary:"No believer walks alone. Gathering weekly in Sunday worship and neighbourhood fellowship keeps faith strong."},{week:6,title:"Forgiveness & Peace at Home",verse:"Colossians 3:13 \xB7 Matthew 5:9",summary:"Because Christ forgave us, we choose forgiveness, honesty, and respect in our marriages and families."},{week:7,title:"Work, Integrity & Generosity",verse:"Colossians 3:23 \xB7 2 Corinthians 9:7",summary:"Serving faithfully in your job, studies, or farm honours God and blesses the wider community."},{week:8,title:"Sharing Hope with Neighbours",verse:"1 Peter 3:15 \xB7 Acts 1:8",summary:"Your clearest testimony is a changed life, a helping hand, and a gentle readiness to share what Jesus has done."}],$t=[{title:"Amazing Grace",lyrics:`Amazing grace, how sweet the sound,
That saved a wretch like me.
I once was lost, but now am found,
Was blind, but now I see.

Through many dangers, toils and snares,
I have already come;
\u2019Tis grace hath brought me safe thus far,
And grace will lead me home.`},{title:"What a Friend We Have in Jesus",lyrics:`What a friend we have in Jesus,
All our sins and griefs to bear!
What a privilege to carry
Everything to God in prayer!

Have we trials and temptations?
Is there trouble anywhere?
We should never be discouraged;
Take it to the Lord in prayer.`},{title:"Great Is Thy Faithfulness",lyrics:`Great is Thy faithfulness, O God my Father,
There is no shadow of turning with Thee;
Thou changest not, Thy compassions, they fail not;
As Thou hast been Thou forever wilt be.

Great is Thy faithfulness! Morning by morning new mercies I see.`},{title:"Blessed Assurance",lyrics:`Blessed assurance, Jesus is mine!
O what a foretaste of glory divine!
Heir of salvation, purchase of God,
Born of His Spirit, washed in His blood.

This is my story, this is my song,
Praising my Saviour all the day long.`}],Ct=["Day 1\u20133 \xB7 Thanksgiving & Humility (Psalm 100 \xB7 2 Chronicles 7:14) \u2014 Thank God for breath, family, and mercy.","Day 4\u20136 \xB7 Family Peace & Marriages (Joshua 24:15) \u2014 Pray for healing, patience, and provision in every home.","Day 7\u20139 \xB7 Youth, Students & Children (Proverbs 22:6) \u2014 Pray for wisdom, protection, and good mentorship.","Day 10\u201312 \xB7 Healing for the Sick & Comfort for the Bereaved (Psalm 23 \xB7 James 5:15).","Day 13\u201315 \xB7 Honest Work, Harvest & Provision (Deuteronomy 28:12 \xB7 Philippians 4:19).","Day 16\u201318 \xB7 Our Town, Nation & Leaders (1 Timothy 2:1\u20132) \u2014 Pray for justice, peace, and rain/harvest.","Day 19\u201321 \xB7 Revival, Unity & Reaching Neighbours (Acts 1:8 \xB7 Matthew 5:14\u201316)."];function Ge(e,a=[]){let r=[...a.map(n=>({title:`${n.title} (${n.language})`,lyrics:n.lyrics})),...$t];return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Bible, Hymns &amp; Sunday School \u2014 ${t(e.name)}</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23141311'/%3E%3Cpath d='M16 6v20M10 12h12' stroke='%23d4a853' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}
body{margin:0;font-family:'Plus Jakarta Sans',system-ui,sans-serif;background:#f6f4f0;color:#18191c;line-height:1.65}
body.large-text{font-size:19px}
.top{background:#141518;color:#fff;padding:24px 20px}
.top-in{max-width:960px;margin:0 auto;display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap}
.top h1{margin:4px 0 0;font-family:'Fraunces',Georgia,serif;font-size:28px;font-weight:500}
.top a,.top button{padding:8px 14px;border-radius:999px;font-size:12.5px;font-weight:700;text-decoration:none;cursor:pointer;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:#fff}
.wrap{max-width:960px;margin:0 auto;padding:28px 20px 64px}
.tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:20px}
.tab{padding:10px 16px;border-radius:999px;border:1px solid #d6d3cd;background:#fff;font-weight:700;font-size:13px;cursor:pointer}
.tab.active{background:#141518;color:#f0c497;border-color:#141518}
.pane{display:none}
.pane.active{display:block}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px}
.card{background:#fff;border:1px solid rgba(24,25,28,.1);border-radius:16px;padding:18px 20px}
.card h3{margin:0 0 6px;font-family:'Fraunces',Georgia,serif;font-size:20px;font-weight:500}
.tag{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#8c6d32;margin-bottom:6px}
.lyrics{white-space:pre-line;font-family:'Fraunces',Georgia,serif;font-size:16px;line-height:1.7;color:#222}
@media print{.top button,.tabs{display:none}body{background:#fff}.card{break-inside:avoid;border:1px solid #000}}
</style>
</head>
<body>
<header class="top">
  <div class="top-in">
    <div>
      <div style="font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#f0c497">${t(e.name)} \xB7 Free Offline-Ready Library</div>
      <h1>Hymns, Sunday School &amp; Discipleship</h1>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button type="button" onclick="document.body.classList.toggle('large-text')">A+ Large Print</button>
      <button type="button" onclick="window.print()">Print A4</button>
      <a href="/c/${t(e.slug)}">&larr; Back to Church</a>
    </div>
  </div>
</header>

<main class="wrap">
  <div class="tabs">
    <button class="tab active" data-t="hymns">Hymns &amp; Choruses (${r.length})</button>
    <button class="tab" data-t="sunday-school">Sunday School Lessons</button>
    <button class="tab" data-t="foundations">New Believer 8-Week Course</button>
    <button class="tab" data-t="fasting">21-Day Fasting &amp; Prayer Guide</button>
  </div>

  <section id="pane-hymns" class="pane active">
    <div class="grid">
      ${r.map(n=>`<article class="card"><span class="tag">Worship Lyrics</span><h3>${t(n.title)}</h3><div class="lyrics">${t(n.lyrics)}</div></article>`).join("")}
    </div>
  </section>

  <section id="pane-sunday-school" class="pane">
    <div class="grid">
      ${_t.map(n=>`<article class="card"><span class="tag">Lesson ${n.week} \xB7 ${t(n.verse)}</span><h3>${t(n.title)}</h3><p>${t(n.story)}</p><p style="font-size:13.5px;color:#555"><strong>Ask Children:</strong> ${t(n.q)}</p></article>`).join("")}
    </div>
  </section>

  <section id="pane-foundations" class="pane">
    <div class="grid">
      ${Et.map(n=>`<article class="card"><span class="tag">Week ${n.week} \xB7 ${t(n.verse)}</span><h3>${t(n.title)}</h3><p>${t(n.summary)}</p></article>`).join("")}
    </div>
  </section>

  <section id="pane-fasting" class="pane">
    <div class="card">
      <span class="tag">21-Day Prayer &amp; Fasting Guide</span>
      <h3>Seeking God Together</h3>
      <ul style="padding-left:20px;line-height:1.9">
        ${Ct.map(n=>`<li>${t(n)}</li>`).join("")}
      </ul>
    </div>
  </section>
</main>
<script>
document.querySelectorAll('.tab').forEach(function(b){
  b.addEventListener('click',function(){
    document.querySelectorAll('.tab').forEach(function(x){x.classList.remove('active')});
    document.querySelectorAll('.pane').forEach(function(p){p.classList.remove('active')});
    b.classList.add('active');
    var target=document.getElementById('pane-'+b.getAttribute('data-t'));
    if(target)target.classList.add('active');
  });
});
<\/script>
</body>
</html>`}p(Ge,"renderMinistryLibraryHtml");function H(e,a=200){return new Response(JSON.stringify(e),{status:a,headers:{"Content-Type":"application/json; charset=utf-8"}})}p(H,"json");function Ve(){return crypto.randomUUID().replace(/-/g,"").slice(0,16)}p(Ve,"uid");async function Ye(e,a,r,n,d,f){let g=r.slug;if(n==="helper"&&new Set(["ledger","pledges","members","export"]).has(d))return H({error:"This module is strictly Pastor-only for member privacy."},403);if(d==="export"&&e.method==="GET"){let[m,x,A,b,_,D,T,L,B,N,z,M,o,l,s,c]=await Promise.all([a.DB.prepare("SELECT * FROM church_notices WHERE church_slug = ?").bind(g).all(),a.DB.prepare("SELECT * FROM church_sermons WHERE church_slug = ?").bind(g).all(),a.DB.prepare("SELECT * FROM prayer_candles WHERE church_slug = ?").bind(g).all(),a.DB.prepare("SELECT * FROM church_visits WHERE church_slug = ?").bind(g).all(),a.DB.prepare("SELECT * FROM pastor_messages WHERE church_slug = ?").bind(g).all(),a.DB.prepare("SELECT * FROM church_ledger WHERE church_slug = ?").bind(g).all(),a.DB.prepare("SELECT * FROM church_welfare WHERE church_slug = ?").bind(g).all(),a.DB.prepare("SELECT * FROM church_pledges WHERE church_slug = ?").bind(g).all(),a.DB.prepare("SELECT * FROM church_assets WHERE church_slug = ?").bind(g).all(),a.DB.prepare("SELECT * FROM church_members WHERE church_slug = ?").bind(g).all(),a.DB.prepare("SELECT * FROM church_cells WHERE church_slug = ?").bind(g).all(),a.DB.prepare("SELECT * FROM church_attendance WHERE church_slug = ?").bind(g).all(),a.DB.prepare("SELECT * FROM church_roster WHERE church_slug = ?").bind(g).all(),a.DB.prepare("SELECT * FROM church_rsvps WHERE church_slug = ?").bind(g).all(),a.DB.prepare("SELECT * FROM church_sermon_drafts WHERE church_slug = ?").bind(g).all(),a.DB.prepare("SELECT * FROM church_hymns WHERE church_slug = ?").bind(g).all()]),y={exported_at:new Date().toISOString(),church:{...r,pastor_pin:void 0,magic_token:void 0,helper_token:void 0},notices:m.results||[],sermons:x.results||[],candles:A.results||[],visits:b.results||[],pastor_care:_.results||[],ledger:D.results||[],welfare:T.results||[],pledges:L.results||[],assets:B.results||[],members:N.results||[],cells:z.results||[],attendance:M.results||[],roster:o.results||[],rsvps:l.results||[],sermon_drafts:s.results||[],hymns:c.results||[]};return new Response(JSON.stringify(y,null,2),{headers:{"Content-Type":"application/json; charset=utf-8","Content-Disposition":`attachment; filename="${g}-church-backup.json"`}})}let u={ledger:"church_ledger",welfare:"church_welfare",pledges:"church_pledges",assets:"church_assets",members:"church_members",cells:"church_cells",attendance:"church_attendance",roster:"church_roster",rsvps:"church_rsvps","sermon-drafts":"church_sermon_drafts",hymns:"church_hymns","resource-shares":"church_resource_shares"}[d];if(!u)return H({error:"Unknown Church OS module"},404);if(e.method==="GET"){let x=await(d==="resource-shares"?a.DB.prepare("SELECT * FROM church_resource_shares WHERE country = ? ORDER BY created_at DESC LIMIT 60").bind(r.country):a.DB.prepare(`SELECT * FROM ${u} WHERE church_slug = ? ORDER BY created_at DESC LIMIT 100`).bind(g)).all();return H({ok:!0,items:x.results||[]})}if(e.method==="DELETE"&&f){await a.DB.prepare(`DELETE FROM ${u} WHERE id = ? AND church_slug = ?`).bind(f,g).run();let m=await a.DB.prepare(`SELECT * FROM ${u} WHERE church_slug = ? ORDER BY created_at DESC LIMIT 100`).bind(g).all();return H({ok:!0,items:m.results||[]})}if(e.method==="POST"){let m=await e.json().catch(()=>({})),x=Ve();if(d==="ledger"){let b=m.entry_type==="expense"?"expense":"income",_=String(m.category||"Sunday Offering").trim().slice(0,60),D=String(m.channel||"Cash").trim().slice(0,32),T=Math.max(0,Math.round(Number(m.amount||0))),L=String(m.entry_date||new Date().toISOString().slice(0,10)).slice(0,20),B=String(m.note||"").trim().slice(0,180);await a.DB.prepare("INSERT INTO church_ledger (id, church_slug, entry_type, category, channel, amount, entry_date, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind(x,g,b,_,D,T,L,B).run()}else if(d==="welfare"){let b=String(m.title||"").trim().slice(0,90);if(!b)return H({error:"Drive title is required"},400);await a.DB.prepare("INSERT INTO church_welfare (id, church_slug, title, category, goal_amount, raised_amount, note) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(x,g,b,String(m.category||"Community Welfare").slice(0,50),Math.max(0,Math.round(Number(m.goal_amount||0))),Math.max(0,Math.round(Number(m.raised_amount||0))),String(m.note||"").trim().slice(0,220)).run()}else if(d==="pledges"){let b=String(m.member_name||"").trim().slice(0,80);if(!b)return H({error:"Member name is required"},400);await a.DB.prepare("INSERT INTO church_pledges (id, church_slug, member_name, member_phone, purpose, pledged_amount, paid_amount) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(x,g,b,String(m.member_phone||"").trim().slice(0,40),String(m.purpose||"Building Fund").trim().slice(0,80),Math.max(0,Math.round(Number(m.pledged_amount||0))),Math.max(0,Math.round(Number(m.paid_amount||0)))).run()}else if(d==="assets"){let b=String(m.item_name||"").trim().slice(0,90);if(!b)return H({error:"Item name is required"},400);await a.DB.prepare("INSERT INTO church_assets (id, church_slug, item_name, quantity, condition, custodian) VALUES (?, ?, ?, ?, ?, ?)").bind(x,g,b,Math.max(1,Math.round(Number(m.quantity||1))),String(m.condition||"Good").slice(0,40),String(m.custodian||"").trim().slice(0,80)).run()}else if(d==="members"){let b=String(m.full_name||"").trim().slice(0,80);if(!b)return H({error:"Full name is required"},400);await a.DB.prepare("INSERT INTO church_members (id, church_slug, full_name, phone, household, cell_group, birthday, anniversary, baptized, last_seen) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(x,g,b,String(m.phone||"").trim().slice(0,40),String(m.household||"").trim().slice(0,80),String(m.cell_group||"").trim().slice(0,60),String(m.birthday||"").trim().slice(0,10),String(m.anniversary||"").trim().slice(0,10),m.baptized?1:0,new Date().toISOString().slice(0,10)).run()}else if(d==="cells"){let b=String(m.cell_name||"").trim().slice(0,80);if(!b)return H({error:"Cell name is required"},400);await a.DB.prepare("INSERT INTO church_cells (id, church_slug, cell_name, leader_name, leader_phone, meeting_day, neighbourhood) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(x,g,b,String(m.leader_name||"").trim().slice(0,80),String(m.leader_phone||"").trim().slice(0,40),String(m.meeting_day||"Wednesday \xB7 6:00 PM").trim().slice(0,50),String(m.neighbourhood||"").trim().slice(0,80)).run()}else if(d==="attendance")await a.DB.prepare("INSERT INTO church_attendance (id, church_slug, service_date, adults, youth, children, visitors) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(x,g,String(m.service_date||new Date().toISOString().slice(0,10)).slice(0,20),Math.max(0,Math.round(Number(m.adults||0))),Math.max(0,Math.round(Number(m.youth||0))),Math.max(0,Math.round(Number(m.children||0))),Math.max(0,Math.round(Number(m.visitors||0)))).run();else if(d==="roster"){let b=String(m.role_name||"").trim().slice(0,60),_=String(m.person_name||"").trim().slice(0,80);if(!b||!_)return H({error:"Role and person name are required"},400);await a.DB.prepare("INSERT INTO church_roster (id, church_slug, service_date, role_name, person_name, person_phone) VALUES (?, ?, ?, ?, ?, ?)").bind(x,g,String(m.service_date||"This Sunday").trim().slice(0,40),b,_,String(m.person_phone||"").trim().slice(0,40)).run()}else if(d==="sermon-drafts"){let b=String(m.title||"").trim().slice(0,100);if(!b)return H({error:"Sermon title is required"},400);await a.DB.prepare("INSERT INTO church_sermon_drafts (id, church_slug, title, scripture, point_1, point_2, point_3, prayer_focus) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind(x,g,b,String(m.scripture||"").trim().slice(0,80),String(m.point_1||"").trim().slice(0,220),String(m.point_2||"").trim().slice(0,220),String(m.point_3||"").trim().slice(0,220),String(m.prayer_focus||"").trim().slice(0,220)).run()}else if(d==="hymns"){let b=String(m.title||"").trim().slice(0,90),_=String(m.lyrics||"").trim().slice(0,1800);if(!b||!_)return H({error:"Title and lyrics are required"},400);await a.DB.prepare("INSERT INTO church_hymns (id, church_slug, title, language, lyrics) VALUES (?, ?, ?, ?, ?)").bind(x,g,b,String(m.language||"English").slice(0,30),_).run()}else if(d==="resource-shares"){let b=String(m.item_label||"").trim().slice(0,100);if(!b)return H({error:"Item label is required"},400);await a.DB.prepare("INSERT INTO church_resource_shares (id, church_slug, city, country, item_label, availability, contact_phone) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(x,g,r.city,r.country,b,String(m.availability||"Available to borrow").slice(0,60),String(m.contact_phone||r.phone||"").slice(0,40)).run()}let A=await a.DB.prepare(`SELECT * FROM ${u} WHERE church_slug = ? ORDER BY created_at DESC LIMIT 100`).bind(g).all();return H({ok:!0,id:x,items:A.results||[]},201)}return H({error:"Method not allowed"},405)}p(Ye,"handleChurchOsApi");async function qe(e,a){let r=await e.formData().catch(()=>null),n=String(r?.get("text")||"").trim(),d=n?n.split("*"):[],f=p(u=>new Response(u,{headers:{"Content-Type":"text/plain; charset=utf-8"}}),"reply");if(d.length===0)return f(`CON OpenChurch Africa
Enter your Church Short Code (e.g. 101):`);let g=Number(d[0]);if(!Number.isFinite(g)||g<=0)return f("END Invalid church code. Ask your pastor for your church number.");let k=await a.DB.prepare("SELECT * FROM churches WHERE short_code = ?").bind(g).first();if(!k)return f(`END Church #${g} not found. Please check the code with your pastor.`);if(d.length===1)return f(`CON ${k.name.slice(0,32)}
1. Service Times
2. This Week Notice
3. Giving Details
4. Light Prayer Candle`);let S=d[1];if(S==="1"){let m=j(k.services_json).slice(0,3).map(x=>`${x.day}: ${x.time}`).join(`
`)||"Sunday Worship \u2014 Call Pastor";return f(`END ${k.name}
${m}`.slice(0,160))}if(S==="2")return f(`END ${k.announcement||"Welcome to worship this Sunday!"}`.slice(0,160));if(S==="3"){let u=k.mobile_money_label||"Mobile Money";return f(`END ${u}: ${k.mpesa_paybill||"Ask Pastor"}
Ref: ${k.mpesa_account||k.name}`.slice(0,160))}if(S==="4"){if(d.length===2)return f("CON Type your short prayer intention (or 0 for silent prayer):");let u=d[2]==="0"?"":d.slice(2).join(" ").slice(0,100);return await a.DB.prepare("INSERT INTO prayer_candles (id, church_slug, first_name, intention) VALUES (?, ?, ?, ?)").bind(Ve(),k.slug,"USSD Member",u).run(),f(`END Your free prayer candle is lit at ${k.name}. May peace be with you.`)}return f("END Thank you for using OpenChurch Africa.")}p(qe,"handleUssdWebhook");var Ke=new Set(["warm-community","classic-sanctuary","modern-worship"]),Tt=new Set(["ready","messaged","claimed","live","declined"]),Je=new Map;function J(e,a,r){let n=Date.now(),d=Je.get(e);return!d||n>d.resetAt?(Je.set(e,{count:1,resetAt:n+r}),!1):(d.count+=1,d.count>a)}p(J,"isRateLimited");function h(e,a=200){return new Response(JSON.stringify(e),{status:a,headers:{"Content-Type":"application/json; charset=utf-8"}})}p(h,"jsonResponse");function V(e,a=200,r){return new Response(e,{status:a,headers:{"Content-Type":"text/html; charset=utf-8",...r||{}}})}p(V,"htmlResponse");var xe="slug, name, denomination, country, city, area, directions, phone, whatsapp, template, accent_color, welcome_text, announcement, services_json, mpesa_paybill, mpesa_account, livestream_url, show_giving, show_livestream, show_candles, hero_photo_key, logo_photo_key, hero_focus, local_greeting, audio_title, audio_mime, google_review_url, verse_text, verse_ref, ministries_json, first_visit_json, project_title, project_goal, project_raised, project_note, currency_code, mobile_money_label, church_season, helper_token, status, pastor_pin, magic_token, short_code, outreach_stage, outreach_notes, custom_domain, source_note, created_at, updated_at";async function F(e,a){return e.DB.prepare(`SELECT ${xe} FROM churches WHERE slug = ?`).bind(a).first()}p(F,"getChurch");async function At(e,a){return e.DB.prepare(`SELECT ${xe} FROM churches WHERE short_code = ?`).bind(a).first()}p(At,"getChurchByShortCode");async function Pt(e,a){return e.DB.prepare(`SELECT ${xe} FROM churches WHERE custom_domain = ?`).bind(a).first()}p(Pt,"getChurchByDomain");async function Ze(e){let a=await e.DB.prepare("SELECT COALESCE(MAX(short_code), 0) as max_code FROM churches").first();return Number(a?.max_code||0)+1}p(Ze,"getNextShortCode");async function oe(e,a){return(await e.DB.prepare("SELECT id, church_slug, r2_key, caption, role, size_kb, sort_order, created_at FROM church_photos WHERE church_slug = ? ORDER BY sort_order ASC, created_at DESC").bind(a).all()).results||[]}p(oe,"getChurchPhotos");async function he(e,a){return(await e.DB.prepare("SELECT * FROM prayer_candles WHERE church_slug = ? ORDER BY created_at DESC LIMIT 30").bind(a).all()).results||[]}p(he,"getChurchCandles");async function te(e,a){return(await e.DB.prepare("SELECT * FROM church_notices WHERE church_slug = ? ORDER BY pinned DESC, created_at DESC LIMIT 24").bind(a).all()).results||[]}p(te,"getChurchNotices");async function fe(e,a){return(await e.DB.prepare("SELECT * FROM church_sermons WHERE church_slug = ? ORDER BY created_at DESC LIMIT 20").bind(a).all()).results||[]}p(fe,"getChurchSermons");async function Ae(e,a){return(await e.DB.prepare("SELECT * FROM church_testimonies WHERE church_slug = ? ORDER BY created_at DESC LIMIT 20").bind(a).all()).results||[]}p(Ae,"getChurchTestimonies");async function Xe(e,a){return(await e.DB.prepare("SELECT * FROM church_visits WHERE church_slug = ? ORDER BY created_at DESC LIMIT 30").bind(a).all()).results||[]}p(Xe,"getChurchVisits");async function Qe(e,a){return(await e.DB.prepare("SELECT * FROM pastor_messages WHERE church_slug = ? ORDER BY created_at DESC LIMIT 30").bind(a).all()).results||[]}p(Qe,"getPastorMessages");async function et(e){return(await e.DB.prepare(`SELECT ${xe} FROM churches ORDER BY CASE WHEN short_code > 0 THEN 0 ELSE 1 END, short_code ASC, name ASC LIMIT 500`).all()).results||[]}p(et,"listChurches");async function Rt(e){return(await e.DB.prepare("SELECT * FROM pastor_referrals ORDER BY created_at DESC LIMIT 100").all()).results||[]}p(Rt,"listReferrals");function tt(e,a){return`${e}-${a}`.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,48)||`church-${Date.now().toString(36)}`}p(tt,"slugifyChurch");function at(){let e=new Uint32Array(1);return crypto.getRandomValues(e),String(1e3+e[0]%9e3)}p(at,"generatePin");function rt(){return`oc-${crypto.randomUUID().replace(/-/g,"").slice(0,10)}`}p(rt,"generateMagicToken");function be(e){return(e.ADMIN_KEY||"openchurch-admin-2026").trim()}p(be,"getExpectedAdminKey");function ye(e,a){let r=(e.headers.get("x-admin-key")||"").trim();if(r)return r;let n=(a.searchParams.get("key")||"").trim();if(n)return n;let f=(e.headers.get("cookie")||"").match(/(?:^|;\s*)oc_admin=([^;]+)/);return f?decodeURIComponent(f[1]):""}p(ye,"getProvidedAdminKey");function ot(e){let a="";for(let n=0;n<e.length;n+=32768)a+=String.fromCharCode(...e.subarray(n,n+32768));return btoa(a)}p(ot,"bytesToBase64");function it(e){let a=atob(e),r=new Uint8Array(a.length);for(let n=0;n<a.length;n++)r[n]=a.charCodeAt(n);return r}p(it,"base64ToBytes");async function ve(e,a){return(await e.DB.prepare("SELECT * FROM care_checklist WHERE church_slug = ? ORDER BY visited ASC, created_at DESC LIMIT 60").bind(a).all()).results||[]}p(ve,"getCareChecklist");function nt(e,a){let r=(e.headers.get("x-pastor-pin")||"").trim(),n=(e.headers.get("x-pastor-key")||"").trim(),d=(e.headers.get("x-helper-key")||"").trim();return r&&r===a.pastor_pin||n&&a.magic_token&&n===a.magic_token?"pastor":d&&a.helper_token&&d===a.helper_token?"helper":null}p(nt,"getStudioRole");var Mt=new Set(["normal","easter","christmas","harvest","fasting","revival"]);function Lt(e){return{slug:e.slug,short_code:e.short_code||0,name:e.name,denomination:e.denomination,country:e.country,city:e.city,area:e.area,directions:e.directions,phone:e.phone,whatsapp:e.whatsapp,template:e.template,accent_color:e.accent_color,welcome_text:e.welcome_text,announcement:e.announcement,services:j(e.services_json),mpesa_paybill:e.mpesa_paybill,mpesa_account:e.mpesa_account,livestream_url:e.livestream_url,show_giving:!!e.show_giving,show_livestream:!!e.show_livestream,show_candles:!!e.show_candles,hero_photo_key:e.hero_photo_key,logo_photo_key:e.logo_photo_key,hero_focus:e.hero_focus||"center",local_greeting:e.local_greeting||"",audio_title:e.audio_title||"",has_audio:!!e.audio_mime,google_review_url:e.google_review_url||"",verse_text:e.verse_text||"",verse_ref:e.verse_ref||"",ministries:(()=>{try{let a=JSON.parse(e.ministries_json||"[]");return Array.isArray(a)?a:[]}catch{return[]}})(),project_title:e.project_title||"",project_goal:Number(e.project_goal||0),project_raised:Number(e.project_raised||0),project_note:e.project_note||"",currency_code:e.currency_code||"KES",mobile_money_label:e.mobile_money_label||"M-Pesa",church_season:e.church_season||"normal",status:e.status,custom_domain:e.custom_domain}}p(Lt,"serializeChurchForClient");var va={async fetch(e,a){let r=new URL(e.url),n=r.pathname.replace(/\/+$/,"")||"/",d=e.headers.get("cf-connecting-ip")||"unknown";try{let f=n.match(/^\/audio\/([a-z0-9-]+)$/);if(f&&e.method==="GET"){let o=f[1],l=await a.DB.prepare("SELECT audio_data, audio_mime FROM churches WHERE slug = ?").bind(o).first();return!l||!l.audio_data?new Response("Not found",{status:404}):new Response(it(l.audio_data),{headers:{"Content-Type":l.audio_mime||"audio/webm","Cache-Control":"public, max-age=300"}})}if(n.startsWith("/media/")&&e.method==="GET"){let o=decodeURIComponent(n.slice(7));if(!o||o.includes(".."))return new Response("Bad key",{status:400});let l=o.toLowerCase().endsWith(".png")?"image/png":"image/jpeg";if(a.PHOTOS){let c=await a.PHOTOS.get(o);if(c){let y=new Headers;return c.writeHttpMetadata(y),y.set("Cache-Control","public, max-age=31536000, immutable"),y.has("Content-Type")||y.set("Content-Type",l),new Response(c.body,{headers:y})}}let s=await a.DB.prepare("SELECT photo_data FROM church_photos WHERE r2_key = ?").bind(o).first();return!s||!s.photo_data?new Response("Not found",{status:404}):new Response(it(s.photo_data),{headers:{"Content-Type":l,"Cache-Control":"public, max-age=31536000, immutable"}})}if(n==="/"&&!r.hostname.endsWith(".workers.dev")&&r.hostname!=="localhost"&&r.hostname!=="127.0.0.1"){let o=await Pt(a,r.hostname.toLowerCase());if(o){let[l,s,c]=await Promise.all([oe(a,o.slug),he(a,o.slug),te(a,o.slug)]),y=r.searchParams.get("lit")==="1",i=pe(e,r)?Ce(o,r.origin,s,y,c):ge(o,l,r.origin,s,y,c);return V(i)}}if(n==="/"&&e.method==="GET"){let o=await et(a);return V(ze(o))}let g=n.match(/^\/(\d{1,6})$/);if(g&&e.method==="GET"){let o=Number(g[1]),l=await At(a,o);if(!l)return new Response("Church code not found",{status:404});let s=r.searchParams.get("lite")==="1"?"?lite=1":"";return Response.redirect(`${r.origin}/c/${l.slug}${s}`,302)}if(n==="/new"&&e.method==="GET")return V(We(r.origin));if(n==="/api/claim"&&e.method==="POST"){if(J(`claim:${d}`,5,6e5))return h({error:"Too many requests. Please wait a few minutes and try again."},429);let o=await e.json().catch(()=>({}));if(String(o.website_url||"").trim()!=="")return h({error:"Spam check failed"},400);let l=String(o.name||"").trim().slice(0,90),s=String(o.city||"").trim().slice(0,60),c=String(o.country||"Kenya").trim().slice(0,60)||"Kenya";if(!l||!s)return h({error:"Church name and city are required."},400);let y=String(o.area||"").trim().slice(0,120),i=String(o.denomination||"").trim().slice(0,60),v=String(o.phone||"").trim().slice(0,40),C=String(o.sunday_time||"9:00 AM").trim().slice(0,50)||"9:00 AM",$=String(o.local_greeting||"").trim().slice(0,40),P=String(o.template||"warm-community"),R=Ke.has(P)?P:"warm-community",E=tt(l,s);await F(a,E)&&(E=`${E.slice(0,42)}-${crypto.randomUUID().slice(0,4)}`);let W=await Ze(a),G=at(),Y=rt(),Z=JSON.stringify([{day:"Sunday Service",time:C}]),X=`Welcome to ${l} in ${s}, ${c}. You and your family are warmly invited to worship with us.`;return await a.DB.prepare(`INSERT INTO churches (
            slug, name, denomination, country, city, area, directions, phone, whatsapp,
            template, welcome_text, services_json, show_giving, show_livestream, show_candles,
            local_greeting, status, pastor_pin, magic_token, short_code, outreach_stage, source_note
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 1, ?, 'live', ?, ?, ?, 'claimed', 'self-serve /new')`).bind(E,l,i,c,s,y,y,v,v,R,X,Z,$,G,Y,W).run(),h({ok:!0,slug:E,short_code:W,pastor_pin:G,magic_token:Y},201)}if(n==="/admin"&&e.method==="GET"){let o=be(a),l=ye(e,r);if(!l)return V(Te());if(l!==o)return V(Te("Incorrect Admin Key. Please try again."),401);let[s,c]=await Promise.all([et(a),Rt(a)]);return V(je(s,c,r.origin,l),200,{"Set-Cookie":`oc_admin=${encodeURIComponent(l)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`})}let k=n.match(/^\/api\/admin\/church\/([a-z0-9-]+)\/stage$/);if(k&&e.method==="POST"){if(ye(e,r)!==be(a))return h({error:"Unauthorized"},401);let o=k[1],l=await e.json().catch(()=>({})),s=String(l.outreach_stage||"ready").trim(),c=Tt.has(s)?s:"ready",y=String(l.outreach_notes||"").trim().slice(0,300),i=c==="claimed"||c==="live"?"live":"draft";return await a.DB.prepare("UPDATE churches SET outreach_stage = ?, outreach_notes = ?, status = ?, updated_at = datetime('now') WHERE slug = ?").bind(c,y,i,o).run(),h({ok:!0,slug:o,outreach_stage:c,status:i})}if(n==="/api/admin/import-from-github"&&e.method==="POST"){if(ye(e,r)!==be(a))return h({error:"Unauthorized"},401);let o=await e.json().catch(()=>({})),l=String(o.file||"data/seed-1000-churches.json").trim();if(!/^data\/[a-z0-9._-]+\.json$/i.test(l))return h({error:"Invalid file path"},400);let s=Math.max(0,Number(o.offset||0)||0),c=Math.max(1,Math.min(250,Number(o.limit||200)||200)),y=`https://raw.githubusercontent.com/Nicolaimoelle/openchurch-africa/main/${l}`,i=await fetch(y,{headers:{"User-Agent":"OpenChurchAfrica/1.0"}});if(!i.ok)return h({error:`Failed to fetch ${l}: HTTP ${i.status}`},502);let v=await i.json(),C=v.slice(s,s+c),$=`INSERT OR IGNORE INTO churches (
          slug, name, denomination, country, city, area, directions, phone, whatsapp,
          template, welcome_text, announcement, services_json, ministries_json,
          local_greeting, currency_code, mobile_money_label,
          verse_text, verse_ref, google_review_url,
          status, pastor_pin, magic_token, short_code, outreach_stage, source_note
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,P=C.map(E=>a.DB.prepare($).bind(String(E.slug||"").slice(0,60),String(E.name||"").slice(0,100),String(E.denomination||"Community Church").slice(0,60),String(E.country||"Kenya").slice(0,40),String(E.city||"").slice(0,50),String(E.area||"").slice(0,120),String(E.directions||"").slice(0,300),String(E.phone||"").slice(0,40),String(E.whatsapp||"").slice(0,40),String(E.template||"warm-community"),String(E.welcome_text||"").slice(0,500),String(E.announcement||"").slice(0,500),String(E.services_json||"[]"),String(E.ministries_json||"[]"),String(E.local_greeting||"").slice(0,40),String(E.currency_code||"KES").slice(0,8),String(E.mobile_money_label||"M-Pesa").slice(0,32),String(E.verse_text||"").slice(0,320),String(E.verse_ref||"").slice(0,60),String(E.google_review_url||"").slice(0,300),String(E.status||"live"),String(E.pastor_pin||"4821").slice(0,8),String(E.magic_token||"").slice(0,32),Number(E.short_code||0),String(E.outreach_stage||"ready"),String(E.source_note||"").slice(0,120)));P.length>0&&await a.DB.batch(P);let R=await a.DB.prepare("SELECT COUNT(*) as total FROM churches").first();return h({ok:!0,file:l,total_in_file:v.length,offset:s,processed:C.length,total_in_db:Number(R?.total||0)})}let S=n.match(/^\/api\/admin\/referral\/([a-zA-Z0-9_-]+)\/create$/);if(S&&e.method==="POST"){if(ye(e,r)!==be(a))return h({error:"Unauthorized"},401);let o=S[1],l=await a.DB.prepare("SELECT * FROM pastor_referrals WHERE id = ?").bind(o).first();if(!l)return h({error:"Referral not found"},404);let s=tt(l.church_name,l.city);await F(a,s)&&(s=`${s.slice(0,42)}-${crypto.randomUUID().slice(0,4)}`);let y=await Ze(a),i=at(),v=rt(),C=JSON.stringify([{day:"Sunday Service",time:"9:30 AM"}]),$=`Welcome to ${l.church_name} in ${l.city}, ${l.country}. You and your family are warmly invited to worship with us.`;return await a.DB.prepare(`INSERT INTO churches (
            slug, name, country, city, phone, whatsapp, template, welcome_text, services_json,
            show_giving, show_livestream, show_candles, status, pastor_pin, magic_token,
            short_code, outreach_stage, outreach_notes, source_note
          ) VALUES (?, ?, ?, ?, ?, ?, 'warm-community', ?, ?, 1, 0, 1, 'draft', ?, ?, ?, 'ready', ?, ?)`).bind(s,l.church_name,l.country||"Kenya",l.city,l.pastor_phone,l.pastor_phone,$,C,i,v,y,l.notes||"",`referral from ${l.referred_by_slug||"pastor"}`).run(),await a.DB.prepare("DELETE FROM pastor_referrals WHERE id = ?").bind(o).run(),h({ok:!0,slug:s,short_code:y,pastor_pin:i,magic_token:v},201)}let u=n.match(/^\/c\/([a-z0-9-]+)\/candle$/);if(u&&e.method==="POST"){let o=u[1];if(J(`candle:${o}:${d}`,10,6e4))return h({error:"Please wait a moment before lighting another candle."},429);let l=await F(a,o);if(!l||!l.show_candles)return new Response("Not found",{status:404});let s=await e.formData(),c=String(s.get("first_name")||"").trim().slice(0,40)||"Anonymous",y=String(s.get("intention")||"").trim().slice(0,120),i=crypto.randomUUID().replace(/-/g,"").slice(0,16);if(await a.DB.prepare("INSERT INTO prayer_candles (id, church_slug, first_name, intention, amen_count) VALUES (?, ?, ?, ?, 0)").bind(i,o,c,y).run(),(e.headers.get("accept")||"").includes("application/json")){let C=await a.DB.prepare("SELECT COUNT(*) as total FROM prayer_candles WHERE church_slug = ?").bind(o).first();return h({ok:!0,total:C?.total||1,candle:{id:i,first_name:c,intention:y,amen_count:0}})}let v=r.searchParams.get("lite")==="1"?"&lite=1":"";return Response.redirect(`${r.origin}/c/${o}?lit=1${v}#prayer-candle`,303)}let m=n.match(/^\/c\/([a-z0-9-]+)\/candle\/([a-zA-Z0-9_-]+)\/amen$/);if(m&&e.method==="POST"){let[,o,l]=m;if(J(`amen:${l}:${d}`,5,6e4))return h({error:"Already prayed Amen"},429);await a.DB.prepare("UPDATE prayer_candles SET amen_count = amen_count + 1 WHERE id = ? AND church_slug = ?").bind(l,o).run();let s=await a.DB.prepare("SELECT amen_count FROM prayer_candles WHERE id = ? AND church_slug = ?").bind(l,o).first();if((e.headers.get("accept")||"").includes("application/json"))return h({ok:!0,amen_count:s?.amen_count||1});let c=r.searchParams.get("lite")==="1"?"?lite=1":"";return Response.redirect(`${r.origin}/c/${o}${c}#prayer-candle`,303)}let x=n.match(/^\/(c|manage)\/([a-z0-9-]+)\/manifest\.webmanifest$/);if(x&&e.method==="GET"){let[,o,l]=x,s=await F(a,l);if(!s)return new Response("Not found",{status:404});let c=o==="manage",y=c?`${s.name.slice(0,14)} Pastor`:s.name.slice(0,18),i={name:c?`${s.name} \u2014 Pastor App`:s.name,short_name:y,description:c?`Update ${s.name} website by voice and photos.`:`${s.name} \u2014 ${s.city}, ${s.country}`,start_url:c?`/manage/${l}`:`/c/${l}`,scope:c?`/manage/${l}`:`/c/${l}`,display:"standalone",background_color:"#f8f7f4",theme_color:c?"#0d0d0d":s.accent_color||"#8c6d32",icons:[{src:`data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><rect width="192" height="192" rx="40" fill="#0d0d0d"/><path d="M96 34v124M56 76h80" stroke="#c8a96e" stroke-width="16" stroke-linecap="round"/></svg>')}`,sizes:"192x192",type:"image/svg+xml"}]};return new Response(JSON.stringify(i),{headers:{"Content-Type":"application/manifest+json; charset=utf-8","Cache-Control":"public, max-age=3600"}})}let A=n.match(/^\/c\/([a-z0-9-]+)\/visit$/);if(A&&e.method==="POST"){let o=A[1];if(J(`visit:${o}:${d}`,5,6e4))return h({error:"Please wait a moment before submitting again."},429);if(!await F(a,o))return new Response("Not found",{status:404});let s=await e.formData(),c=String(s.get("visitor_name")||"").trim().slice(0,60);if(!c)return h({error:"Name is required"},400);let y=String(s.get("visitor_phone")||s.get("phone")||"").trim().slice(0,40),i=String(s.get("visit_date")||"This Sunday").trim().slice(0,40),v=Math.max(1,Math.min(20,Number(s.get("party_size")||s.get("guests_count")||1)||1)),C=String(s.get("notes")||s.get("note")||"").trim().slice(0,200),$=crypto.randomUUID().replace(/-/g,"").slice(0,16);return await a.DB.prepare("INSERT INTO church_visits (id, church_slug, visitor_name, visitor_phone, visit_date, party_size, notes) VALUES (?, ?, ?, ?, ?, ?, ?)").bind($,o,c,y,i,v,C).run(),(e.headers.get("accept")||"").includes("application/json")?h({ok:!0,id:$},201):Response.redirect(`${r.origin}/c/${o}#visit`,303)}let b=n.match(/^\/c\/([a-z0-9-]+)\/care$/);if(b&&e.method==="POST"){let o=b[1];if(J(`care:${o}:${d}`,5,6e4))return h({error:"Please wait a moment before sending another message."},429);if(!await F(a,o))return new Response("Not found",{status:404});let s=await e.formData(),c=String(s.get("sender_name")||"").trim().slice(0,60),y=String(s.get("message")||"").trim().slice(0,500);if(!c||!y)return h({error:"Name and message are required"},400);let i=String(s.get("sender_phone")||s.get("phone")||"").trim().slice(0,40),v=String(s.get("topic")||"Prayer & Counseling").trim().slice(0,60),C=crypto.randomUUID().replace(/-/g,"").slice(0,16);return await a.DB.prepare("INSERT INTO pastor_messages (id, church_slug, sender_name, sender_phone, topic, message) VALUES (?, ?, ?, ?, ?, ?)").bind(C,o,c,i,v,y).run(),(e.headers.get("accept")||"").includes("application/json")?h({ok:!0,id:C},201):Response.redirect(`${r.origin}/c/${o}#pastor-care`,303)}let _=n.match(/^\/c\/([a-z0-9-]+)\/testimony$/);if(_&&e.method==="POST"){let o=_[1];if(J(`testimony:${o}:${d}`,5,6e4))return h({error:"Please wait a moment."},429);if(!await F(a,o))return new Response("Not found",{status:404});let s=await e.formData(),c=String(s.get("author_name")||"").trim().slice(0,50)||"Church Member",y=String(s.get("body")||"").trim().slice(0,220);if(!y)return h({error:"Testimony text is required"},400);let i=crypto.randomUUID().replace(/-/g,"").slice(0,16);return await a.DB.prepare("INSERT INTO church_testimonies (id, church_slug, author_name, body, praise_count) VALUES (?, ?, ?, ?, 0)").bind(i,o,c,y).run(),(e.headers.get("accept")||"").includes("application/json")?h({ok:!0,testimony:{id:i,author_name:c,body:y,praise_count:0}},201):Response.redirect(`${r.origin}/c/${o}#testimonies`,303)}let D=n.match(/^\/c\/([a-z0-9-]+)\/testimony\/([a-zA-Z0-9_-]+)\/praise$/);if(D&&e.method==="POST"){let[,o,l]=D;if(J(`praise:${l}:${d}`,5,6e4))return h({error:"Already praised"},429);await a.DB.prepare("UPDATE church_testimonies SET praise_count = praise_count + 1 WHERE id = ? AND church_slug = ?").bind(l,o).run();let s=await a.DB.prepare("SELECT praise_count FROM church_testimonies WHERE id = ? AND church_slug = ?").bind(l,o).first();return(e.headers.get("accept")||"").includes("application/json")?h({ok:!0,praise_count:s?.praise_count||1}):Response.redirect(`${r.origin}/c/${o}#testimonies`,303)}if(n==="/partners"&&e.method==="GET"){let o=await a.DB.prepare("SELECT COUNT(*) as total FROM churches").first();return V(Ue(Number(o?.total||0),r.origin))}if(n==="/api/partners"&&e.method==="POST"){if(J(`partners:${d}`,10,6e4))return h({error:"Too many requests"},429);let o=await e.json().catch(()=>({})),l=String(o.council_name||"").trim().slice(0,120),s=String(o.contact_name||"").trim().slice(0,80);if(!l||!s)return h({error:"Council and contact name are required"},400);let c=crypto.randomUUID().replace(/-/g,"").slice(0,16);return await a.DB.prepare("INSERT INTO council_partners (id, council_name, contact_name, role_title, country, email, phone, church_count, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(c,l,s,String(o.role_title||"").slice(0,80),String(o.country||"").slice(0,50),String(o.email||"").slice(0,100),String(o.phone||"").slice(0,40),Math.max(1,Math.min(5e4,Math.round(Number(o.church_count||10)))),String(o.notes||"").slice(0,600)).run(),h({ok:!0,id:c},201)}if(n==="/api/ussd"&&e.method==="POST")return qe(e,a);let T=n.match(/^\/c\/([a-z0-9-]+)\/rsvp$/);if(T&&e.method==="POST"){let o=T[1];if(J(`rsvp:${o}:${d}`,8,6e4))return h({error:"Too many requests"},429);if(!await F(a,o))return h({error:"Church not found"},404);let s=await e.json().catch(()=>({})),c=String(s.attendee_name||"").trim().slice(0,80),y=String(s.event_title||"Church Event").trim().slice(0,90);if(!c)return h({error:"Name is required"},400);let i=crypto.randomUUID().replace(/-/g,"").slice(0,16);return await a.DB.prepare("INSERT INTO church_rsvps (id, church_slug, event_title, attendee_name, attendee_phone, party_size, notes) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(i,o,y,c,String(s.attendee_phone||"").slice(0,40),Math.max(1,Math.min(30,Math.round(Number(s.party_size||1)))),String(s.notes||"").slice(0,200)).run(),h({ok:!0,id:i},201)}let L=n.match(/^\/manage\/([a-z0-9-]+)\/doc\/(baptism|dedication|membership|appreciation|funeral|guides|treasury-report)$/);if(L&&e.method==="GET"){let[,o,l]=L,s=await F(a,o);if(!s)return new Response("Church not found",{status:404});let c;if(l==="treasury-report"){let i=(await a.DB.prepare("SELECT entry_type, category, channel, amount, entry_date, note FROM church_ledger WHERE church_slug = ? ORDER BY entry_date DESC, created_at DESC LIMIT 120").bind(o).all()).results||[],v=i.filter($=>$.entry_type!=="expense").reduce(($,P)=>$+Number(P.amount||0),0),C=i.filter($=>$.entry_type==="expense").reduce(($,P)=>$+Number(P.amount||0),0);c={month:new Date().toLocaleDateString("en-GB",{month:"long",year:"numeric"}),totalIncome:v,totalExpense:C,balance:v-C,rows:i}}return V(Fe(s,l,r.searchParams,c))}let B=n.match(/^\/api\/church\/([a-z0-9-]+)\/(?:(export)|os\/([a-z-]+)(?:\/([a-zA-Z0-9_-]+))?)$/);if(B){let[,o,l,s,c]=B,y=await F(a,o);if(!y)return h({error:"Church not found"},404);let i=nt(e,y);return i?Ye(e,a,y,i,l?"export":s,c):h({error:"Invalid Pastor PIN, Magic Key, or Staff Helper Key"},401)}let N=n.match(/^\/c\/([a-z0-9-]+)(?:\/(notices|poster|resources|calendar\.ics|contact\.vcf))?$/);if(N&&e.method==="GET"){let[,o,l]=N,s=await F(a,o);if(!s)return new Response("Church not found",{status:404});if(l==="resources"){let R=await a.DB.prepare("SELECT title, language, lyrics FROM church_hymns WHERE church_slug = ? ORDER BY title ASC LIMIT 50").bind(o).all();return V(Ge(s,R.results||[]))}if(l==="notices"){let R=await te(a,o);return V(Ie(s,R,pe(e,r)))}if(l==="poster"){let R=await te(a,o);return V(Be(s,`${r.origin}/c/${s.slug}`,R))}if(l==="calendar.ics"){let R=await te(a,o);return new Response(Re(s,R),{headers:{"Content-Type":"text/calendar; charset=utf-8","Content-Disposition":`attachment; filename="${s.slug}-calendar.ics"`}})}if(l==="contact.vcf")return new Response(Ne(s,r.origin),{headers:{"Content-Type":"text/vcard; charset=utf-8","Content-Disposition":`attachment; filename="${s.slug}.vcf"`}});let[c,y,i,v,C]=await Promise.all([oe(a,o),he(a,o),te(a,o),fe(a,o),Ae(a,o)]),$=r.searchParams.get("lit")==="1",P=pe(e,r)?Ce(s,`${r.origin}/c/${s.slug}`,y,$,i):ge(s,c,r.origin,y,$,i,v,C);return V(P)}let z=n.match(/^\/manage\/([a-z0-9-]+)$/);if(z&&e.method==="GET"){let o=z[1],l=await F(a,o);if(!l)return new Response("Church not found",{status:404});if(!l.helper_token){let W=crypto.randomUUID().replace(/-/g,"").slice(0,18);await a.DB.prepare("UPDATE churches SET helper_token = ? WHERE slug = ?").bind(W,o).run(),l.helper_token=W}let s=(r.searchParams.get("key")||"").trim(),c=(r.searchParams.get("helper")||"").trim(),y=!!(c&&l.helper_token&&c===l.helper_token),[i,v,C,$,P,R,E,U]=await Promise.all([oe(a,o),te(a,o),he(a,o),fe(a,o),Ae(a,o),Xe(a,o),y?Promise.resolve([]):Qe(a,o),y?Promise.resolve([]):ve(a,o)]);return V(He(l,i,r.origin,v,C,s,$,P,R,E,U,y?c:""))}if(n==="/api/referrals"&&e.method==="POST"){if(J(`referral:${d}`,10,6e4))return h({error:"Too many requests"},429);let o=await e.json(),l=String(o.church_name||"").trim().slice(0,120),s=String(o.city||"").trim().slice(0,80),c=String(o.country||"Kenya").trim().slice(0,80),y=String(o.pastor_phone||"").trim().slice(0,40),i=String(o.referred_by_slug||"").trim().slice(0,80);if(!l||!s||!y)return h({error:"church_name, city, and pastor_phone are required"},400);let v=crypto.randomUUID();return await a.DB.prepare("INSERT INTO pastor_referrals (id, referred_by_slug, church_name, city, country, pastor_phone) VALUES (?, ?, ?, ?, ?, ?)").bind(v,i,l,s,c,y).run(),h({ok:!0,id:v},201)}let M=n.match(/^\/api\/church\/([a-z0-9-]+)\/(verify-pin|approve|update|photos|notices|candles|transcribe|audio|sermons|testimonies|visits|care|care-list|helper-token)(?:\/([a-zA-Z0-9_-]+))?$/);if(M){let[,o,l,s]=M,c=await F(a,o);if(!c)return h({error:"Church not found"},404);let y=nt(e,c);if(!y)return h({error:"Invalid Pastor PIN, Magic Key, or Staff Helper Key"},401);if(y==="helper"&&(l==="care"||l==="care-list"||l==="helper-token"))return h({error:"This pastoral care tool is strictly Pastor-only."},403);if(l==="helper-token"&&e.method==="POST"){let i=crypto.randomUUID().replace(/-/g,"").slice(0,18);return await a.DB.prepare("UPDATE churches SET helper_token = ?, updated_at = datetime('now') WHERE slug = ?").bind(i,o).run(),h({ok:!0,helper_token:i})}if(l==="care-list"&&e.method==="POST"){let i=await e.json(),v=String(i.member_name||"").trim().slice(0,80);if(!v)return h({error:"Member name is required"},400);let C=String(i.member_phone||"").trim().slice(0,40),$=String(i.category||"Hospital Visit").trim().slice(0,50),P=String(i.notes||"").trim().slice(0,260),R=crypto.randomUUID().replace(/-/g,"").slice(0,16);await a.DB.prepare("INSERT INTO care_checklist (id, church_slug, member_name, member_phone, category, notes, visited) VALUES (?, ?, ?, ?, ?, ?, 0)").bind(R,o,v,C,$,P).run();let E=await ve(a,o);return h({ok:!0,id:R,careChecklist:E},201)}if(l==="care-list"&&e.method==="PATCH"&&s){await a.DB.prepare("UPDATE care_checklist SET visited = CASE WHEN visited = 1 THEN 0 ELSE 1 END WHERE id = ? AND church_slug = ?").bind(s,o).run();let i=await ve(a,o);return h({ok:!0,careChecklist:i})}if(l==="care-list"&&e.method==="DELETE"&&s){await a.DB.prepare("DELETE FROM care_checklist WHERE id = ? AND church_slug = ?").bind(s,o).run();let i=await ve(a,o);return h({ok:!0,careChecklist:i})}if(l==="verify-pin"&&e.method==="POST")return h({ok:!0,role:y});if(l==="approve"&&e.method==="POST")return await a.DB.prepare("UPDATE churches SET status = 'live', updated_at = datetime('now') WHERE slug = ?").bind(o).run(),console.log(JSON.stringify({event:"church_approved",slug:o})),h({ok:!0,status:"live"});if(l==="transcribe"&&e.method==="POST"){if(!a.AI)return h({error:"Cloudflare Workers AI is not enabled on this deployment."},503);let v=(await e.formData()).get("audio");if(!(v instanceof File))return h({error:"Audio clip is required"},400);if(v.size>2*1024*1024)return h({error:"Voice clip must be under 2 MB"},400);let C=new Uint8Array(await v.arrayBuffer()),$=await a.AI.run("@cf/openai/whisper",{audio:Array.from(C)}),P=String($?.text||"").trim();return h({ok:!0,text:P})}if(l==="audio"&&e.method==="POST"){let i=await e.formData(),v=i.get("audio"),C=String(i.get("title")||"Weekly Word from the Pastor").trim().slice(0,80);if(!(v instanceof File))return h({error:"Audio file is required"},400);if(v.size>650*1024)return h({error:"Keep voice encouragement under 650 KB (~1-2 minutes) for 3G phones."},400);let $=ot(new Uint8Array(await v.arrayBuffer())),P=v.type||"audio/webm";return await a.DB.prepare("UPDATE churches SET audio_data = ?, audio_mime = ?, audio_title = ?, updated_at = datetime('now') WHERE slug = ?").bind($,P,C,o).run(),h({ok:!0,audio_title:C,has_audio:!0})}if(l==="audio"&&e.method==="DELETE")return await a.DB.prepare("UPDATE churches SET audio_data = '', audio_mime = '', audio_title = '', updated_at = datetime('now') WHERE slug = ?").bind(o).run(),h({ok:!0,has_audio:!1});if(l==="notices"&&e.method==="POST"){let i=await e.json(),v=String(i.title||"").trim().slice(0,90),C=String(i.event_date||"").trim().slice(0,40),$=String(i.month_label||"").trim().slice(0,30),P=String(i.body||"").trim().slice(0,300);if(!v)return h({error:"Notice title is required"},400);let R=crypto.randomUUID().replace(/-/g,"").slice(0,16);await a.DB.prepare("INSERT INTO church_notices (id, church_slug, month_label, title, body, event_date, pinned) VALUES (?, ?, ?, ?, ?, ?, 1)").bind(R,o,$,v,P,C).run(),await a.DB.prepare("UPDATE churches SET updated_at = datetime('now') WHERE slug = ?").bind(o).run();let E=await te(a,o);return h({ok:!0,id:R,notices:E,monthlySmsParts:se(c,E)},201)}if(l==="notices"&&e.method==="DELETE"&&s){await a.DB.prepare("DELETE FROM church_notices WHERE id = ? AND church_slug = ?").bind(s,o).run();let i=await te(a,o);return h({ok:!0,notices:i,monthlySmsParts:se(c,i)})}if(l==="candles"&&e.method==="DELETE"&&s){await a.DB.prepare("DELETE FROM prayer_candles WHERE id = ? AND church_slug = ?").bind(s,o).run();let i=await he(a,o);return h({ok:!0,candles:i})}if(l==="sermons"&&e.method==="POST"){let i=await e.json(),v=String(i.title||"").trim().slice(0,90);if(!v)return h({error:"Sermon title is required"},400);let C=String(i.speaker||"").trim().slice(0,60),$=String(i.scripture||"").trim().slice(0,60),P=String(i.preached_date||"").trim().slice(0,30),R=q(String(i.media_url||"")),E=String(i.summary||"").trim().slice(0,400),U=crypto.randomUUID().replace(/-/g,"").slice(0,16);await a.DB.prepare("INSERT INTO church_sermons (id, church_slug, title, speaker, scripture, summary, media_url, preached_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind(U,o,v,C,$,E,R,P).run();let W=await fe(a,o);return h({ok:!0,id:U,sermons:W},201)}if(l==="sermons"&&e.method==="DELETE"&&s){await a.DB.prepare("DELETE FROM church_sermons WHERE id = ? AND church_slug = ?").bind(s,o).run();let i=await fe(a,o);return h({ok:!0,sermons:i})}if(l==="visits"&&e.method==="DELETE"&&s){await a.DB.prepare("DELETE FROM church_visits WHERE id = ? AND church_slug = ?").bind(s,o).run();let i=await Xe(a,o);return h({ok:!0,visits:i})}if(l==="care"&&e.method==="DELETE"&&s){await a.DB.prepare("DELETE FROM pastor_messages WHERE id = ? AND church_slug = ?").bind(s,o).run();let i=await Qe(a,o);return h({ok:!0,careMessages:i})}if(l==="testimonies"&&e.method==="DELETE"&&s){await a.DB.prepare("DELETE FROM church_testimonies WHERE id = ? AND church_slug = ?").bind(s,o).run();let i=await Ae(a,o);return h({ok:!0,testimonies:i})}if(l==="update"&&e.method==="POST"){let i=await e.json(),v=c.announcement,C=j(c.services_json),$=c.mpesa_paybill,P=c.mpesa_account,R=["Church details updated"];if(typeof i.voiceCommand=="string"&&i.voiceCommand.trim()){let I=Me(i.voiceCommand,C);v=I.announcement,C=I.services,I.mpesa_paybill&&($=I.mpesa_paybill),I.mpesa_account&&(P=I.mpesa_account),R=I.summary}else typeof i.announcement=="string"&&(v=i.announcement.slice(0,600)),Array.isArray(i.services)&&(C=i.services.filter(I=>I&&typeof I.day=="string"&&typeof I.time=="string").map(I=>({day:I.day.trim().slice(0,60),time:I.time.trim().slice(0,40)})).filter(I=>I.day&&I.time).slice(0,12)),typeof i.mpesa_paybill=="string"&&($=i.mpesa_paybill.trim().slice(0,32)),typeof i.mpesa_account=="string"&&(P=i.mpesa_account.trim().slice(0,48));let E=typeof i.welcome_text=="string"?i.welcome_text.slice(0,500):c.welcome_text,U=typeof i.directions=="string"?i.directions.slice(0,400):c.directions,W=typeof i.phone=="string"?i.phone.trim().slice(0,40):c.phone,G=typeof i.whatsapp=="string"?i.whatsapp.trim().slice(0,40):c.whatsapp,Y=typeof i.livestream_url=="string"?q(i.livestream_url):c.livestream_url,Z=typeof i.template=="string"&&Ke.has(i.template)?i.template:c.template,X=typeof i.accent_color=="string"&&(/^#[0-9a-fA-F]{6}$/.test(i.accent_color)||i.accent_color==="")?i.accent_color:c.accent_color,Q=i.hero_focus==="top"||i.hero_focus==="center"||i.hero_focus==="bottom"?i.hero_focus:c.hero_focus||"center",le=typeof i.local_greeting=="string"?i.local_greeting.trim().slice(0,40):c.local_greeting||"",ce=typeof i.google_review_url=="string"?i.google_review_url.trim()?q(i.google_review_url):"":c.google_review_url||"",we=typeof i.verse_text=="string"?i.verse_text.trim().slice(0,320):c.verse_text||"",Se=typeof i.verse_ref=="string"?i.verse_ref.trim().slice(0,60):c.verse_ref||"",de=c.ministries_json||"[]";if(Array.isArray(i.ministries)){let I=i.ministries.filter(ae=>ae&&typeof ae.name=="string"&&ae.name.trim()).map(ae=>({name:String(ae.name||"").trim().slice(0,60),schedule:String(ae.schedule||"").trim().slice(0,50),description:String(ae.description||"").trim().slice(0,180)})).slice(0,10);de=JSON.stringify(I)}let w=typeof i.project_title=="string"?i.project_title.trim().slice(0,90):c.project_title||"",ee=i.project_goal!==void 0?Math.max(0,Math.min(1e8,Math.round(Number(i.project_goal)||0))):Number(c.project_goal||0),re=i.project_raised!==void 0?Math.max(0,Math.min(1e8,Math.round(Number(i.project_raised)||0))):Number(c.project_raised||0),st=typeof i.project_note=="string"?i.project_note.trim().slice(0,220):c.project_note||"",lt=typeof i.currency_code=="string"&&/^[A-Z]{3}$/.test(i.currency_code.trim().toUpperCase())?i.currency_code.trim().toUpperCase():c.currency_code||"KES",ct=typeof i.mobile_money_label=="string"&&i.mobile_money_label.trim()?i.mobile_money_label.trim().slice(0,32):c.mobile_money_label||"M-Pesa",dt=typeof i.church_season=="string"&&Mt.has(i.church_season.trim())?i.church_season.trim():c.church_season||"normal",pt=typeof i.show_giving=="boolean"?i.show_giving?1:0:c.show_giving,mt=typeof i.show_livestream=="boolean"?i.show_livestream?1:0:c.show_livestream,ut=typeof i.show_candles=="boolean"?i.show_candles?1:0:c.show_candles;await a.DB.prepare(`UPDATE churches SET
              welcome_text = ?, announcement = ?, services_json = ?, directions = ?,
              phone = ?, whatsapp = ?, mpesa_paybill = ?, mpesa_account = ?,
              livestream_url = ?, template = ?, accent_color = ?,
              hero_focus = ?, local_greeting = ?, google_review_url = ?, verse_text = ?, verse_ref = ?,
              ministries_json = ?, project_title = ?, project_goal = ?, project_raised = ?, project_note = ?,
              currency_code = ?, mobile_money_label = ?, church_season = ?,
              show_giving = ?, show_livestream = ?, show_candles = ?, updated_at = datetime('now')
            WHERE slug = ?`).bind(E,v,JSON.stringify(C),U,W,G,$,P,Y,Z,X,Q,le,ce,we,Se,de,w,ee,re,st,lt,ct,dt,pt,mt,ut,o).run();let ke=await F(a,o);return h({ok:!0,church:Lt(ke),smsText:ne(ke),reviewInviteText:ue(ke,r.origin),summary:R})}if(l==="photos"&&e.method==="POST"){let i=await e.formData(),v=i.get("file"),C=String(i.get("role")||"gallery"),$=C==="hero"||C==="logo"?C:"gallery",P=String(i.get("caption")||"").trim().slice(0,120),R=Math.max(1,Math.min(2048,Number(i.get("size_kb")||80)));if(!(v instanceof File))return h({error:"Image file is required"},400);if(v.size>2*1024*1024)return h({error:"Compressed image must be under 2 MB"},400);let E=await oe(a,o);if($==="gallery"&&E.filter(Q=>Q.role==="gallery").length>=15)return h({error:"Maximum 15 gallery photos reached. Delete an older photo first."},400);let U=crypto.randomUUID().replace(/-/g,"").slice(0,16),W=v.type==="image/png"?"png":"jpg",G=`${o}/${$}-${U}.${W}`,Y=await v.arrayBuffer(),Z="";if(a.PHOTOS)await a.PHOTOS.put(G,Y,{httpMetadata:{contentType:v.type||"image/jpeg"}});else{if(Y.byteLength>450*1024)return h({error:"Compressed photo must be under 450 KB"},400);Z=ot(new Uint8Array(Y))}await a.DB.prepare("INSERT INTO church_photos (id, church_slug, r2_key, caption, role, size_kb, photo_data, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind(U,o,G,P,$,R,Z,E.length).run(),$==="hero"?await a.DB.prepare("UPDATE churches SET hero_photo_key = ?, updated_at = datetime('now') WHERE slug = ?").bind(G,o).run():$==="logo"&&await a.DB.prepare("UPDATE churches SET logo_photo_key = ?, updated_at = datetime('now') WHERE slug = ?").bind(G,o).run();let X=await oe(a,o);return h({ok:!0,id:U,r2_key:G,photos:X},201)}if(l==="photos"&&e.method==="DELETE"&&s){let i=await a.DB.prepare("SELECT id, church_slug, r2_key FROM church_photos WHERE id = ? AND church_slug = ?").bind(s,o).first();if(!i)return h({error:"Photo not found"},404);a.PHOTOS&&await a.PHOTOS.delete(i.r2_key),await a.DB.prepare("DELETE FROM church_photos WHERE id = ?").bind(s).run(),c.hero_photo_key===i.r2_key&&await a.DB.prepare("UPDATE churches SET hero_photo_key = '' WHERE slug = ?").bind(o).run(),c.logo_photo_key===i.r2_key&&await a.DB.prepare("UPDATE churches SET logo_photo_key = '' WHERE slug = ?").bind(o).run();let v=await oe(a,o);return h({ok:!0,photos:v})}}return new Response("Not found",{status:404})}catch(f){return console.error(JSON.stringify({event:"worker_error",path:n,message:String(f)})),h({error:"Internal server error"},500)}}};export{va as default};
//# sourceMappingURL=index.js.map

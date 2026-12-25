var ot=Object.defineProperty;var d=(e,t)=>ot(e,"name",{value:t,configurable:!0});var rt=/nokia|kaios|opera mini|operamini|ucbrowser|ucweb|blackberry|symbian|series40|s40|midp|cldc|wap|netfront|obigo|dorado|maui/i;function ce(e,t){let o=t.searchParams.get("lite");if(o==="1"||o==="true")return!0;if(o==="0"||o==="false")return!1;let l=e.headers.get("user-agent")||"";return rt.test(l)}d(ce,"isLiteRequest");function a(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}d(a,"escapeHtml");function H(e){let t=String(e||"").trim();return t&&/^https?:\/\//i.test(t)?t:""}d(H,"sanitizeUrl");function z(e){try{let t=JSON.parse(e);return Array.isArray(t)?t.filter(o=>o&&typeof o.day=="string"&&typeof o.time=="string").map(o=>({day:o.day.trim(),time:o.time.trim()})).filter(o=>o.day.length>0&&o.time.length>0):[]}catch{return[]}}d(z,"parseServices");function de(e){return String(e||"").replace(/[^\d+]/g,"")}d(de,"cleanTelHref");function Ae(e,t){let o=String(e||"").replace(/\D/g,"");if(!o)return"";let l=encodeURIComponent(`Hello ${t}, I found your church website and would like to connect.`);return`https://wa.me/${o}?text=${l}`}d(Ae,"cleanWhatsAppHref");function re(e){let t=new Date(e||Date.now());return Number.isNaN(t.getTime())?"Recently updated":t.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}d(re,"formatLastUpdated");function ie(e){let t=z(e.services_json),o=t[0]?` ${t[0].day}: ${t[0].time}.`:"",l=e.area?` Loc: ${e.area}.`:"",u=e.phone?` Call ${e.phone}`:"",b=e.announcement?` ${e.announcement}`:"",w=`${e.name}:${b}${o}${l}${u}`.replace(/\s+/g," ").trim();return w.length<=160?w:`${w.slice(0,157)}...`}d(ie,"buildSmsBulletin");function ne(e,t){if(t.length===0)return[ie(e)];let o=t.slice(0,6).map(_=>{let v=_.event_date?` (${_.event_date})`:"",m=_.body?` - ${_.body}`:"";return`${_.title}${v}${m}`.replace(/\s+/g," ").trim()}),l=`${e.name} Monthly Notices: ${o.join(" | ")}`;if(l.length<=160)return[l];let u=[],b=`${e.name} Notices:`;for(let _ of o){let v=`${b} ${_};`;v.length<=152?b=v:(b.length>`${e.name} Notices:`.length&&u.push(b.trim()),b=`${e.name}: ${_};`.slice(0,152))}b.trim()&&u.push(b.trim());let w=u.length;return u.map((_,v)=>w>1?`(${v+1}/${w}) ${_}`.slice(0,160):_.slice(0,160))}d(ne,"buildMonthlySmsBroadcast");function ke(e){let t=String(e||"").trim().toLowerCase();return t.includes("kenya")||t.includes("uganda")||t.includes("tanzania")||t.includes("ethiopia")?3:t.includes("south africa")||t.includes("zambia")||t.includes("zimbabwe")||t.includes("malawi")||t.includes("rwanda")||t.includes("botswana")||t.includes("namibia")?2:t.includes("nigeria")||t.includes("cameroon")?1:t.includes("ghana")||t.includes("sierra leone")||t.includes("liberia")||t.includes("gambia")?0:3}d(ke,"getCountryUtcOffsetHours");function Pe(e,t=[]){let o=z(e.services_json),l=/adventist|sda/i.test(`${e.denomination} ${e.name}`),u=l?6:0,b=l?"Sabbath Worship":"Sunday Worship",w=`${e.name} \u2014 ${b}`,_=e.directions||e.area||`${e.city}, ${e.country}`,v=[e.announcement,o.length>0?`Services: ${o.map(r=>`${r.day} ${r.time}`).join(", ")}`:"",e.phone?`Phone: ${e.phone}`:""].filter(Boolean).join("\\n"),m=ke(e.country),A=Math.max(0,9-m),T=new Date,M=(u-T.getUTCDay()+7)%7||7,S=new Date(Date.UTC(T.getUTCFullYear(),T.getUTCMonth(),T.getUTCDate()+M,A,0,0)),I=new Date(S.getTime()+7200*1e3),$=d(r=>r.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z"),"fmt"),P=d(r=>String(r||"").replace(/[\r\n]+/g," ").replace(/([,;])/g,"\\$1"),"cleanIcs"),O=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//OpenChurch Africa//EN","CALSCALE:GREGORIAN","METHOD:PUBLISH",`X-WR-CALNAME:${P(e.name)}`,"BEGIN:VEVENT",`UID:${e.slug}-weekly-worship@openchurch-africa`,`DTSTAMP:${$(T)}`,`DTSTART:${$(S)}`,`DTEND:${$(I)}`,`RRULE:FREQ=WEEKLY;BYDAY=${l?"SA":"SU"}`,`SUMMARY:${P(w)}`,`LOCATION:${P(_)}`,`DESCRIPTION:${v.replace(/[\r\n]+/g," ")}`,"BEGIN:VALARM","TRIGGER:-PT24H","ACTION:DISPLAY",`DESCRIPTION:Tomorrow: ${P(w)}`,"END:VALARM","BEGIN:VALARM","TRIGGER:-PT2H","ACTION:DISPLAY",`DESCRIPTION:In 2 hours: ${P(w)}`,"END:VALARM","END:VEVENT"];for(let r=0;r<Math.min(t.length,12);r++){let s=t[r],n=s.event_date?new Date(s.event_date):null,c=n&&!isNaN(n.getTime())?new Date(Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate(),A,0,0)):new Date(S.getTime()+(r+1)*7*24*60*60*1e3),f=new Date(c.getTime()+7200*1e3);O.push("BEGIN:VEVENT",`UID:${e.slug}-notice-${s.id}@openchurch-africa`,`DTSTAMP:${$(T)}`,`DTSTART:${$(c)}`,`DTEND:${$(f)}`,`SUMMARY:${P(`${e.name}: ${s.title}`)}`,`LOCATION:${P(_)}`,`DESCRIPTION:${P(s.body||s.event_date||s.month_label||e.name)}`,"BEGIN:VALARM","TRIGGER:-PT24H","ACTION:DISPLAY",`DESCRIPTION:Reminder: ${P(s.title)}`,"END:VALARM","END:VEVENT")}return O.push("END:VCALENDAR"),O.join(`\r
`)}d(Pe,"buildSundayIcs");function Re(e,t){let o=e.trim(),l=t.map(S=>({...S})),u=[],b=d((S,I,$)=>{let P=l.findIndex(O=>S.test(O.day));P>=0?l[P].time=$:l.push({day:I,time:$})},"upsertService"),w=d((S,I)=>{let $=S.trim().toUpperCase().replace(/\s+/g," ");return $.includes("AM")||$.includes("PM")?$:`${$} ${I}`},"normalizeTime"),_=o.match(/(?:sunday|next\s+mass|\bmass\b)[^0-9]{0,30}(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i);if(_){let S=w(_[1],"AM");b(/sunday|mass/i,"Sunday Service",S),u.push(`Sunday Service \u2192 ${S}`)}let v=o.match(/(?:wednesday|midweek|prayer)[^0-9]{0,25}(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i);if(v){let S=w(v[1],"PM");b(/wednesday|prayer|midweek/i,"Wednesday Prayer",S),u.push(`Wednesday Prayer \u2192 ${S}`)}let m=o.match(/(?:saturday|youth|choir)[^0-9]{0,25}(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i);if(m){let S=w(m[1],"PM");b(/saturday|youth|choir/i,"Saturday Youth & Choir",S),u.push(`Saturday Youth & Choir \u2192 ${S}`)}let N,A=o.match(/paybill\s*(?:number|is|to)?\s*(\d{5,8})/i);A&&(N=A[1],u.push(`M-Pesa Paybill \u2192 ${N}`));let T,M=o.match(/account\s+(?:name\s+)?(?:is\s+|to\s+)?([a-z0-9\s-]{2,28})/i);return M&&(T=M[1].split(/[.,;!?]/)[0].trim().toUpperCase().replace(/\s+/g,"-"),u.push(`M-Pesa Account \u2192 ${T}`)),u.unshift("Weekly announcement updated"),{announcement:o,services:l,mpesa_paybill:N,mpesa_account:T,summary:u}}d(Re,"parsePastorVoiceCommand");function Me(e){if(!e)return[];try{let t=JSON.parse(e);return Array.isArray(t)?t.filter(o=>o&&typeof o.name=="string"&&o.name.trim()).map(o=>({name:String(o.name).trim().slice(0,60),schedule:String(o.schedule||"").trim().slice(0,60),description:String(o.description||"").trim().slice(0,180)})).slice(0,10):[]}catch{return[]}}d(Me,"parseMinistries");function _e(e){let t=H(e.google_review_url||"");return t||`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.name}, ${e.city}, ${e.country}`)}`}d(_e,"buildGoogleReviewUrl");function pe(e,t){let o=_e(e);return`Thank you for worshipping with ${e.name} in ${e.city}! If our church blessed you or your family, a quick Google review helps neighbours and newcomers find us: ${o} \u2014 God bless you! (${t}/c/${e.slug})`}d(pe,"buildReviewInviteMessage");function Le(e,t){let o=d(b=>(b||"").replace(/[\r\n,;]/g," ").trim(),"esc"),l=e.short_code>0?`${t}/${e.short_code}`:`${t}/c/${e.slug}`;return`${["BEGIN:VCARD","VERSION:3.0",`FN:${o(e.name)}`,`ORG:${o(e.name)}`,e.phone?`TEL;TYPE=CELL,VOICE:${o(e.phone)}`:"",`ADR;TYPE=WORK:;;${o(e.area||e.directions)};${o(e.city)};;;${o(e.country)}`,`URL:${l}`,`NOTE:Sunday worship & Monthly Village Noticeboard at ${l}`,"END:VCARD"].filter(Boolean).join(`\r
`)}\r
`}d(Le,"buildChurchVCard");var F=d((e,t)=>`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${t}</svg>`,"base"),R={phone:d((e=16)=>F(e,'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>'),"phone"),whatsapp:d((e=16)=>F(e,'<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>'),"whatsapp"),mapPin:d((e=16)=>F(e,'<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'),"mapPin"),calendar:d((e=16)=>F(e,'<rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>'),"calendar"),candle:d((e=16)=>F(e,'<path d="M12 2c1.8 2.4 2.2 4.5 0 6.5-2.2-2-1.8-4.1 0-6.5Z"/><rect x="8.5" y="10.5" width="7" height="11.5" rx="1.5"/>'),"candle"),mic:d((e=16)=>F(e,'<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>'),"mic"),megaphone:d((e=16)=>F(e,'<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>'),"megaphone"),sanctuary:d((e=22)=>F(e,'<path d="M12 3v4"/><path d="M10 5h4"/><path d="M5 21V11l7-4 7 4v10"/><path d="M9 21v-5a3 3 0 0 1 6 0v5"/><path d="M3 21h18"/>'),"sanctuary"),community:d((e=22)=>F(e,'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),"community"),amen:d((e=14)=>F(e,'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'),"amen")};var Ne={"warm-community":{label:"Warm Community",bg:"#fbfaf7",surface:"#ffffff",surfaceWarm:"#f4efe6",accent:"#8c4427",accentDeep:"#5c2814",accentSoft:"#f9ede6",gold:"#b5893e",goldSoft:"rgba(181, 137, 62, 0.14)",ink:"#171513",inkSoft:"#49433d",muted:"#736c64",line:"rgba(23, 21, 19, 0.09)",lineStrong:"rgba(23, 21, 19, 0.18)",headerBg:"rgba(251, 250, 247, 0.88)",dark:!1},"classic-sanctuary":{label:"Classic Sanctuary",bg:"#f8f7f3",surface:"#ffffff",surfaceWarm:"#efede6",accent:"#1b365d",accentDeep:"#10223d",accentSoft:"#eaf0f7",gold:"#a67c37",goldSoft:"rgba(166, 124, 55, 0.14)",ink:"#121620",inkSoft:"#404856",muted:"#68707f",line:"rgba(18, 22, 32, 0.09)",lineStrong:"rgba(18, 22, 32, 0.18)",headerBg:"rgba(248, 247, 243, 0.88)",dark:!1},"modern-worship":{label:"Modern Worship & Youth",bg:"#0b1210",surface:"#111c18",surfaceWarm:"#16241f",accent:"#10b981",accentDeep:"#059669",accentSoft:"rgba(16, 185, 129, 0.14)",gold:"#d4a853",goldSoft:"rgba(212, 168, 83, 0.16)",ink:"#f3f7f4",inkSoft:"#c2d3c9",muted:"#8aa195",line:"rgba(255, 255, 255, 0.10)",lineStrong:"rgba(255, 255, 255, 0.20)",headerBg:"rgba(11, 18, 16, 0.86)",dark:!0}};function it(e){let t=Ne[e.template]||Ne["warm-community"],o=/^#[0-9a-fA-F]{6}$/.test(e.accent_color||"")?e.accent_color:"";return o?{...t,accent:o,accentDeep:o}:t}d(it,"getArchPalette");function nt(e){return e.status==="live"?'<meta name="robots" content="index, follow">':'<meta name="robots" content="noindex, nofollow">'}d(nt,"robotsMeta");function st(e){let t=(e%5*.35).toFixed(2),o=22+e%3*5;return`<svg class="altar-candle" width="26" height="46" viewBox="0 0 26 46" aria-hidden="true">
    <ellipse cx="13" cy="11" rx="9" ry="9" fill="#fbbf24" opacity="0.24"/>
    <path class="flame" style="animation-delay:${t}s" d="M13 3 C16 7.5, 16.5 12, 13 15.5 C9.5 12, 10 7.5, 13 3 Z" fill="#f59e0b"/>
    <path d="M13 7.5 C14.5 10, 14.5 12.5, 13 14.5 C11.5 12.5, 11.5 10, 13 7.5 Z" fill="#fef3c7"/>
    <rect x="12.3" y="15.5" width="1.4" height="3" fill="#78716c"/>
    <rect x="7" y="${44-o}" width="12" height="${o}" rx="3" fill="#fffbeb" opacity="0.95"/>
  </svg>`}d(st,"renderMiniCandleSvg");function lt(){let e='<svg width="18" height="18" viewBox="0 0 24 24" fill="#d4a853" stroke="#b5893e" stroke-width="1.2" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';return`<span class="stars-row" aria-label="5 out of 5 stars">${e}${e}${e}${e}${e}</span>`}d(lt,"renderFiveStarsSvg");function ct(e){let t=e.trim().split(/\s+/);if(t.length<=1)return a(e);let o=t.pop()||"";return`${a(t.join(" "))} <em>${a(o)}</em>`}d(ct,"splitHeroHeadline");function me(e,t,o,l=[],u=!1,b=[],w=[],_=[]){let v=it(e),m=z(e.services_json),N=Me(e.ministries_json),A=de(e.phone),T=Ae(e.whatsapp||e.phone,e.name),M=H(e.livestream_url),I=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.name}, ${e.area||e.city}, ${e.country}`)}`,$=_e(e),P=re(e.updated_at),O=ke(e.country),r=e.short_code>0?`${o}/${e.short_code}`:`${o}/c/${e.slug}`,s=`https://wa.me/?text=${encodeURIComponent(`Join us at ${e.name} in ${e.city}! Service times, monthly notices & prayer wall: ${r}`)}`,n=e.hero_focus==="top"?"top":e.hero_focus==="bottom"?"bottom":"center",c=e.hero_photo_key?`<img src="/media/${a(e.hero_photo_key)}" alt="${a(e.name)}" style="object-position:${n}" class="zoomable-img" loading="eager">`:`<div class="sanctuary-art">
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
          <span class="sanctuary-art-pill">${a(e.local_greeting||"Welcome Home")}</span>
          <span class="sanctuary-art-city">${a(e.city)}, ${a(e.country)}</span>
        </div>
        <div class="sanctuary-art-foot">
          <div>
            <strong>${a(e.name)}</strong>
            <span>${a(e.denomination||"Christian Fellowship")}</span>
          </div>
          <a class="sanctuary-art-btn" href="/manage/${a(e.slug)}#photos">Add Photo &rarr;</a>
        </div>
      </div>`,f=e.logo_photo_key?`<img class="brand-logo-img" src="/media/${a(e.logo_photo_key)}" alt="${a(e.name)} logo">`:'<span class="brand-wordmark-line" aria-hidden="true"></span>',i=m[0]?`${m[0].day} \xB7 ${m[0].time}`:"Sunday Worship \xB7 All Welcome",g=m.length>0?m.map((h,Y)=>`
          <article class="service-card" data-reveal>
            <div class="service-num">0${Y+1}</div>
            <h3>${a(h.day)}</h3>
            <p class="service-time">${a(h.time)}</p>
            <p class="service-note">Doors open 20 minutes early. Families, children, and first-time visitors are warmly welcomed.</p>
          </article>`).join(""):`<article class="service-card" data-reveal>
          <div class="service-num">01</div>
          <h3>Sunday Worship Service</h3>
          <p class="service-time">Times updated weekly by the Pastor</p>
          <p class="service-note">Call or message the church on WhatsApp to confirm this Sunday's gathering time.</p>
        </article>`,x=b.length>0?b.slice(0,5).map(h=>`
          <article class="notice-row">
            <div class="notice-head">
              <strong>${a(h.title)}</strong>
              ${h.event_date?`<span class="tag">${a(h.event_date)}</span>`:h.month_label?`<span class="tag">${a(h.month_label)}</span>`:""}
            </div>
            ${h.body?`<p>${a(h.body)}</p>`:""}
          </article>`).join(""):'<p class="empty-note">No monthly notices posted yet. The Pastor can publish monthly village events directly by voice or phone in Pastor Studio.</p>',k=w.length>0?w.slice(0,4).map(h=>{let Y=H(h.media_url);return`
            <article class="sermon-row">
              <div class="notice-head">
                <strong>${a(h.title)}</strong>
                ${h.preached_date?`<span class="tag">${a(h.preached_date)}</span>`:""}
              </div>
              <div class="sermon-meta">${a([h.speaker,h.scripture].filter(Boolean).join(" \xB7 "))}</div>
              ${h.summary?`<p>${a(h.summary)}</p>`:""}
              ${Y?`<a class="text-link" href="${a(Y)}" target="_blank" rel="noopener">Listen / Watch Recording &rarr;</a>`:""}
            </article>`}).join(""):'<p class="empty-note">Weekly sermon outlines and scripture notes will appear here as the Pastor shares them.</p>',E=N.length>0?N.map(h=>`
          <article class="focus-card" data-reveal>
            ${h.schedule?`<span class="focus-tag">${a(h.schedule)}</span>`:'<span class="focus-tag">Fellowship</span>'}
            <h3>${a(h.name)}</h3>
            <p>${a(h.description||"Open to all church members and neighbours.")}</p>
          </article>`).join(""):[{name:"Sunday Worship & Choir",schedule:"Sundays",desc:"Congregational worship, choir ministry, and joyful praise."},{name:"Youth & Young Adults",schedule:"Saturdays",desc:"Scripture study, mentorship, music, and community friendship."},{name:"Women & Men Fellowships",schedule:"Midweek",desc:"Prayer circles, family encouragement, and neighbourhood support."},{name:"Children & Sunday School",schedule:"During Service",desc:"Safe, welcoming Bible stories and songs for children."}].map(h=>`
          <article class="focus-card" data-reveal>
            <span class="focus-tag">${a(h.schedule)}</span>
            <h3>${a(h.name)}</h3>
            <p>${a(h.desc)}</p>
          </article>`).join(""),C=t.length>0?t.slice(0,6).map(h=>`
          <figure class="project-card" data-reveal>
            <div class="project-media">
              <img src="/media/${a(h.r2_key)}" alt="${a(h.caption||e.name)}" class="zoomable-img" loading="lazy">
            </div>
            ${h.caption?`<figcaption>${a(h.caption)}</figcaption>`:""}
          </figure>`).join(""):[{label:"01 \xB7 Sanctuary & Choir",title:"Sunday Worship Atmosphere",desc:"Add a real photo of the sanctuary, choir, or congregation gathered in worship."},{label:"02 \xB7 Fellowship & Tea",title:"Community After Service",desc:"Show families, elders, and youth greeting one another outside the church."},{label:"03 \xB7 Village Outreach",title:"Serving Our Neighbours",desc:"Share moments from food drives, youth days, or prayer walks in the area."}].map(h=>`
          <div class="project-slot" data-reveal>
            <span class="slot-label">${a(h.label)}</span>
            <h3>${a(h.title)}</h3>
            <p>${a(h.desc)}</p>
          </div>`).join(""),y=Math.min(Math.max(l.length,3),10),D=Array.from({length:y},(h,Y)=>st(Y)).join(""),B=l.slice(0,8).map(h=>`
      <li>
        <div class="c-text">
          <span><strong>${a(h.first_name||"Anonymous")}</strong>${h.intention?` \u2014 ${a(h.intention)}`:" lit a candle in prayer"}</span>
        </div>
        <form class="amen-form" method="POST" action="/c/${a(e.slug)}/candle/${a(h.id)}/amen">
          <button type="submit" class="amen-btn">${R.amen(13)} Amen <span class="amen-num">${h.amen_count||0}</span></button>
        </form>
      </li>`).join(""),j=_.length>0?_.slice(0,5).map(h=>`
          <article class="testimony-item">
            <p>&ldquo;${a(h.body)}&rdquo;</p>
            <div class="testimony-foot">
              <strong>&mdash; ${a(h.author_name||"Church Member")}</strong>
              <form class="praise-form" method="POST" action="/c/${a(e.slug)}/testimony/${a(h.id)}/praise">
                <button type="submit" class="praise-btn">${R.amen(13)} Praise God <span class="praise-num">${h.praise_count||0}</span></button>
              </form>
            </div>
          </article>`).join(""):'<p id="testimony-empty" class="empty-note">Be the first in our congregation to share a short praise report or answered prayer.</p>',W=e.audio_mime?`<div class="audio-box">
        <div class="audio-label">${R.mic(15)} <span>${a(e.audio_title||"Pastor's Weekly Voice Encouragement")}</span></div>
        <audio controls preload="none" src="/audio/${a(e.slug)}" style="width:100%;margin-top:10px"></audio>
      </div>`:"",V=e.verse_text||"The Lord bless you and keep you; the Lord make his face shine upon you and give you peace.",K=e.verse_ref||"Numbers 6:24\u201326",Z=e.mobile_money_label||"M-Pesa",se=e.currency_code||"KES",ae=(e.project_title||"").trim(),X=Number(e.project_goal||0),le=Number(e.project_raised||0),oe=X>0?Math.min(100,Math.round(le/X*100)):0,ve=ae?`<div style="margin-top:16px;padding:16px 18px;border-radius:14px;background:var(--surface-warm);border:1px solid var(--line)">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:8px">
          <strong style="font-size:14.5px;color:var(--ink)">${a(ae)}</strong>
          ${X>0?`<span style="font-size:12px;font-weight:700;color:var(--accent)">${oe}% reached</span>`:""}
        </div>
        ${X>0?`<div style="height:8px;border-radius:999px;background:var(--line);overflow:hidden;margin-bottom:8px"><div style="height:100%;width:${oe}%;background:linear-gradient(90deg,var(--accent),var(--gold));border-radius:999px"></div></div>
               <div style="font-size:12.5px;color:var(--muted)"><strong>${a(se)} ${le.toLocaleString("en-US")}</strong> raised of ${a(se)} ${X.toLocaleString("en-US")} goal</div>`:""}
        ${e.project_note?`<p style="margin:6px 0 0;font-size:13px;color:var(--muted)">${a(e.project_note)}</p>`:""}
      </div>`:"",xe=e.show_giving&&(e.mpesa_paybill||e.mpesa_account||ae)?`<div class="panel" data-reveal>
          <span class="eyebrow-sm">Supporting the Ministry</span>
          <h3 class="panel-title">${a(Z)} &amp; Community Giving</h3>
          <p class="panel-lead">Give directly to the church through official ${a(Z)}. Zero middlemen, zero fees taken by this website.</p>
          ${ve}
          <div class="mpesa-box">
            ${e.mpesa_paybill?`<div class="mpesa-row">
                    <div><span class="mpesa-lbl">${a(Z)} Paybill / Number</span><strong>${a(e.mpesa_paybill)}</strong></div>
                    <button type="button" class="copy-btn" data-copy="${a(e.mpesa_paybill)}">Copy</button>
                  </div>`:""}
            ${e.mpesa_account?`<div class="mpesa-row">
                    <div><span class="mpesa-lbl">Account / Reference</span><strong>${a(e.mpesa_account)}</strong></div>
                    <button type="button" class="copy-btn" data-copy="${a(e.mpesa_account)}">Copy</button>
                  </div>`:""}
          </div>
          ${e.show_livestream&&M?`<div class="live-strip"><span>Unable to attend in person?</span><a class="text-link" href="${a(M)}" target="_blank" rel="noopener">Open Church Livestream &rarr;</a></div>`:""}
        </div>`:`<div class="panel" data-reveal>
          <span class="eyebrow-sm">Stay Connected</span>
          <h3 class="panel-title">Share &amp; Save Church Details</h3>
          <p class="panel-lead">Save our phone number directly to your contacts, add Sunday worship to your calendar, or invite a neighbour via WhatsApp.</p>
          <div class="btn-row" style="margin-top:18px">
            <a class="btn btn-primary" href="/c/${a(e.slug)}/contact.vcf">${R.phone(15)} Save Church Contact</a>
            <a class="btn btn-outline" href="/c/${a(e.slug)}/calendar.ics">${R.calendar(15)} Add Sunday to Calendar</a>
            <a class="btn btn-outline" href="${a(s)}" target="_blank" rel="noopener">${R.whatsapp(15)} Share on WhatsApp</a>
          </div>
          ${e.show_livestream&&M?`<div class="live-strip"><span>Watch Online</span><a class="text-link" href="${a(M)}" target="_blank" rel="noopener">Open Church Livestream &rarr;</a></div>`:""}
        </div>`,we=JSON.stringify({"@context":"https://schema.org","@type":"Church",name:e.name,address:{"@type":"PostalAddress",streetAddress:e.area||e.directions||e.city,addressLocality:e.city,addressCountry:e.country},telephone:e.phone||void 0,url:`${o}/c/${e.slug}`}).replace(/</g,"\\u003c");return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="${v.accent}">
<meta name="apple-mobile-web-app-capable" content="yes">
<link rel="manifest" href="/c/${a(e.slug)}/manifest.webmanifest">
${nt(e)}
<title>${a(e.name)} \u2014 ${a(e.city)}, ${a(e.country)}</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23141311'/%3E%3Cpath d='M16 6v20M10 12h12' stroke='%23d4a853' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E">
<meta name="description" content="${a(e.welcome_text||`Welcome to ${e.name} in ${e.city}, ${e.country}. Service times, monthly village notices, and free prayer candles.`)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<script type="application/ld+json">${we}<\/script>
<style>
:root{
  --bg:${v.bg};
  --surface:${v.surface};
  --surface-warm:${v.surfaceWarm};
  --accent:${v.accent};
  --accent-deep:${v.accentDeep};
  --accent-soft:${v.accentSoft};
  --gold:${v.gold};
  --gold-soft:${v.goldSoft};
  --ink:${v.ink};
  --ink-soft:${v.inkSoft};
  --muted:${v.muted};
  --line:${v.line};
  --line-strong:${v.lineStrong};
  --header-bg:${v.headerBg};
  --font-display:'Fraunces',Georgia,'Times New Roman',serif;
  --font-sans:'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',sans-serif;
  --radius-xl:22px;
  --radius-lg:16px;
  --radius-md:12px;
  --radius-pill:999px;
  --shadow-soft:0 10px 30px rgba(15,15,15,${v.dark?"0.28":"0.05"});
  --shadow-card:0 18px 44px rgba(15,15,15,${v.dark?"0.35":"0.08"});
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
  background:${v.dark?"#070c0a":"#141311"};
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
  box-shadow:0 8px 20px rgba(0,0,0,${v.dark?"0.32":"0.12"});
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
    background:${v.dark?"rgba(17,28,24,.94)":"rgba(20,19,17,.94)"};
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
      <span id="sunday-countdown" data-tz="${O}">Sunday Worship \xB7 ${a(e.city)}, ${a(e.country)}</span>
      <span>&middot; Updated ${a(P)}</span>
    </div>
    <div class="utility-links">
      <a href="/c/${a(e.slug)}?lite=1">Old Nokia Lite</a>
      <a href="/c/${a(e.slug)}/poster">A4 Poster</a>
      <a href="/manage/${a(e.slug)}">Pastor &amp; Staff App</a>
    </div>
  </div>
</div>
${(()=>{let h=(e.church_season||"normal").toLowerCase(),ee={easter:{label:"He Is Risen \xB7 Easter Celebration Season",sub:"Join us for Resurrection Worship & Fellowship",bg:"linear-gradient(90deg,#5b21b6,#8c6d32)"},christmas:{label:"Christmas & Advent Season",sub:"Celebrating the Birth of Christ \u2014 All Families Welcome",bg:"linear-gradient(90deg,#7f1d1d,#14532d)"},harvest:{label:"Harvest & Thanksgiving Season",sub:"Giving Thanks Together for God\u2019s Faithfulness",bg:"linear-gradient(90deg,#78350f,#b45309)"},fasting:{label:"21-Day Fasting & Prayer Season",sub:"Seeking God Together in Prayer, Scripture & Unity",bg:"linear-gradient(90deg,#1e3a5f,#334155)"},revival:{label:"Revival & Youth Conference Week",sub:"Special Evening Services \u2014 Invite a Friend or Neighbour",bg:"linear-gradient(90deg,#8c4427,#141311)"}}[h];return ee?`<div style="background:${ee.bg};color:#fff;padding:10px 16px;text-align:center;font-size:13px;letter-spacing:.01em"><strong>${a(ee.label)}</strong> &nbsp;&middot;&nbsp; <span style="opacity:.9">${a(ee.sub)}</span></div>`:""})()}

<header class="site-header">
  <div class="container header-inner">
    <a class="brand-link" href="#top">
      ${f}
      <div class="brand-text">
        <span class="brand-name">${a(e.name)}</span>
        <span class="brand-sub">${a(e.denomination||"Community Church")} &middot; ${a(e.city)}</span>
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
      ${T?`<a class="btn btn-outline" href="${a(T)}" target="_blank" rel="noopener">${R.whatsapp(15)} WhatsApp</a>`:""}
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
          <span>${a(e.city)}, ${a(e.country)}</span>
          ${e.local_greeting?`<span class="greeting-pill">${a(e.local_greeting)}</span>`:""}
        </div>
        <h1>${ct(e.name)}</h1>
        <p class="hero-lead">${a(e.welcome_text||`Welcome to ${e.name} in ${e.city}. Whether you are visiting for the first time or looking for a church home, there is a place for you here.`)}</p>
        <div class="btn-row">
          <a class="btn btn-primary" href="#visit">Plan Your First Visit</a>
          ${T?`<a class="btn btn-outline" href="${a(T)}" target="_blank" rel="noopener">${R.whatsapp(15)} WhatsApp Church</a>`:A?`<a class="btn btn-outline" href="tel:${a(A)}">${R.phone(15)} Call Church</a>`:""}
          <a class="btn btn-ghost" href="/c/${a(e.slug)}/calendar.ics">${R.calendar(15)} Save Sunday</a>
        </div>
        <div class="hero-facts">
          <div>
            <span class="fact-label">Main Gathering</span>
            <span class="fact-val">${a(i)}</span>
          </div>
          <div>
            <span class="fact-label">Neighbourhood</span>
            <span class="fact-val">${a(e.area||`${e.city}, ${e.country}`)}</span>
          </div>
          <div>
            <span class="fact-label">Prayer Wall</span>
            <span class="fact-val">${l.length} ${l.length===1?"Candle Burning":"Candles Burning"}</span>
          </div>
        </div>
      </div>
      <div class="photo-frame">
        ${c}
      </div>
    </div>
  </section>

  <!-- 2. THIS WEEK'S ANNOUNCEMENT & SCRIPTURE OF THE WEEK -->
  <section class="section-warm">
    <div class="container spotlight-grid">
      <div class="panel" data-reveal>
        <span class="eyebrow-sm">From the Pastor&rsquo;s Desk</span>
        <h2 class="panel-title">This Week at ${a(e.name)}</h2>
        <p class="announcement-text">${a(e.announcement||"Join us this Sunday for worship, scripture, and warm fellowship. Everyone in the neighbourhood is welcome.")}</p>
        ${W}
      </div>
      <aside class="scripture-panel" data-reveal>
        <span class="eyebrow-sm">Scripture of the Week</span>
        <blockquote class="scripture-quote">&ldquo;${a(V)}&rdquo;</blockquote>
        <div class="scripture-ref">&mdash; ${a(K)}</div>
        <button type="button" id="dl-verse-card-btn" class="btn btn-outline btn-sm" style="margin-top:16px;border-color:rgba(212,168,83,.45);color:inherit" data-verse="${a(V)}" data-ref="${a(K)}" data-church="${a(e.name)}" data-city="${a(`${e.city}, ${e.country}`)}">Download Verse Card (WhatsApp Status)</button>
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
        ${g}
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
          ${x}
          <a class="text-link" href="/c/${a(e.slug)}/notices">View Full Noticeboard Archive &rarr;</a>
        </div>
        <div class="panel" data-reveal>
          <span class="eyebrow-sm">Sunday Messages</span>
          <h3 class="panel-title">Weekly Sermon Notes</h3>
          ${k}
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
        ${E}
      </div>
    </div>
  </section>

  <!-- 6. FULL-WIDTH DARK OBSIDIAN PRAYER CANDLE SANCTUARY -->
  ${e.show_candles?`<section id="prayer" class="sanctuary-band">
          <div class="container sanctuary-grid">
            <div data-reveal>
              <span class="eyebrow">Free Digital Prayer Wall</span>
              <h2>Light a Free Prayer Candle</h2>
              <p class="sanctuary-lead">Anyone \u2014 whether in ${a(e.city)} or far from home \u2014 can light a free prayer candle here. Our church family reads these intentions and prays together.</p>
              <div class="altar-bar" aria-hidden="true">${D}</div>
              <div class="candle-stat">
                <span id="candle-count-num">${l.length}</span>
                <span id="candle-count-lbl">${l.length===1?"Candle Lit":"Candles Lit"}</span>
              </div>
              <p id="candle-empty-hint" style="${l.length>0?"display:none":"color:rgba(245,242,235,.65);font-size:14px"}">Be the first to light a prayer candle for your family or village today.</p>
              <ul id="candle-list" class="candle-list" style="${l.length>0?"":"display:none"}">
                ${B}
              </ul>
            </div>
            <div class="sanctuary-panel" data-reveal>
              <span class="eyebrow-sm">Share a Prayer Intention</span>
              <h3 class="panel-title" style="color:#fff">Add Your Candle to the Altar</h3>
              <div id="candle-lit-banner" class="ok-banner" style="${u?"display:block":""}">Your prayer candle is now lit. May God&rsquo;s peace be with you.</div>
              <form id="candle-form" class="form-stack" method="POST" action="/c/${a(e.slug)}/candle">
                <div class="field">
                  <label for="c-name">First Name (optional)</label>
                  <input id="c-name" class="input" name="first_name" maxlength="40" placeholder="e.g. Grace or Anonymous">
                </div>
                <div class="field">
                  <label for="c-intent">Short Prayer Intention (optional)</label>
                  <input id="c-intent" class="input" name="intention" maxlength="120" placeholder="e.g. Peace, healing, or thanksgiving for our family">
                </div>
                <button type="submit" class="btn btn-gold" style="margin-top:4px">${R.candle(16)} Light a Free Prayer Candle</button>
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
        <p>${t.length>0?"Tap any photo to view full size.":"Real photos of our church family and community \u2014 uploaded directly by the Pastor with zero generic stock imagery."}</p>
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
          <form id="visit-form" class="form-stack" method="POST" action="/c/${a(e.slug)}/visit">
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
          <form id="care-form" class="form-stack" method="POST" action="/c/${a(e.slug)}/care">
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
        <div id="testimony-list">${j}</div>
        <div id="testimony-ok" class="ok-banner" style="margin-top:16px">Praise God! Your testimony has been shared with the church family.</div>
        <form id="testimony-form" class="form-stack" style="margin-top:18px;padding-top:18px;border-top:1px solid var(--line)" method="POST" action="/c/${a(e.slug)}/testimony">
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
        ${lt()}
        <h3 class="panel-title">Blessed by ${a(e.name)}?</h3>
        <p class="panel-lead">A short 5-star review on Google Maps helps new families, students, and travellers in ${a(e.city)} discover a welcoming church home this Sunday.</p>
        <div class="btn-row" style="margin-top:20px">
          <a class="btn btn-primary" href="${a($)}" target="_blank" rel="noopener">Leave a Google Review &rarr;</a>
          <a class="btn btn-outline" href="${a(s)}" target="_blank" rel="noopener">${R.whatsapp(15)} Invite a Friend</a>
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
        <p class="panel-lead">${a(e.directions||e.area||`${e.city}, ${e.country}`)}</p>
        <div class="btn-row" style="margin-top:16px">
          <a class="btn btn-primary" href="${a(I)}" target="_blank" rel="noopener">${R.mapPin(15)} Open in Google Maps</a>
          ${A?`<a class="btn btn-outline" href="tel:${a(A)}">${R.phone(15)} ${a(e.phone)}</a>`:""}
          <a class="btn btn-outline" href="/c/${a(e.slug)}/contact.vcf">Save Church Contact</a>
        </div>
      </div>
      ${xe}
    </div>
  </section>
</main>

<footer class="site-footer">
  <div class="container footer-grid">
    <div>
      <div class="footer-brand">${a(e.name)}</div>
      <div>${a(e.area||`${e.city}, ${e.country}`)} &middot; Zero ads &middot; Free church website</div>
    </div>
    <div class="footer-links">
      <a href="/c/${a(e.slug)}?lite=1">Old Nokia Lite View</a>
      <a href="/c/${a(e.slug)}/notices">Monthly Noticeboard</a>
      <a href="/c/${a(e.slug)}/poster">Print A4 Poster</a>
      <a href="/manage/${a(e.slug)}">Pastor &amp; Staff App</a>
    </div>
  </div>
</footer>

<a class="pastor-orb-btn" href="/manage/${a(e.slug)}" title="Open Pastor &amp; Staff App" aria-label="Open Pastor and Staff App to update website or upload photos">
  <svg width="22" height="22" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 5v22M9 12h14" stroke="#f0c497" stroke-width="2.6" stroke-linecap="round"/></svg>
</a>

<nav class="mobile-dock" aria-label="Quick church actions">
  ${A?`<a href="tel:${a(A)}">${R.phone(16)}<span>Call</span></a>`:`<a href="#find-us">${R.mapPin(16)}<span>Find Us</span></a>`}
  ${T?`<a href="${a(T)}" target="_blank" rel="noopener">${R.whatsapp(16)}<span>WhatsApp</span></a>`:`<a href="#notices">${R.megaphone(16)}<span>Notices</span></a>`}
  <a href="#prayer">${R.candle(16)}<span>Prayer</span></a>
  <a class="dock-primary" href="#visit">${R.calendar(16)}<span>Visit</span></a>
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
</html>`}d(me,"renderChurchModernHtml");var Ie={"warm-community":{pageBg:"#fbfaf7",cardBg:"#ffffff",cardBorder:"#e8e2d8",accent:"#8c4427",accentSoft:"#f9ede6",ink:"#171513",muted:"#6c655d"},"classic-sanctuary":{pageBg:"#f8f7f3",cardBg:"#ffffff",cardBorder:"#e3dfd4",accent:"#1b365d",accentSoft:"#eaf0f7",ink:"#121620",muted:"#5d6574"},"modern-worship":{pageBg:"#0b1210",cardBg:"#111c18",cardBorder:"#1f332c",accent:"#10b981",accentSoft:"rgba(16, 185, 129, 0.14)",ink:"#f3f7f4",muted:"#95aca0"}};function dt(e){let t=Ie[e.template]||Ie["warm-community"],o=/^#[0-9a-fA-F]{6}$/.test(e.accent_color||"")?e.accent_color:"";return o?{...t,accent:o}:t}d(dt,"getPalette");function $e(e){return e.status==="live"?'<meta name="robots" content="index, follow">':'<meta name="robots" content="noindex, nofollow">'}d($e,"robotsMeta");function Ee(e,t,o=[],l=!1,u=[]){let b=z(e.services_json),w=de(e.phone),_=H(e.livestream_url),v=re(e.updated_at),m=b.length>0?b.map(n=>`<li><b>${a(n.day)}:</b> ${a(n.time)}</li>`).join(""):"<li>Service times will be confirmed by the pastor soon.</li>",N=u.length>0?`<hr><h2>MONTHLY VILLAGE NOTICEBOARD</h2><ul>${u.slice(0,6).map(n=>`<li><b>${a(n.title)}</b>${n.event_date?` (${a(n.event_date)})`:""}${n.body?`<br>${a(n.body)}`:""}</li>`).join("")}</ul><p><a href="/c/${a(e.slug)}/notices?lite=1">View All Monthly Notices</a></p>`:"",A=(e.mobile_money_label||"Mobile Money").toUpperCase(),T=e.currency_code||"KES",M=(e.project_title||"").trim(),S=Number(e.project_goal||0),I=Number(e.project_raised||0),$=S>0?Math.min(100,Math.round(I/S*100)):0,P=M?`<p><b>PROJECT:</b> ${a(M)}${S>0?` (${$}% \u2014 ${a(T)} ${I.toLocaleString("en-US")} / ${S.toLocaleString("en-US")})`:""}${e.project_note?`<br>${a(e.project_note)}`:""}</p>`:"",O=e.show_giving&&(e.mpesa_paybill||e.mpesa_account||M)?`<hr><h2>GIVING (${a(A)})</h2>${P}${e.mpesa_paybill||e.mpesa_account?`<p>Paybill/Number: <b>${a(e.mpesa_paybill||"-")}</b><br>Account: <b>${a(e.mpesa_account||"-")}</b></p>`:""}`:"",r=e.show_livestream&&_?`<hr><h2>WATCH ONLINE</h2><p><a href="${a(_)}">Open Church Livestream</a></p>`:"",s=e.show_candles?`<hr><h2>LIGHT A FREE PRAYER CANDLE</h2>
${l?'<div class="box"><b>Your prayer candle is now lit. May peace be with you.</b></div>':""}
<p>${o.length} candle(s) burning in prayer at ${a(e.name)}.</p>
<form method="POST" action="/c/${a(e.slug)}/candle?lite=1">
<p>First Name (optional):<br><input name="first_name" maxlength="40" style="width:95%"></p>
<p>Short Prayer (optional):<br><input name="intention" maxlength="120" style="width:95%"></p>
<p><button type="submit" class="btn">Light a Free Candle</button></p>
</form>
${o.length>0?`<ul>${o.slice(0,5).map(n=>`<li><b>${a(n.first_name||"Anonymous")}</b>${n.intention?`: ${a(n.intention)}`:" lit a candle"} <form method="POST" action="/c/${a(e.slug)}/candle/${a(n.id)}/amen?lite=1" style="display:inline"><button type="submit" class="sm">Amen (${n.amen_count||0})</button></form></li>`).join("")}</ul>`:""}`:"";return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${$e(e)}
<title>${a(e.name)} - ${a(e.city)}</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23141311'/%3E%3Cpath d='M16 6v20M10 12h12' stroke='%23d4a853' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E">
<style>body{font-family:sans-serif;background:#fff;color:#000;margin:10px;line-height:1.45;font-size:15px}h1{font-size:19px;margin:0 0 4px}h2{font-size:14px;margin:12px 0 4px;text-transform:uppercase}p,ul{margin:4px 0 8px}ul{padding-left:18px}.box{border:1px solid #000;background:#fff8dc;padding:8px;margin:10px 0}.btn{display:inline-block;padding:6px 10px;border:1px solid #000;background:#eee;color:#000;text-decoration:none;font-weight:bold;margin:4px 4px 4px 0}.sm{font-size:12px;padding:1px 6px;border:1px solid #444;background:#f5f5f5}hr{border:0;border-top:1px solid #888;margin:12px 0}.foot{font-size:12px;color:#444}</style>
</head>
<body>
${e.church_season&&e.church_season!=="normal"?`<div class="box"><b>SEASON: ${a(e.church_season.toUpperCase())}</b></div>`:""}
${e.local_greeting?`<p><b>${a(e.local_greeting)}</b></p>`:""}
<h1>${a(e.name)}</h1>
<p>${a(e.denomination?`${e.denomination} - `:"")}${a(e.city)}, ${a(e.country)} (Lite View \xB7 Updated ${a(v)})</p>
${e.announcement?`<div class="box"><b>THIS WEEK:</b><br>${a(e.announcement)}</div>`:""}
${N}
<h2>SERVICE TIMES</h2>
<ul>${m}</ul>
<h2>HOW TO FIND US</h2>
<p>${a(e.directions||e.area||`${e.city}, ${e.country}`)}</p>
${w?`<h2>CALL CHURCH</h2><p><a class="btn" href="tel:${a(w)}">Call ${a(e.phone)}</a></p>`:""}
${s}
${O}
${r}
<hr>
<p class="foot">Images skipped to save mobile data.<br>
<a href="${a(t)}?lite=0">Full Smartphone View</a> | <a href="/c/${a(e.slug)}/poster">Print A4 Poster</a> | <a href="/manage/${a(e.slug)}">Pastor Update</a></p>
</body>
</html>`}d(Ee,"renderChurchLiteHtml");function Oe(e,t,o){let l=t.length>0?t.map(b=>`
          <article class="item">
            <div class="item-head">
              <strong>${a(b.title)}</strong>
              ${b.event_date?`<span class="dt">${a(b.event_date)}</span>`:b.month_label?`<span class="dt">${a(b.month_label)}</span>`:""}
            </div>
            ${b.body?`<p>${a(b.body)}</p>`:""}
          </article>`).join(""):"<p>No monthly notices have been posted yet. Check back soon or call the church.</p>";if(o)return`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${$e(e)}<title>Monthly Notices - ${a(e.name)}</title><style>body{font-family:sans-serif;margin:10px;font-size:15px;line-height:1.45}.item{border-bottom:1px solid #999;padding:8px 0}.dt{font-size:12px;color:#444}</style></head><body><h1>${a(e.name)} \u2014 Monthly Notices</h1><p><a href="/c/${a(e.slug)}?lite=1">&larr; Back to Church Page</a></p>${l}</body></html>`;let u=dt(e);return`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${$e(e)}<title>Monthly Notices \u2014 ${a(e.name)}</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet"><style>*{box-sizing:border-box}body{margin:0;font-family:'Plus Jakarta Sans',system-ui,sans-serif;background:${u.pageBg};color:${u.ink};line-height:1.6}.wrap{max-width:740px;margin:0 auto;padding:36px 20px 64px}.back{display:inline-block;margin-bottom:18px;font-size:13px;font-weight:700;color:${u.accent};text-decoration:none}h1{margin:0 0 6px;font-family:'Cormorant Garamond',Georgia,serif;font-size:38px;font-weight:600;line-height:1.08}.sub{margin:0 0 26px;font-size:14px;color:${u.muted}}.item{background:${u.cardBg};border:1px solid ${u.cardBorder};border-radius:16px;padding:20px 22px;margin-bottom:14px}.item-head{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:15.5px}.dt{font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;background:${u.accentSoft};color:${u.accent};white-space:nowrap}.item p{margin:8px 0 0;font-size:14px;color:${u.muted}}</style></head><body><main class="wrap"><a class="back" href="/c/${a(e.slug)}">&larr; Back to ${a(e.name)}</a><h1>Monthly Village Noticeboard</h1><p class="sub">${a(e.city)}, ${a(e.country)} \xB7 Updated ${a(re(e.updated_at))}</p>${l}</main></body></html>`}d(Oe,"renderChurchNoticesHtml");function De(e,t,o=[]){let l=z(e.services_json),u=l.length>0?l.map(w=>`<li><span>${a(w.day)}</span><strong>${a(w.time)}</strong></li>`).join(""):"<li><span>Sunday Worship</span><strong>Ask Pastor / Check Noticeboard</strong></li>",b=o.length>0?`<div class="box"><h2>Monthly Village Notices</h2><ul>${o.slice(0,4).map(w=>`<li style="display:block;padding:4px 0"><strong>${a(w.title)}</strong>${w.event_date?` (${a(w.event_date)})`:""}${w.body?` \u2014 ${a(w.body)}`:""}</li>`).join("")}</ul></div>`:"";return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Printable A4 Poster \u2014 ${a(e.name)}</title>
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
  <a href="/c/${a(e.slug)}">&larr; Back to Website</a>
  <button onclick="window.print()">Print / Save A4 PDF</button>
</div>
<article class="sheet">
  <div class="head">
    <small>Welcome To</small>
    <h1>${a(e.name)}</h1>
    <p>${a(e.city)}, ${a(e.country)} &middot; Everyone Welcome</p>
  </div>
  ${e.announcement?`<div class="box"><h2>This Week's Announcement</h2><p>${a(e.announcement)}</p></div>`:""}
  ${b}
  <div class="cols">
    <div class="col">
      <h2>Service Times</h2>
      <ul>${u}</ul>
    </div>
    <div class="col">
      <h2>How to Find Us</h2>
      <p style="margin:0 0 10px;font-size:15px;line-height:1.45">${a(e.directions||e.area||`${e.city}, ${e.country}`)}</p>
      ${e.phone?`<p style="margin:0;font-size:15px"><strong>Call Church:</strong> ${a(e.phone)}</p>`:""}
    </div>
  </div>
  <div class="foot">
    <div>
      ${e.show_giving&&(e.mpesa_paybill||e.mpesa_account)?`<div><strong>Mobile Money:</strong> Paybill ${a(e.mpesa_paybill||"-")} &middot; Account ${a(e.mpesa_account||"-")}</div>`:""}
      ${e.short_code>0?`<div style="margin-top:4px;font-family:monospace;font-size:15px"><strong>Short Phone / Old Nokia Link:</strong> ${a(t.replace(/\/c\/.*$/,`/${e.short_code}`))}</div>`:""}
      <div style="margin-top:4px;font-family:monospace"><strong>Full Website:</strong> ${a(t)}</div>
    </div>
  </div>
</article>
</body>
</html>`}d(De,"renderChurchPosterHtml");function Be(e){let t=e.map((o,l)=>`
      <article class="card">
        <div class="row-top">
          <div>
            <span class="card-num">0${l+1} &middot; ${a(o.template)}</span>
            <h3>${a(o.name)}</h3>
            <div class="meta">${a(o.area||`${o.city}, ${o.country}`)}${o.short_code>0?` &middot; Short URL <strong>/${o.short_code}</strong>`:""}</div>
          </div>
          <span class="pill ${o.status==="live"?"pill-live":""}">${o.status==="live"?"LIVE":"DRAFT"}</span>
        </div>
        <div class="links">
          <a class="btn-sm btn-dark" href="/c/${a(o.slug)}">Smartphone Site</a>
          <a class="btn-sm" href="${o.short_code>0?`/${o.short_code}?lite=1`:`/c/${a(o.slug)}?lite=1`}">Old Nokia${o.short_code>0?` (/${o.short_code})`:""}</a>
          <a class="btn-sm" href="/c/${a(o.slug)}/notices">Notices</a>
          <a class="btn-sm" href="/c/${a(o.slug)}/poster">A4 Poster</a>
          <a class="btn-sm btn-accent" href="/manage/${a(o.slug)}">Pastor Studio</a>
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
    <div class="grid">${t}</div>
  </div>
</section>
</body>
</html>`}d(Be,"renderDirectoryHomeHtml");function je(e,t,o,l=[],u=[],b="",w=[],_=[],v=[],m=[],N=[],A=""){let T=z(e.services_json),M=ie(e),S=ne(e,l),I=pe(e,o),$=!!(A&&e.helper_token&&A===e.helper_token),P=!!(b&&e.magic_token&&b===e.magic_token)||$,O=JSON.stringify({church:{slug:e.slug,short_code:e.short_code||0,name:e.name,denomination:e.denomination,country:e.country,city:e.city,area:e.area,directions:e.directions,phone:e.phone,whatsapp:e.whatsapp,template:e.template,accent_color:e.accent_color,welcome_text:e.welcome_text,announcement:e.announcement,services:T,mpesa_paybill:e.mpesa_paybill,mpesa_account:e.mpesa_account,livestream_url:e.livestream_url,show_giving:!!e.show_giving,show_livestream:!!e.show_livestream,show_candles:!!e.show_candles,hero_photo_key:e.hero_photo_key,logo_photo_key:e.logo_photo_key,hero_focus:e.hero_focus||"center",local_greeting:e.local_greeting||"",audio_title:e.audio_title||"",has_audio:!!e.audio_mime,google_review_url:e.google_review_url||"",verse_text:e.verse_text||"",verse_ref:e.verse_ref||"",ministries:(()=>{try{let r=JSON.parse(e.ministries_json||"[]");return Array.isArray(r)?r:[]}catch{return[]}})(),project_title:e.project_title||"",project_goal:Number(e.project_goal||0),project_raised:Number(e.project_raised||0),project_note:e.project_note||"",currency_code:e.currency_code||"KES",mobile_money_label:e.mobile_money_label||"M-Pesa",church_season:e.church_season||"normal",helper_token:$?"":e.helper_token||"",status:e.status,custom_domain:e.custom_domain},photos:t,notices:l,candles:u,sermons:w,testimonies:_,visits:v,careMessages:m,careChecklist:N,origin:o,smsText:M,monthlySmsParts:S,reviewInviteText:I,magicKey:!$&&P?b:"",helperKey:$?A:"",isHelperMode:$}).replace(/</g,"\\u003c");return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<meta name="theme-color" content="#0d0d0d">
<meta name="apple-mobile-web-app-capable" content="yes">
<link rel="manifest" href="/manage/${a(e.slug)}/manifest.webmanifest">
<meta name="robots" content="noindex, nofollow">
<title>Pastor App \u2014 ${a(e.name)}</title>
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
.pin-overlay{position:fixed;inset:0;background:rgba(15,23,42,.75);display:${P?"none":"flex"};align-items:center;justify-content:center;padding:16px;z-index:50}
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
    <p>Enter your 4-digit Pastor PIN for <strong>${a(e.name)}</strong> to edit your website, post monthly village notices, speak updates, and upload photos.</p>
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
        <div style="font-size:11px;opacity:.8;font-family:monospace">/manage/${a(e.slug)}</div>
        <h1 id="hdr-name">${a(e.name)}</h1>
        <p>${a(e.city)}, ${a(e.country)} \xB7 ${$?"Church Staff Media App":"Pastor &amp; Staff App"}</p>
      </div>
      <span id="hdr-status" class="badge ${e.status==="live"?"badge-live":""}">${e.status==="live"?"LIVE":"DRAFT"}</span>
    </div>
    <div class="quick-links">
      <a href="/c/${a(e.slug)}" target="_blank">Smartphone Site</a>
      <a href="/c/${a(e.slug)}?lite=1" target="_blank">Old Nokia View</a>
      <a href="/c/${a(e.slug)}/notices" target="_blank">Monthly Notices</a>
      <a href="/c/${a(e.slug)}/poster" target="_blank">A4 Gate Poster</a>
      <button id="install-app-btn" type="button" style="border:1px solid rgba(200,169,110,.55);background:rgba(200,169,110,.16);color:#f3dfc1;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:700;cursor:pointer">+ Install App</button>
    </div>
  </header>

  <section class="card dharma">
    <h2>Your Free Church Website</h2>
    <p class="hint" style="color:#451a03">This website is 100% free forever\u2014no ads, no fees, and no catch. Review your church details below, add photos or voice updates, and tap Publish when ready to go live on Google.</p>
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

    <div id="pastor-care-private-block" style="${$?"display:none;":""}margin-top:18px;padding-top:14px;border-top:1px solid #efede8">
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

    <div id="staff-helper-card" style="${$?"display:none;":""}margin-top:18px;padding-top:16px;border-top:1px solid #efede8">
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
        <a class="btn btn-soft" href="/c/${a(e.slug)}/poster" target="_blank">Print A4 Noticeboard</a>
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
            <input id="r-city" type="text" required value="${a(e.city)}">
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
</div>

<div id="toast" class="toast"></div>

<script>
const STATE = ${O};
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
<\/script>
</body>
</html>`}d(je,"renderPastorStudioHtml");function pt(e,t){let o=`${t}/c/${e.slug}`,l=e.short_code>0?`${t}/${e.short_code}`:o,u=e.magic_token?`${t}/manage/${e.slug}?key=${encodeURIComponent(e.magic_token)}`:`${t}/manage/${e.slug}`;return[`Peace and blessings, Pastor of ${e.name}!`,"",`We noticed your church in ${e.city} did not have a website yet, so we built a fast, modern, 100% free website for your congregation \u2014 it works on both modern smartphones and old Nokia phones, includes a Monthly Village Noticeboard, and a Free Digital Prayer Candle Sanctuary.`,"","Your Church Website:",o,e.short_code>0?`Short Old Nokia Link: ${l}`:"","","Update photos, voice announcements & monthly notices from your phone (1-tap Pastor Studio):",u,`Backup 4-digit PIN: ${e.pastor_pin}`,"","This website is a 100% free gift \u2014 no catch, no ads, no subscription, ever. If it blesses your church and community, I only ask that you keep me and the people closest to me in your prayers."].filter((b,w,_)=>!(b===""&&_[w-1]==="")).join(`
`)}d(pt,"buildWhatsAppHandoverText");function mt(e){return(e||"").replace(/[^\d]/g,"")}d(mt,"cleanWaPhone");function ze(e){return`<!DOCTYPE html>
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
</html>`}d(ze,"renderClaimPageHtml");function Te(e=""){return`<!DOCTYPE html>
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
  ${e?`<div class="err">${a(e)}</div>`:""}
  <input type="password" name="key" placeholder="Admin Key" required autofocus>
  <button type="submit">Open Give-Away CRM</button>
</form>
</body>
</html>`}d(Te,"renderAdminLoginHtml");function Ue(e,t,o,l){let u=e.filter(m=>(m.outreach_stage||"ready")==="ready").length,b=e.filter(m=>m.outreach_stage==="messaged").length,w=e.filter(m=>m.outreach_stage==="claimed"||m.outreach_stage==="live"||m.status==="live").length,_=e.map(m=>{let N=pt(m,o),A=mt(m.whatsapp||m.phone),T=A?`https://wa.me/${A}?text=${encodeURIComponent(N)}`:`https://wa.me/?text=${encodeURIComponent(N)}`,M=`${o}/manage/${m.slug}?key=${encodeURIComponent(m.magic_token||"")}`,S=m.outreach_stage||"ready";return`
      <article class="row" data-city="${a(m.city.toLowerCase())}" data-stage="${a(S)}" data-search="${a(`${m.name} ${m.city} ${m.country} ${m.area} ${m.phone}`.toLowerCase())}">
        <div class="row-head">
          <div>
            <div class="row-title">
              <span class="sc">/${m.short_code||"-"}</span>
              <strong>${a(m.name)}</strong>
              <span class="badge st-${a(S)}">${a(S.toUpperCase())}</span>
            </div>
            <div class="meta">${a(m.city)}, ${a(m.country)} ${m.area?`&middot; ${a(m.area)}`:""} ${m.phone?`&middot; ${a(m.phone)}`:" &middot; <em>No phone yet</em>"}</div>
          </div>
          <div class="actions">
            <a class="btn btn-wa" href="${a(T)}" target="_blank" rel="noopener noreferrer">WhatsApp Handover</a>
            <button type="button" class="btn copy-btn" data-copy="${a(N)}">Copy Msg</button>
            <button type="button" class="btn copy-btn" data-copy="${a(M)}">Copy Magic</button>
            <a class="btn" href="/c/${a(m.slug)}" target="_blank">Site</a>
            <a class="btn" href="/${m.short_code||`c/${a(m.slug)}`}?lite=1" target="_blank">Nokia</a>
          </div>
        </div>
        <div class="crm-bar">
          <select class="stage-sel" data-slug="${a(m.slug)}">
            <option value="ready" ${S==="ready"?"selected":""}>Ready to Send</option>
            <option value="messaged" ${S==="messaged"?"selected":""}>WhatsApp Sent</option>
            <option value="claimed" ${S==="claimed"?"selected":""}>Pastor Claimed</option>
            <option value="live" ${S==="live"?"selected":""}>Live &amp; Active</option>
            <option value="declined" ${S==="declined"?"selected":""}>Declined / Hold</option>
          </select>
          <input class="note-in" data-slug="${a(m.slug)}" value="${a(m.outreach_notes||"")}" placeholder="Outreach notes (e.g. Spoke with Pastor John, loves template)...">
          <button type="button" class="btn btn-save save-stage-btn" data-slug="${a(m.slug)}">Save</button>
        </div>
      </article>`}).join(""),v=t.length>0?t.map(m=>`
          <div class="ref-card" id="ref-${a(m.id)}">
            <div>
              <strong>${a(m.church_name)}</strong>
              <div class="meta">${a(m.city)}, ${a(m.country)} &middot; Phone: ${a(m.pastor_phone)} ${m.referred_by_slug?`&middot; Referred by ${a(m.referred_by_slug)}`:""}</div>
              ${m.notes?`<div class="meta">${a(m.notes)}</div>`:""}
            </div>
            <button type="button" class="btn btn-wa convert-ref-btn" data-id="${a(m.id)}">Create Free Site Now</button>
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
    <div class="kpi"><small>Ready to Send</small><strong>${u}</strong></div>
    <div class="kpi"><small>WhatsApp Sent</small><strong>${b}</strong></div>
    <div class="kpi"><small>Claimed / Live</small><strong>${w}</strong></div>
  </section>

  <section class="panel">
    <h2>Fellow Pastor Referrals (${t.length})</h2>
    ${v}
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
    <div id="church-rows">${_}</div>
  </section>
</div>
<div class="toast" id="toast"></div>
<script>
(function(){
  var key=${JSON.stringify(l)};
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
</html>`}d(Ue,"renderAdminCrmHtml");var We=new Set(["warm-community","classic-sanctuary","modern-worship"]),ut=new Set(["ready","messaged","claimed","live","declined"]),He=new Map;function J(e,t,o){let l=Date.now(),u=He.get(e);return!u||l>u.resetAt?(He.set(e,{count:1,resetAt:l+o}),!1):(u.count+=1,u.count>t)}d(J,"isRateLimited");function p(e,t=200){return new Response(JSON.stringify(e),{status:t,headers:{"Content-Type":"application/json; charset=utf-8"}})}d(p,"jsonResponse");function G(e,t=200,o){return new Response(e,{status:t,headers:{"Content-Type":"text/html; charset=utf-8",...o||{}}})}d(G,"htmlResponse");var ye="slug, name, denomination, country, city, area, directions, phone, whatsapp, template, accent_color, welcome_text, announcement, services_json, mpesa_paybill, mpesa_account, livestream_url, show_giving, show_livestream, show_candles, hero_photo_key, logo_photo_key, hero_focus, local_greeting, audio_title, audio_mime, google_review_url, verse_text, verse_ref, ministries_json, first_visit_json, project_title, project_goal, project_raised, project_note, currency_code, mobile_money_label, church_season, helper_token, status, pastor_pin, magic_token, short_code, outreach_stage, outreach_notes, custom_domain, source_note, created_at, updated_at";async function U(e,t){return e.DB.prepare(`SELECT ${ye} FROM churches WHERE slug = ?`).bind(t).first()}d(U,"getChurch");async function gt(e,t){return e.DB.prepare(`SELECT ${ye} FROM churches WHERE short_code = ?`).bind(t).first()}d(gt,"getChurchByShortCode");async function ht(e,t){return e.DB.prepare(`SELECT ${ye} FROM churches WHERE custom_domain = ?`).bind(t).first()}d(ht,"getChurchByDomain");async function Fe(e){let t=await e.DB.prepare("SELECT COALESCE(MAX(short_code), 0) as max_code FROM churches").first();return Number(t?.max_code||0)+1}d(Fe,"getNextShortCode");async function te(e,t){return(await e.DB.prepare("SELECT id, church_slug, r2_key, caption, role, size_kb, sort_order, created_at FROM church_photos WHERE church_slug = ? ORDER BY sort_order ASC, created_at DESC").bind(t).all()).results||[]}d(te,"getChurchPhotos");async function ue(e,t){return(await e.DB.prepare("SELECT * FROM prayer_candles WHERE church_slug = ? ORDER BY created_at DESC LIMIT 30").bind(t).all()).results||[]}d(ue,"getChurchCandles");async function q(e,t){return(await e.DB.prepare("SELECT * FROM church_notices WHERE church_slug = ? ORDER BY pinned DESC, created_at DESC LIMIT 24").bind(t).all()).results||[]}d(q,"getChurchNotices");async function ge(e,t){return(await e.DB.prepare("SELECT * FROM church_sermons WHERE church_slug = ? ORDER BY created_at DESC LIMIT 20").bind(t).all()).results||[]}d(ge,"getChurchSermons");async function Ce(e,t){return(await e.DB.prepare("SELECT * FROM church_testimonies WHERE church_slug = ? ORDER BY created_at DESC LIMIT 20").bind(t).all()).results||[]}d(Ce,"getChurchTestimonies");async function Ge(e,t){return(await e.DB.prepare("SELECT * FROM church_visits WHERE church_slug = ? ORDER BY created_at DESC LIMIT 30").bind(t).all()).results||[]}d(Ge,"getChurchVisits");async function Ve(e,t){return(await e.DB.prepare("SELECT * FROM pastor_messages WHERE church_slug = ? ORDER BY created_at DESC LIMIT 30").bind(t).all()).results||[]}d(Ve,"getPastorMessages");async function Ye(e){return(await e.DB.prepare(`SELECT ${ye} FROM churches ORDER BY CASE WHEN short_code > 0 THEN 0 ELSE 1 END, short_code ASC, name ASC LIMIT 500`).all()).results||[]}d(Ye,"listChurches");async function ft(e){return(await e.DB.prepare("SELECT * FROM pastor_referrals ORDER BY created_at DESC LIMIT 100").all()).results||[]}d(ft,"listReferrals");function Ke(e,t){return`${e}-${t}`.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,48)||`church-${Date.now().toString(36)}`}d(Ke,"slugifyChurch");function Je(){let e=new Uint32Array(1);return crypto.getRandomValues(e),String(1e3+e[0]%9e3)}d(Je,"generatePin");function qe(){return`oc-${crypto.randomUUID().replace(/-/g,"").slice(0,10)}`}d(qe,"generateMagicToken");function he(e){return(e.ADMIN_KEY||"openchurch-admin-2026").trim()}d(he,"getExpectedAdminKey");function fe(e,t){let o=(e.headers.get("x-admin-key")||"").trim();if(o)return o;let l=(t.searchParams.get("key")||"").trim();if(l)return l;let b=(e.headers.get("cookie")||"").match(/(?:^|;\s*)oc_admin=([^;]+)/);return b?decodeURIComponent(b[1]):""}d(fe,"getProvidedAdminKey");function Ze(e){let t="";for(let l=0;l<e.length;l+=32768)t+=String.fromCharCode(...e.subarray(l,l+32768));return btoa(t)}d(Ze,"bytesToBase64");function Xe(e){let t=atob(e),o=new Uint8Array(t.length);for(let l=0;l<t.length;l++)o[l]=t.charCodeAt(l);return o}d(Xe,"base64ToBytes");async function be(e,t){return(await e.DB.prepare("SELECT * FROM care_checklist WHERE church_slug = ? ORDER BY visited ASC, created_at DESC LIMIT 60").bind(t).all()).results||[]}d(be,"getCareChecklist");function bt(e,t){let o=(e.headers.get("x-pastor-pin")||"").trim(),l=(e.headers.get("x-pastor-key")||"").trim(),u=(e.headers.get("x-helper-key")||"").trim();return o&&o===t.pastor_pin||l&&t.magic_token&&l===t.magic_token?"pastor":u&&t.helper_token&&u===t.helper_token?"helper":null}d(bt,"getStudioRole");var yt=new Set(["normal","easter","christmas","harvest","fasting","revival"]);function vt(e){return{slug:e.slug,short_code:e.short_code||0,name:e.name,denomination:e.denomination,country:e.country,city:e.city,area:e.area,directions:e.directions,phone:e.phone,whatsapp:e.whatsapp,template:e.template,accent_color:e.accent_color,welcome_text:e.welcome_text,announcement:e.announcement,services:z(e.services_json),mpesa_paybill:e.mpesa_paybill,mpesa_account:e.mpesa_account,livestream_url:e.livestream_url,show_giving:!!e.show_giving,show_livestream:!!e.show_livestream,show_candles:!!e.show_candles,hero_photo_key:e.hero_photo_key,logo_photo_key:e.logo_photo_key,hero_focus:e.hero_focus||"center",local_greeting:e.local_greeting||"",audio_title:e.audio_title||"",has_audio:!!e.audio_mime,google_review_url:e.google_review_url||"",verse_text:e.verse_text||"",verse_ref:e.verse_ref||"",ministries:(()=>{try{let t=JSON.parse(e.ministries_json||"[]");return Array.isArray(t)?t:[]}catch{return[]}})(),project_title:e.project_title||"",project_goal:Number(e.project_goal||0),project_raised:Number(e.project_raised||0),project_note:e.project_note||"",currency_code:e.currency_code||"KES",mobile_money_label:e.mobile_money_label||"M-Pesa",church_season:e.church_season||"normal",status:e.status,custom_domain:e.custom_domain}}d(vt,"serializeChurchForClient");var Ht={async fetch(e,t){let o=new URL(e.url),l=o.pathname.replace(/\/+$/,"")||"/",u=e.headers.get("cf-connecting-ip")||"unknown";try{let b=l.match(/^\/audio\/([a-z0-9-]+)$/);if(b&&e.method==="GET"){let r=b[1],s=await t.DB.prepare("SELECT audio_data, audio_mime FROM churches WHERE slug = ?").bind(r).first();return!s||!s.audio_data?new Response("Not found",{status:404}):new Response(Xe(s.audio_data),{headers:{"Content-Type":s.audio_mime||"audio/webm","Cache-Control":"public, max-age=300"}})}if(l.startsWith("/media/")&&e.method==="GET"){let r=decodeURIComponent(l.slice(7));if(!r||r.includes(".."))return new Response("Bad key",{status:400});let s=r.toLowerCase().endsWith(".png")?"image/png":"image/jpeg";if(t.PHOTOS){let c=await t.PHOTOS.get(r);if(c){let f=new Headers;return c.writeHttpMetadata(f),f.set("Cache-Control","public, max-age=31536000, immutable"),f.has("Content-Type")||f.set("Content-Type",s),new Response(c.body,{headers:f})}}let n=await t.DB.prepare("SELECT photo_data FROM church_photos WHERE r2_key = ?").bind(r).first();return!n||!n.photo_data?new Response("Not found",{status:404}):new Response(Xe(n.photo_data),{headers:{"Content-Type":s,"Cache-Control":"public, max-age=31536000, immutable"}})}if(l==="/"&&!o.hostname.endsWith(".workers.dev")&&o.hostname!=="localhost"&&o.hostname!=="127.0.0.1"){let r=await ht(t,o.hostname.toLowerCase());if(r){let[s,n,c]=await Promise.all([te(t,r.slug),ue(t,r.slug),q(t,r.slug)]),f=o.searchParams.get("lit")==="1",i=ce(e,o)?Ee(r,o.origin,n,f,c):me(r,s,o.origin,n,f,c);return G(i)}}if(l==="/"&&e.method==="GET"){let r=await Ye(t);return G(Be(r))}let w=l.match(/^\/(\d{1,6})$/);if(w&&e.method==="GET"){let r=Number(w[1]),s=await gt(t,r);if(!s)return new Response("Church code not found",{status:404});let n=o.searchParams.get("lite")==="1"?"?lite=1":"";return Response.redirect(`${o.origin}/c/${s.slug}${n}`,302)}if(l==="/new"&&e.method==="GET")return G(ze(o.origin));if(l==="/api/claim"&&e.method==="POST"){if(J(`claim:${u}`,5,6e5))return p({error:"Too many requests. Please wait a few minutes and try again."},429);let r=await e.json().catch(()=>({}));if(String(r.website_url||"").trim()!=="")return p({error:"Spam check failed"},400);let s=String(r.name||"").trim().slice(0,90),n=String(r.city||"").trim().slice(0,60),c=String(r.country||"Kenya").trim().slice(0,60)||"Kenya";if(!s||!n)return p({error:"Church name and city are required."},400);let f=String(r.area||"").trim().slice(0,120),i=String(r.denomination||"").trim().slice(0,60),g=String(r.phone||"").trim().slice(0,40),x=String(r.sunday_time||"9:00 AM").trim().slice(0,50)||"9:00 AM",k=String(r.local_greeting||"").trim().slice(0,40),E=String(r.template||"warm-community"),C=We.has(E)?E:"warm-community",y=Ke(s,n);await U(t,y)&&(y=`${y.slice(0,42)}-${crypto.randomUUID().slice(0,4)}`);let B=await Fe(t),j=Je(),W=qe(),V=JSON.stringify([{day:"Sunday Service",time:x}]),K=`Welcome to ${s} in ${n}, ${c}. You and your family are warmly invited to worship with us.`;return await t.DB.prepare(`INSERT INTO churches (
            slug, name, denomination, country, city, area, directions, phone, whatsapp,
            template, welcome_text, services_json, show_giving, show_livestream, show_candles,
            local_greeting, status, pastor_pin, magic_token, short_code, outreach_stage, source_note
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 1, ?, 'live', ?, ?, ?, 'claimed', 'self-serve /new')`).bind(y,s,i,c,n,f,f,g,g,C,K,V,k,j,W,B).run(),p({ok:!0,slug:y,short_code:B,pastor_pin:j,magic_token:W},201)}if(l==="/admin"&&e.method==="GET"){let r=he(t),s=fe(e,o);if(!s)return G(Te());if(s!==r)return G(Te("Incorrect Admin Key. Please try again."),401);let[n,c]=await Promise.all([Ye(t),ft(t)]);return G(Ue(n,c,o.origin,s),200,{"Set-Cookie":`oc_admin=${encodeURIComponent(s)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`})}let _=l.match(/^\/api\/admin\/church\/([a-z0-9-]+)\/stage$/);if(_&&e.method==="POST"){if(fe(e,o)!==he(t))return p({error:"Unauthorized"},401);let r=_[1],s=await e.json().catch(()=>({})),n=String(s.outreach_stage||"ready").trim(),c=ut.has(n)?n:"ready",f=String(s.outreach_notes||"").trim().slice(0,300),i=c==="claimed"||c==="live"?"live":"draft";return await t.DB.prepare("UPDATE churches SET outreach_stage = ?, outreach_notes = ?, status = ?, updated_at = datetime('now') WHERE slug = ?").bind(c,f,i,r).run(),p({ok:!0,slug:r,outreach_stage:c,status:i})}if(l==="/api/admin/import-from-github"&&e.method==="POST"){if(fe(e,o)!==he(t))return p({error:"Unauthorized"},401);let r=await e.json().catch(()=>({})),s=String(r.file||"data/seed-1000-churches.json").trim();if(!/^data\/[a-z0-9._-]+\.json$/i.test(s))return p({error:"Invalid file path"},400);let n=Math.max(0,Number(r.offset||0)||0),c=Math.max(1,Math.min(250,Number(r.limit||200)||200)),f=`https://raw.githubusercontent.com/Nicolaimoelle/openchurch-africa/main/${s}`,i=await fetch(f,{headers:{"User-Agent":"OpenChurchAfrica/1.0"}});if(!i.ok)return p({error:`Failed to fetch ${s}: HTTP ${i.status}`},502);let g=await i.json(),x=g.slice(n,n+c),k=`INSERT OR IGNORE INTO churches (
          slug, name, denomination, country, city, area, directions, phone, whatsapp,
          template, welcome_text, announcement, services_json, ministries_json,
          local_greeting, currency_code, mobile_money_label,
          verse_text, verse_ref, google_review_url,
          status, pastor_pin, magic_token, short_code, outreach_stage, source_note
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,E=x.map(y=>t.DB.prepare(k).bind(String(y.slug||"").slice(0,60),String(y.name||"").slice(0,100),String(y.denomination||"Community Church").slice(0,60),String(y.country||"Kenya").slice(0,40),String(y.city||"").slice(0,50),String(y.area||"").slice(0,120),String(y.directions||"").slice(0,300),String(y.phone||"").slice(0,40),String(y.whatsapp||"").slice(0,40),String(y.template||"warm-community"),String(y.welcome_text||"").slice(0,500),String(y.announcement||"").slice(0,500),String(y.services_json||"[]"),String(y.ministries_json||"[]"),String(y.local_greeting||"").slice(0,40),String(y.currency_code||"KES").slice(0,8),String(y.mobile_money_label||"M-Pesa").slice(0,32),String(y.verse_text||"").slice(0,320),String(y.verse_ref||"").slice(0,60),String(y.google_review_url||"").slice(0,300),String(y.status||"live"),String(y.pastor_pin||"4821").slice(0,8),String(y.magic_token||"").slice(0,32),Number(y.short_code||0),String(y.outreach_stage||"ready"),String(y.source_note||"").slice(0,120)));E.length>0&&await t.DB.batch(E);let C=await t.DB.prepare("SELECT COUNT(*) as total FROM churches").first();return p({ok:!0,file:s,total_in_file:g.length,offset:n,processed:x.length,total_in_db:Number(C?.total||0)})}let v=l.match(/^\/api\/admin\/referral\/([a-zA-Z0-9_-]+)\/create$/);if(v&&e.method==="POST"){if(fe(e,o)!==he(t))return p({error:"Unauthorized"},401);let r=v[1],s=await t.DB.prepare("SELECT * FROM pastor_referrals WHERE id = ?").bind(r).first();if(!s)return p({error:"Referral not found"},404);let n=Ke(s.church_name,s.city);await U(t,n)&&(n=`${n.slice(0,42)}-${crypto.randomUUID().slice(0,4)}`);let f=await Fe(t),i=Je(),g=qe(),x=JSON.stringify([{day:"Sunday Service",time:"9:30 AM"}]),k=`Welcome to ${s.church_name} in ${s.city}, ${s.country}. You and your family are warmly invited to worship with us.`;return await t.DB.prepare(`INSERT INTO churches (
            slug, name, country, city, phone, whatsapp, template, welcome_text, services_json,
            show_giving, show_livestream, show_candles, status, pastor_pin, magic_token,
            short_code, outreach_stage, outreach_notes, source_note
          ) VALUES (?, ?, ?, ?, ?, ?, 'warm-community', ?, ?, 1, 0, 1, 'draft', ?, ?, ?, 'ready', ?, ?)`).bind(n,s.church_name,s.country||"Kenya",s.city,s.pastor_phone,s.pastor_phone,k,x,i,g,f,s.notes||"",`referral from ${s.referred_by_slug||"pastor"}`).run(),await t.DB.prepare("DELETE FROM pastor_referrals WHERE id = ?").bind(r).run(),p({ok:!0,slug:n,short_code:f,pastor_pin:i,magic_token:g},201)}let m=l.match(/^\/c\/([a-z0-9-]+)\/candle$/);if(m&&e.method==="POST"){let r=m[1];if(J(`candle:${r}:${u}`,10,6e4))return p({error:"Please wait a moment before lighting another candle."},429);let s=await U(t,r);if(!s||!s.show_candles)return new Response("Not found",{status:404});let n=await e.formData(),c=String(n.get("first_name")||"").trim().slice(0,40)||"Anonymous",f=String(n.get("intention")||"").trim().slice(0,120),i=crypto.randomUUID().replace(/-/g,"").slice(0,16);if(await t.DB.prepare("INSERT INTO prayer_candles (id, church_slug, first_name, intention, amen_count) VALUES (?, ?, ?, ?, 0)").bind(i,r,c,f).run(),(e.headers.get("accept")||"").includes("application/json")){let x=await t.DB.prepare("SELECT COUNT(*) as total FROM prayer_candles WHERE church_slug = ?").bind(r).first();return p({ok:!0,total:x?.total||1,candle:{id:i,first_name:c,intention:f,amen_count:0}})}let g=o.searchParams.get("lite")==="1"?"&lite=1":"";return Response.redirect(`${o.origin}/c/${r}?lit=1${g}#prayer-candle`,303)}let N=l.match(/^\/c\/([a-z0-9-]+)\/candle\/([a-zA-Z0-9_-]+)\/amen$/);if(N&&e.method==="POST"){let[,r,s]=N;if(J(`amen:${s}:${u}`,5,6e4))return p({error:"Already prayed Amen"},429);await t.DB.prepare("UPDATE prayer_candles SET amen_count = amen_count + 1 WHERE id = ? AND church_slug = ?").bind(s,r).run();let n=await t.DB.prepare("SELECT amen_count FROM prayer_candles WHERE id = ? AND church_slug = ?").bind(s,r).first();if((e.headers.get("accept")||"").includes("application/json"))return p({ok:!0,amen_count:n?.amen_count||1});let c=o.searchParams.get("lite")==="1"?"?lite=1":"";return Response.redirect(`${o.origin}/c/${r}${c}#prayer-candle`,303)}let A=l.match(/^\/(c|manage)\/([a-z0-9-]+)\/manifest\.webmanifest$/);if(A&&e.method==="GET"){let[,r,s]=A,n=await U(t,s);if(!n)return new Response("Not found",{status:404});let c=r==="manage",f=c?`${n.name.slice(0,14)} Pastor`:n.name.slice(0,18),i={name:c?`${n.name} \u2014 Pastor App`:n.name,short_name:f,description:c?`Update ${n.name} website by voice and photos.`:`${n.name} \u2014 ${n.city}, ${n.country}`,start_url:c?`/manage/${s}`:`/c/${s}`,scope:c?`/manage/${s}`:`/c/${s}`,display:"standalone",background_color:"#f8f7f4",theme_color:c?"#0d0d0d":n.accent_color||"#8c6d32",icons:[{src:`data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><rect width="192" height="192" rx="40" fill="#0d0d0d"/><path d="M96 34v124M56 76h80" stroke="#c8a96e" stroke-width="16" stroke-linecap="round"/></svg>')}`,sizes:"192x192",type:"image/svg+xml"}]};return new Response(JSON.stringify(i),{headers:{"Content-Type":"application/manifest+json; charset=utf-8","Cache-Control":"public, max-age=3600"}})}let T=l.match(/^\/c\/([a-z0-9-]+)\/visit$/);if(T&&e.method==="POST"){let r=T[1];if(J(`visit:${r}:${u}`,5,6e4))return p({error:"Please wait a moment before submitting again."},429);if(!await U(t,r))return new Response("Not found",{status:404});let n=await e.formData(),c=String(n.get("visitor_name")||"").trim().slice(0,60);if(!c)return p({error:"Name is required"},400);let f=String(n.get("visitor_phone")||n.get("phone")||"").trim().slice(0,40),i=String(n.get("visit_date")||"This Sunday").trim().slice(0,40),g=Math.max(1,Math.min(20,Number(n.get("party_size")||n.get("guests_count")||1)||1)),x=String(n.get("notes")||n.get("note")||"").trim().slice(0,200),k=crypto.randomUUID().replace(/-/g,"").slice(0,16);return await t.DB.prepare("INSERT INTO church_visits (id, church_slug, visitor_name, visitor_phone, visit_date, party_size, notes) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(k,r,c,f,i,g,x).run(),(e.headers.get("accept")||"").includes("application/json")?p({ok:!0,id:k},201):Response.redirect(`${o.origin}/c/${r}#visit`,303)}let M=l.match(/^\/c\/([a-z0-9-]+)\/care$/);if(M&&e.method==="POST"){let r=M[1];if(J(`care:${r}:${u}`,5,6e4))return p({error:"Please wait a moment before sending another message."},429);if(!await U(t,r))return new Response("Not found",{status:404});let n=await e.formData(),c=String(n.get("sender_name")||"").trim().slice(0,60),f=String(n.get("message")||"").trim().slice(0,500);if(!c||!f)return p({error:"Name and message are required"},400);let i=String(n.get("sender_phone")||n.get("phone")||"").trim().slice(0,40),g=String(n.get("topic")||"Prayer & Counseling").trim().slice(0,60),x=crypto.randomUUID().replace(/-/g,"").slice(0,16);return await t.DB.prepare("INSERT INTO pastor_messages (id, church_slug, sender_name, sender_phone, topic, message) VALUES (?, ?, ?, ?, ?, ?)").bind(x,r,c,i,g,f).run(),(e.headers.get("accept")||"").includes("application/json")?p({ok:!0,id:x},201):Response.redirect(`${o.origin}/c/${r}#pastor-care`,303)}let S=l.match(/^\/c\/([a-z0-9-]+)\/testimony$/);if(S&&e.method==="POST"){let r=S[1];if(J(`testimony:${r}:${u}`,5,6e4))return p({error:"Please wait a moment."},429);if(!await U(t,r))return new Response("Not found",{status:404});let n=await e.formData(),c=String(n.get("author_name")||"").trim().slice(0,50)||"Church Member",f=String(n.get("body")||"").trim().slice(0,220);if(!f)return p({error:"Testimony text is required"},400);let i=crypto.randomUUID().replace(/-/g,"").slice(0,16);return await t.DB.prepare("INSERT INTO church_testimonies (id, church_slug, author_name, body, praise_count) VALUES (?, ?, ?, ?, 0)").bind(i,r,c,f).run(),(e.headers.get("accept")||"").includes("application/json")?p({ok:!0,testimony:{id:i,author_name:c,body:f,praise_count:0}},201):Response.redirect(`${o.origin}/c/${r}#testimonies`,303)}let I=l.match(/^\/c\/([a-z0-9-]+)\/testimony\/([a-zA-Z0-9_-]+)\/praise$/);if(I&&e.method==="POST"){let[,r,s]=I;if(J(`praise:${s}:${u}`,5,6e4))return p({error:"Already praised"},429);await t.DB.prepare("UPDATE church_testimonies SET praise_count = praise_count + 1 WHERE id = ? AND church_slug = ?").bind(s,r).run();let n=await t.DB.prepare("SELECT praise_count FROM church_testimonies WHERE id = ? AND church_slug = ?").bind(s,r).first();return(e.headers.get("accept")||"").includes("application/json")?p({ok:!0,praise_count:n?.praise_count||1}):Response.redirect(`${o.origin}/c/${r}#testimonies`,303)}let $=l.match(/^\/c\/([a-z0-9-]+)(?:\/(notices|poster|calendar\.ics|contact\.vcf))?$/);if($&&e.method==="GET"){let[,r,s]=$,n=await U(t,r);if(!n)return new Response("Church not found",{status:404});if(s==="notices"){let C=await q(t,r);return G(Oe(n,C,ce(e,o)))}if(s==="poster"){let C=await q(t,r);return G(De(n,`${o.origin}/c/${n.slug}`,C))}if(s==="calendar.ics"){let C=await q(t,r);return new Response(Pe(n,C),{headers:{"Content-Type":"text/calendar; charset=utf-8","Content-Disposition":`attachment; filename="${n.slug}-calendar.ics"`}})}if(s==="contact.vcf")return new Response(Le(n,o.origin),{headers:{"Content-Type":"text/vcard; charset=utf-8","Content-Disposition":`attachment; filename="${n.slug}.vcf"`}});let[c,f,i,g,x]=await Promise.all([te(t,r),ue(t,r),q(t,r),ge(t,r),Ce(t,r)]),k=o.searchParams.get("lit")==="1",E=ce(e,o)?Ee(n,`${o.origin}/c/${n.slug}`,f,k,i):me(n,c,o.origin,f,k,i,g,x);return G(E)}let P=l.match(/^\/manage\/([a-z0-9-]+)$/);if(P&&e.method==="GET"){let r=P[1],s=await U(t,r);if(!s)return new Response("Church not found",{status:404});if(!s.helper_token){let B=crypto.randomUUID().replace(/-/g,"").slice(0,18);await t.DB.prepare("UPDATE churches SET helper_token = ? WHERE slug = ?").bind(B,r).run(),s.helper_token=B}let n=(o.searchParams.get("key")||"").trim(),c=(o.searchParams.get("helper")||"").trim(),f=!!(c&&s.helper_token&&c===s.helper_token),[i,g,x,k,E,C,y,D]=await Promise.all([te(t,r),q(t,r),ue(t,r),ge(t,r),Ce(t,r),Ge(t,r),f?Promise.resolve([]):Ve(t,r),f?Promise.resolve([]):be(t,r)]);return G(je(s,i,o.origin,g,x,n,k,E,C,y,D,f?c:""))}if(l==="/api/referrals"&&e.method==="POST"){if(J(`referral:${u}`,10,6e4))return p({error:"Too many requests"},429);let r=await e.json(),s=String(r.church_name||"").trim().slice(0,120),n=String(r.city||"").trim().slice(0,80),c=String(r.country||"Kenya").trim().slice(0,80),f=String(r.pastor_phone||"").trim().slice(0,40),i=String(r.referred_by_slug||"").trim().slice(0,80);if(!s||!n||!f)return p({error:"church_name, city, and pastor_phone are required"},400);let g=crypto.randomUUID();return await t.DB.prepare("INSERT INTO pastor_referrals (id, referred_by_slug, church_name, city, country, pastor_phone) VALUES (?, ?, ?, ?, ?, ?)").bind(g,i,s,n,c,f).run(),p({ok:!0,id:g},201)}let O=l.match(/^\/api\/church\/([a-z0-9-]+)\/(verify-pin|approve|update|photos|notices|candles|transcribe|audio|sermons|testimonies|visits|care|care-list|helper-token)(?:\/([a-zA-Z0-9_-]+))?$/);if(O){let[,r,s,n]=O,c=await U(t,r);if(!c)return p({error:"Church not found"},404);let f=bt(e,c);if(!f)return p({error:"Invalid Pastor PIN, Magic Key, or Staff Helper Key"},401);if(f==="helper"&&(s==="care"||s==="care-list"||s==="helper-token"))return p({error:"This pastoral care tool is strictly Pastor-only."},403);if(s==="helper-token"&&e.method==="POST"){let i=crypto.randomUUID().replace(/-/g,"").slice(0,18);return await t.DB.prepare("UPDATE churches SET helper_token = ?, updated_at = datetime('now') WHERE slug = ?").bind(i,r).run(),p({ok:!0,helper_token:i})}if(s==="care-list"&&e.method==="POST"){let i=await e.json(),g=String(i.member_name||"").trim().slice(0,80);if(!g)return p({error:"Member name is required"},400);let x=String(i.member_phone||"").trim().slice(0,40),k=String(i.category||"Hospital Visit").trim().slice(0,50),E=String(i.notes||"").trim().slice(0,260),C=crypto.randomUUID().replace(/-/g,"").slice(0,16);await t.DB.prepare("INSERT INTO care_checklist (id, church_slug, member_name, member_phone, category, notes, visited) VALUES (?, ?, ?, ?, ?, ?, 0)").bind(C,r,g,x,k,E).run();let y=await be(t,r);return p({ok:!0,id:C,careChecklist:y},201)}if(s==="care-list"&&e.method==="PATCH"&&n){await t.DB.prepare("UPDATE care_checklist SET visited = CASE WHEN visited = 1 THEN 0 ELSE 1 END WHERE id = ? AND church_slug = ?").bind(n,r).run();let i=await be(t,r);return p({ok:!0,careChecklist:i})}if(s==="care-list"&&e.method==="DELETE"&&n){await t.DB.prepare("DELETE FROM care_checklist WHERE id = ? AND church_slug = ?").bind(n,r).run();let i=await be(t,r);return p({ok:!0,careChecklist:i})}if(s==="verify-pin"&&e.method==="POST")return p({ok:!0,role:f});if(s==="approve"&&e.method==="POST")return await t.DB.prepare("UPDATE churches SET status = 'live', updated_at = datetime('now') WHERE slug = ?").bind(r).run(),console.log(JSON.stringify({event:"church_approved",slug:r})),p({ok:!0,status:"live"});if(s==="transcribe"&&e.method==="POST"){if(!t.AI)return p({error:"Cloudflare Workers AI is not enabled on this deployment."},503);let g=(await e.formData()).get("audio");if(!(g instanceof File))return p({error:"Audio clip is required"},400);if(g.size>2*1024*1024)return p({error:"Voice clip must be under 2 MB"},400);let x=new Uint8Array(await g.arrayBuffer()),k=await t.AI.run("@cf/openai/whisper",{audio:Array.from(x)}),E=String(k?.text||"").trim();return p({ok:!0,text:E})}if(s==="audio"&&e.method==="POST"){let i=await e.formData(),g=i.get("audio"),x=String(i.get("title")||"Weekly Word from the Pastor").trim().slice(0,80);if(!(g instanceof File))return p({error:"Audio file is required"},400);if(g.size>650*1024)return p({error:"Keep voice encouragement under 650 KB (~1-2 minutes) for 3G phones."},400);let k=Ze(new Uint8Array(await g.arrayBuffer())),E=g.type||"audio/webm";return await t.DB.prepare("UPDATE churches SET audio_data = ?, audio_mime = ?, audio_title = ?, updated_at = datetime('now') WHERE slug = ?").bind(k,E,x,r).run(),p({ok:!0,audio_title:x,has_audio:!0})}if(s==="audio"&&e.method==="DELETE")return await t.DB.prepare("UPDATE churches SET audio_data = '', audio_mime = '', audio_title = '', updated_at = datetime('now') WHERE slug = ?").bind(r).run(),p({ok:!0,has_audio:!1});if(s==="notices"&&e.method==="POST"){let i=await e.json(),g=String(i.title||"").trim().slice(0,90),x=String(i.event_date||"").trim().slice(0,40),k=String(i.month_label||"").trim().slice(0,30),E=String(i.body||"").trim().slice(0,300);if(!g)return p({error:"Notice title is required"},400);let C=crypto.randomUUID().replace(/-/g,"").slice(0,16);await t.DB.prepare("INSERT INTO church_notices (id, church_slug, month_label, title, body, event_date, pinned) VALUES (?, ?, ?, ?, ?, ?, 1)").bind(C,r,k,g,E,x).run(),await t.DB.prepare("UPDATE churches SET updated_at = datetime('now') WHERE slug = ?").bind(r).run();let y=await q(t,r);return p({ok:!0,id:C,notices:y,monthlySmsParts:ne(c,y)},201)}if(s==="notices"&&e.method==="DELETE"&&n){await t.DB.prepare("DELETE FROM church_notices WHERE id = ? AND church_slug = ?").bind(n,r).run();let i=await q(t,r);return p({ok:!0,notices:i,monthlySmsParts:ne(c,i)})}if(s==="candles"&&e.method==="DELETE"&&n){await t.DB.prepare("DELETE FROM prayer_candles WHERE id = ? AND church_slug = ?").bind(n,r).run();let i=await ue(t,r);return p({ok:!0,candles:i})}if(s==="sermons"&&e.method==="POST"){let i=await e.json(),g=String(i.title||"").trim().slice(0,90);if(!g)return p({error:"Sermon title is required"},400);let x=String(i.speaker||"").trim().slice(0,60),k=String(i.scripture||"").trim().slice(0,60),E=String(i.preached_date||"").trim().slice(0,30),C=H(String(i.media_url||"")),y=String(i.summary||"").trim().slice(0,400),D=crypto.randomUUID().replace(/-/g,"").slice(0,16);await t.DB.prepare("INSERT INTO church_sermons (id, church_slug, title, speaker, scripture, summary, media_url, preached_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind(D,r,g,x,k,y,C,E).run();let B=await ge(t,r);return p({ok:!0,id:D,sermons:B},201)}if(s==="sermons"&&e.method==="DELETE"&&n){await t.DB.prepare("DELETE FROM church_sermons WHERE id = ? AND church_slug = ?").bind(n,r).run();let i=await ge(t,r);return p({ok:!0,sermons:i})}if(s==="visits"&&e.method==="DELETE"&&n){await t.DB.prepare("DELETE FROM church_visits WHERE id = ? AND church_slug = ?").bind(n,r).run();let i=await Ge(t,r);return p({ok:!0,visits:i})}if(s==="care"&&e.method==="DELETE"&&n){await t.DB.prepare("DELETE FROM pastor_messages WHERE id = ? AND church_slug = ?").bind(n,r).run();let i=await Ve(t,r);return p({ok:!0,careMessages:i})}if(s==="testimonies"&&e.method==="DELETE"&&n){await t.DB.prepare("DELETE FROM church_testimonies WHERE id = ? AND church_slug = ?").bind(n,r).run();let i=await Ce(t,r);return p({ok:!0,testimonies:i})}if(s==="update"&&e.method==="POST"){let i=await e.json(),g=c.announcement,x=z(c.services_json),k=c.mpesa_paybill,E=c.mpesa_account,C=["Church details updated"];if(typeof i.voiceCommand=="string"&&i.voiceCommand.trim()){let L=Re(i.voiceCommand,x);g=L.announcement,x=L.services,L.mpesa_paybill&&(k=L.mpesa_paybill),L.mpesa_account&&(E=L.mpesa_account),C=L.summary}else typeof i.announcement=="string"&&(g=i.announcement.slice(0,600)),Array.isArray(i.services)&&(x=i.services.filter(L=>L&&typeof L.day=="string"&&typeof L.time=="string").map(L=>({day:L.day.trim().slice(0,60),time:L.time.trim().slice(0,40)})).filter(L=>L.day&&L.time).slice(0,12)),typeof i.mpesa_paybill=="string"&&(k=i.mpesa_paybill.trim().slice(0,32)),typeof i.mpesa_account=="string"&&(E=i.mpesa_account.trim().slice(0,48));let y=typeof i.welcome_text=="string"?i.welcome_text.slice(0,500):c.welcome_text,D=typeof i.directions=="string"?i.directions.slice(0,400):c.directions,B=typeof i.phone=="string"?i.phone.trim().slice(0,40):c.phone,j=typeof i.whatsapp=="string"?i.whatsapp.trim().slice(0,40):c.whatsapp,W=typeof i.livestream_url=="string"?H(i.livestream_url):c.livestream_url,V=typeof i.template=="string"&&We.has(i.template)?i.template:c.template,K=typeof i.accent_color=="string"&&(/^#[0-9a-fA-F]{6}$/.test(i.accent_color)||i.accent_color==="")?i.accent_color:c.accent_color,Z=i.hero_focus==="top"||i.hero_focus==="center"||i.hero_focus==="bottom"?i.hero_focus:c.hero_focus||"center",se=typeof i.local_greeting=="string"?i.local_greeting.trim().slice(0,40):c.local_greeting||"",ae=typeof i.google_review_url=="string"?i.google_review_url.trim()?H(i.google_review_url):"":c.google_review_url||"",X=typeof i.verse_text=="string"?i.verse_text.trim().slice(0,320):c.verse_text||"",le=typeof i.verse_ref=="string"?i.verse_ref.trim().slice(0,60):c.verse_ref||"",oe=c.ministries_json||"[]";if(Array.isArray(i.ministries)){let L=i.ministries.filter(Q=>Q&&typeof Q.name=="string"&&Q.name.trim()).map(Q=>({name:String(Q.name||"").trim().slice(0,60),schedule:String(Q.schedule||"").trim().slice(0,50),description:String(Q.description||"").trim().slice(0,180)})).slice(0,10);oe=JSON.stringify(L)}let ve=typeof i.project_title=="string"?i.project_title.trim().slice(0,90):c.project_title||"",xe=i.project_goal!==void 0?Math.max(0,Math.min(1e8,Math.round(Number(i.project_goal)||0))):Number(c.project_goal||0),we=i.project_raised!==void 0?Math.max(0,Math.min(1e8,Math.round(Number(i.project_raised)||0))):Number(c.project_raised||0),h=typeof i.project_note=="string"?i.project_note.trim().slice(0,220):c.project_note||"",Y=typeof i.currency_code=="string"&&/^[A-Z]{3}$/.test(i.currency_code.trim().toUpperCase())?i.currency_code.trim().toUpperCase():c.currency_code||"KES",ee=typeof i.mobile_money_label=="string"&&i.mobile_money_label.trim()?i.mobile_money_label.trim().slice(0,32):c.mobile_money_label||"M-Pesa",Qe=typeof i.church_season=="string"&&yt.has(i.church_season.trim())?i.church_season.trim():c.church_season||"normal",et=typeof i.show_giving=="boolean"?i.show_giving?1:0:c.show_giving,tt=typeof i.show_livestream=="boolean"?i.show_livestream?1:0:c.show_livestream,at=typeof i.show_candles=="boolean"?i.show_candles?1:0:c.show_candles;await t.DB.prepare(`UPDATE churches SET
              welcome_text = ?, announcement = ?, services_json = ?, directions = ?,
              phone = ?, whatsapp = ?, mpesa_paybill = ?, mpesa_account = ?,
              livestream_url = ?, template = ?, accent_color = ?,
              hero_focus = ?, local_greeting = ?, google_review_url = ?, verse_text = ?, verse_ref = ?,
              ministries_json = ?, project_title = ?, project_goal = ?, project_raised = ?, project_note = ?,
              currency_code = ?, mobile_money_label = ?, church_season = ?,
              show_giving = ?, show_livestream = ?, show_candles = ?, updated_at = datetime('now')
            WHERE slug = ?`).bind(y,g,JSON.stringify(x),D,B,j,k,E,W,V,K,Z,se,ae,X,le,oe,ve,xe,we,h,Y,ee,Qe,et,tt,at,r).run();let Se=await U(t,r);return p({ok:!0,church:vt(Se),smsText:ie(Se),reviewInviteText:pe(Se,o.origin),summary:C})}if(s==="photos"&&e.method==="POST"){let i=await e.formData(),g=i.get("file"),x=String(i.get("role")||"gallery"),k=x==="hero"||x==="logo"?x:"gallery",E=String(i.get("caption")||"").trim().slice(0,120),C=Math.max(1,Math.min(2048,Number(i.get("size_kb")||80)));if(!(g instanceof File))return p({error:"Image file is required"},400);if(g.size>2*1024*1024)return p({error:"Compressed image must be under 2 MB"},400);let y=await te(t,r);if(k==="gallery"&&y.filter(Z=>Z.role==="gallery").length>=15)return p({error:"Maximum 15 gallery photos reached. Delete an older photo first."},400);let D=crypto.randomUUID().replace(/-/g,"").slice(0,16),B=g.type==="image/png"?"png":"jpg",j=`${r}/${k}-${D}.${B}`,W=await g.arrayBuffer(),V="";if(t.PHOTOS)await t.PHOTOS.put(j,W,{httpMetadata:{contentType:g.type||"image/jpeg"}});else{if(W.byteLength>450*1024)return p({error:"Compressed photo must be under 450 KB"},400);V=Ze(new Uint8Array(W))}await t.DB.prepare("INSERT INTO church_photos (id, church_slug, r2_key, caption, role, size_kb, photo_data, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind(D,r,j,E,k,C,V,y.length).run(),k==="hero"?await t.DB.prepare("UPDATE churches SET hero_photo_key = ?, updated_at = datetime('now') WHERE slug = ?").bind(j,r).run():k==="logo"&&await t.DB.prepare("UPDATE churches SET logo_photo_key = ?, updated_at = datetime('now') WHERE slug = ?").bind(j,r).run();let K=await te(t,r);return p({ok:!0,id:D,r2_key:j,photos:K},201)}if(s==="photos"&&e.method==="DELETE"&&n){let i=await t.DB.prepare("SELECT id, church_slug, r2_key FROM church_photos WHERE id = ? AND church_slug = ?").bind(n,r).first();if(!i)return p({error:"Photo not found"},404);t.PHOTOS&&await t.PHOTOS.delete(i.r2_key),await t.DB.prepare("DELETE FROM church_photos WHERE id = ?").bind(n).run(),c.hero_photo_key===i.r2_key&&await t.DB.prepare("UPDATE churches SET hero_photo_key = '' WHERE slug = ?").bind(r).run(),c.logo_photo_key===i.r2_key&&await t.DB.prepare("UPDATE churches SET logo_photo_key = '' WHERE slug = ?").bind(r).run();let g=await te(t,r);return p({ok:!0,photos:g})}}return new Response("Not found",{status:404})}catch(b){return console.error(JSON.stringify({event:"worker_error",path:l,message:String(b)})),p({error:"Internal server error"},500)}}};export{Ht as default};
//# sourceMappingURL=index.js.map

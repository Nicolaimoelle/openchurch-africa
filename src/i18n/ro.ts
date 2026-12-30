import type { Catalog, LocaleBundle } from './types';

/**
 * Romanian (`ro`) UI chrome catalog for churches across Romania, Moldova & Romanian-speaking communities.
 * Marked `'needs-review'` per the honesty rule until checked by a native speaker.
 * Prayer texts NEVER live here — they come strictly from `src/data/our-father.json`.
 */
export const RO_MESSAGES: Catalog = {
  // Shared labels & defaults
  'common.anonymous': 'Anonim',
  'common.churchMember': 'Membru al comunității',
  'common.communityChurch': 'Biserică locală',
  'common.christianFellowship': 'Comunitate creștină',
  'common.fellowship': 'Comuniune',
  'common.welcomeHome': 'Bine ați venit acasă',
  'common.updated': 'Actualizat {date}',
  'common.hymnsLessons': 'Cântări și Citiri',
  'common.oldNokiaLite': 'Versiune simplă',
  'common.oldNokiaLiteView': 'Versiune simplă (Nokia)',
  'common.a4Poster': 'Afiș A4',
  'common.printPoster': 'Tipărește afiș A4',
  'common.pastorLogin': 'Acces Preot / Pastor',
  'common.whatsapp': 'WhatsApp',
  'common.copy': 'Copiază',
  'common.copied': 'Copiat',
  'common.amen': 'Amin',

  // Meta & SEO fallbacks
  'meta.descriptionFallback':
    'Bine ați venit la {church} în {city}, {country}. Programul slujbelor, anunțuri lunare și lumânări de rugăciune gratuite.',
  'share.whatsappInvite':
    'Vă așteptăm la {church} din {city}! Programul slujbelor, anunțuri și rugăciune: {url}',

  // Utility bar & countdown
  'utility.sundayLocation': 'Slujba de duminică · {city}, {country}',
  'countdown.today': 'Slujbă astăzi · Bine ați venit!',
  'countdown.tomorrow': 'Următoarea slujbă: mâine',
  'countdown.inDays.one': 'Următoarea slujbă peste {n} zi',
  'countdown.inDays.other': 'Următoarea slujbă peste {n} zile',

  // Liturgical seasons
  'season.easter.label': 'Hristos a Înviat · Sărbătoarea Paștelui',
  'season.easter.sub': 'Vă așteptăm la slujba Învierii și la comuniune frățească',
  'season.christmas.label': 'Postul Crăciunului și Nașterea Domnului',
  'season.christmas.sub': 'Sărbătorim Nașterea lui Hristos — toate familiile sunt binevenite',
  'season.harvest.label': 'Sărbătoarea Recoltei și a Mulțumirii',
  'season.harvest.sub': 'Mulțumim împreună pentru credincioșia lui Dumnezeu',
  'season.fasting.label': '21 de zile de Post și Rugăciune',
  'season.fasting.sub': 'Îl căutăm pe Dumnezeu împreună în rugăciune, Scriptură și unitate',
  'season.revival.label': 'Săptămâna de Zidire și Tineret',
  'season.revival.sub': 'Slujbe speciale de seară — invitați un prieten sau un vecin',

  // Navigation & header
  'nav.ariaLabel': 'Navigare biserică',
  'nav.services': 'Slujbe',
  'nav.noticeboard': 'Anunțuri',
  'nav.ministries': 'Lucrări',
  'nav.ourFather': 'Tatăl Nostru',
  'nav.prayerCandles': 'Rugăciune',
  'nav.findUs': 'Adresă',
  'nav.planVisit': 'Planifică o vizită',
  'nav.planVisitArrow': 'Planifică o vizită →',
  'brand.logoAlt': 'Sigla {church}',

  // Hero
  'hero.welcomeFallback':
    'Bine ați venit la {church} din {city}. Fie că ne vizitați pentru prima dată, fie că sunteți în căutarea unei familii spirituale, aici este loc pentru dumneavoastră.',
  'hero.planFirstVisit': 'Planifică prima vizită',
  'hero.whatsappChurch': 'Scrie pe WhatsApp',
  'hero.callChurch': 'Sună biserica',
  'hero.saveSunday': 'Salvează duminica',
  'hero.primaryServiceFallback': 'Slujba de duminică · Toți sunt bineveniți',
  'hero.factGathering': 'Slujba principală',
  'hero.factNeighbourhood': 'Zonă',
  'hero.factPrayerWall': 'Zid de rugăciune',
  'hero.candlesBurning.one': '{n} lumânare aprinsă',
  'hero.candlesBurning.other': '{n} lumânări aprinse',

  // Pastor desk & Scripture of the Week
  'spotlight.pastorEyebrow': 'Cuvânt pastoral',
  'spotlight.thisWeekAt': 'Săptămâna aceasta la {church}',
  'spotlight.announcementFallback':
    'Vă așteptăm duminică la rugăciune, cuvânt din Scriptură și părtășie caldă. Toți vecinii sunt bineveniți.',
  'spotlight.audioFallbackTitle': 'Încurajare audio săptămânală',
  'spotlight.scriptureEyebrow': 'Cuvântul săptămânii',
  'spotlight.scriptureCanvasHeading': 'CUVÂNTUL SĂPTĂMÂNII',
  'spotlight.downloadVerseCard': 'Descarcă imaginea cu versetul',

  // Weekly services & calm first-visit steps
  'services.eyebrow': 'Rugăciune împreună',
  'services.title': 'Programul săptămânal al slujbelor',
  'services.lead':
    'Veniți așa cum sunteți. Slujbele noastre sunt deschise și primitoare pentru familii, tineri, vârstnici și oaspeți.',
  'services.cardNote':
    'Ușile se deschid cu 20 de minute înainte. Familiile, copiii și oaspeții noi sunt primiți cu căldură.',
  'services.fallbackTitle': 'Slujba de duminică',
  'services.fallbackTime': 'Program actualizat săptămânal',
  'services.fallbackNote':
    'Sunați sau scrieți pe WhatsApp pentru a confirma ora slujbei din această duminică.',
  'services.step1Title': 'Veniți cu inima deschisă',
  'services.step1Body': 'Nu se cere o ținută impusă — veniți cu pace și simplitate.',
  'services.step2Title': 'Primire caldă la intrare',
  'services.step2Body': 'Vă întâmpinăm cu drag și vă ajutăm să găsiți un loc confortabil.',
  'services.step3Title': 'Comuniune după slujbă',
  'services.step3Body': 'Rămâneți câteva minute după slujbă pentru a cunoaște comunitatea.',

  // Monthly Village Noticeboard & Sermons
  'notices.eyebrow': 'Avizierul comunității',
  'notices.sectionTitle': 'Anunțuri lunare și învățături',
  'notices.sectionLead':
    'Urmăriți evenimentele comunității, repetițiile corului, acțiunile caritabile și notițele predicilor — clare pe orice telefon.',
  'notices.upcomingEyebrow': 'Evenimente apropiate',
  'notices.panelTitle': 'Avizierul lunii',
  'notices.empty':
    'Nu există anunțuri publicate încă. Noutățile pot fi adăugate direct de pe telefon.',
  'notices.viewArchive': 'Vezi toate anunțurile →',
  'sermons.eyebrow': 'Cuvântul de duminică',
  'sermons.panelTitle': 'Notițe din predică',
  'sermons.listenWatch': 'Ascultă / Urmărește înregistrarea →',
  'sermons.empty':
    'Ideile principale și trimiterile biblice vor apărea aici pe măsură ce sunt publicate.',

  // Ministries & Fellowships
  'ministries.eyebrow': 'Comuniune și Slujire',
  'ministries.title': 'Grupuri și Lucrări',
  'ministries.lead':
    'Biserica rămâne o familie toată săptămâna. Alăturați-vă unui grup pentru a crește în credință și a sluji aproapele.',
  'ministries.openToAll': 'Deschis tuturor membrilor și vecinilor din zonă.',
  'ministries.default1.name': 'Slujbă și Cor',
  'ministries.default1.schedule': 'Duminica',
  'ministries.default1.desc': 'Închinare comună, cântare corală și laudă.',
  'ministries.default2.name': 'Tineret',
  'ministries.default2.schedule': 'Sâmbăta',
  'ministries.default2.desc': 'Studiu biblic, îndrumare, muzică și prietenie sănătoasă.',
  'ministries.default3.name': 'Cercuri de Rugăciune și Familie',
  'ministries.default3.schedule': 'În cursul săptămânii',
  'ministries.default3.desc': 'Rugăciune împreună, sprijin pentru familii și ajutor reciproc.',
  'ministries.default4.name': 'Copii și Școala Duminicală',
  'ministries.default4.schedule': 'În timpul slujbei',
  'ministries.default4.desc': 'Povestiri biblice și cântări într-un cadru sigur pentru copii.',

  // Pray the Our Father (UI chrome only — prayer texts come from our-father.json)
  'ourFather.eyebrow': 'Rugați-vă împreună cu toată lumea',
  'ourFather.title': 'Rugați-vă Tatăl Nostru',
  'ourFather.liteTitle': 'RUGAȚI-VĂ TATĂL NOSTRU',
  'ourFather.lead':
    'Rugăciunea pe care ne-a învățat-o Iisus, rostită zilnic de creștinii din toate neamurile. Rostiți-o împreună cu {church} — apoi apăsați Amin.',
  'ourFather.fallbackNote':
    'Nu avem încă o versiune verificată în limba din {country}, așa că este afișată în engleză.',
  'ourFather.toggleEnglish': 'Afișează engleza sub fiecare rând',
  'ourFather.reviewNote': 'Acest text așteaptă verificarea unui vorbitor nativ.',
  'ourFather.thanks': 'Amin. Vă mulțumim că v-ați rugat împreună cu {church}.',
  'ourFather.amenBtn': 'Amin — m-am rugat',
  'ourFather.amenBtnLite': 'Amin - m-am rugat',
  'ourFather.globeLink': 'Roagă-te cu întreaga lume →',
  'ourFather.globeLinkLite': 'Roagă-te cu întreaga lume',
  'ourFather.prayed.zero': 'Fiți primul care rostește astăzi rugăciunea prin această biserică.',
  'ourFather.prayed.one': 'Rostită o dată prin această biserică.',
  'ourFather.prayed.other': 'Rostită de {n} ori prin această biserică.',

  // Prayer Candle Sanctuary
  'prayer.eyebrow': 'Zid digital de rugăciune gratuit',
  'prayer.title': 'Aprinde o lumânare de rugăciune gratuită',
  'prayer.lead':
    'Oricine — din {city} sau departe de casă — poate aprinde aici gratuit o lumânare de rugăciune. Comunitatea noastră poartă aceste gânduri în rugăciune.',
  'prayer.candleLitLabel.one': 'Lumânare aprinsă',
  'prayer.candleLitLabel.other': 'Lumânări aprinse',
  'prayer.emptyHint': 'Aprindeți prima lumânare de rugăciune pentru familia sau localitatea dumneavoastră.',
  'prayer.litInPrayer': 'a aprins o lumânare în rugăciune',
  'prayer.formEyebrow': 'Împărtășiți un gând de rugăciune',
  'prayer.formTitle': 'Adaugă lumânarea ta',
  'prayer.litBanner': 'Lumânarea de rugăciune este aprinsă. Pacea lui Dumnezeu să fie cu dumneavoastră.',
  'prayer.firstNameLabel': 'Prenume (opțional)',
  'prayer.firstNamePlaceholder': 'ex. Elena sau Anonim',
  'prayer.intentionLabel': 'Gând scurt de rugăciune (opțional)',
  'prayer.intentionPlaceholder': 'ex. Pace, sănătate sau mulțumire pentru familie',
  'prayer.submitBtn': 'Aprinde o lumânare gratuită',

  // Custom church blocks
  'customBlocks.eyebrow': 'Inițiativele bisericii',
  'customBlocks.title': 'Proiecte și Filantropie',
  'customBlocks.lead': 'Acțiuni sociale, programe și vești împărtășite de {church}.',
  'customBlocks.defaultBadge': 'Inițiativă',

  // Congregation photo gallery
  'gallery.eyebrow': 'Viața comunității',
  'gallery.title': 'Momente din parohia și biserica noastră',
  'gallery.leadWithPhotos': 'Apăsați pe orice fotografie pentru mărire.',
  'gallery.leadEmpty':
    'Fotografii reale din comunitatea noastră — încărcate direct de biserică, fără imagini artificiale.',
  'gallery.slot1.label': '01 · Biserică și Cor',
  'gallery.slot1.title': 'Slujba de duminică',
  'gallery.slot1.desc': 'Adăugați o fotografie reală din lăcaș, cu corul sau comunitatea adunată.',
  'gallery.slot2.label': '02 · Părtășie',
  'gallery.slot2.title': 'Împreună după slujbă',
  'gallery.slot2.desc': 'Familii, bătrâni și tineri stând de vorbă în curtea bisericii.',
  'gallery.slot3.label': '03 · Slujirea aproapelui',
  'gallery.slot3.title': 'Sprijin în comunitate',
  'gallery.slot3.desc': 'Momente din acțiuni caritabile, întâlniri de tineret sau vizite.',

  // Plan a Visit & Private Message to Pastor
  'visit.eyebrow': 'Sunteți bineveniți aici',
  'visit.sectionTitle': 'Planifică o vizită sau scrie preotului / pastorului',
  'visit.sectionLead':
    'Anunțați-ne că veniți pentru a vă întâmpina la intrare sau trimiteți un mesaj confidențial.',
  'visit.guestsEyebrow': 'Oaspeți noi',
  'visit.title': 'Planifică prima vizită de duminică',
  'visit.lead': 'Lăsați numele dumneavoastră și vă vom aștepta cu toată căldura.',
  'visit.okBanner':
    'Mulțumim! Mesajul a fost primit și vă așteptăm cu bucurie.',
  'visit.nameLabel': 'Numele dumneavoastră',
  'visit.namePlaceholder': 'Nume complet',
  'visit.phoneLabel': 'Telefon / WhatsApp (opțional)',
  'visit.phonePlaceholder': '+40 ...',
  'visit.dateLabel': 'În ce duminică?',
  'visit.datePlaceholder': 'ex. Duminica aceasta',
  'visit.guestsLabel': 'Număr de persoane',
  'visit.notesLabel': 'Detalii utile (opțional)',
  'visit.notesPlaceholder': 'ex. Venim cu 2 copii',
  'visit.submitBtn': 'Confirmă vizita',

  'care.eyebrow': 'Grijă pastorală',
  'care.title': 'Mesaj confidențial',
  'care.lead':
    'Aveți nevoie de rugăciune, informații despre cununie sau botez, mângâiere în doliu sau o vizită la spital? Doar slujitorul bisericii vede acest mesaj.',
  'care.okBanner': 'Mesajul confidențial a fost trimis.',
  'care.namePlaceholder': 'Numele dumneavoastră',
  'care.topicLabel': 'Cu ce vă putem ajuta?',
  'care.topic1': 'Rugăciune și Consiliere',
  'care.topic2': 'Cununie și Binecuvântare',
  'care.topic3': 'Botez',
  'care.topic4': 'Înmormântare și Sprijin în doliu',
  'care.topic5': 'Vizită la spital sau acasă',
  'care.topic6': 'Sfeștanie / Mulțumire',
  'care.topic7': 'Implicare în lucrare / Membru nou',
  'care.messageLabel': 'Mesaj confidențial sau cerere de rugăciune',
  'care.messagePlaceholder': 'Scrieți mesajul dumneavoastră confidențial...',
  'care.submitBtn': 'Trimite mesajul',

  // Testimonies & 5-Star Google Review
  'testimonies.eyebrow': 'Mărturii de credință',
  'testimonies.title': 'Mulțumiri și Mărturii',
  'testimonies.empty':
    'Împărtășiți primul motiv de mulțumire sau o rugăciune ascultată.',
  'testimonies.praiseBtn': 'Slavă Domnului',
  'testimonies.okBanner': 'Slavă Domnului! Mărturia a fost împărtășită cu comunitatea.',
  'testimonies.firstNameLabel': 'Prenume (opțional)',
  'testimonies.firstNamePlaceholder': 'ex. Maria',
  'testimonies.bodyLabel': 'Împărtășiți o mulțumire',
  'testimonies.bodyPlaceholder': 'Pentru ce sunteți recunoscător săptămâna aceasta?...',
  'testimonies.submitBtn': 'Trimite mărturia',

  'review.eyebrow': 'Ajutați vecinii să ne găsească',
  'review.starsAria': '5 din 5 stele',
  'review.title': 'V-ați simțit binecuvântat la {church}?',
  'review.lead':
    'O scurtă recenzie pe Google Maps ajută familiile noi, studenții și călătorii din {city} să găsească o biserică primitoare.',
  'review.leaveReviewBtn': 'Lasă o recenzie pe Google →',
  'review.inviteFriendBtn': 'Invită un prieten',

  // Find Us, Giving & Stay Connected
  'findUs.eyebrow': 'Locație și Contact',
  'findUs.title': 'Cum ajungeți la noi',
  'findUs.openMapsBtn': 'Deschide în Google Maps',
  'findUs.saveContactBtn': 'Salvează contactul',

  'giving.eyebrow': 'Sprijin pentru lucrare',
  'giving.title': 'Donații și Dărnicie ({method})',
  'giving.lead':
    'Dăruiți direct bisericii prin {method} oficial. Fără intermediari și fără comisioane reținute de acest site.',
  'giving.paybillLabel': 'Cont / Număr {method}',
  'giving.accountLabel': 'Detalii / Referință',
  'giving.projectReached': '{pct}% îndeplinit',
  'giving.projectProgress': '{currency} {raised} strânși din obiectivul de {currency} {goal}',
  'giving.unableInPerson': 'Nu puteți ajunge fizic?',
  'giving.openLivestreamArrow': 'Deschide transmisiunea în direct →',

  'connect.eyebrow': 'Rămâneți aproape',
  'connect.title': 'Salvează și trimite datele bisericii',
  'connect.lead':
    'Salvați numărul nostru în agendă, adăugați slujba în calendar sau invitați un vecin pe WhatsApp.',
  'connect.addSundayBtn': 'Adaugă duminica în calendar',
  'connect.shareWhatsappBtn': 'Trimite pe WhatsApp',
  'connect.watchOnline': 'Urmărește online',

  // Footer, Mobile Dock & Lightbox
  'draft.unclaimedNotice':
    'Previzualizare neconfirmată — datele vor fi confirmate de biserică înainte de publicare.',
  'footer.tagline': '{location} · Fără reclame · Site gratuit pentru biserică',
  'footer.monthlyNoticeboard': 'Avizier lunar',
  'footer.downloadHtml': 'Descarcă HTML',
  'dock.ariaLabel': 'Acțiuni rapide',
  'dock.call': 'Sună',
  'dock.findUs': 'Hartă',
  'dock.notices': 'Anunțuri',
  'dock.prayer': 'Rugăciune',
  'dock.visit': 'Vizită',
  'lightbox.ariaLabel': 'Vizualizare foto',
  'lightbox.closeAria': 'Închide fotografia',

  // Old Nokia / Opera Mini Lite View
  'lite.servicesPending': 'Programul slujbelor va fi confirmat în curând.',
  'lite.noticesHeading': 'ANUNȚURILE LUNII',
  'lite.viewAllNotices': 'Toate anunțurile',
  'lite.mobileMoneyDefault': 'Transfer',
  'lite.projectLabel': 'PROIECT:',
  'lite.givingHeading': 'DONAȚII ({method})',
  'lite.paybillLabel': 'Cont/Nr.:',
  'lite.accountLabel': 'Detalii:',
  'lite.watchHeading': 'URMĂREȘTE ONLINE',
  'lite.openLivestream': 'Deschide transmisiunea',
  'lite.candleHeading': 'APRINDE O LUMÂNARE GRATUITĂ',
  'lite.candleLitBanner': 'Lumânarea este aprinsă. Pace vouă.',
  'lite.candlesBurning.one': '{n} lumânare aprinsă la {church}.',
  'lite.candlesBurning.other': '{n} lumânări aprinse la {church}.',
  'lite.firstNameLabel': 'Prenume (opțional):',
  'lite.shortPrayerLabel': 'Rugăciune scurtă (opțional):',
  'lite.lightCandleBtn': 'Aprinde lumânare',
  'lite.litACandle': 'a aprins o lumânare',
  'lite.amenCount': 'Amin ({n})',
  'lite.seasonBanner': 'PERIOADĂ: {season}',
  'lite.metaStamp': 'Simplu · {date}',
  'lite.thisWeek': 'SĂPTĂMÂNA ACEASTA:',
  'lite.servicesHeading': 'PROGRAM SLUJBE',
  'lite.findUsHeading': 'ADRESĂ',
  'lite.callHeading': 'SUNĂ BISERICA',
  'lite.callBtn': 'Sună {phone}',
  'lite.imagesSkipped': 'Imagini omise pentru economie de date.',
  'lite.fullView': 'Versiune smartphone'
};

export const ro: LocaleBundle = {
  code: 'ro',
  endonym: 'Română',
  englishName: 'Romanian',
  dir: 'ltr',
  review: 'needs-review',
  messages: RO_MESSAGES
};

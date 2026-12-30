import type { Catalog, LocaleBundle } from './types';

/**
 * Danish (`da`) UI chrome catalog for Denmark’s 1,428 churches & Danish-speaking congregations.
 * Marked `'needs-review'` per the honesty rule until reviewed by Nicolai.
 * Prayer texts NEVER live here — they come strictly from `src/data/our-father.json`.
 */
export const DA_MESSAGES: Catalog = {
  // Shared labels & defaults
  'common.anonymous': 'Anonym',
  'common.churchMember': 'Medlem af menigheden',
  'common.communityChurch': 'Lokalkirke',
  'common.christianFellowship': 'Kristent fællesskab',
  'common.fellowship': 'Fællesskab',
  'common.welcomeHome': 'Velkommen hjem',
  'common.updated': 'Opdateret {date}',
  'common.hymnsLessons': 'Salmer & Læsninger',
  'common.oldNokiaLite': 'Enkel mobilvisning',
  'common.oldNokiaLiteView': 'Enkel mobilvisning (Nokia)',
  'common.a4Poster': 'A4-opslag',
  'common.printPoster': 'Udskriv A4-opslag',
  'common.pastorLogin': 'Præsteadgang',
  'common.whatsapp': 'WhatsApp',
  'common.copy': 'Kopiér',
  'common.copied': 'Kopieret',
  'common.amen': 'Amen',

  // Meta & SEO fallbacks
  'meta.descriptionFallback':
    'Velkommen til {church} i {city}, {country}. Gudstjenestetider, opslagstavle og gratis bønnelys.',
  'share.whatsappInvite':
    'Kom med i {church} i {city}! Gudstjenestetider, opslag og bønnevæg: {url}',

  // Utility bar & countdown
  'utility.sundayLocation': 'Søndagsgudstjeneste · {city}, {country}',
  'countdown.today': 'Gudstjeneste i dag · Velkommen!',
  'countdown.tomorrow': 'Næste gudstjeneste: i morgen',
  'countdown.inDays.one': 'Næste gudstjeneste om {n} dag',
  'countdown.inDays.other': 'Næste gudstjeneste om {n} dage',

  // Liturgical seasons
  'season.easter.label': 'Han er opstanden · Påsketid',
  'season.easter.sub': 'Vær med til påskegudstjeneste og fællesskab',
  'season.christmas.label': 'Advent & Juletid',
  'season.christmas.sub': 'Vi fejrer Kristi fødsel — alle familier er velkomne',
  'season.harvest.label': 'Høstgudstjeneste & Takketid',
  'season.harvest.sub': 'Vi takker sammen for Guds trofasthed',
  'season.fasting.label': '21 dage med Faste & Bøn',
  'season.fasting.sub': 'Vi søger Gud sammen i bøn, skriftlæsning og enhed',
  'season.revival.label': 'Mødeuge & Ungdomsdage',
  'season.revival.sub': 'Særlige aftengudstjenester — invitér en ven eller nabo',

  // Navigation & header
  'nav.ariaLabel': 'Kirkens navigation',
  'nav.services': 'Gudstjenester',
  'nav.noticeboard': 'Opslag',
  'nav.ministries': 'Fællesskaber',
  'nav.ourFather': 'Fadervor',
  'nav.prayerCandles': 'Bønnelys',
  'nav.findUs': 'Find os',
  'nav.planVisit': 'Planlæg et besøg',
  'nav.planVisitArrow': 'Planlæg et besøg →',
  'brand.logoAlt': 'Logo for {church}',

  // Hero
  'hero.welcomeFallback':
    'Velkommen til {church} i {city}. Uanset om du besøger os for første gang eller søger et kirkeligt hjem, er der plads til dig her.',
  'hero.planFirstVisit': 'Planlæg dit første besøg',
  'hero.whatsappChurch': 'Skriv på WhatsApp',
  'hero.callChurch': 'Ring til kirken',
  'hero.saveSunday': 'Gem søndag',
  'hero.primaryServiceFallback': 'Søndagsgudstjeneste · Alle er velkomne',
  'hero.factGathering': 'Gudstjeneste',
  'hero.factNeighbourhood': 'Lokalplan & Område',
  'hero.factPrayerWall': 'Bønnevæg',
  'hero.candlesBurning.one': '{n} lys brænder',
  'hero.candlesBurning.other': '{n} lys brænder',

  // Pastor desk & Scripture of the Week
  'spotlight.pastorEyebrow': 'Ord fra præsten',
  'spotlight.thisWeekAt': 'Denne uge i {church}',
  'spotlight.announcementFallback':
    'Velkommen på søndag til gudstjeneste, salmesang og varmt fællesskab. Alle i lokalområdet er hjerteligt velkomne.',
  'spotlight.audioFallbackTitle': 'Ugens lydhilsen fra præsten',
  'spotlight.scriptureEyebrow': 'Ugens skriftord',
  'spotlight.scriptureCanvasHeading': 'UGENS SKRIFTORD',
  'spotlight.downloadVerseCard': 'Hent bibelvers-kort (deling)',

  // Weekly services & calm first-visit steps
  'services.eyebrow': 'Gudstjeneste & Nærvær',
  'services.title': 'Ugentlige gudstjenestetider',
  'services.lead':
    'Kom lige som du er. Vores gudstjenester har plads til ro, fordybelse og glæde for både børnefamilier, unge, ældre og nye gæster.',
  'services.cardNote':
    'Dørene åbner 20 minutter før. Familier, børn og nye besøgende tages varmt imod.',
  'services.fallbackTitle': 'Søndagsgudstjeneste',
  'services.fallbackTime': 'Tidspunkter opdateres af præsten',
  'services.fallbackNote':
    'Ring eller skriv gerne til kirken for at få bekræftet tidspunktet på søndag.',
  'services.step1Title': 'Kom som du er',
  'services.step1Body': 'Der er ingen påklædningskrav — kom blot med et åbent sind.',
  'services.step2Title': 'Varm modtagelse ved døren',
  'services.step2Body': 'Vi tager godt imod dig og hjælper dig og din familie godt på plads.',
  'services.step3Title': 'Kirkekaffe efter gudstjenesten',
  'services.step3Body': 'Bliv gerne lidt efter gudstjenesten og hils på præsten og menigheden.',

  // Monthly Village Noticeboard & Sermons
  'notices.eyebrow': 'Kirkeblad & Opslag',
  'notices.sectionTitle': 'Månedens opslagstavle & prædikener',
  'notices.sectionLead':
    'Følg med i sognets arrangementer, korprøver, fællesspisning og noter fra søndagens prædiken — let at læse på enhver telefon.',
  'notices.upcomingEyebrow': 'Kommende arrangementer',
  'notices.panelTitle': 'Månedens opslagstavle',
  'notices.empty':
    'Der er endnu ingen opslag for denne måned. Præsten kan lægge nye opslag ind direkte fra telefonen.',
  'notices.viewArchive': 'Se hele opslagsarkivet →',
  'sermons.eyebrow': 'Søndagens ord',
  'sermons.panelTitle': 'Ugens prædikennoter',
  'sermons.listenWatch': 'Lyt eller se optagelsen →',
  'sermons.empty':
    'Prædikenresuméer og teksthenvisninger vises her, når præsten deler dem.',

  // Ministries & Fellowships
  'ministries.eyebrow': 'Fællesskab & Tjeneste',
  'ministries.title': 'Aktiviteter & Fællesskaber',
  'ministries.lead':
    'Kirken lever hele ugen. Vær med i et fællesskab, hvor vi deler tro, hverdag og omsorg for vores naboer.',
  'ministries.openToAll': 'Åbent for hele menigheden og naboer i området.',
  'ministries.default1.name': 'Gudstjeneste & Kirkekor',
  'ministries.default1.schedule': 'Søndage',
  'ministries.default1.desc': 'Fælles gudstjeneste, salmesang og korsang.',
  'ministries.default2.name': 'Unge & Konfirmander',
  'ministries.default2.schedule': 'Lørdage',
  'ministries.default2.desc': 'Samtale om tro, musik, vejledning og godt ungefællesskab.',
  'ministries.default3.name': 'Samtale- & Bønnegrupper',
  'ministries.default3.schedule': 'Hverdage',
  'ministries.default3.desc': 'Bønnekredse, gensidig opmuntring og lokalt sammenhold.',
  'ministries.default4.name': 'Børnekirke & Søndagsskole',
  'ministries.default4.schedule': 'Under gudstjenesten',
  'ministries.default4.desc': 'Trygge bibelfortællinger og sange i børnehøjde.',

  // Pray the Our Father (UI chrome only — prayer texts come from our-father.json)
  'ourFather.eyebrow': 'Bed sammen med hele verden',
  'ourFather.title': 'Bed Fadervor',
  'ourFather.liteTitle': 'BED FADERVOR',
  'ourFather.lead':
    'Bønnen Jesus lærte os, bedt hver dag af kristne i alle folkeslag. Bed den sammen med {church} — og tryk derefter Amen.',
  'ourFather.fallbackNote':
    'Vi har endnu ikke en gennemgået udgave på sproget i {country}, så her vises den på engelsk.',
  'ourFather.toggleEnglish': 'Vis engelsk under hver linje',
  'ourFather.reviewNote': 'Denne tekst afventer gennemgang af en modersmålstalende.',
  'ourFather.thanks': 'Amen. Tak fordi du bad sammen med {church}.',
  'ourFather.amenBtn': 'Amen — jeg har bedt med',
  'ourFather.amenBtnLite': 'Amen - jeg har bedt med',
  'ourFather.globeLink': 'Bed med hele verden →',
  'ourFather.globeLinkLite': 'Bed med hele verden',
  'ourFather.prayed.zero': 'Vær den første til at bede med gennem denne kirke i dag.',
  'ourFather.prayed.one': 'Bedt én gang gennem denne kirke.',
  'ourFather.prayed.other': 'Bedt {n} gange gennem denne kirke.',

  // Prayer Candle Sanctuary
  'prayer.eyebrow': 'Gratis digital bønnevæg',
  'prayer.title': 'Tænd et gratis bønnelys',
  'prayer.lead':
    'Enhver — uanset om du bor i {city} eller langt hjemmefra — kan tænde et gratis bønnelys her. Menigheden læser bønnerne og beder med.',
  'prayer.candleLitLabel.one': 'Lys tændt',
  'prayer.candleLitLabel.other': 'Lys tændt',
  'prayer.emptyHint': 'Vær den første til at tænde et bønnelys for din familie eller dit sogn i dag.',
  'prayer.litInPrayer': 'tændte et lys i bøn',
  'prayer.formEyebrow': 'Del et bønneemne',
  'prayer.formTitle': 'Sæt dit lys på lysgloben',
  'prayer.litBanner': 'Dit bønnelys er nu tændt. Guds fred være med dig.',
  'prayer.firstNameLabel': 'Fornavn (valgfrit)',
  'prayer.firstNamePlaceholder': 'f.eks. Anne eller Anonym',
  'prayer.intentionLabel': 'Kort bøn (valgfrit)',
  'prayer.intentionPlaceholder': 'f.eks. Fred, helbredelse eller tak for vores familie',
  'prayer.submitBtn': 'Tænd et gratis bønnelys',

  // Custom church blocks
  'customBlocks.eyebrow': 'Indsatser i menigheden',
  'customBlocks.title': 'Lokale initiativer & diakoni',
  'customBlocks.lead': 'Særlige aktiviteter, diakoni og nyt delt af {church}.',
  'customBlocks.defaultBadge': 'Fra kirken',

  // Congregation photo gallery
  'gallery.eyebrow': 'Livet i kirken',
  'gallery.title': 'Glimt fra menigheden',
  'gallery.leadWithPhotos': 'Tryk på et billede for at se det i fuld størrelse.',
  'gallery.leadEmpty':
    'Ægte billeder fra vores kirke og sogn — lagt op direkte af præsten helt uden kunstige arkivfotos.',
  'gallery.slot1.label': '01 · Kirkerum & Kor',
  'gallery.slot1.title': 'Søndagens gudstjeneste',
  'gallery.slot1.desc': 'Tilføj et ægte billede af kirkerummet, koret eller menigheden samlet.',
  'gallery.slot2.label': '02 · Kirkekaffe & Samvær',
  'gallery.slot2.title': 'Fællesskab efter gudstjenesten',
  'gallery.slot2.desc': 'Vis familier, ældre og unge i samtale uden for kirken.',
  'gallery.slot3.label': '03 · Diakoni & Lokalsamfund',
  'gallery.slot3.title': 'Omsorg for vores naboer',
  'gallery.slot3.desc': 'Del øjeblikke fra lokalt hjælpearbejde, børnedage eller fælles arrangementer.',

  // Plan a Visit & Private Message to Pastor
  'visit.eyebrow': 'Du er hjerteligt velkommen',
  'visit.sectionTitle': 'Planlæg et besøg eller skriv til præsten',
  'visit.sectionLead':
    'Giv gerne besked hvis du kigger forbi, så vi kan tage godt imod dig i våbenhuset, eller send en fortrolig besked til præsten.',
  'visit.guestsEyebrow': 'Nye besøgende',
  'visit.title': 'Planlæg dit første besøg på søndag',
  'visit.lead': 'Skriv dit navn, så glæder vi os til at byde dig og din familie varmt velkommen.',
  'visit.okBanner':
    'Tak! Præsten har modtaget din besked og glæder sig til at tage imod dig.',
  'visit.nameLabel': 'Dit navn',
  'visit.namePlaceholder': 'Fulde navn',
  'visit.phoneLabel': 'Telefon / WhatsApp (valgfrit)',
  'visit.phonePlaceholder': '+45 ...',
  'visit.dateLabel': 'Hvilken søndag?',
  'visit.datePlaceholder': 'f.eks. På søndag',
  'visit.guestsLabel': 'Antal personer',
  'visit.notesLabel': 'Er der noget, vi bør vide? (valgfrit)',
  'visit.notesPlaceholder': 'f.eks. Vi har to børn med',
  'visit.submitBtn': 'Bekræft mit besøg',

  'care.eyebrow': 'Sjælesorg & Kirkelige handlinger',
  'care.title': 'Fortrolig besked til præsten',
  'care.lead':
    'Har du brug for forbøn, spørgsmål om dåb eller vielse, støtte ved sorg eller et hjemmebesøg? Kun præsten læser denne besked.',
  'care.okBanner': 'Din fortrolige besked er leveret direkte til præsten.',
  'care.namePlaceholder': 'Dit navn',
  'care.topicLabel': 'Hvordan kan præsten hjælpe?',
  'care.topic1': 'Forbøn & Sjælesorgssamtale',
  'care.topic2': 'Vielse & Kirkelig velsignelse',
  'care.topic3': 'Dåb',
  'care.topic4': 'Begravelse & Støtte i sorg',
  'care.topic5': 'Sygehus- eller hjemmebesøg',
  'care.topic6': 'Takke- eller husvelsignelse',
  'care.topic7': 'Frivillig tjeneste / Ny i menigheden',
  'care.messageLabel': 'Fortrolig besked eller bønneemne',
  'care.messagePlaceholder': 'Skriv din fortrolige besked til præsten...',
  'care.submitBtn': 'Send fortrolig besked',

  // Testimonies & 5-Star Google Review
  'testimonies.eyebrow': 'Håb & Taknemmelighed',
  'testimonies.title': 'Tak & Vidnesbyrd fra menigheden',
  'testimonies.empty':
    'Vær den første i menigheden til at dele en kort tak eller et bønsvar.',
  'testimonies.praiseBtn': 'Gud ske tak',
  'testimonies.okBanner': 'Tak! Din hilsen er nu delt med menigheden.',
  'testimonies.firstNameLabel': 'Dit fornavn (valgfrit)',
  'testimonies.firstNamePlaceholder': 'f.eks. Marie',
  'testimonies.bodyLabel': 'Del en tak eller opmuntring',
  'testimonies.bodyPlaceholder': 'Del det, du er taknemmelig for i denne uge...',
  'testimonies.submitBtn': 'Del takkeord',

  'review.eyebrow': 'Hjælp naboer med at finde os',
  'review.starsAria': '5 ud af 5 stjerner',
  'review.title': 'Glad for {church}?',
  'review.lead':
    'En kort anbefaling på Google Maps hjælper tilflyttere, studerende og gæster i {city} med at finde et åbent kirkefællesskab på søndag.',
  'review.leaveReviewBtn': 'Skriv en Google-anmeldelse →',
  'review.inviteFriendBtn': 'Invitér en ven',

  // Find Us, Giving & Stay Connected
  'findUs.eyebrow': 'Adresse & Kontakt',
  'findUs.title': 'Sådan finder du os',
  'findUs.openMapsBtn': 'Åbn i Google Maps',
  'findUs.saveContactBtn': 'Gem kirkens kontakt',

  'giving.eyebrow': 'Støt kirkens arbejde',
  'giving.title': 'Kollekt & Indsamling ({method})',
  'giving.lead':
    'Giv direkte til kirken via kirkens officielle {method}. Ingen mellemmænd og nul gebyrer fra denne hjemmeside.',
  'giving.paybillLabel': '{method}-nummer',
  'giving.accountLabel': 'Konto / Tekst',
  'giving.projectReached': '{pct}% nået',
  'giving.projectProgress': '{currency} {raised} indsamlet af mål på {currency} {goal}',
  'giving.unableInPerson': 'Forhindret i at møde op?',
  'giving.openLivestreamArrow': 'Åbn kirkens direkte transmission →',

  'connect.eyebrow': 'Hold kontakten',
  'connect.title': 'Del & gem kirkens oplysninger',
  'connect.lead':
    'Gem kirkens telefonnummer i dine kontakter, føj søndagsgudstjenesten til din kalender, eller invitér en nabo.',
  'connect.addSundayBtn': 'Føj søndag til kalender',
  'connect.shareWhatsappBtn': 'Del via WhatsApp',
  'connect.watchOnline': 'Se med online',

  // Footer, Mobile Dock & Lightbox
  'draft.unclaimedNotice':
    'Ikke-bekræftet forhåndsvisning — oplysninger bekræftes af kirken før udgivelse.',
  'footer.tagline': '{location} · Ingen reklamer · Gratis hjemmeside til kirken',
  'footer.monthlyNoticeboard': 'Månedens opslag',
  'footer.downloadHtml': 'Hent HTML',
  'dock.ariaLabel': 'Hurtige genveje',
  'dock.call': 'Ring',
  'dock.findUs': 'Find vej',
  'dock.notices': 'Opslag',
  'dock.prayer': 'Bøn',
  'dock.visit': 'Besøg',
  'lightbox.ariaLabel': 'Billedvisning',
  'lightbox.closeAria': 'Luk billede',

  // Old Nokia / Opera Mini Lite View
  'lite.servicesPending': 'Gudstjenestetider bekræftes snart af præsten.',
  'lite.noticesHeading': 'MÅNEDENS OPSLAGSTAVLE',
  'lite.viewAllNotices': 'Se alle opslag',
  'lite.mobileMoneyDefault': 'MobilePay',
  'lite.projectLabel': 'INDSAMLING:',
  'lite.givingHeading': 'KOLLEKT ({method})',
  'lite.paybillLabel': 'Nummer:',
  'lite.accountLabel': 'Konto:',
  'lite.watchHeading': 'SE MED ONLINE',
  'lite.openLivestream': 'Åbn direkte transmission',
  'lite.candleHeading': 'TÆND ET GRATIS BØNNELYS',
  'lite.candleLitBanner': 'Dit bønnelys er tændt. Fred være med dig.',
  'lite.candlesBurning.one': '{n} lys brænder i bøn i {church}.',
  'lite.candlesBurning.other': '{n} lys brænder i bøn i {church}.',
  'lite.firstNameLabel': 'Fornavn (valgfrit):',
  'lite.shortPrayerLabel': 'Kort bøn (valgfrit):',
  'lite.lightCandleBtn': 'Tænd et lys',
  'lite.litACandle': 'tændte et lys',
  'lite.amenCount': 'Amen ({n})',
  'lite.seasonBanner': 'KIRKEÅR: {season}',
  'lite.metaStamp': 'Enkel visning · {date}',
  'lite.thisWeek': 'DENNE UGE:',
  'lite.servicesHeading': 'GUDSTJENESTER',
  'lite.findUsHeading': 'FIND VEJ',
  'lite.callHeading': 'RING TIL KIRKEN',
  'lite.callBtn': 'Ring {phone}',
  'lite.imagesSkipped': 'Billeder er udeladt for at spare mobildata.',
  'lite.fullView': 'Fuld smartphone-visning'
};

export const da: LocaleBundle = {
  code: 'da',
  endonym: 'Dansk',
  englishName: 'Danish',
  dir: 'ltr',
  review: 'needs-review',
  messages: DA_MESSAGES
};

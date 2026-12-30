import type { Catalog, LocaleBundle } from './types';

/**
 * Swahili (`sw`) UI chrome catalog for Kenya, Tanzania, Uganda & Eastern DR Congo churches.
 * Marked `'needs-review'` per the honesty rule until checked by a native speaker.
 * Prayer texts NEVER live here — they come strictly from `src/data/our-father.json`.
 */
export const SW_MESSAGES: Catalog = {
  // Shared labels & defaults
  'common.anonymous': 'Msiri',
  'common.churchMember': 'Muumini',
  'common.communityChurch': 'Kanisa la Jamii',
  'common.christianFellowship': 'Ushirika wa Kikristo',
  'common.fellowship': 'Ushirika',
  'common.welcomeHome': 'Karibu Nyumbani',
  'common.updated': 'Imesasishwa {date}',
  'common.hymnsLessons': 'Tenzi na Mafunzo',
  'common.oldNokiaLite': 'Simu ya Nokia',
  'common.oldNokiaLiteView': 'Toleo Jepesi la Nokia',
  'common.a4Poster': 'Bango la A4',
  'common.printPoster': 'Chapisha Bango la A4',
  'common.pastorLogin': 'Ingia Mchungaji',
  'common.whatsapp': 'WhatsApp',
  'common.copy': 'Nakili',
  'common.copied': 'Imenakiliwa',
  'common.amen': 'Amina',

  // Meta & SEO fallbacks
  'meta.descriptionFallback':
    'Karibu {church} mjini {city}, {country}. Ratiba za ibada, matangazo ya mwezi na mishumaa ya maombi bila malipo.',
  'share.whatsappInvite':
    'Karibu tuabudu pamoja {church} ({city})! Ratiba za ibada, matangazo na maombi: {url}',

  // Utility bar & countdown
  'utility.sundayLocation': 'Ibada ya Jumapili · {city}, {country}',
  'countdown.today': 'Ibada ya Jumapili Leo · Karibu Sana!',
  'countdown.tomorrow': 'Ibada Ijayo ya Jumapili: Kesho',
  'countdown.inDays.one': 'Ibada ijayo baada ya siku {n}',
  'countdown.inDays.other': 'Ibada ijayo baada ya siku {n}',

  // Liturgical seasons
  'season.easter.label': 'Amefufuka · Msimu wa Pasaka',
  'season.easter.sub': 'Ungana nasi katika ibada ya Ufufuo na ushirika',
  'season.christmas.label': 'Msimu wa Majilio na Krismasi',
  'season.christmas.sub': 'Tunasherehekea Kuzaliwa kwa Kristo — Familia Zote Karibuni',
  'season.harvest.label': 'Msimu wa Mavuno na Shukrani',
  'season.harvest.sub': 'Tukimshukuru Mungu pamoja kwa uaminifu wake',
  'season.fasting.label': 'Siku 21 za Kufunga na Maombi',
  'season.fasting.sub': 'Kumtafuta Mungu pamoja katika maombi, Neno na umoja',
  'season.revival.label': 'Wiki ya Uamsho na Vijana',
  'season.revival.sub': 'Ibada maalum za jioni — mwalike rafiki au jirani',

  // Navigation & header
  'nav.ariaLabel': 'Urambazaji wa kanisa',
  'nav.services': 'Ibada',
  'nav.noticeboard': 'Matangazo',
  'nav.ministries': 'Huduma',
  'nav.ourFather': 'Baba Yetu',
  'nav.prayerCandles': 'Maombi',
  'nav.findUs': 'Mahali',
  'nav.planVisit': 'Panga Ziara',
  'nav.planVisitArrow': 'Panga Ziara →',
  'brand.logoAlt': 'Nembo ya {church}',

  // Hero
  'hero.welcomeFallback':
    'Karibu sana {church} mjini {city}. Ikiwa unatembelea kwa mara ya kwanza au unatafuta nyumba ya kiroho, una nafasi hapa.',
  'hero.planFirstVisit': 'Panga Ziara Yako ya Kwanza',
  'hero.whatsappChurch': 'Tuma WhatsApp',
  'hero.callChurch': 'Piga Simu Kanisani',
  'hero.saveSunday': 'Hifadhi Jumapili',
  'hero.primaryServiceFallback': 'Ibada ya Jumapili · Wote Mnakaribishwa',
  'hero.factGathering': 'Ibada Kuu',
  'hero.factNeighbourhood': 'Mtaa',
  'hero.factPrayerWall': 'Ukuta wa Maombi',
  'hero.candlesBurning.one': 'Mshumaa {n} Unawaka',
  'hero.candlesBurning.other': 'Mishumaa {n} Inawaka',

  // Pastor desk & Scripture of the Week
  'spotlight.pastorEyebrow': 'Kutoka kwa Mchungaji',
  'spotlight.thisWeekAt': 'Wiki Hii Katika {church}',
  'spotlight.announcementFallback':
    'Ungana nasi Jumapili hii kwa sifa, Neno la Mungu na ushirika mwema. Majirani wote mnakaribishwa.',
  'spotlight.audioFallbackTitle': 'Sauti ya Faraja ya Wiki kutoka kwa Mchungaji',
  'spotlight.scriptureEyebrow': 'Neno la Wiki',
  'spotlight.scriptureCanvasHeading': 'NENO LA WIKI',
  'spotlight.downloadVerseCard': 'Pakua Kadi ya Aya (WhatsApp)',

  // Weekly services & calm first-visit steps
  'services.eyebrow': 'Abudu Nasi',
  'services.title': 'Ratiba za Ibada za Wiki',
  'services.lead':
    'Njoo jinsi ulivyo. Ibada zetu zina furaha, zimejengwa katika Maandiko, na zinakaribisha familia, vijana, wazee na wageni.',
  'services.cardNote':
    'Milango hufunguliwa dakika 20 kabla. Familia, watoto na wageni wanakaribishwa kwa upendo.',
  'services.fallbackTitle': 'Ibada ya Jumapili',
  'services.fallbackTime': 'Saa husasishwa kila wiki na Mchungaji',
  'services.fallbackNote':
    'Piga simu au tuma ujumbe wa WhatsApp kuthibitisha saa ya ibada Jumapili hii.',
  'services.step1Title': 'Njoo jinsi ulivyo',
  'services.step1Body': 'Hakuna masharti ya mavazi — njoo tu na moyo ulio tayari.',
  'services.step2Title': 'Mapokezi mema mlangoni',
  'services.step2Body': 'Wahudumu wetu watakupokea na kuisaidia familia yako kupata viti.',
  'services.step3Title': 'Ushirika baada ya ibada',
  'services.step3Body': 'Baki kidogo baada ya ibada kumsalimia Mchungaji na waumini.',

  // Monthly Village Noticeboard & Sermons
  'notices.eyebrow': 'Taarifa za Jamii',
  'notices.sectionTitle': 'Matangazo ya Mwezi na Mahubiri',
  'notices.sectionLead':
    'Fuatilia mikutano ya mwezi, mazoezi ya kwaya, huduma za jamii na muhtasari wa mahubiri ya Jumapili.',
  'notices.upcomingEyebrow': 'Matukio Yajayo',
  'notices.panelTitle': 'Ubao wa Matangazo ya Mwezi',
  'notices.empty':
    'Bado hakuna matangazo ya mwezi. Mchungaji anaweza kuchapisha matukio moja kwa moja kwa simu.',
  'notices.viewArchive': 'Tazama Matangazo Yote →',
  'sermons.eyebrow': 'Ujumbe wa Jumapili',
  'sermons.panelTitle': 'Muhtasari wa Mahubiri',
  'sermons.listenWatch': 'Sikiliza / Tazama →',
  'sermons.empty':
    'Muhtasari wa mahubiri na maandiko ya kila wiki yataonekana hapa.',

  // Ministries & Fellowships
  'ministries.eyebrow': 'Shiriki na Utumike',
  'ministries.title': 'Huduma na Vikundi',
  'ministries.lead':
    'Kanisa ni familia wiki nzima. Jiunge na kikundi kukua katika imani na kuhudumia jamii yetu pamoja.',
  'ministries.openToAll': 'Wazi kwa waumini na majirani wote.',
  'ministries.default1.name': 'Sifa na Kwaya',
  'ministries.default1.schedule': 'Jumapili',
  'ministries.default1.desc': 'Sifa za pamoja, huduma ya kwaya na nyimbo za shukrani.',
  'ministries.default2.name': 'Vijana',
  'ministries.default2.schedule': 'Jumamosi',
  'ministries.default2.desc': 'Mafunzo ya Biblia, malezi, muziki na urafiki mwema.',
  'ministries.default3.name': 'Ushirika wa Akina Mama na Baba',
  'ministries.default3.schedule': 'Katikati ya wiki',
  'ministries.default3.desc': 'Maombi ya pamoja, kujenga familia na kusaidiana mtaani.',
  'ministries.default4.name': 'Watoto na Shule ya Jumapili',
  'ministries.default4.schedule': 'Wakati wa ibada',
  'ministries.default4.desc': 'Hadithi za Biblia na nyimbo za watoto katika mazingira salama.',

  // Pray the Our Father (UI chrome only — prayer texts come from our-father.json)
  'ourFather.eyebrow': 'Omba Pamoja na Ulimwengu Mzima',
  'ourFather.title': 'Sali Sala ya Baba Yetu',
  'ourFather.liteTitle': 'SALI BABA YETU',
  'ourFather.lead':
    'Sala aliyofundisha Yesu, inayosaliwa kila siku na Wakristo wa kila taifa. Isali pamoja na {church} kisha gusa Amina.',
  'ourFather.fallbackNote':
    'Bado hatuna tafsiri iliyohakikiwa kwa lugha ya {country}; hapa ipo kwa Kiingereza.',
  'ourFather.toggleEnglish': 'Onyesha Kiingereza chini ya kila mstari',
  'ourFather.reviewNote': 'Maandishi haya yanasubiri uhakiki wa mzungumzaji asilia.',
  'ourFather.thanks': 'Amina. Asante kwa kusali pamoja na {church}.',
  'ourFather.amenBtn': 'Amina — nimesali',
  'ourFather.amenBtnLite': 'Amina - nimesali',
  'ourFather.globeLink': 'Sali na ulimwengu mzima →',
  'ourFather.globeLinkLite': 'Sali na ulimwengu mzima',
  'ourFather.prayed.zero': 'Kuwa wa kwanza kusali kupitia kanisa hili leo.',
  'ourFather.prayed.one': 'Imesaliwa mara moja kupitia kanisa hili.',
  'ourFather.prayed.other': 'Imesaliwa mara {n} kupitia kanisa hili.',

  // Prayer Candle Sanctuary
  'prayer.eyebrow': 'Ukuta wa Maombi Bila Malipo',
  'prayer.title': 'Washa Mshumaa wa Maombi',
  'prayer.lead':
    'Mtu yeyote — awe {city} au mbali na nyumbani — anaweza kuwasha mshumaa wa maombi bure hapa. Familia yetu ya kanisa husoma maombi haya na kuomba pamoja.',
  'prayer.candleLitLabel.one': 'Mshumaa Umewashwa',
  'prayer.candleLitLabel.other': 'Mishumaa Imewashwa',
  'prayer.emptyHint': 'Kuwa wa kwanza kuwasha mshumaa wa maombi kwa ajili ya familia yako leo.',
  'prayer.litInPrayer': 'amewasha mshumaa wa maombi',
  'prayer.formEyebrow': 'Shirikisha Ombi',
  'prayer.formTitle': 'Weka Mshumaa Wako Madhabahuni',
  'prayer.litBanner': 'Mshumaa wako wa maombi umewaka. Amani ya Mungu iwe nawe.',
  'prayer.firstNameLabel': 'Jina la Kwanza (si lazima)',
  'prayer.firstNamePlaceholder': 'mf. Neema au Msiri',
  'prayer.intentionLabel': 'Ombi Fupi (si lazima)',
  'prayer.intentionPlaceholder': 'mf. Amani, uponyaji au shukrani kwa familia yetu',
  'prayer.submitBtn': 'Washa Mshumaa Bure',

  // Custom church blocks
  'customBlocks.eyebrow': 'Miradi ya Kanisa',
  'customBlocks.title': 'Huduma na Mipango ya Jamii',
  'customBlocks.lead': 'Programu maalum na huduma zinazoshirikishwa na {church}.',
  'customBlocks.defaultBadge': 'Taarifa',

  // Congregation photo gallery
  'gallery.eyebrow': 'Maisha ya Ushirika',
  'gallery.title': 'Matukio ya Kutaniko Letu',
  'gallery.leadWithPhotos': 'Gusa picha yoyote kuiona kwa ukubwa kamili.',
  'gallery.leadEmpty':
    'Picha halisi za familia yetu ya kanisa — zimepakiwa moja kwa moja na Mchungaji.',
  'gallery.slot1.label': '01 · Ibada na Kwaya',
  'gallery.slot1.title': 'Ibada ya Jumapili',
  'gallery.slot1.desc': 'Picha halisi ya kanisa, kwaya au waumini wakiabudu pamoja.',
  'gallery.slot2.label': '02 · Ushirika',
  'gallery.slot2.title': 'Baada ya Ibada',
  'gallery.slot2.desc': 'Familia, wazee na vijana wakisalimiana kwa furaha nje ya kanisa.',
  'gallery.slot3.label': '03 · Huduma Mtaani',
  'gallery.slot3.title': 'Kuwahudumia Majirani',
  'gallery.slot3.desc': 'Matukio ya upendo, siku za vijana na maombi katika jamii.',

  // Plan a Visit & Private Message to Pastor
  'visit.eyebrow': 'Unakaribishwa Sana',
  'visit.sectionTitle': 'Panga Ziara au Wasiliana na Mchungaji',
  'visit.sectionLead':
    'Tujulishe ujio wako ili tukupokee kwa upendo mlangoni, au mtumie Mchungaji ujumbe wa siri.',
  'visit.guestsEyebrow': 'Wageni wa Mara ya Kwanza',
  'visit.title': 'Panga Ziara Yako ya Jumapili',
  'visit.lead': 'Acha jina lako nasi tutakuandalia mapokezi mema wewe na familia yako.',
  'visit.okBanner':
    'Asante! Mchungaji amepokea taarifa ya ziara yako na anatazamia kukukaribisha.',
  'visit.nameLabel': 'Jina Lako',
  'visit.namePlaceholder': 'Jina kamili',
  'visit.phoneLabel': 'Simu / WhatsApp (si lazima)',
  'visit.phonePlaceholder': '+254 / +255 / +256 ...',
  'visit.dateLabel': 'Jumapili Ipi?',
  'visit.datePlaceholder': 'mf. Jumapili hii',
  'visit.guestsLabel': 'Idadi ya Wageni',
  'visit.notesLabel': 'Maelezo ya ziada? (si lazima)',
  'visit.notesPlaceholder': 'mf. Tunakuja na watoto 2 wa shule ya Jumapili',
  'visit.submitBtn': 'Thibitisha Ziara Yangu',

  'care.eyebrow': 'Huduma ya Kichungaji',
  'care.title': 'Ujumbe wa Siri kwa Mchungaji',
  'care.lead':
    'Unahitaji maombi ya siri, ushauri wa ndoa au ubatizo, faraja ya msiba au kutembelewa hospitalini? Mchungaji pekee ndiye huona ujumbe huu.',
  'care.okBanner': 'Ujumbe wako wa siri umemfikia Mchungaji.',
  'care.namePlaceholder': 'Jina lako',
  'care.topicLabel': 'Mchungaji Anawezaje Kusaidia?',
  'care.topic1': 'Maombi na Ushauri wa Siri',
  'care.topic2': 'Harusi na Baraka ya Ndoa',
  'care.topic3': 'Ubatizo / Kuweka Watoto Wakfu',
  'care.topic4': 'Mazishi na Faraja ya Msiba',
  'care.topic5': 'Kutembelewa Hospitalini au Nyumbani',
  'care.topic6': 'Baraka ya Nyumba / Shukrani',
  'care.topic7': 'Kujiunga na Huduma / Muumini Mpya',
  'care.messageLabel': 'Ujumbe wa Siri au Ombi',
  'care.messagePlaceholder': 'Andika ujumbe wako wa siri kwa Mchungaji...',
  'care.submitBtn': 'Tuma Ujumbe wa Siri',

  // Testimonies & 5-Star Google Review
  'testimonies.eyebrow': 'Shuhuda za Imani',
  'testimonies.title': 'Sifa na Shuhuda za Waumini',
  'testimonies.empty':
    'Kuwa wa kwanza kushirikisha ushuhuda mfupi au jibu la maombi.',
  'testimonies.praiseBtn': 'Atukuzwe Mungu',
  'testimonies.okBanner': 'Atukuzwe Mungu! Ushuhuda wako umeshirikishwa na familia ya kanisa.',
  'testimonies.firstNameLabel': 'Jina Lako la Kwanza (si lazima)',
  'testimonies.firstNamePlaceholder': 'mf. Mariamu',
  'testimonies.bodyLabel': 'Shirikisha Ushuhuda au Shukrani',
  'testimonies.bodyPlaceholder': 'Eleza unachomshukuru Mungu wiki hii...',
  'testimonies.submitBtn': 'Tuma Ushuhuda',

  'review.eyebrow': 'Saidia Majirani Kutupata',
  'review.starsAria': 'Nyota 5 kati ya 5',
  'review.title': 'Umebarikiwa na {church}?',
  'review.lead':
    'Tathmini fupi ya nyota 5 kwenye Google Maps husaidia familia mpya, wanafunzi na wasafiri mjini {city} kulipata kanisa lenye upendo.',
  'review.leaveReviewBtn': 'Toa Tathmini Google →',
  'review.inviteFriendBtn': 'Mwalike Rafiki',

  // Find Us, Giving & Stay Connected
  'findUs.eyebrow': 'Mahali na Mawasiliano',
  'findUs.title': 'Jinsi ya Kutupata',
  'findUs.openMapsBtn': 'Fungua Google Maps',
  'findUs.saveContactBtn': 'Hifadhi Nambari ya Kanisa',

  'giving.eyebrow': 'Tegemeza Huduma',
  'giving.title': 'Sadaka na Zaka ({method})',
  'giving.lead':
    'Toa moja kwa moja kwa kanisa kupitia {method} rasmi. Hakuna dalali wala makato yoyote ya tovuti hii.',
  'giving.paybillLabel': 'Nambari ya {method}',
  'giving.accountLabel': 'Akaunti / Kumbukumbu',
  'giving.projectReached': '{pct}% imefikiwa',
  'giving.projectProgress': '{currency} {raised} zimepatikana kati ya lengo la {currency} {goal}',
  'giving.unableInPerson': 'Huwezi kufika binafsi?',
  'giving.openLivestreamArrow': 'Fungua Ibada Mubashara →',

  'connect.eyebrow': 'Endelea Kuungana Nasi',
  'connect.title': 'Hifadhi na Shirikisha',
  'connect.lead':
    'Hifadhi nambari yetu kwenye simu yako, ongeza ibada kwenye kalenda, au mwalike jirani kwa WhatsApp.',
  'connect.addSundayBtn': 'Weka Kwenye Kalenda',
  'connect.shareWhatsappBtn': 'Shirikisha WhatsApp',
  'connect.watchOnline': 'Tazama Mtandaoni',

  // Footer, Mobile Dock & Lightbox
  'draft.unclaimedNotice':
    'Onyesho la awali — taarifa zitathibitishwa na kanisa kabla ya kuzinduliwa.',
  'footer.tagline': '{location} · Bila matangazo ya biashara · Tovuti bure ya kanisa',
  'footer.monthlyNoticeboard': 'Matangazo ya Mwezi',
  'footer.downloadHtml': 'Pakua HTML',
  'dock.ariaLabel': 'Vitendo vya haraka',
  'dock.call': 'Piga',
  'dock.findUs': 'Ramani',
  'dock.notices': 'Taarifa',
  'dock.prayer': 'Maombi',
  'dock.visit': 'Ziara',
  'lightbox.ariaLabel': 'Picha kubwa',
  'lightbox.closeAria': 'Funga picha',

  // Old Nokia / Opera Mini Lite View
  'lite.servicesPending': 'Saa za ibada zitathibitishwa na mchungaji hivi karibuni.',
  'lite.noticesHeading': 'MATANGAZO YA MWEZI',
  'lite.viewAllNotices': 'Matangazo Yote ya Mwezi',
  'lite.mobileMoneyDefault': 'Pesa kwa Simu',
  'lite.projectLabel': 'MRADI:',
  'lite.givingHeading': 'SADAKA ({method})',
  'lite.paybillLabel': 'Nambari:',
  'lite.accountLabel': 'Akaunti:',
  'lite.watchHeading': 'TAZAMA MTANDAONI',
  'lite.openLivestream': 'Fungua Ibada Mubashara',
  'lite.candleHeading': 'WASHA MSHUMAA WA MAOMBI BURE',
  'lite.candleLitBanner': 'Mshumaa wako umewaka. Amani iwe nawe.',
  'lite.candlesBurning.one': 'Mshumaa {n} unawaka {church}.',
  'lite.candlesBurning.other': 'Mishumaa {n} inawaka {church}.',
  'lite.firstNameLabel': 'Jina (si lazima):',
  'lite.shortPrayerLabel': 'Ombi fupi (si lazima):',
  'lite.lightCandleBtn': 'Washa Mshumaa',
  'lite.litACandle': 'amewasha mshumaa',
  'lite.amenCount': 'Amina ({n})',
  'lite.seasonBanner': 'MSIMU: {season}',
  'lite.metaStamp': 'Toleo Jepesi · {date}',
  'lite.thisWeek': 'WIKI HII:',
  'lite.servicesHeading': 'RATIBA ZA IBADA',
  'lite.findUsHeading': 'MAHALI TULIPO',
  'lite.callHeading': 'PIGA SIMU KANISANI',
  'lite.callBtn': 'Piga {phone}',
  'lite.imagesSkipped': 'Picha zimeachwa kuokoa bando la simu.',
  'lite.fullView': 'Toleo la Smartphone'
};

export const sw: LocaleBundle = {
  code: 'sw',
  endonym: 'Kiswahili',
  englishName: 'Swahili',
  dir: 'ltr',
  review: 'needs-review',
  messages: SW_MESSAGES
};

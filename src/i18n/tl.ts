import type { Catalog, LocaleBundle } from './types';

/**
 * Filipino / Tagalog (`tl`) UI chrome catalog for churches across the Philippines & Filipino communities.
 * Marked `'needs-review'` per the honesty rule until checked by a native speaker.
 * Prayer texts NEVER live here — they come strictly from `src/data/our-father.json`.
 */
export const TL_MESSAGES: Catalog = {
  // Shared labels & defaults
  'common.anonymous': 'Hindi Nagpakilala',
  'common.churchMember': 'Kaanib ng Simbahan',
  'common.communityChurch': 'Simbahan ng Pamayanan',
  'common.christianFellowship': 'Kapatirang Kristiyano',
  'common.fellowship': 'Kapatiran',
  'common.welcomeHome': 'Maligayang Pagdating',
  'common.updated': 'Na-update {date}',
  'common.hymnsLessons': 'Mga Awitin at Aralin',
  'common.oldNokiaLite': 'Bersyong Nokia',
  'common.oldNokiaLiteView': 'Magaang Bersyon (Nokia)',
  'common.a4Poster': 'A4 Poster',
  'common.printPoster': 'I-print ang A4 Poster',
  'common.pastorLogin': 'Pagpasok ng Pastor',
  'common.whatsapp': 'WhatsApp',
  'common.copy': 'Kopyahin',
  'common.copied': 'Nakopya',
  'common.amen': 'Amen',

  // Meta & SEO fallbacks
  'meta.descriptionFallback':
    'Maligayang pagdating sa {church} sa {city}, {country}. Oras ng pagsamba, buwanang pahayag, at libreng kandila ng panalangin.',
  'share.whatsappInvite':
    'Samahan kami sa {church} sa {city}! Oras ng pagsamba, mga pahayag at panalangin: {url}',

  // Utility bar & countdown
  'utility.sundayLocation': 'Pagsamba tuwing Linggo · {city}, {country}',
  'countdown.today': 'Pagsamba Ngayong Araw · Tuloy Po Kayo!',
  'countdown.tomorrow': 'Susunod na Pagsamba: Bukas',
  'countdown.inDays.one': 'Susunod na Pagsamba sa loob ng {n} araw',
  'countdown.inDays.other': 'Susunod na Pagsamba sa loob ng {n} araw',

  // Liturgical seasons
  'season.easter.label': 'Siya ay Nabuhay · Panahon ng Pagkabuhay',
  'season.easter.sub': 'Samahan kami sa Pagsamba at Kapatiran ng Muling Pagkabuhay',
  'season.christmas.label': 'Panahon ng Adbiyento at Pasko',
  'season.christmas.sub': 'Ipinagdiriwang ang Kapanganakan ni Kristo — Bukas sa Lahat ng Pamilya',
  'season.harvest.label': 'Panahon ng Ani at Pasasalamat',
  'season.harvest.sub': 'Sama-samang Nagpapasalamat sa Katapatan ng Diyos',
  'season.fasting.label': '21 Araw ng Pag-aayuno at Panalangin',
  'season.fasting.sub': 'Sama-samang Hinahanap ang Diyos sa Panalangin at Salita',
  'season.revival.label': 'Linggo ng Pagpapanibago at Kabataan',
  'season.revival.sub': 'Mga Espesyal na Gawain sa Gabi — Mag-anyaya ng Kaibigan o Kapitbahay',

  // Navigation & header
  'nav.ariaLabel': 'Nabigasyon ng simbahan',
  'nav.services': 'Pagsamba',
  'nav.noticeboard': 'Pahayag',
  'nav.ministries': 'Ministeryo',
  'nav.ourFather': 'Ama Namin',
  'nav.prayerCandles': 'Panalangin',
  'nav.findUs': 'Lokasyon',
  'nav.planVisit': 'Bumisita',
  'nav.planVisitArrow': 'Magplano ng Pagbisita →',
  'brand.logoAlt': 'Logo ng {church}',

  // Hero
  'hero.welcomeFallback':
    'Maligayang pagdating sa {church} sa {city}. Unang beses mo mang bumisita o naghahanap ng tahanang simbahan, may puwang para sa iyo rito.',
  'hero.planFirstVisit': 'Planuhin ang Unang Pagbisita',
  'hero.whatsappChurch': 'Mag-WhatsApp sa Simbahan',
  'hero.callChurch': 'Tawagan ang Simbahan',
  'hero.saveSunday': 'I-save ang Linggo',
  'hero.primaryServiceFallback': 'Pagsamba sa Linggo · Bukas sa Lahat',
  'hero.factGathering': 'Pangunahing Gawain',
  'hero.factNeighbourhood': 'Komunidad',
  'hero.factPrayerWall': 'Pader ng Panalangin',
  'hero.candlesBurning.one': '{n} Kandilang Nakasindi',
  'hero.candlesBurning.other': '{n} Kandilang Nakasindi',

  // Pastor desk & Scripture of the Week
  'spotlight.pastorEyebrow': 'Mula sa Pastor',
  'spotlight.thisWeekAt': 'Ngayong Linggo sa {church}',
  'spotlight.announcementFallback':
    'Samahan kami ngayong Linggo sa pagsamba, Salita ng Diyos, at mainit na kapatiran. Bukas ang pinto para sa buong pamayanan.',
  'spotlight.audioFallbackTitle': 'Lingguhang Mensahe ng Pastor',
  'spotlight.scriptureEyebrow': 'Talata ng Linggo',
  'spotlight.scriptureCanvasHeading': 'TALATA NG LINGGO',
  'spotlight.downloadVerseCard': 'I-download ang Verse Card (WhatsApp)',

  // Weekly services & calm first-visit steps
  'services.eyebrow': 'Sumamba Kasama Namin',
  'services.title': 'Lingguhang Oras ng Gawain',
  'services.lead':
    'Lumapit nang buong puso. Ang aming pagsamba ay masaya, nakaugat sa Kasulatan, at bukas sa mga pamilya, kabataan, nakatatanda, at panauhin.',
  'services.cardNote':
    'Nagbubukas ang pinto 20 minuto bago magsimula. Mainit naming tinatanggap ang mga pamilya, bata, at bagong bisita.',
  'services.fallbackTitle': 'Pagsamba sa Araw ng Linggo',
  'services.fallbackTime': 'Ina-update ng Pastor ang oras bawat linggo',
  'services.fallbackNote':
    'Tumawag o magpadala ng mensahe sa simbahan upang makumpirma ang oras ngayong Linggo.',
  'services.step1Title': 'Dumating kung ano ka',
  'services.step1Body': 'Walang pormal na kasuotang kailangan — dumating lamang nang bukas ang puso.',
  'services.step2Title': 'Mainit na pagtanggap sa pinto',
  'services.step2Body': 'Sasalubungin kayo ng aming mga tagatanggap at tutulungang makahanap ng upuan.',
  'services.step3Title': 'Kwentuhan pagkatapos ng gawain',
  'services.step3Body': 'Manatili nang ilang sandali upang makilala ang Pastor at mga kapitbahay.',

  // Monthly Village Noticeboard & Sermons
  'notices.eyebrow': 'Balita ng Pamayanan',
  'notices.sectionTitle': 'Buwanang Pahayag at mga Mensahe',
  'notices.sectionLead':
    'Sundan ang mga gawain ng pamayanan, ensayo ng koro, paglilingkod sa barangay, at mga tala ng sermon — malinaw sa anumang telepono.',
  'notices.upcomingEyebrow': 'Mga Darating na Gawain',
  'notices.panelTitle': 'Buwanang Pahayagan',
  'notices.empty':
    'Wala pang naka-post na buwanang pahayag. Maaaring magbahagi ang Pastor mula mismo sa kanyang telepono.',
  'notices.viewArchive': 'Tingnan ang Lahat ng Pahayag →',
  'sermons.eyebrow': 'Mensahe tuwing Linggo',
  'sermons.panelTitle': 'Mga Tala ng Sermon',
  'sermons.listenWatch': 'Pakinggan / Panoorin ang Rekording →',
  'sermons.empty':
    'Lilitaw rito ang mga balangkas ng sermon at talata kapag ibinahagi na ng Pastor.',

  // Ministries & Fellowships
  'ministries.eyebrow': 'Makibahagi at Maglingkod',
  'ministries.title': 'Mga Ministeryo at Kapatiran',
  'ministries.lead':
    'Isang pamilya ang simbahan sa buong linggo. Sumali sa grupo upang lumago sa pananampalataya at maglingkod sa kapwa.',
  'ministries.openToAll': 'Bukas sa lahat ng kaanib at kapitbahay.',
  'ministries.default1.name': 'Pagsamba at Koro',
  'ministries.default1.schedule': 'Tuwing Linggo',
  'ministries.default1.desc': 'Sama-samang pagpupuri, pag-awit ng koro, at pananalangin.',
  'ministries.default2.name': 'Kabataan at Young Adults',
  'ministries.default2.schedule': 'Tuwing Sabado',
  'ministries.default2.desc': 'Pag-aaral ng Salita, paggabay, musika, at pakikipagkaibigan.',
  'ministries.default3.name': 'Kapatiran ng Kababaihan at Kalalakihan',
  'ministries.default3.schedule': 'Gitnang Linggo',
  'ministries.default3.desc': 'Pananalangin, pagpapatibay ng pamilya, at pagtutulungan.',
  'ministries.default4.name': 'Mga Bata at Sunday School',
  'ministries.default4.schedule': 'Habang may Pagsamba',
  'ministries.default4.desc': 'Ligtas at masayang kuwento sa Bibliya at awitin para sa mga bata.',

  // Pray the Our Father (UI chrome only — prayer texts come from our-father.json)
  'ourFather.eyebrow': 'Manalangin Kasama ng Buong Mundo',
  'ourFather.title': 'Manalangin ng Ama Namin',
  'ourFather.liteTitle': 'MANALANGIN NG AMA NAMIN',
  'ourFather.lead':
    'Ang panalanging itinuro ni Hesus, dinarasal araw-araw ng mga Kristiyano sa bawat bansa. Idalangin ito kasama ng {church} — saka pindutin ang Amen.',
  'ourFather.fallbackNote':
    'Wala pa kaming nasuring salin sa wika ng {country}, kaya narito muna ito sa Ingles.',
  'ourFather.toggleEnglish': 'Ipakita ang Ingles sa ilalim ng bawat linya',
  'ourFather.reviewNote': 'Naghihintay pa ang tekstong ito ng pagsusuri ng katutubong mananalita.',
  'ourFather.thanks': 'Amen. Salamat sa pananalangin kasama ng {church}.',
  'ourFather.amenBtn': 'Amen — idinalangin ko ito',
  'ourFather.amenBtnLite': 'Amen - idinalangin ko ito',
  'ourFather.globeLink': 'Manalangin kasama ng buong mundo →',
  'ourFather.globeLinkLite': 'Manalangin kasama ng buong mundo',
  'ourFather.prayed.zero': 'Maging una sa pananalangin nito sa simbahang ito ngayong araw.',
  'ourFather.prayed.one': 'Idinalangin kasama ng simbahang ito.',
  'ourFather.prayed.other': 'Idinalangin nang {n} beses sa simbahang ito.',

  // Prayer Candle Sanctuary
  'prayer.eyebrow': 'Libreng Pader ng Panalangin',
  'prayer.title': 'Magsindi ng Libreng Kandila ng Panalangin',
  'prayer.lead':
    'Sinuman — nasa {city} man o malayo sa tahanan — ay maaaring magsindi ng libreng kandila ng panalangin dito. Ipinapanalangin ito ng aming simbahan.',
  'prayer.candleLitLabel.one': 'Kandilang Nakasindi',
  'prayer.candleLitLabel.other': 'Kandilang Nakasindi',
  'prayer.emptyHint': 'Maging una sa pagsisindi ng kandila ng panalangin para sa iyong pamilya ngayon.',
  'prayer.litInPrayer': 'ay nagsindi ng kandila sa panalangin',
  'prayer.formEyebrow': 'Magbahagi ng Kahilingan sa Panalangin',
  'prayer.formTitle': 'Idagdag ang Iyong Kandila sa Dambana',
  'prayer.litBanner': 'Nakasindi na ang iyong kandila ng panalangin. Sumaiyo nawa ang kapayapaan ng Diyos.',
  'prayer.firstNameLabel': 'Unang Pangalan (opsyonal)',
  'prayer.firstNamePlaceholder': 'hal. Maria o Hindi Nagpakilala',
  'prayer.intentionLabel': 'Maikling Panalangin (opsyonal)',
  'prayer.intentionPlaceholder': 'hal. Kapayapaan, kagalingan, o pasasalamat ng pamilya',
  'prayer.submitBtn': 'Magsindi ng Libreng Kandila',

  // Custom church blocks
  'customBlocks.eyebrow': 'Mga Gawain ng Simbahan',
  'customBlocks.title': 'Paglilingkod sa Pamayanan',
  'customBlocks.lead': 'Mga natatanging programa at gawain na ibinahagi ng {church}.',
  'customBlocks.defaultBadge': 'Gawain ng Simbahan',

  // Congregation photo gallery
  'gallery.eyebrow': 'Buhay Kapatiran',
  'gallery.title': 'Mga Sandali ng Aming Kongregasyon',
  'gallery.leadWithPhotos': 'Pindutin ang anumang larawan upang makita nang buo.',
  'gallery.leadEmpty':
    'Mga totoong larawan ng aming pamilya sa simbahan — direktang in-upload ng Pastor nang walang artipisyal na stock photos.',
  'gallery.slot1.label': '01 · Sambahan at Koro',
  'gallery.slot1.title': 'Pagsamba tuwing Linggo',
  'gallery.slot1.desc': 'Magdagdag ng totoong larawan ng sambahan, koro, o nagkakatipong kapatiran.',
  'gallery.slot2.label': '02 · Kapatiran at Salusalo',
  'gallery.slot2.title': 'Samahan Pagkatapos ng Gawain',
  'gallery.slot2.desc': 'Ipakita ang mga pamilya, nakatatanda, at kabataang nagbabatian.',
  'gallery.slot3.label': '03 · Paglilingkod sa Barangay',
  'gallery.slot3.title': 'Pagtulong sa Kapitbahay',
  'gallery.slot3.desc': 'Magbahagi ng mga larawan mula sa kawanggawa, araw ng kabataan, o pananalangin.',

  // Plan a Visit & Private Message to Pastor
  'visit.eyebrow': 'Bukas ang Pinto Para sa Iyo',
  'visit.sectionTitle': 'Magplano ng Pagbisita o Kumausap sa Pastor',
  'visit.sectionLead':
    'Ipaalam sa amin ang iyong pagdating upang masalubong ka namin nang personal, o magpadala ng pribadong mensahe sa Pastor.',
  'visit.guestsEyebrow': 'Mga Unang Bisita',
  'visit.title': 'Planuhin ang Iyong Unang Linggo',
  'visit.lead': 'Iwan ang iyong pangalan upang maihanda namin ang mainit na pagtanggap para sa iyong pamilya.',
  'visit.okBanner':
    'Salamat! Natanggap na ng Pastor ang iyong abiso at nasasabik kaming tanggapin ka.',
  'visit.nameLabel': 'Iyong Pangalan',
  'visit.namePlaceholder': 'Buong pangalan',
  'visit.phoneLabel': 'Telepono / WhatsApp (opsyonal)',
  'visit.phonePlaceholder': '+63 ...',
  'visit.dateLabel': 'Aling Linggo?',
  'visit.datePlaceholder': 'hal. Ngayong Linggo',
  'visit.guestsLabel': 'Bilang ng Kasama',
  'visit.notesLabel': 'May nais ka bang ipabatid? (opsyonal)',
  'visit.notesPlaceholder': 'hal. May kasamang 2 bata para sa Sunday school',
  'visit.submitBtn': 'Kumpirmahin ang Pagbisita',

  'care.eyebrow': 'Pagkalinga ng Pastor',
  'care.title': 'Pribadong Mensahe sa Pastor',
  'care.lead':
    'Kailangan ng pribadong panalangin, tanong sa kasal o binyag, pakikiramay, o dalaw sa ospital? Ang Pastor lamang ang makababasa nito.',
  'care.okBanner': 'Naipadala na ang iyong pribadong mensahe sa Pastor.',
  'care.namePlaceholder': 'Iyong pangalan',
  'care.topicLabel': 'Paano Makatutulong ang Pastor?',
  'care.topic1': 'Panalangin at Pribadong Pagpapayo',
  'care.topic2': 'Kasal at Basbas sa Mag-asawa',
  'care.topic3': 'Binyag / Paghahandog ng Bata',
  'care.topic4': 'Libing at Pagdamay sa Naulila',
  'care.topic5': 'Dalaw sa Ospital o Tahanan',
  'care.topic6': 'Basbas ng Tahanan / Pasasalamat',
  'care.topic7': 'Pagsali sa Ministeryo / Bagong Kaanib',
  'care.messageLabel': 'Pribadong Mensahe o Kahilingan sa Panalangin',
  'care.messagePlaceholder': 'Isulat ang iyong pribadong mensahe sa Pastor...',
  'care.submitBtn': 'Ipadala ang Mensahe',

  // Testimonies & 5-Star Google Review
  'testimonies.eyebrow': 'Mga Kuwento ng Pananampalataya',
  'testimonies.title': 'Pasasalamat at Patotoo',
  'testimonies.empty':
    'Maging una sa kongregasyon na magbahagi ng maikling pasasalamat o sinagot na panalangin.',
  'testimonies.praiseBtn': 'Purihin ang Diyos',
  'testimonies.okBanner': 'Purihin ang Diyos! Naibahagi na ang iyong patotoo sa kapatiran.',
  'testimonies.firstNameLabel': 'Unang Pangalan (opsyonal)',
  'testimonies.firstNamePlaceholder': 'hal. Elena',
  'testimonies.bodyLabel': 'Magbahagi ng Pasasalamat',
  'testimonies.bodyPlaceholder': 'Ibahagi ang iyong ipinagpapasalamat ngayong linggo...',
  'testimonies.submitBtn': 'Ibahagi ang Patotoo',

  'review.eyebrow': 'Tulungan ang Kapwa na Makita Kami',
  'review.starsAria': '5 sa 5 bituin',
  'review.title': 'Napagpala sa {church}?',
  'review.lead':
    'Ang maikling 5-star review sa Google Maps ay tumutulong sa mga bagong pamilya at kabataan sa {city} na makahanap ng simbahan.',
  'review.leaveReviewBtn': 'Mag-iwan ng Google Review →',
  'review.inviteFriendBtn': 'Mag-anyaya ng Kaibigan',

  // Find Us, Giving & Stay Connected
  'findUs.eyebrow': 'Lokasyon at Kontak',
  'findUs.title': 'Paano Kami Matatagpuan',
  'findUs.openMapsBtn': 'Buksan sa Google Maps',
  'findUs.saveContactBtn': 'I-save ang Kontak ng Simbahan',

  'giving.eyebrow': 'Pagsuporta sa Gawain',
  'giving.title': 'Kaloob at Handog ({method})',
  'giving.lead':
    'Direktang magbigay sa simbahan sa pamamagitan ng opisyal na {method}. Walang tagapamagitan at walang kaltas ang website na ito.',
  'giving.paybillLabel': 'Numero ng {method}',
  'giving.accountLabel': 'Account / Sanggunian',
  'giving.projectReached': '{pct}% naabot',
  'giving.projectProgress': '{currency} {raised} nalikom mula sa {currency} {goal} na layunin',
  'giving.unableInPerson': 'Hindi makakadalo nang personal?',
  'giving.openLivestreamArrow': 'Buksan ang Livestream ng Simbahan →',

  'connect.eyebrow': 'Manatiling Konektado',
  'connect.title': 'Ibahagi at I-save ang Detalye',
  'connect.lead':
    'I-save ang aming numero sa iyong telepono, idagdag ang pagsamba sa kalendaryo, o mag-anyaya sa WhatsApp.',
  'connect.addSundayBtn': 'Idagdag sa Kalendaryo',
  'connect.shareWhatsappBtn': 'Ibahagi sa WhatsApp',
  'connect.watchOnline': 'Manood Online',

  // Footer, Mobile Dock & Lightbox
  'draft.unclaimedNotice':
    'Hindi pa nakukumpirmang preview — patutunayan ng simbahan ang detalye bago ilathala.',
  'footer.tagline': '{location} · Walang patalastas · Libreng website ng simbahan',
  'footer.monthlyNoticeboard': 'Buwanang Pahayag',
  'footer.downloadHtml': 'I-download ang HTML',
  'dock.ariaLabel': 'Mabilisang aksyon',
  'dock.call': 'Tawag',
  'dock.findUs': 'Mapa',
  'dock.notices': 'Pahayag',
  'dock.prayer': 'Dasal',
  'dock.visit': 'Bisita',
  'lightbox.ariaLabel': 'Tingnan ang larawan',
  'lightbox.closeAria': 'Isara ang larawan',

  // Old Nokia / Opera Mini Lite View
  'lite.servicesPending': 'Kukumpirmahin ng pastor ang oras ng pagsamba.',
  'lite.noticesHeading': 'BUWANANG PAHAYAG',
  'lite.viewAllNotices': 'Lahat ng Buwanang Pahayag',
  'lite.mobileMoneyDefault': 'GCash / Handog',
  'lite.projectLabel': 'PROYEKTO:',
  'lite.givingHeading': 'HANDOG ({method})',
  'lite.paybillLabel': 'Numero:',
  'lite.accountLabel': 'Account:',
  'lite.watchHeading': 'MANOOD ONLINE',
  'lite.openLivestream': 'Buksan ang Livestream',
  'lite.candleHeading': 'MAGSINDI NG KANDILA NG PANALANGIN',
  'lite.candleLitBanner': 'Nakasindi na ang iyong kandila. Kapayapaan ay sumaiyo.',
  'lite.candlesBurning.one': '{n} kandilang nakasindi sa {church}.',
  'lite.candlesBurning.other': '{n} kandilang nakasindi sa {church}.',
  'lite.firstNameLabel': 'Pangalan (opsyonal):',
  'lite.shortPrayerLabel': 'Maikling panalangin (opsyonal):',
  'lite.lightCandleBtn': 'Magsindi ng Kandila',
  'lite.litACandle': 'ay nagsindi ng kandila',
  'lite.amenCount': 'Amen ({n})',
  'lite.seasonBanner': 'PANAHON: {season}',
  'lite.metaStamp': 'Magaan · {date}',
  'lite.thisWeek': 'NGAYONG LINGGO:',
  'lite.servicesHeading': 'ORAS NG PAGSAMBA',
  'lite.findUsHeading': 'PAANO PUMUNTA',
  'lite.callHeading': 'TAWAGAN ANG SIMBAHAN',
  'lite.callBtn': 'Tawagan {phone}',
  'lite.imagesSkipped': 'Walang larawan upang makatipid sa data.',
  'lite.fullView': 'Buong Smartphone View'
};

export const tl: LocaleBundle = {
  code: 'tl',
  endonym: 'Tagalog',
  englishName: 'Filipino',
  dir: 'ltr',
  review: 'needs-review',
  messages: TL_MESSAGES
};

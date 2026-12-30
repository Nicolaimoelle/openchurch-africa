import type { LocaleBundle } from './types';

/**
 * Canonical reviewed English UI chrome catalog for public church pages
 * (`renderChurchLiteHtml`, `renderChurchModernHtml`, `renderOurFatherModernSection`, `renderOurFatherLiteSection`).
 *
 * Prayer texts themselves NEVER live here — they come strictly from `src/data/our-father.json`.
 */
export const EN_MESSAGES = {
  // Shared labels & defaults
  'common.anonymous': 'Anonymous',
  'common.churchMember': 'Church Member',
  'common.communityChurch': 'Community Church',
  'common.christianFellowship': 'Christian Fellowship',
  'common.fellowship': 'Fellowship',
  'common.welcomeHome': 'Welcome Home',
  'common.updated': 'Updated {date}',
  'common.hymnsLessons': 'Hymns & Lessons',
  'common.oldNokiaLite': 'Old Nokia Lite',
  'common.oldNokiaLiteView': 'Old Nokia Lite View',
  'common.a4Poster': 'A4 Poster',
  'common.printPoster': 'Print A4 Poster',
  'common.pastorLogin': 'Pastor Login',
  'common.whatsapp': 'WhatsApp',
  'common.copy': 'Copy',
  'common.copied': 'Copied',
  'common.amen': 'Amen',

  // Meta & SEO fallbacks
  'meta.descriptionFallback':
    'Welcome to {church} in {city}, {country}. Service times, monthly village notices, and free prayer candles.',
  'share.whatsappInvite':
    'Join us at {church} in {city}! Service times, monthly notices & prayer wall: {url}',

  // Utility bar & Live Service Status Pulse
  'utility.sundayLocation': 'Sunday Worship · {city}, {country}',
  'countdown.today': 'Sunday Worship Today · Welcome!',
  'countdown.tomorrow': 'Next Sunday Worship: Tomorrow',
  'countdown.inDays.one': 'Next Sunday Worship in {n} day',
  'countdown.inDays.other': 'Next Sunday Worship in {n} days',
  'pulse.weekdays': 'Sunday,Monday,Tuesday,Wednesday,Thursday,Friday,Saturday',
  'pulse.live': 'Doors Open · Worship in Progress',
  'pulse.todayIn': 'Today · Service starts in {duration}',
  'pulse.hm': '{h}h {m}m',
  'pulse.h': '{h}h',
  'pulse.m': '{m}m',
  'pulse.tomorrowAt': 'Tomorrow · {service} at {time}',
  'pulse.nextAt': 'Next Gathering · {day} {time}',
  'pulse.tomorrowDay': 'Tomorrow · {day} Worship',
  'pulse.nextDay': 'Next Gathering · {day}',

  // Liturgical seasons
  'season.easter.label': 'He Is Risen · Easter Celebration Season',
  'season.easter.sub': 'Join us for Resurrection Worship & Fellowship',
  'season.christmas.label': 'Christmas & Advent Season',
  'season.christmas.sub': 'Celebrating the Birth of Christ — All Families Welcome',
  'season.harvest.label': 'Harvest & Thanksgiving Season',
  'season.harvest.sub': 'Giving Thanks Together for God’s Faithfulness',
  'season.fasting.label': '21-Day Fasting & Prayer Season',
  'season.fasting.sub': 'Seeking God Together in Prayer, Scripture & Unity',
  'season.revival.label': 'Revival & Youth Conference Week',
  'season.revival.sub': 'Special Evening Services — Invite a Friend or Neighbour',

  // Navigation & header
  'nav.ariaLabel': 'Church navigation',
  'nav.services': 'Services',
  'nav.noticeboard': 'Noticeboard',
  'nav.ministries': 'Ministries',
  'nav.ourFather': 'Our Father',
  'nav.prayerCandles': 'Prayer Candles',
  'nav.findUs': 'Find Us',
  'nav.planVisit': 'Plan a Visit',
  'nav.planVisitArrow': 'Plan a Visit →',
  'brand.logoAlt': '{church} logo',

  // Hero
  'hero.welcomeFallback':
    'Welcome to {church} in {city}. Whether you are visiting for the first time or looking for a church home, there is a place for you here.',
  'hero.planFirstVisit': 'Plan Your First Visit',
  'hero.whatsappChurch': 'WhatsApp Church',
  'hero.callChurch': 'Call Church',
  'hero.saveSunday': 'Save Sunday',
  'hero.primaryServiceFallback': 'Sunday Worship · All Welcome',
  'hero.factGathering': 'Main Gathering',
  'hero.factNeighbourhood': 'Neighbourhood',
  'hero.factPrayerWall': 'Prayer Wall',
  'hero.candlesBurning.one': '{n} Candle Burning',
  'hero.candlesBurning.other': '{n} Candles Burning',

  // Pastor desk & Scripture of the Week
  'spotlight.pastorEyebrow': 'From the Pastor’s Desk',
  'spotlight.thisWeekAt': 'This Week at {church}',
  'spotlight.announcementFallback':
    'Join us this Sunday for worship, scripture, and warm fellowship. Everyone in the neighbourhood is welcome.',
  'spotlight.audioFallbackTitle': "Pastor's Weekly Voice Encouragement",
  'spotlight.scriptureEyebrow': 'Scripture of the Week',
  'spotlight.scriptureCanvasHeading': 'SCRIPTURE OF THE WEEK',
  'spotlight.downloadVerseCard': 'Download Verse Card (WhatsApp Status)',

  // Weekly services & calm first-visit steps
  'services.eyebrow': 'Worship With Us',
  'services.title': 'Weekly Service Times',
  'services.lead':
    'Come just as you are. Our services are joyful, scripture-centred, and welcoming to families, students, elders, and first-time guests.',
  'services.cardNote':
    'Doors open 20 minutes early. Families, children, and first-time visitors are warmly welcomed.',
  'services.fallbackTitle': 'Sunday Worship Service',
  'services.fallbackTime': 'Times updated weekly by the Pastor',
  'services.fallbackNote':
    "Call or message the church on WhatsApp to confirm this Sunday's gathering time.",
  'services.step1Title': 'Arrive as you are',
  'services.step1Body': 'No formal dress code required — simply come with an open heart.',
  'services.step2Title': 'Warm welcome at the door',
  'services.step2Body': 'Our ushers will greet you and help your family find comfortable seats.',
  'services.step3Title': 'Fellowship after service',
  'services.step3Body': 'Stay for a few minutes after worship to meet the Pastor and neighbours.',

  // Monthly Village Noticeboard & Sermons
  'notices.eyebrow': 'Community Bulletin',
  'notices.sectionTitle': 'Monthly Village Noticeboard & Sermons',
  'notices.sectionLead':
    'Stay updated on monthly community events, choir practices, outreach days, and recent Sunday sermon notes — readable on every phone.',
  'notices.upcomingEyebrow': 'Upcoming Events',
  'notices.panelTitle': 'Monthly Village Noticeboard',
  'notices.empty':
    'No monthly notices posted yet. The Pastor can publish monthly village events directly by voice or phone in Pastor Studio.',
  'notices.viewArchive': 'View Full Noticeboard Archive →',
  'sermons.eyebrow': 'Sunday Messages',
  'sermons.panelTitle': 'Weekly Sermon Notes',
  'sermons.listenWatch': 'Listen / Watch Recording →',
  'sermons.empty':
    'Weekly sermon outlines and scripture notes will appear here as the Pastor shares them.',

  // Ministries & Fellowships
  'ministries.eyebrow': 'Belong & Serve',
  'ministries.title': 'Ministries & Fellowships',
  'ministries.lead':
    'Church is a family throughout the week. Join a fellowship group to grow in faith, share life, and serve our community together.',
  'ministries.openToAll': 'Open to all church members and neighbours.',
  'ministries.default1.name': 'Sunday Worship & Choir',
  'ministries.default1.schedule': 'Sundays',
  'ministries.default1.desc': 'Congregational worship, choir ministry, and joyful praise.',
  'ministries.default2.name': 'Youth & Young Adults',
  'ministries.default2.schedule': 'Saturdays',
  'ministries.default2.desc': 'Scripture study, mentorship, music, and community friendship.',
  'ministries.default3.name': 'Women & Men Fellowships',
  'ministries.default3.schedule': 'Midweek',
  'ministries.default3.desc': 'Prayer circles, family encouragement, and neighbourhood support.',
  'ministries.default4.name': 'Children & Sunday School',
  'ministries.default4.schedule': 'During Service',
  'ministries.default4.desc': 'Safe, welcoming Bible stories and songs for children.',

  // Pray the Our Father (UI chrome only — prayer texts come from our-father.json)
  'ourFather.eyebrow': 'Pray With the Whole World',
  'ourFather.title': 'Pray the Our Father',
  'ourFather.liteTitle': 'PRAY THE OUR FATHER',
  'ourFather.lead':
    'The prayer Jesus taught, prayed every day by Christians in every nation. Pray it with {church} — then tap Amen.',
  'ourFather.fallbackNote':
    'We don’t have a checked version in the language of {country} yet, so here it is in English.',
  'ourFather.toggleEnglish': 'Show English under each line',
  'ourFather.reviewNote': 'This text is waiting for a native-speaker check.',
  'ourFather.thanks': 'Amen. Thank you for praying with {church}.',
  'ourFather.amenBtn': 'Amen — I prayed it',
  'ourFather.amenBtnLite': 'Amen - I prayed it',
  'ourFather.globeLink': 'Pray with the whole world →',
  'ourFather.globeLinkLite': 'Pray with the whole world',
  'ourFather.prayed.zero': 'Be the first to pray it through this church today.',
  'ourFather.prayed.one': 'Prayed once through this church.',
  'ourFather.prayed.other': 'Prayed {n} times through this church.',

  // Prayer Candle Sanctuary
  'prayer.eyebrow': 'Free Digital Prayer Wall',
  'prayer.title': 'Light a Free Prayer Candle',
  'prayer.lead':
    'Anyone — whether in {city} or far from home — can light a free prayer candle here. Our church family reads these intentions and prays together.',
  'prayer.candleLitLabel.one': 'Candle Lit',
  'prayer.candleLitLabel.other': 'Candles Lit',
  'prayer.emptyHint': 'Be the first to light a prayer candle for your family or village today.',
  'prayer.litInPrayer': 'lit a candle in prayer',
  'prayer.formEyebrow': 'Share a Prayer Intention',
  'prayer.formTitle': 'Add Your Candle to the Altar',
  'prayer.litBanner': 'Your prayer candle is now lit. May God’s peace be with you.',
  'prayer.firstNameLabel': 'First Name (optional)',
  'prayer.firstNamePlaceholder': 'e.g. Grace or Anonymous',
  'prayer.intentionLabel': 'Short Prayer Intention (optional)',
  'prayer.intentionPlaceholder': 'e.g. Peace, healing, or thanksgiving for our family',
  'prayer.submitBtn': 'Light a Free Prayer Candle',

  // Custom church blocks
  'customBlocks.eyebrow': 'Featured Church Initiatives',
  'customBlocks.title': 'Community & Ministry Highlights',
  'customBlocks.lead': 'Special programs, outreach initiatives, and vision updates shared by {church}.',
  'customBlocks.defaultBadge': 'Church Feature',

  // Congregation photo gallery
  'gallery.eyebrow': 'Life Together',
  'gallery.title': 'Moments from Our Congregation',
  'gallery.leadWithPhotos': 'Tap any photo to view full size.',
  'gallery.leadEmpty':
    'Real photos of our church family and community — uploaded directly by the Pastor with zero generic stock imagery.',
  'gallery.slot1.label': '01 · Sanctuary & Choir',
  'gallery.slot1.title': 'Sunday Worship Atmosphere',
  'gallery.slot1.desc': 'Add a real photo of the sanctuary, choir, or congregation gathered in worship.',
  'gallery.slot2.label': '02 · Fellowship & Tea',
  'gallery.slot2.title': 'Community After Service',
  'gallery.slot2.desc': 'Show families, elders, and youth greeting one another outside the church.',
  'gallery.slot3.label': '03 · Village Outreach',
  'gallery.slot3.title': 'Serving Our Neighbours',
  'gallery.slot3.desc': 'Share moments from food drives, youth days, or prayer walks in the area.',

  // Plan a Visit & Private Message to Pastor
  'visit.eyebrow': 'You Are Welcome Here',
  'visit.sectionTitle': 'Plan a Visit or Reach the Pastor',
  'visit.sectionLead':
    'Let us know you are coming so we can greet you personally at the door, or send a confidential note directly to the Pastor.',
  'visit.guestsEyebrow': 'First-Time Guests',
  'visit.title': 'Plan Your First Sunday Visit',
  'visit.lead': 'Leave your name and we will reserve a warm welcome for you and your family.',
  'visit.okBanner':
    'Thank you! The Pastor has received your visit note and looks forward to welcoming you.',
  'visit.nameLabel': 'Your Name',
  'visit.namePlaceholder': 'Full name',
  'visit.phoneLabel': 'Phone / WhatsApp (optional)',
  'visit.phonePlaceholder': '+254 / +256 ...',
  'visit.dateLabel': 'Which Sunday?',
  'visit.datePlaceholder': 'e.g. This Sunday',
  'visit.guestsLabel': 'People Coming',
  'visit.notesLabel': 'Anything we should know? (optional)',
  'visit.notesPlaceholder': 'e.g. Bringing 2 children for Sunday school',
  'visit.submitBtn': 'Confirm My Visit',

  // Signature Piece #3 — 20-Second 3-Tap "New Here?" Guided Visitor Advisor
  'advisor.eyebrow': 'New Here? · 20-Second Visitor Guide',
  'advisor.title': 'How Will You Be Joining Us?',
  'advisor.lead': 'Choose what fits your visit for a tailored Sunday recommendation in one tap.',
  'advisor.tab.family': 'Visiting with family & children',
  'advisor.tab.youth': 'Youth, students & community',
  'advisor.tab.prayer': 'Quiet prayer & first Sunday visit',
  'advisor.recommendedPrefix': 'Recommended · {service}',
  'advisor.family.defaultMinistry': 'Children & Family Welcome',
  'advisor.family.summary':
    'A warm, unhurried Sunday morning for parents, children, and elders together.',
  'advisor.youth.defaultMinistry': 'Youth & Young Adults Fellowship',
  'advisor.youth.summary':
    'Connect with students, young adults, worship music, and weekday community life.',
  'advisor.youth.defaultCommunity':
    'Meet fellow students and young adults after worship for mentorship and midweek fellowship.',
  'advisor.prayer.defaultMinistry': 'Sanctuary Prayer & Welcome',
  'advisor.prayer.summary':
    'A peaceful first visit where you can pray quietly and settle in at your own pace.',
  'advisor.prayer.defaultQuiet':
    'Sit anywhere you feel comfortable — quiet prayer before worship with zero pressure.',
  'advisor.default.arrival':
    'Arrive 15 minutes early — our ushers will greet you warmly at the door.',
  'advisor.default.dress': 'Dress comfortably and come just as you are.',
  'advisor.default.children':
    'Children are warmly welcomed, with caring Sunday school during worship.',
  'advisor.default.fellowship':
    'Stay for warm fellowship after service to meet the Pastor and neighbours.',
  'advisor.default.dressAndFellowship':
    'Come comfortable and as you are, and stay for warm fellowship after service.',
  'advisor.prefill.family': 'First visit — visiting with family & children',
  'advisor.prefill.youth': 'First visit — youth, students & community',
  'advisor.prefill.prayer': 'First visit — quiet prayer & first Sunday visit',
  'advisor.wa.family':
    'Hello {church}, we are planning our first visit with family and children.',
  'advisor.wa.youth':
    'Hello {church}, I would love to visit and connect with youth and community fellowship.',
  'advisor.wa.prayer':
    'Hello {church}, I am planning my first Sunday visit for worship and prayer.',
  'advisor.action.calendar': 'Add This Service to Calendar',
  'advisor.action.planVisit': 'Plan My Visit',
  'advisor.action.whatsapp': 'Message on WhatsApp',

  'care.eyebrow': 'Pastoral Care & Life Events',
  'care.title': 'Private Message to the Pastor',
  'care.lead':
    'Need private prayer, a wedding or baptism inquiry, bereavement support, or a hospital visit? Only the Pastor sees this message.',
  'care.okBanner': 'Your private message has been delivered to the Pastor’s inbox.',
  'care.namePlaceholder': 'Your name',
  'care.topicLabel': 'How Can the Pastor Help?',
  'care.topic1': 'Prayer & Private Counseling',
  'care.topic2': 'Wedding & Premarital Blessing',
  'care.topic3': 'Baptism / Child Dedication',
  'care.topic4': 'Funeral & Bereavement Support',
  'care.topic5': 'Hospital or Home Visit',
  'care.topic6': 'House Blessing / Thanksgiving',
  'care.topic7': 'Joining a Ministry / New Member',
  'care.messageLabel': 'Private Message or Prayer Request',
  'care.messagePlaceholder': 'Write your confidential message to the Pastor...',
  'care.submitBtn': 'Send Private Message',

  // Testimonies & 5-Star Google Review
  'testimonies.eyebrow': 'Stories of Faith',
  'testimonies.title': 'Community Praise & Testimonies',
  'testimonies.empty':
    'Be the first in our congregation to share a short praise report or answered prayer.',
  'testimonies.praiseBtn': 'Praise God',
  'testimonies.okBanner': 'Praise God! Your testimony has been shared with the church family.',
  'testimonies.firstNameLabel': 'Your First Name (optional)',
  'testimonies.firstNamePlaceholder': 'e.g. Mary',
  'testimonies.bodyLabel': 'Share a Praise Report or Thanksgiving',
  'testimonies.bodyPlaceholder': 'Share what you are thankful for this week...',
  'testimonies.submitBtn': 'Share Testimony',

  'review.eyebrow': 'Help Neighbours Find Us',
  'review.starsAria': '5 out of 5 stars',
  'review.title': 'Blessed by {church}?',
  'review.lead':
    'A short 5-star review on Google Maps helps new families, students, and travellers in {city} discover a welcoming church home this Sunday.',
  'review.leaveReviewBtn': 'Leave a Google Review →',
  'review.inviteFriendBtn': 'Invite a Friend',

  // Find Us, Giving & Stay Connected
  'findUs.eyebrow': 'Location & Contact',
  'findUs.title': 'How to Find Us',
  'findUs.openMapsBtn': 'Open in Google Maps',
  'findUs.saveContactBtn': 'Save Church Contact',

  'giving.eyebrow': 'Supporting the Ministry',
  'giving.title': '{method} & Community Giving',
  'giving.lead':
    'Give directly to the church through official {method}. Zero middlemen, zero fees taken by this website.',
  'giving.paybillLabel': '{method} Paybill / Number',
  'giving.accountLabel': 'Account / Reference',
  'giving.field.paybillTill': 'Paybill / Till',
  'giving.field.pixKey': 'PIX Key',
  'giving.field.upiId': 'UPI ID',
  'giving.field.clabe': 'CLABE / Account',
  'giving.field.iban': 'IBAN',
  'giving.field.ibanCard': 'IBAN / Card',
  'giving.field.ibanPhone': 'IBAN / Phone',
  'giving.field.accountNumber': 'Account Number',
  'giving.field.mobileNumber': '{method} Number',
  'giving.field.handleOrNumber': '{method} Handle / Number',
  'giving.field.account': 'Account',
  'giving.field.accountRef': 'Account / Reference',
  'giving.field.recipientRef': 'Recipient / Reference',
  'giving.field.bankRef': 'Bank / Reference',
  'giving.field.memoRef': 'Memo / Reference',
  'giving.openUpiApp': 'Pay via UPI App',
  'giving.copyPixCode': 'Copy PIX Code',
  'giving.qrAlt': '{method} QR for {church}',
  'giving.qrTitle': 'Scan for {method}',
  'giving.qrTitlePix': 'Scan PIX QR Code',
  'giving.qrTitleUpi': 'Scan with Any UPI App',
  'giving.qrHint': 'Scan on your phone to open giving details.',
  'giving.qrHintPix': 'Open your Brazilian bank app and scan PIX.',
  'giving.qrHintUpi': 'Scan with GPay, PhonePe, Paytm, or BHIM.',
  'giving.projectReached': '{pct}% reached',
  'giving.projectProgress': '{raised} raised of {goal} goal',
  'giving.unableInPerson': 'Unable to attend in person?',
  'giving.openLivestreamArrow': 'Open Church Livestream →',

  'connect.eyebrow': 'Stay Connected',
  'connect.title': 'Share & Save Church Details',
  'connect.lead':
    'Save our phone number directly to your contacts, add Sunday worship to your calendar, or invite a neighbour via WhatsApp.',
  'connect.addSundayBtn': 'Add Sunday to Calendar',
  'connect.shareWhatsappBtn': 'Share on WhatsApp',
  'connect.watchOnline': 'Watch Online',

  // Footer, Mobile Dock & Lightbox
  'draft.unclaimedNotice':
    'Unclaimed church preview — details confirmed by the church before launch.',
  'footer.tagline': '{location} · Zero ads · Free church website',
  'footer.monthlyNoticeboard': 'Monthly Noticeboard',
  'footer.downloadHtml': 'Download HTML',
  'dock.ariaLabel': 'Quick church actions',
  'dock.call': 'Call',
  'dock.findUs': 'Find Us',
  'dock.notices': 'Notices',
  'dock.prayer': 'Prayer',
  'dock.visit': 'Visit',
  'lightbox.ariaLabel': 'Photo preview',
  'lightbox.closeAria': 'Close photo',

  // Old Nokia / Opera Mini Lite View
  'lite.servicesPending': 'Service times will be confirmed by the pastor soon.',
  'lite.noticesHeading': 'MONTHLY VILLAGE NOTICEBOARD',
  'lite.viewAllNotices': 'View All Monthly Notices',
  'lite.mobileMoneyDefault': 'Mobile Money',
  'lite.projectLabel': 'PROJECT:',
  'lite.givingHeading': 'GIVING ({method})',
  'lite.paybillLabel': 'Paybill/Number:',
  'lite.accountLabel': 'Account:',
  'lite.watchHeading': 'WATCH ONLINE',
  'lite.openLivestream': 'Open Church Livestream',
  'lite.candleHeading': 'LIGHT A FREE PRAYER CANDLE',
  'lite.candleLitBanner': 'Your prayer candle is now lit. May peace be with you.',
  'lite.candlesBurning.one': '{n} candle burning in prayer at {church}.',
  'lite.candlesBurning.other': '{n} candles burning in prayer at {church}.',
  'lite.firstNameLabel': 'First Name (optional):',
  'lite.shortPrayerLabel': 'Short Prayer (optional):',
  'lite.lightCandleBtn': 'Light a Free Candle',
  'lite.litACandle': 'lit a candle',
  'lite.amenCount': 'Amen ({n})',
  'lite.seasonBanner': 'SEASON: {season}',
  'lite.metaStamp': 'Lite View · Updated {date}',
  'lite.thisWeek': 'THIS WEEK:',
  'lite.servicesHeading': 'SERVICE TIMES',
  'lite.firstVisit': 'First Visit: Come as you are; doors open 15 min early.',
  'lite.findUsHeading': 'HOW TO FIND US',
  'lite.callHeading': 'CALL CHURCH',
  'lite.callBtn': 'Call {phone}',
  'lite.imagesSkipped': 'Images skipped to save mobile data.',
  'lite.fullView': 'Full Smartphone View'
} as const;

export const en: LocaleBundle = {
  code: 'en',
  endonym: 'English',
  englishName: 'English',
  dir: 'ltr',
  review: 'reviewed',
  messages: EN_MESSAGES
};

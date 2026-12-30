import type { Catalog, LocaleBundle } from './types';

/**
 * German (`de`) UI chrome catalog for churches across Germany, Austria, Switzerland & German-speaking parishes.
 * Marked `'needs-review'` per the honesty rule until checked by a native speaker.
 * Prayer texts NEVER live here — they come strictly from `src/data/our-father.json`.
 */
export const DE_MESSAGES: Catalog = {
  // Shared labels & defaults
  'common.anonymous': 'Anonym',
  'common.churchMember': 'Gemeindemitglied',
  'common.communityChurch': 'Kirchengemeinde',
  'common.christianFellowship': 'Christliche Gemeinde',
  'common.fellowship': 'Gemeinschaft',
  'common.welcomeHome': 'Herzlich willkommen',
  'common.updated': 'Aktualisiert am {date}',
  'common.hymnsLessons': 'Lieder & Lesungen',
  'common.oldNokiaLite': 'Einfache Ansicht',
  'common.oldNokiaLiteView': 'Einfache Mobilansicht',
  'common.a4Poster': 'A4-Aushang',
  'common.printPoster': 'A4-Aushang drucken',
  'common.pastorLogin': 'Pfarrbereich',
  'common.whatsapp': 'WhatsApp',
  'common.copy': 'Kopieren',
  'common.copied': 'Kopiert',
  'common.amen': 'Amen',

  // Meta & SEO fallbacks
  'meta.descriptionFallback':
    'Willkommen in der {church} in {city}, {country}. Gottesdienstzeiten, Gemeindebrief und kostenlose Gebetskerzen.',
  'share.whatsappInvite':
    'Herzliche Einladung in die {church} in {city}! Gottesdienste, Bekanntmachungen & Gebetswand: {url}',

  // Utility bar & countdown
  'utility.sundayLocation': 'Sonntagsgottesdienst · {city}, {country}',
  'countdown.today': 'Heute Gottesdienst · Herzlich willkommen!',
  'countdown.tomorrow': 'Nächster Gottesdienst: morgen',
  'countdown.inDays.one': 'Nächster Gottesdienst in {n} Tag',
  'countdown.inDays.other': 'Nächster Gottesdienst in {n} Tagen',

  // Liturgical seasons
  'season.easter.label': 'Er ist auferstanden · Osterzeit',
  'season.easter.sub': 'Feiern Sie mit uns Auferstehungsgottesdienst und Gemeinschaft',
  'season.christmas.label': 'Advents- & Weihnachtszeit',
  'season.christmas.sub': 'Wir feiern die Geburt Christi — alle Familien sind willkommen',
  'season.harvest.label': 'Erntedank & Dankzeit',
  'season.harvest.sub': 'Gemeinsam Gott für seine Treue danken',
  'season.fasting.label': '21 Tage Fasten & Gebet',
  'season.fasting.sub': 'Gemeinsam Gott suchen im Gebet, im Wort und in Einheit',
  'season.revival.label': 'Gemeinde- & Jugendwoche',
  'season.revival.sub': 'Besondere Abendgottesdienste — laden Sie Freunde und Nachbarn ein',

  // Navigation & header
  'nav.ariaLabel': 'Gemeindenavigation',
  'nav.services': 'Gottesdienste',
  'nav.noticeboard': 'Mitteilungen',
  'nav.ministries': 'Gruppen',
  'nav.ourFather': 'Vaterunser',
  'nav.prayerCandles': 'Gebetskerzen',
  'nav.findUs': 'Anfahrt',
  'nav.planVisit': 'Besuch planen',
  'nav.planVisitArrow': 'Besuch planen →',
  'brand.logoAlt': 'Logo von {church}',

  // Hero
  'hero.welcomeFallback':
    'Willkommen in der {church} in {city}. Ob Sie zum ersten Mal vorbeischauen oder eine geistliche Heimat suchen — hier ist Platz für Sie.',
  'hero.planFirstVisit': 'Ersten Besuch planen',
  'hero.whatsappChurch': 'WhatsApp schreiben',
  'hero.callChurch': 'Gemeinde anrufen',
  'hero.saveSunday': 'Termin speichern',
  'hero.primaryServiceFallback': 'Sonntagsgottesdienst · Alle willkommen',
  'hero.factGathering': 'Hauptgottesdienst',
  'hero.factNeighbourhood': 'Ortsteil',
  'hero.factPrayerWall': 'Gebetswand',
  'hero.candlesBurning.one': '{n} Kerze brennt',
  'hero.candlesBurning.other': '{n} Kerzen brennen',

  // Pastor desk & Scripture of the Week
  'spotlight.pastorEyebrow': 'Wort aus dem Pfarramt',
  'spotlight.thisWeekAt': 'Diese Woche in {church}',
  'spotlight.announcementFallback':
    'Herzliche Einladung zum Gottesdienst am Sonntag mit Gebet, Schriftlesung und Begegnung. Alle Nachbarn sind willkommen.',
  'spotlight.audioFallbackTitle': 'Wöchentlicher Audiogruß',
  'spotlight.scriptureEyebrow': 'Wochenspruch',
  'spotlight.scriptureCanvasHeading': 'WOCHENSPRUCH',
  'spotlight.downloadVerseCard': 'Spruchkarte herunterladen',

  // Weekly services & calm first-visit steps
  'services.eyebrow': 'Gemeinsam feiern',
  'services.title': 'Gottesdienstzeiten',
  'services.lead':
    'Kommen Sie, wie Sie sind. Unsere Gottesdienste sind offen und herzlich für Familien, Studierende, Senioren und Gäste.',
  'services.cardNote':
    'Die Türen öffnen 20 Minuten vorher. Familien, Kinder und neue Gäste sind herzlich willkommen.',
  'services.fallbackTitle': 'Sonntagsgottesdienst',
  'services.fallbackTime': 'Zeiten werden vom Pfarramt aktualisiert',
  'services.fallbackNote':
    'Rufen Sie gerne an oder schreiben Sie uns, um die aktuelle Uhrzeit für Sonntag zu erfahren.',
  'services.step1Title': 'Kommen Sie ganz ungezwungen',
  'services.step1Body': 'Keine Kleiderordnung — kommen Sie einfach mit offenem Herzen.',
  'services.step2Title': 'Herzlicher Empfang an der Tür',
  'services.step2Body': 'Wir begrüßen Sie freundlich und helfen Ihnen gerne beim Platzfinden.',
  'services.step3Title': 'Begegnung nach dem Gottesdienst',
  'services.step3Body': 'Bleiben Sie gerne noch einen Moment zum Gespräch bei Kaffee oder Tee.',

  // Monthly Village Noticeboard & Sermons
  'notices.eyebrow': 'Gemeindebrief',
  'notices.sectionTitle': 'Monatliche Mitteilungen & Predigten',
  'notices.sectionLead':
    'Aktuelle Termine, Chorproben, Diakonie und Gedanken zur Sonntagspredigt — gut lesbar auf jedem Telefon.',
  'notices.upcomingEyebrow': 'Kommende Termine',
  'notices.panelTitle': 'Schwarzes Brett der Gemeinde',
  'notices.empty':
    'Noch keine Monatsmitteilungen eingetragen. Neue Termine können direkt vom Telefon aus veröffentlicht werden.',
  'notices.viewArchive': 'Alle Mitteilungen ansehen →',
  'sermons.eyebrow': 'Predigtwort',
  'sermons.panelTitle': 'Predigtgedanken der Woche',
  'sermons.listenWatch': 'Aufnahme anhören / ansehen →',
  'sermons.empty':
    'Predigtnotizen und Bibelstellen erscheinen hier, sobald sie geteilt werden.',

  // Ministries & Fellowships
  'ministries.eyebrow': 'Gemeinschaft & Dienst',
  'ministries.title': 'Gruppen & Kreise',
  'ministries.lead':
    'Gemeinde lebt auch unter der Woche. Finden Sie einen Kreis zum Mitbeten, Wachsen und füreinander Dasein.',
  'ministries.openToAll': 'Offen für alle Gemeindemitglieder und Nachbarn.',
  'ministries.default1.name': 'Gottesdienst & Kirchenchor',
  'ministries.default1.schedule': 'Sonntags',
  'ministries.default1.desc': 'Gemeinsamer Gottesdienst, Chorgesang und Lobpreis.',
  'ministries.default2.name': 'Jugend & Junge Erwachsene',
  'ministries.default2.schedule': 'Samstags',
  'ministries.default2.desc': 'Bibelgespräch, Musik, Begleitung und gute Freundschaft.',
  'ministries.default3.name': 'Haus- & Gebetskreise',
  'ministries.default3.schedule': 'Werktags',
  'ministries.default3.desc': 'Gebetsgemeinschaft, Ermutigung im Alltag und Nachbarschaftshilfe.',
  'ministries.default4.name': 'Kindergottesdienst',
  'ministries.default4.schedule': 'Während des Gottesdienstes',
  'ministries.default4.desc': 'Liebevoll erzählte biblische Geschichten und Lieder für Kinder.',

  // Pray the Our Father (UI chrome only — prayer texts come from our-father.json)
  'ourFather.eyebrow': 'Mit der ganzen Welt beten',
  'ourFather.title': 'Das Vaterunser beten',
  'ourFather.liteTitle': 'DAS VATERUNSER BETEN',
  'ourFather.lead':
    'Das Gebet, das Jesus uns gelehrt hat — täglich gebetet von Christen in aller Welt. Beten Sie es mit {church} und tippen Sie auf Amen.',
  'ourFather.fallbackNote':
    'Für die Sprache in {country} liegt noch keine geprüfte Fassung vor; daher steht hier der englische Text.',
  'ourFather.toggleEnglish': 'Englisch unter jeder Zeile anzeigen',
  'ourFather.reviewNote': 'Dieser Text wartet noch auf die Prüfung durch Muttersprachler.',
  'ourFather.thanks': 'Amen. Danke für Ihr Mitbeten mit {church}.',
  'ourFather.amenBtn': 'Amen — ich habe mitgebetet',
  'ourFather.amenBtnLite': 'Amen - mitgebetet',
  'ourFather.globeLink': 'Mit der ganzen Welt beten →',
  'ourFather.globeLinkLite': 'Mit der ganzen Welt beten',
  'ourFather.prayed.zero': 'Beten Sie heute als Erste oder Erster über diese Gemeinde mit.',
  'ourFather.prayed.one': 'Einmal über diese Gemeinde gebetet.',
  'ourFather.prayed.other': '{n}-mal über diese Gemeinde gebetet.',

  // Prayer Candle Sanctuary
  'prayer.eyebrow': 'Kostenlose digitale Gebetswand',
  'prayer.title': 'Kostenlose Gebetskerze anzünden',
  'prayer.lead':
    'Jeder Mensch — ob in {city} oder unterwegs — kann hier kostenlos eine Gebetskerze entzünden. Unsere Gemeinde trägt diese Anliegen im Gebet.',
  'prayer.candleLitLabel.one': 'Kerze entzündet',
  'prayer.candleLitLabel.other': 'Kerzen entzündet',
  'prayer.emptyHint': 'Entzünden Sie heute die erste Gebetskerze für Ihre Familie oder Nachbarschaft.',
  'prayer.litInPrayer': 'hat im Gebet eine Kerze entzündet',
  'prayer.formEyebrow': 'Gebetsanliegen teilen',
  'prayer.formTitle': 'Kerze aufstellen',
  'prayer.litBanner': 'Ihre Gebetskerze brennt nun. Gottes Friede sei mit Ihnen.',
  'prayer.firstNameLabel': 'Vorname (optional)',
  'prayer.firstNamePlaceholder': 'z. B. Anna oder Anonym',
  'prayer.intentionLabel': 'Kurzes Gebetsanliegen (optional)',
  'prayer.intentionPlaceholder': 'z. B. Frieden, Heilung oder Dank für unsere Familie',
  'prayer.submitBtn': 'Kostenlose Gebetskerze anzünden',

  // Custom church blocks
  'customBlocks.eyebrow': 'Aus dem Gemeindeleben',
  'customBlocks.title': 'Projekte & Diakonie',
  'customBlocks.lead': 'Besondere Aufgaben, Hilfsangebote und Einblicke aus {church}.',
  'customBlocks.defaultBadge': 'Gemeindeprojekt',

  // Congregation photo gallery
  'gallery.eyebrow': 'Gemeinsames Leben',
  'gallery.title': 'Einblicke in unsere Gemeinde',
  'gallery.leadWithPhotos': 'Tippen Sie auf ein Foto für die volle Ansicht.',
  'gallery.leadEmpty':
    'Echte Bilder aus unserer Gemeinde — direkt vor Ort aufgenommen, ohne künstliche Symbolfotos.',
  'gallery.slot1.label': '01 · Kirchenraum & Chor',
  'gallery.slot1.title': 'Gottesdienst am Sonntag',
  'gallery.slot1.desc': 'Fügen Sie ein echtes Foto vom Kirchenraum, Chor oder Gottesdienst hinzu.',
  'gallery.slot2.label': '02 · Kirchenkaffee & Begegnung',
  'gallery.slot2.title': 'Gemeinschaft nach dem Gottesdienst',
  'gallery.slot2.desc': 'Familien, Ältere und Jugendliche im Gespräch vor der Kirche.',
  'gallery.slot3.label': '03 · Diakonie vor Ort',
  'gallery.slot3.title': 'Für Nachbarn da sein',
  'gallery.slot3.desc': 'Momente aus Nachbarschaftshilfe, Jugendtagen oder Gemeindeaktionen.',

  // Plan a Visit & Private Message to Pastor
  'visit.eyebrow': 'Sie sind willkommen',
  'visit.sectionTitle': 'Besuch ankündigen oder Seelsorge erreichen',
  'visit.sectionLead':
    'Geben Sie uns kurz Bescheid, damit wir Sie persönlich begrüßen können, oder senden Sie eine vertrauliche Nachricht.',
  'visit.guestsEyebrow': 'Gäste zum ersten Mal',
  'visit.title': 'Ersten Sonntagsbesuch planen',
  'visit.lead': 'Hinterlassen Sie Ihren Namen — wir freuen uns darauf, Sie willkommen zu heißen.',
  'visit.okBanner':
    'Vielen Dank! Ihre Nachricht ist angekommen und wir freuen uns auf Ihren Besuch.',
  'visit.nameLabel': 'Ihr Name',
  'visit.namePlaceholder': 'Vollständiger Name',
  'visit.phoneLabel': 'Telefon / WhatsApp (optional)',
  'visit.phonePlaceholder': '+49 ...',
  'visit.dateLabel': 'Welcher Sonntag?',
  'visit.datePlaceholder': 'z. B. Diesen Sonntag',
  'visit.guestsLabel': 'Anzahl Personen',
  'visit.notesLabel': 'Hinweise für uns (optional)',
  'visit.notesPlaceholder': 'z. B. Wir kommen mit 2 Kindern',
  'visit.submitBtn': 'Besuch ankündigen',

  'care.eyebrow': 'Seelsorge & Kasualien',
  'care.title': 'Vertrauliche Nachricht an das Pfarramt',
  'care.lead':
    'Wünschen Sie Fürbitte, Informationen zu Taufe oder Trauung, Trauerbegleitung oder einen Krankenbesuch? Diese Nachricht bleibt vertraulich.',
  'care.okBanner': 'Ihre vertrauliche Nachricht wurde an das Pfarramt übermittelt.',
  'care.namePlaceholder': 'Ihr Name',
  'care.topicLabel': 'Wie können wir helfen?',
  'care.topic1': 'Fürbitte & Seelsorgegespräch',
  'care.topic2': 'Kirchliche Trauung & Segnung',
  'care.topic3': 'Taufe / Kindersegnung',
  'care.topic4': 'Bestattung & Trauerbegleitung',
  'care.topic5': 'Krankenhaus- oder Hausbesuch',
  'care.topic6': 'Haussegnung / Dankgebet',
  'care.topic7': 'Mitarbeit / Neu in der Gemeinde',
  'care.messageLabel': 'Vertrauliche Nachricht oder Gebetsanliegen',
  'care.messagePlaceholder': 'Schreiben Sie Ihre vertrauliche Nachricht...',
  'care.submitBtn': 'Vertraulich absenden',

  // Testimonies & 5-Star Google Review
  'testimonies.eyebrow': 'Dank & Glaubenswege',
  'testimonies.title': 'Dankberichte aus der Gemeinde',
  'testimonies.empty':
    'Teilen Sie als Erste oder Erster einen kurzen Dank oder eine Ermutigung.',
  'testimonies.praiseBtn': 'Gott sei Dank',
  'testimonies.okBanner': 'Danke! Ihr Beitrag wurde mit der Gemeinde geteilt.',
  'testimonies.firstNameLabel': 'Vorname (optional)',
  'testimonies.firstNamePlaceholder': 'z. B. Maria',
  'testimonies.bodyLabel': 'Dank oder Ermutigung teilen',
  'testimonies.bodyPlaceholder': 'Wofür sind Sie in dieser Woche dankbar?...',
  'testimonies.submitBtn': 'Beitrag teilen',

  'review.eyebrow': 'Nachbarn den Weg weisen',
  'review.starsAria': '5 von 5 Sternen',
  'review.title': 'Gute Erfahrungen in {church}?',
  'review.lead':
    'Eine kurze Bewertung auf Google Maps hilft neuen Familien und Gästen in {city}, eine offene Gemeinde zu finden.',
  'review.leaveReviewBtn': 'Google-Bewertung schreiben →',
  'review.inviteFriendBtn': 'Freunde einladen',

  // Find Us, Giving & Stay Connected
  'findUs.eyebrow': 'Adresse & Kontakt',
  'findUs.title': 'So finden Sie uns',
  'findUs.openMapsBtn': 'In Google Maps öffnen',
  'findUs.saveContactBtn': 'Kontakt speichern',

  'giving.eyebrow': 'Gemeindearbeit unterstützen',
  'giving.title': 'Kollekte & Spenden ({method})',
  'giving.lead':
    'Spenden gehen direkt über den offiziellen Weg ({method}) an die Gemeinde — ohne Zwischenhändler und ohne Gebühren dieser Webseite.',
  'giving.paybillLabel': '{method} / Verbindung',
  'giving.accountLabel': 'Verwendungszweck / Konto',
  'giving.projectReached': '{pct}% erreicht',
  'giving.projectProgress': '{currency} {raised} von {currency} {goal} gesammelt',
  'giving.unableInPerson': 'Nicht persönlich vor Ort?',
  'giving.openLivestreamArrow': 'Übertragung öffnen →',

  'connect.eyebrow': 'Verbunden bleiben',
  'connect.title': 'Gemeindedaten speichern & teilen',
  'connect.lead':
    'Speichern Sie unsere Rufnummer, tragen Sie den Sonntag in Ihren Kalender ein oder laden Sie Nachbarn ein.',
  'connect.addSundayBtn': 'Sonntag im Kalender speichern',
  'connect.shareWhatsappBtn': 'Per WhatsApp teilen',
  'connect.watchOnline': 'Online mitfeiern',

  // Footer, Mobile Dock & Lightbox
  'draft.unclaimedNotice':
    'Unbestätigte Vorschau — Angaben werden vor der Freigabe von der Gemeinde geprüft.',
  'footer.tagline': '{location} · Werbefrei · Kostenlose Gemeinde-Webseite',
  'footer.monthlyNoticeboard': 'Mitteilungen',
  'footer.downloadHtml': 'HTML herunterladen',
  'dock.ariaLabel': 'Schnellzugriff',
  'dock.call': 'Anruf',
  'dock.findUs': 'Anfahrt',
  'dock.notices': 'Aktuell',
  'dock.prayer': 'Gebet',
  'dock.visit': 'Besuch',
  'lightbox.ariaLabel': 'Fotoansicht',
  'lightbox.closeAria': 'Foto schließen',

  // Old Nokia / Opera Mini Lite View
  'lite.servicesPending': 'Gottesdienstzeiten werden bald vom Pfarramt bestätigt.',
  'lite.noticesHeading': 'MITTEILUNGEN DES MONATS',
  'lite.viewAllNotices': 'Alle Mitteilungen',
  'lite.mobileMoneyDefault': 'Überweisung',
  'lite.projectLabel': 'PROJEKT:',
  'lite.givingHeading': 'SPENDEN ({method})',
  'lite.paybillLabel': 'Konto/Nr.:',
  'lite.accountLabel': 'Zweck:',
  'lite.watchHeading': 'ONLINE MITFEIERN',
  'lite.openLivestream': 'Livestream öffnen',
  'lite.candleHeading': 'KOSTENLOSE GEBETSKERZE ANZÜNDEN',
  'lite.candleLitBanner': 'Ihre Gebetskerze brennt. Friede sei mit Ihnen.',
  'lite.candlesBurning.one': '{n} Kerze brennt in {church}.',
  'lite.candlesBurning.other': '{n} Kerzen brennen in {church}.',
  'lite.firstNameLabel': 'Vorname (optional):',
  'lite.shortPrayerLabel': 'Kurzes Gebet (optional):',
  'lite.lightCandleBtn': 'Kerze anzünden',
  'lite.litACandle': 'zündete eine Kerze an',
  'lite.amenCount': 'Amen ({n})',
  'lite.seasonBanner': 'KIRCHENJAHR: {season}',
  'lite.metaStamp': 'Textansicht · {date}',
  'lite.thisWeek': 'DIESE WOCHE:',
  'lite.servicesHeading': 'GOTTESDIENSTE',
  'lite.findUsHeading': 'ADRESSE',
  'lite.callHeading': 'ANRUFEN',
  'lite.callBtn': 'Anrufen {phone}',
  'lite.imagesSkipped': 'Bilder zum Datensparen ausgeblendet.',
  'lite.fullView': 'Smartphone-Ansicht'
};

export const de: LocaleBundle = {
  code: 'de',
  endonym: 'Deutsch',
  englishName: 'German',
  dir: 'ltr',
  review: 'needs-review',
  messages: DE_MESSAGES
};

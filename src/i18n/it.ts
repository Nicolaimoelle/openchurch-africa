import type { Catalog, LocaleBundle } from './types';

/**
 * Italian (`it`) UI chrome catalog for churches and parishes across Italy & Italian-speaking communities.
 * Marked `'needs-review'` per the honesty rule until checked by a native speaker.
 * Prayer texts NEVER live here — they come strictly from `src/data/our-father.json`.
 */
export const IT_MESSAGES: Catalog = {
  // Shared labels & defaults
  'common.anonymous': 'Anonimo',
  'common.churchMember': 'Membro della comunità',
  'common.communityChurch': 'Chiesa locale',
  'common.christianFellowship': 'Comunità cristiana',
  'common.fellowship': 'Comunione',
  'common.welcomeHome': 'Benvenuti a casa',
  'common.updated': 'Aggiornato il {date}',
  'common.hymnsLessons': 'Canti e Letture',
  'common.oldNokiaLite': 'Versione leggera',
  'common.oldNokiaLiteView': 'Versione leggera (Nokia)',
  'common.a4Poster': 'Locandina A4',
  'common.printPoster': 'Stampa locandina A4',
  'common.pastorLogin': 'Accesso Pastore',
  'common.whatsapp': 'WhatsApp',
  'common.copy': 'Copia',
  'common.copied': 'Copiato',
  'common.amen': 'Amen',

  // Meta & SEO fallbacks
  'meta.descriptionFallback':
    'Benvenuti a {church} a {city}, {country}. Orari delle celebrazioni, avvisi mensili e candele di preghiera gratuite.',
  'share.whatsappInvite':
    'Unisciti a noi a {church} ({city})! Orari, avvisi e muro di preghiera: {url}',

  // Utility bar & countdown
  'utility.sundayLocation': 'Celebrazione domenicale · {city}, {country}',
  'countdown.today': 'Celebrazione oggi · Benvenuti!',
  'countdown.tomorrow': 'Prossima celebrazione: domani',
  'countdown.inDays.one': 'Prossima celebrazione tra {n} giorno',
  'countdown.inDays.other': 'Prossima celebrazione tra {n} giorni',

  // Liturgical seasons
  'season.easter.label': 'È Risorto · Tempo di Pasqua',
  'season.easter.sub': 'Celebriamo insieme la Risurrezione e la fraternità',
  'season.christmas.label': 'Tempo di Avvento e Natale',
  'season.christmas.sub': 'Celebriamo la nascita di Cristo — tutte le famiglie sono benvenute',
  'season.harvest.label': 'Tempo del Ringraziamento',
  'season.harvest.sub': 'Rendiamo grazie insieme per la fedeltà di Dio',
  'season.fasting.label': '21 giorni di Digiuno e Preghiera',
  'season.fasting.sub': 'Cerchiamo Dio insieme nella preghiera, nella Parola e nell’unità',
  'season.revival.label': 'Settimana comunitaria e dei Giovani',
  'season.revival.sub': 'Incontri serali speciali — invita un amico o un vicino',

  // Navigation & header
  'nav.ariaLabel': 'Navigazione della chiesa',
  'nav.services': 'Orari',
  'nav.noticeboard': 'Avvisi',
  'nav.ministries': 'Gruppi',
  'nav.ourFather': 'Padre Nostro',
  'nav.prayerCandles': 'Preghiere',
  'nav.findUs': 'Dove siamo',
  'nav.planVisit': 'Pianifica una visita',
  'nav.planVisitArrow': 'Pianifica una visita →',
  'brand.logoAlt': 'Logo di {church}',

  // Hero
  'hero.welcomeFallback':
    'Benvenuti a {church} a {city}. Che sia la tua prima visita o che tu stia cercando una famiglia spirituale, qui c’è posto per te.',
  'hero.planFirstVisit': 'Pianifica la tua prima visita',
  'hero.whatsappChurch': 'Scrivi su WhatsApp',
  'hero.callChurch': 'Chiama la chiesa',
  'hero.saveSunday': 'Salva domenica',
  'hero.primaryServiceFallback': 'Celebrazione domenicale · Ingresso libero',
  'hero.factGathering': 'Incontro principale',
  'hero.factNeighbourhood': 'Quartiere',
  'hero.factPrayerWall': 'Muro di preghiera',
  'hero.candlesBurning.one': '{n} candela accesa',
  'hero.candlesBurning.other': '{n} candele accese',

  // Pastor desk & Scripture of the Week
  'spotlight.pastorEyebrow': 'La parola del Pastore',
  'spotlight.thisWeekAt': 'Questa settimana a {church}',
  'spotlight.announcementFallback':
    'Ti aspettiamo questa domenica per la preghiera, l’ascolto della Parola e un incontro fraterno. Tutto il quartiere è il benvenuto.',
  'spotlight.audioFallbackTitle': 'Messaggio vocale settimanale',
  'spotlight.scriptureEyebrow': 'Parola della settimana',
  'spotlight.scriptureCanvasHeading': 'PAROLA DELLA SETTIMANA',
  'spotlight.downloadVerseCard': 'Scarica immagine del versetto',

  // Weekly services & calm first-visit steps
  'services.eyebrow': 'Pregare insieme',
  'services.title': 'Orari degli incontri settimanali',
  'services.lead':
    'Vieni così come sei. I nostri incontri sono gioiosi, radicati nella Scrittura e aperti a famiglie, studenti, anziani e nuovi ospiti.',
  'services.cardNote':
    'Le porte aprono 20 minuti prima. Famiglie, bambini e nuovi visitatori sono accolti con calore.',
  'services.fallbackTitle': 'Celebrazione domenicale',
  'services.fallbackTime': 'Orari aggiornati settimanalmente',
  'services.fallbackNote':
    'Chiama o scrivi su WhatsApp per confermare l’orario di questa domenica.',
  'services.step1Title': 'Vieni con semplicità',
  'services.step1Body': 'Nessun abbigliamento formale richiesto — vieni semplicemente con cuore aperto.',
  'services.step2Title': 'Accoglienza fraterna all’ingresso',
  'services.step2Body': 'Ti accoglieremo alla porta aiutando te e la tua famiglia a trovare posto.',
  'services.step3Title': 'Incontro dopo la celebrazione',
  'services.step3Body': 'Fermati qualche minuto dopo per salutare il Pastore e la comunità.',

  // Monthly Village Noticeboard & Sermons
  'notices.eyebrow': 'Bacheca comunitaria',
  'notices.sectionTitle': 'Avvisi del mese e meditazioni',
  'notices.sectionLead':
    'Rimani aggiornato sugli incontri mensili, prove del coro, iniziative solidali e note delle predicazioni — leggibili su ogni telefono.',
  'notices.upcomingEyebrow': 'Prossimi appuntamenti',
  'notices.panelTitle': 'Bacheca del mese',
  'notices.empty':
    'Nessun avviso pubblicato per ora. Il Pastore può condividere i nuovi appuntamenti direttamente dal telefono.',
  'notices.viewArchive': 'Vedi tutti gli avvisi →',
  'sermons.eyebrow': 'Messaggi domenicali',
  'sermons.panelTitle': 'Note delle meditazioni',
  'sermons.listenWatch': 'Ascolta / Guarda la registrazione →',
  'sermons.empty':
    'Riflessioni e riferimenti biblici appariranno qui non appena condivisi.',

  // Ministries & Fellowships
  'ministries.eyebrow': 'Comunità e Servizio',
  'ministries.title': 'Gruppi e Attività',
  'ministries.lead':
    'La chiesa è una famiglia durante tutta la settimana. Partecipa a un gruppo per crescere nella fede e servire il prossimo.',
  'ministries.openToAll': 'Aperto a tutti i membri e ai vicini di casa.',
  'ministries.default1.name': 'Celebrazione e Coro',
  'ministries.default1.schedule': 'Domenica',
  'ministries.default1.desc': 'Preghiera comunitaria, servizio del coro e lode.',
  'ministries.default2.name': 'Giovani',
  'ministries.default2.schedule': 'Sabato',
  'ministries.default2.desc': 'Lettura della Parola, musica, accompagnamento e amicizia.',
  'ministries.default3.name': 'Gruppi di Preghiera e Famiglie',
  'ministries.default3.schedule': 'Infrasettimanale',
  'ministries.default3.desc': 'Incontri di preghiera, sostegno alle famiglie e vicinanza.',
  'ministries.default4.name': 'Bambini e Catechismo',
  'ministries.default4.schedule': 'Durante l’incontro',
  'ministries.default4.desc': 'Racconti biblici e canti in un ambiente sereno e accogliente.',

  // Pray the Our Father (UI chrome only — prayer texts come from our-father.json)
  'ourFather.eyebrow': 'Prega con il mondo intero',
  'ourFather.title': 'Prega il Padre Nostro',
  'ourFather.liteTitle': 'PREGA IL PADRE NOSTRO',
  'ourFather.lead':
    'La preghiera insegnata da Gesù, recitata ogni giorno dai cristiani di ogni nazione. Pregala con {church} e poi tocca Amen.',
  'ourFather.fallbackNote':
    'Non abbiamo ancora una versione verificata nella lingua di {country}; ecco il testo in inglese.',
  'ourFather.toggleEnglish': 'Mostra l’inglese sotto ogni riga',
  'ourFather.reviewNote': 'Questo testo è in attesa di revisione da parte di un madrelingua.',
  'ourFather.thanks': 'Amen. Grazie per aver pregato con {church}.',
  'ourFather.amenBtn': 'Amen — ho pregato',
  'ourFather.amenBtnLite': 'Amen - ho pregato',
  'ourFather.globeLink': 'Prega con il mondo intero →',
  'ourFather.globeLinkLite': 'Prega con il mondo intero',
  'ourFather.prayed.zero': 'Sii il primo a pregare oggi attraverso questa chiesa.',
  'ourFather.prayed.one': 'Pregato una volta attraverso questa chiesa.',
  'ourFather.prayed.other': 'Pregato {n} volte attraverso questa chiesa.',

  // Prayer Candle Sanctuary
  'prayer.eyebrow': 'Muro digitale di preghiera gratuito',
  'prayer.title': 'Accendi una candela di preghiera gratuita',
  'prayer.lead':
    'Chiunque — a {city} o lontano da casa — può accendere qui gratuitamente una candela di preghiera. La nostra comunità prega insieme per queste intenzioni.',
  'prayer.candleLitLabel.one': 'Candela accesa',
  'prayer.candleLitLabel.other': 'Candele accese',
  'prayer.emptyHint': 'Accendi per primo una candela di preghiera per la tua famiglia oggi.',
  'prayer.litInPrayer': 'ha acceso una candela in preghiera',
  'prayer.formEyebrow': 'Condividi un’intenzione',
  'prayer.formTitle': 'Aggiungi la tua candela',
  'prayer.litBanner': 'La tua candela è accesa. La pace di Dio sia con te.',
  'prayer.firstNameLabel': 'Nome (facoltativo)',
  'prayer.firstNamePlaceholder': 'es. Lucia o Anonimo',
  'prayer.intentionLabel': 'Breve intenzione di preghiera (facoltativo)',
  'prayer.intentionPlaceholder': 'es. Pace, guarigione o ringraziamento per la famiglia',
  'prayer.submitBtn': 'Accendi una candela gratuita',

  // Custom church blocks
  'customBlocks.eyebrow': 'Iniziative della chiesa',
  'customBlocks.title': 'Vita comunitaria e carità',
  'customBlocks.lead': 'Iniziative, opere di carità e aggiornamenti condivisi da {church}.',
  'customBlocks.defaultBadge': 'Iniziativa',

  // Congregation photo gallery
  'gallery.eyebrow': 'Vita insieme',
  'gallery.title': 'Momenti della nostra comunità',
  'gallery.leadWithPhotos': 'Tocca una foto per ingrandirla.',
  'gallery.leadEmpty':
    'Foto autentiche della nostra comunità — caricate direttamente dalla chiesa senza immagini generiche.',
  'gallery.slot1.label': '01 · Aula e Coro',
  'gallery.slot1.title': 'L’incontro della domenica',
  'gallery.slot1.desc': 'Aggiungi una foto reale della chiesa, del coro o dell’assemblea.',
  'gallery.slot2.label': '02 · Fraternità',
  'gallery.slot2.title': 'Insieme dopo l’incontro',
  'gallery.slot2.desc': 'Famiglie, anziani e giovani che si salutano sul sagrato.',
  'gallery.slot3.label': '03 · Servizio nel quartiere',
  'gallery.slot3.title': 'Accanto ai nostri vicini',
  'gallery.slot3.desc': 'Momenti di solidarietà, giornate dei giovani o incontri nel quartiere.',

  // Plan a Visit & Private Message to Pastor
  'visit.eyebrow': 'Sei il benvenuto',
  'visit.sectionTitle': 'Pianifica una visita o scrivi al Pastore',
  'visit.sectionLead':
    'Avvisaci della tua visita per accoglierti personalmente all’ingresso, oppure invia un messaggio riservato.',
  'visit.guestsEyebrow': 'Nuovi ospiti',
  'visit.title': 'Pianifica la tua prima domenica',
  'visit.lead': 'Lascia il tuo nome per preparare un’accoglienza calorosa per te e la tua famiglia.',
  'visit.okBanner':
    'Grazie! Il Pastore ha ricevuto la tua nota e sarà felice di accoglierti.',
  'visit.nameLabel': 'Il tuo nome',
  'visit.namePlaceholder': 'Nome e cognome',
  'visit.phoneLabel': 'Telefono / WhatsApp (facoltativo)',
  'visit.phonePlaceholder': '+39 ...',
  'visit.dateLabel': 'Quale domenica?',
  'visit.datePlaceholder': 'es. Questa domenica',
  'visit.guestsLabel': 'Numero di persone',
  'visit.notesLabel': 'Qualcosa da segnalarci? (facoltativo)',
  'visit.notesPlaceholder': 'es. Veniamo con 2 bambini',
  'visit.submitBtn': 'Conferma la visita',

  'care.eyebrow': 'Cura pastorale e Sacramenti',
  'care.title': 'Messaggio riservato al Pastore',
  'care.lead':
    'Hai bisogno di preghiera personale, informazioni su matrimonio o battesimo, conforto nel lutto o una visita? Solo il Pastore legge questo messaggio.',
  'care.okBanner': 'Il tuo messaggio riservato è stato consegnato al Pastore.',
  'care.namePlaceholder': 'Il tuo nome',
  'care.topicLabel': 'Come possiamo aiutarti?',
  'care.topic1': 'Preghiera e Colloquio riservato',
  'care.topic2': 'Matrimonio e Benedizione',
  'care.topic3': 'Battesimo / Presentazione dei bambini',
  'care.topic4': 'Esequie e Conforto nel lutto',
  'care.topic5': 'Visita in ospedale o a casa',
  'care.topic6': 'Benedizione della casa / Ringraziamento',
  'care.topic7': 'Partecipare a un gruppo / Nuovo membro',
  'care.messageLabel': 'Messaggio riservato o richiesta di preghiera',
  'care.messagePlaceholder': 'Scrivi il tuo messaggio riservato...',
  'care.submitBtn': 'Invia messaggio riservato',

  // Testimonies & 5-Star Google Review
  'testimonies.eyebrow': 'Storie di fede',
  'testimonies.title': 'Ringraziamenti e Testimonianze',
  'testimonies.empty':
    'Condividi per primo un breve pensiero di gratitudine o una preghiera esaudita.',
  'testimonies.praiseBtn': 'Gloria a Dio',
  'testimonies.okBanner': 'Grazie! La tua testimonianza è stata condivisa con la comunità.',
  'testimonies.firstNameLabel': 'Nome (facoltativo)',
  'testimonies.firstNamePlaceholder': 'es. Maria',
  'testimonies.bodyLabel': 'Condividi un ringraziamento',
  'testimonies.bodyPlaceholder': 'Racconta per cosa sei grato questa settimana...',
  'testimonies.submitBtn': 'Condividi testimonianza',

  'review.eyebrow': 'Aiuta i vicini a trovarci',
  'review.starsAria': '5 stelle su 5',
  'review.title': 'Ti sei trovato bene a {church}?',
  'review.lead':
    'Una breve recensione su Google Maps aiuta nuove famiglie, studenti e visitatori a {city} a scoprire una comunità accogliente.',
  'review.leaveReviewBtn': 'Lascia una recensione su Google →',
  'review.inviteFriendBtn': 'Invita un amico',

  // Find Us, Giving & Stay Connected
  'findUs.eyebrow': 'Posizione e Contatti',
  'findUs.title': 'Come trovarci',
  'findUs.openMapsBtn': 'Apri in Google Maps',
  'findUs.saveContactBtn': 'Salva contatto',

  'giving.eyebrow': 'Sostenere la comunità',
  'giving.title': 'Offerte e Sostegno ({method})',
  'giving.lead':
    'Dona direttamente alla chiesa tramite il canale ufficiale ({method}). Nessun intermediario e nessuna commissione da questo sito.',
  'giving.paybillLabel': 'Coordinate {method}',
  'giving.accountLabel': 'Conto / Causale',
  'giving.projectReached': '{pct}% raggiunto',
  'giving.projectProgress': '{currency} {raised} raccolti su {currency} {goal}',
  'giving.unableInPerson': 'Non puoi partecipare di persona?',
  'giving.openLivestreamArrow': 'Apri la diretta →',

  'connect.eyebrow': 'Resta in contatto',
  'connect.title': 'Condividi e salva i riferimenti',
  'connect.lead':
    'Salva il nostro numero in rubrica, aggiungi la domenica al calendario o invita un vicino su WhatsApp.',
  'connect.addSundayBtn': 'Aggiungi al calendario',
  'connect.shareWhatsappBtn': 'Condividi su WhatsApp',
  'connect.watchOnline': 'Segui online',

  // Footer, Mobile Dock & Lightbox
  'draft.unclaimedNotice':
    'Anteprima non ancora confermata — dettagli verificati dalla chiesa prima della pubblicazione.',
  'footer.tagline': '{location} · Senza pubblicità · Sito gratuito per la chiesa',
  'footer.monthlyNoticeboard': 'Bacheca mensile',
  'footer.downloadHtml': 'Scarica HTML',
  'dock.ariaLabel': 'Azioni rapide',
  'dock.call': 'Chiama',
  'dock.findUs': 'Mappa',
  'dock.notices': 'Avvisi',
  'dock.prayer': 'Preghiera',
  'dock.visit': 'Visita',
  'lightbox.ariaLabel': 'Anteprima foto',
  'lightbox.closeAria': 'Chiudi foto',

  // Old Nokia / Opera Mini Lite View
  'lite.servicesPending': 'Gli orari saranno confermati a breve.',
  'lite.noticesHeading': 'BACHECA DEL MESE',
  'lite.viewAllNotices': 'Tutti gli avvisi',
  'lite.mobileMoneyDefault': 'Offerta',
  'lite.projectLabel': 'PROGETTO:',
  'lite.givingHeading': 'OFFERTE ({method})',
  'lite.paybillLabel': 'Numero/IBAN:',
  'lite.accountLabel': 'Causale:',
  'lite.watchHeading': 'SEGUI ONLINE',
  'lite.openLivestream': 'Apri la diretta',
  'lite.candleHeading': 'ACCENDI UNA CANDELA GRATUITA',
  'lite.candleLitBanner': 'Candela accesa. La pace sia con te.',
  'lite.candlesBurning.one': '{n} candela accesa a {church}.',
  'lite.candlesBurning.other': '{n} candele accese a {church}.',
  'lite.firstNameLabel': 'Nome (facoltativo):',
  'lite.shortPrayerLabel': 'Breve preghiera (facoltativo):',
  'lite.lightCandleBtn': 'Accendi candela',
  'lite.litACandle': 'ha acceso una candela',
  'lite.amenCount': 'Amen ({n})',
  'lite.seasonBanner': 'TEMPO: {season}',
  'lite.metaStamp': 'Leggera · {date}',
  'lite.thisWeek': 'QUESTA SETTIMANA:',
  'lite.servicesHeading': 'ORARI',
  'lite.findUsHeading': 'DOVE SIAMO',
  'lite.callHeading': 'CHIAMA LA CHIESA',
  'lite.callBtn': 'Chiama {phone}',
  'lite.imagesSkipped': 'Immagini omesse per risparmiare dati.',
  'lite.fullView': 'Vista smartphone'
};

export const it: LocaleBundle = {
  code: 'it',
  endonym: 'Italiano',
  englishName: 'Italian',
  dir: 'ltr',
  review: 'needs-review',
  messages: IT_MESSAGES
};

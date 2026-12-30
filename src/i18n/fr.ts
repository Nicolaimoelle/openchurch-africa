import type { Catalog, LocaleBundle } from './types';

/**
 * French (`fr`) UI chrome catalog for DR Congo, Francophone Africa, Haiti & French-speaking churches.
 * Marked `'needs-review'` per the honesty rule until checked by a native speaker.
 * Prayer texts NEVER live here — they come strictly from `src/data/our-father.json`.
 */
export const FR_MESSAGES: Catalog = {
  // Shared labels & defaults
  'common.anonymous': 'Anonyme',
  'common.churchMember': 'Membre de l’église',
  'common.communityChurch': 'Église communautaire',
  'common.christianFellowship': 'Assemblée chrétienne',
  'common.fellowship': 'Fraternité',
  'common.welcomeHome': 'Bienvenue chez vous',
  'common.updated': 'Mis à jour le {date}',
  'common.hymnsLessons': 'Cantiques & Leçons',
  'common.oldNokiaLite': 'Version Nokia',
  'common.oldNokiaLiteView': 'Version légère Nokia',
  'common.a4Poster': 'Affiche A4',
  'common.printPoster': 'Imprimer l’affiche A4',
  'common.pastorLogin': 'Accès Pasteur',
  'common.whatsapp': 'WhatsApp',
  'common.copy': 'Copier',
  'common.copied': 'Copié',
  'common.amen': 'Amen',

  // Meta & SEO fallbacks
  'meta.descriptionFallback':
    'Bienvenue à {church} à {city}, {country}. Horaires des cultes, annonces et cierges de prière gratuits.',
  'share.whatsappInvite':
    'Rejoignez-nous à {church} ({city}) ! Horaires des cultes, annonces et mur de prière : {url}',

  // Utility bar & countdown
  'utility.sundayLocation': 'Culte du dimanche · {city}, {country}',
  'countdown.today': 'Culte aujourd’hui · Bienvenue !',
  'countdown.tomorrow': 'Prochain culte : demain',
  'countdown.inDays.one': 'Prochain culte dans {n} jour',
  'countdown.inDays.other': 'Prochain culte dans {n} jours',

  // Liturgical seasons
  'season.easter.label': 'Il est ressuscité · Temps de Pâques',
  'season.easter.sub': 'Célébrons ensemble la Résurrection et la communion fraternelle',
  'season.christmas.label': 'Temps de l’Avent & Noël',
  'season.christmas.sub': 'Célébrons la naissance du Christ — toutes les familles bienvenues',
  'season.harvest.label': 'Saison des Récoltes & Action de grâce',
  'season.harvest.sub': 'Rendons grâce ensemble pour la fidélité de Dieu',
  'season.fasting.label': '21 jours de Jeûne & Prière',
  'season.fasting.sub': 'Cherchons Dieu ensemble dans la prière et l’unité',
  'season.revival.label': 'Semaine de Réveil & Jeunesse',
  'season.revival.sub': 'Cultes du soir spéciaux — invitez un ami ou un voisin',

  // Navigation & header
  'nav.ariaLabel': 'Navigation de l’église',
  'nav.services': 'Cultes',
  'nav.noticeboard': 'Annonces',
  'nav.ministries': 'Ministères',
  'nav.ourFather': 'Notre Père',
  'nav.prayerCandles': 'Prières',
  'nav.findUs': 'Accès',
  'nav.planVisit': 'Planifier une visite',
  'nav.planVisitArrow': 'Planifier une visite →',
  'brand.logoAlt': 'Logo de {church}',

  // Hero
  'hero.welcomeFallback':
    'Bienvenue à {church} à {city}. Que vous veniez pour la première fois ou cherchiez une famille spirituelle, votre place est ici.',
  'hero.planFirstVisit': 'Planifier votre visite',
  'hero.whatsappChurch': 'Écrire sur WhatsApp',
  'hero.callChurch': 'Appeler l’église',
  'hero.saveSunday': 'Ajouter au calendrier',
  'hero.primaryServiceFallback': 'Culte du dimanche · Entrée libre',
  'hero.factGathering': 'Culte principal',
  'hero.factNeighbourhood': 'Quartier',
  'hero.factPrayerWall': 'Mur de prière',
  'hero.candlesBurning.one': '{n} cierge allumé',
  'hero.candlesBurning.other': '{n} cierges allumés',

  // Pastor desk & Scripture of the Week
  'spotlight.pastorEyebrow': 'Le mot du Pasteur',
  'spotlight.thisWeekAt': 'Cette semaine à {church}',
  'spotlight.announcementFallback':
    'Rejoignez-nous ce dimanche pour la louange, la Parole et la fraternité. Tout le quartier est le bienvenu.',
  'spotlight.audioFallbackTitle': 'Message vocal hebdomadaire du Pasteur',
  'spotlight.scriptureEyebrow': 'Parole de la semaine',
  'spotlight.scriptureCanvasHeading': 'PAROLE DE LA SEMAINE',
  'spotlight.downloadVerseCard': 'Télécharger la carte verset (WhatsApp)',

  // Weekly services & calm first-visit steps
  'services.eyebrow': 'Adorer ensemble',
  'services.title': 'Horaires des cultes',
  'services.lead':
    'Venez tel que vous êtes. Nos cultes sont joyeux, enracinés dans la Parole et ouverts aux familles, jeunes, aînés et visiteurs.',
  'services.cardNote':
    'Ouverture 20 minutes avant. Les familles, enfants et nouveaux visiteurs sont accueillis avec joie.',
  'services.fallbackTitle': 'Culte du dimanche',
  'services.fallbackTime': 'Horaires mis à jour par le Pasteur',
  'services.fallbackNote':
    'Appelez ou écrivez sur WhatsApp pour confirmer l’heure du culte de ce dimanche.',
  'services.step1Title': 'Venez simplement',
  'services.step1Body': 'Aucune tenue imposée — venez simplement le cœur ouvert.',
  'services.step2Title': 'Accueil fraternel',
  'services.step2Body': 'Notre équipe vous accueille à l’entrée et aide votre famille à s’installer.',
  'services.step3Title': 'Communion après le culte',
  'services.step3Body': 'Restez quelques minutes après le culte pour saluer le Pasteur et les voisins.',

  // Monthly Village Noticeboard & Sermons
  'notices.eyebrow': 'Vie paroissiale',
  'notices.sectionTitle': 'Annonces du mois & Prédications',
  'notices.sectionLead':
    'Suivez les rencontres communautaires, répétitions de chorale, actions solidaires et notes de prédication.',
  'notices.upcomingEyebrow': 'À venir',
  'notices.panelTitle': 'Tableau d’annonces du mois',
  'notices.empty':
    'Aucune annonce publiée pour le moment. Le Pasteur peut ajouter les événements depuis son téléphone.',
  'notices.viewArchive': 'Voir toutes les annonces →',
  'sermons.eyebrow': 'Messages du dimanche',
  'sermons.panelTitle': 'Notes de prédication',
  'sermons.listenWatch': 'Écouter / Regarder →',
  'sermons.empty':
    'Les résumés de prédication et références bibliques apparaîtront ici.',

  // Ministries & Fellowships
  'ministries.eyebrow': 'Grandir & Servir',
  'ministries.title': 'Ministères & Groupes',
  'ministries.lead':
    'L’église est une famille toute la semaine. Rejoignez un groupe pour grandir dans la foi et servir notre quartier.',
  'ministries.openToAll': 'Ouvert à tous les membres et voisins.',
  'ministries.default1.name': 'Louange & Chorale',
  'ministries.default1.schedule': 'Dimanches',
  'ministries.default1.desc': 'Louange communautaire, chorale et chants d’action de grâce.',
  'ministries.default2.name': 'Jeunesse & Étudiants',
  'ministries.default2.schedule': 'Samedis',
  'ministries.default2.desc': 'Étude biblique, accompagnement, musique et amitié chrétienne.',
  'ministries.default3.name': 'Groupes Femmes & Hommes',
  'ministries.default3.schedule': 'En semaine',
  'ministries.default3.desc': 'Cercles de prière, soutien familial et entraide de quartier.',
  'ministries.default4.name': 'Enfants & École du dimanche',
  'ministries.default4.schedule': 'Pendant le culte',
  'ministries.default4.desc': 'Récits bibliques et chants adaptés aux enfants en toute sécurité.',

  // Pray the Our Father (UI chrome only — prayer texts come from our-father.json)
  'ourFather.eyebrow': 'Prier avec le monde entier',
  'ourFather.title': 'Prier le Notre Père',
  'ourFather.liteTitle': 'PRIER LE NOTRE PÈRE',
  'ourFather.lead':
    'La prière enseignée par Jésus, priée chaque jour dans toutes les nations. Priez-la avec {church} puis appuyez sur Amen.',
  'ourFather.fallbackNote':
    'Nous n’avons pas encore de texte vérifié pour {country} ; voici la prière en anglais.',
  'ourFather.toggleEnglish': 'Afficher l’anglais sous chaque ligne',
  'ourFather.reviewNote': 'En attente de relecture native.',
  'ourFather.thanks': 'Amen. Merci d’avoir prié avec {church}.',
  'ourFather.amenBtn': 'Amen — j’ai prié',
  'ourFather.amenBtnLite': 'Amen - j’ai prié',
  'ourFather.globeLink': 'Prier avec le monde entier →',
  'ourFather.globeLinkLite': 'Prier avec le monde',
  'ourFather.prayed.zero': 'Soyez le premier à la prier ici aujourd’hui.',
  'ourFather.prayed.one': 'Priée une fois dans cette église.',
  'ourFather.prayed.other': 'Priée {n} fois dans cette église.',

  // Prayer Candle Sanctuary
  'prayer.eyebrow': 'Mur de prière gratuit',
  'prayer.title': 'Allumer un cierge de prière',
  'prayer.lead':
    'Chacun — à {city} ou loin de chez soi — peut allumer gratuitement un cierge ici. Notre communauté porte ces intentions dans la prière.',
  'prayer.candleLitLabel.one': 'Cierge allumé',
  'prayer.candleLitLabel.other': 'Cierges allumés',
  'prayer.emptyHint': 'Soyez le premier à allumer un cierge pour votre famille aujourd’hui.',
  'prayer.litInPrayer': 'a allumé un cierge en prière',
  'prayer.formEyebrow': 'Confier une intention',
  'prayer.formTitle': 'Ajouter votre cierge',
  'prayer.litBanner': 'Votre cierge de prière est allumé. Que la paix de Dieu vous accompagne.',
  'prayer.firstNameLabel': 'Prénom (facultatif)',
  'prayer.firstNamePlaceholder': 'ex. Grâce ou Anonyme',
  'prayer.intentionLabel': 'Courte intention de prière (facultatif)',
  'prayer.intentionPlaceholder': 'ex. Paix, guérison ou action de grâce pour notre famille',
  'prayer.submitBtn': 'Allumer un cierge gratuit',

  // Custom church blocks
  'customBlocks.eyebrow': 'Initiatives de l’église',
  'customBlocks.title': 'Vie & Projets communautaires',
  'customBlocks.lead': 'Programmes spéciaux et initiatives partagés par {church}.',
  'customBlocks.defaultBadge': 'Vie d’église',

  // Congregation photo gallery
  'gallery.eyebrow': 'Vie fraternelle',
  'gallery.title': 'Moments de notre communauté',
  'gallery.leadWithPhotos': 'Touchez une photo pour l’agrandir.',
  'gallery.leadEmpty':
    'Photos réelles de notre assemblée — partagées directement par le Pasteur, sans images génériques.',
  'gallery.slot1.label': '01 · Sanctuaire & Chorale',
  'gallery.slot1.title': 'Louange du dimanche',
  'gallery.slot1.desc': 'Photo réelle du sanctuaire, de la chorale ou de l’assemblée en prière.',
  'gallery.slot2.label': '02 · Fraternité',
  'gallery.slot2.title': 'Après le culte',
  'gallery.slot2.desc': 'Familles, aînés et jeunes se saluant sur le parvis de l’église.',
  'gallery.slot3.label': '03 · Solidarité',
  'gallery.slot3.title': 'Au service des voisins',
  'gallery.slot3.desc': 'Moments d’entraide, rencontres de jeunesse et visites dans le quartier.',

  // Plan a Visit & Private Message to Pastor
  'visit.eyebrow': 'Vous êtes bienvenus',
  'visit.sectionTitle': 'Planifier une visite ou écrire au Pasteur',
  'visit.sectionLead':
    'Prévenez-nous de votre venue pour un accueil personnalisé, ou envoyez un message confidentiel au Pasteur.',
  'visit.guestsEyebrow': 'Nouveaux visiteurs',
  'visit.title': 'Planifier votre premier dimanche',
  'visit.lead': 'Laissez votre nom et nous réserverons un accueil chaleureux à votre famille.',
  'visit.okBanner':
    'Merci ! Le Pasteur a bien reçu votre message et se réjouit de vous accueillir.',
  'visit.nameLabel': 'Votre nom',
  'visit.namePlaceholder': 'Nom complet',
  'visit.phoneLabel': 'Téléphone / WhatsApp (facultatif)',
  'visit.phonePlaceholder': '+243 / +225 ...',
  'visit.dateLabel': 'Quel dimanche ?',
  'visit.datePlaceholder': 'ex. Ce dimanche',
  'visit.guestsLabel': 'Personnes',
  'visit.notesLabel': 'Un détail à préciser ? (facultatif)',
  'visit.notesPlaceholder': 'ex. Nous venons avec 2 enfants',
  'visit.submitBtn': 'Confirmer ma visite',

  'care.eyebrow': 'Accompagnement pastoral',
  'care.title': 'Message privé au Pasteur',
  'care.lead':
    'Besoin de prière confidentielle, d’un baptême, d’un mariage, d’un soutien de deuil ou d’une visite à l’hôpital ? Seul le Pasteur lit ce message.',
  'care.okBanner': 'Votre message privé a été transmis au Pasteur.',
  'care.namePlaceholder': 'Votre nom',
  'care.topicLabel': 'Comment le Pasteur peut-il aider ?',
  'care.topic1': 'Prière & écoute confidentielle',
  'care.topic2': 'Mariage & bénédiction nuptiale',
  'care.topic3': 'Baptême / Présentation d’enfant',
  'care.topic4': 'Obsèques & soutien aux familles',
  'care.topic5': 'Visite à l’hôpital ou à domicile',
  'care.topic6': 'Action de grâce / Bénédiction',
  'care.topic7': 'Rejoindre un ministère / Membre',
  'care.messageLabel': 'Message privé ou sujet de prière',
  'care.messagePlaceholder': 'Écrivez votre message confidentiel au Pasteur...',
  'care.submitBtn': 'Envoyer en privé',

  // Testimonies & 5-Star Google Review
  'testimonies.eyebrow': 'Témoignages de foi',
  'testimonies.title': 'Actions de grâce & Témoignages',
  'testimonies.empty':
    'Soyez le premier à partager un témoignage ou une prière exaucée.',
  'testimonies.praiseBtn': 'Gloire à Dieu',
  'testimonies.okBanner': 'Gloire à Dieu ! Votre témoignage a été partagé avec l’assemblée.',
  'testimonies.firstNameLabel': 'Votre prénom (facultatif)',
  'testimonies.firstNamePlaceholder': 'ex. Marie',
  'testimonies.bodyLabel': 'Partager une action de grâce',
  'testimonies.bodyPlaceholder': 'Partagez un sujet de reconnaissance cette semaine...',
  'testimonies.submitBtn': 'Partager le témoignage',

  'review.eyebrow': 'Aider nos voisins à nous trouver',
  'review.starsAria': '5 étoiles sur 5',
  'review.title': 'Béni par {church} ?',
  'review.lead':
    'Un avis 5 étoiles sur Google Maps aide les nouvelles familles, étudiants et voyageurs à {city} à découvrir une église accueillante.',
  'review.leaveReviewBtn': 'Laisser un avis Google →',
  'review.inviteFriendBtn': 'Inviter un proche',

  // Find Us, Giving & Stay Connected
  'findUs.eyebrow': 'Adresse & Contact',
  'findUs.title': 'Comment nous trouver',
  'findUs.openMapsBtn': 'Ouvrir Google Maps',
  'findUs.saveContactBtn': 'Enregistrer le contact',

  'giving.eyebrow': 'Soutenir l’œuvre',
  'giving.title': 'Offrandes & Dons ({method})',
  'giving.lead':
    'Donnez directement à l’église via {method}. Aucun intermédiaire, zéro frais prélevé par ce site.',
  'giving.paybillLabel': 'Numéro / Compte {method}',
  'giving.accountLabel': 'Référence / Motif',
  'giving.projectReached': '{pct}% atteint',
  'giving.projectProgress': '{currency} {raised} collectés sur {currency} {goal}',
  'giving.unableInPerson': 'Impossible de venir sur place ?',
  'giving.openLivestreamArrow': 'Suivre le culte en direct →',

  'connect.eyebrow': 'Rester en lien',
  'connect.title': 'Enregistrer & Partager',
  'connect.lead':
    'Enregistrez notre contact, ajoutez le culte à votre agenda ou invitez un voisin sur WhatsApp.',
  'connect.addSundayBtn': 'Ajouter au calendrier',
  'connect.shareWhatsappBtn': 'Partager sur WhatsApp',
  'connect.watchOnline': 'Suivre en ligne',

  // Footer, Mobile Dock & Lightbox
  'draft.unclaimedNotice':
    'Aperçu non réclamé — informations confirmées par l’église avant publication.',
  'footer.tagline': '{location} · Sans publicité · Site d’église gratuit',
  'footer.monthlyNoticeboard': 'Annonces du mois',
  'footer.downloadHtml': 'Télécharger HTML',
  'dock.ariaLabel': 'Actions rapides',
  'dock.call': 'Appeler',
  'dock.findUs': 'Accès',
  'dock.notices': 'Annonces',
  'dock.prayer': 'Prière',
  'dock.visit': 'Visite',
  'lightbox.ariaLabel': 'Aperçu photo',
  'lightbox.closeAria': 'Fermer la photo',

  // Old Nokia / Opera Mini Lite View
  'lite.servicesPending': 'Horaires bientôt confirmés par le pasteur.',
  'lite.noticesHeading': 'ANNONCES DU MOIS',
  'lite.viewAllNotices': 'Toutes les annonces',
  'lite.mobileMoneyDefault': 'Mobile Money',
  'lite.projectLabel': 'PROJET :',
  'lite.givingHeading': 'OFFRANDES ({method})',
  'lite.paybillLabel': 'N° :',
  'lite.accountLabel': 'Réf. :',
  'lite.watchHeading': 'CULTE EN LIGNE',
  'lite.openLivestream': 'Ouvrir le direct',
  'lite.candleHeading': 'ALLUMER UN CIERGE GRATUIT',
  'lite.candleLitBanner': 'Cierge allumé. La paix soit avec vous.',
  'lite.candlesBurning.one': '{n} cierge allumé à {church}.',
  'lite.candlesBurning.other': '{n} cierges allumés à {church}.',
  'lite.firstNameLabel': 'Prénom (facultatif) :',
  'lite.shortPrayerLabel': 'Prière (facultatif) :',
  'lite.lightCandleBtn': 'Allumer un cierge',
  'lite.litACandle': 'a allumé un cierge',
  'lite.amenCount': 'Amen ({n})',
  'lite.seasonBanner': 'TEMPS : {season}',
  'lite.metaStamp': 'Léger · Maj {date}',
  'lite.thisWeek': 'CETTE SEMAINE :',
  'lite.servicesHeading': 'CULTES',
  'lite.findUsHeading': 'ACCÈS',
  'lite.callHeading': 'APPELER',
  'lite.callBtn': 'Appeler {phone}',
  'lite.imagesSkipped': 'Images omises pour économiser les données.',
  'lite.fullView': 'Vue smartphone'
};

export const fr: LocaleBundle = {
  code: 'fr',
  endonym: 'Français',
  englishName: 'French',
  dir: 'ltr',
  review: 'needs-review',
  messages: FR_MESSAGES
};

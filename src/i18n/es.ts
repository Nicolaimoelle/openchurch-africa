import type { Catalog, LocaleBundle } from './types';

/**
 * Spanish (`es`) UI chrome catalog for Mexico, Colombia, Central & South America, and Hispanophone churches.
 * Marked `'needs-review'` per the honesty rule until checked by a native speaker.
 * Prayer texts NEVER live here — they come strictly from `src/data/our-father.json`.
 */
export const ES_MESSAGES: Catalog = {
  // Shared labels & defaults
  'common.anonymous': 'Anónimo',
  'common.churchMember': 'Miembro de la iglesia',
  'common.communityChurch': 'Iglesia Comunitaria',
  'common.christianFellowship': 'Comunidad Cristiana',
  'common.fellowship': 'Fraternidad',
  'common.welcomeHome': 'Bienvenidos a casa',
  'common.updated': 'Actualizado el {date}',
  'common.hymnsLessons': 'Himnos y Lecciones',
  'common.oldNokiaLite': 'Versión Nokia',
  'common.oldNokiaLiteView': 'Versión ligera Nokia',
  'common.a4Poster': 'Cartel A4',
  'common.printPoster': 'Imprimir cartel A4',
  'common.pastorLogin': 'Acceso Pastor',
  'common.whatsapp': 'WhatsApp',
  'common.copy': 'Copiar',
  'common.copied': 'Copiado',
  'common.amen': 'Amén',

  // Meta & SEO fallbacks
  'meta.descriptionFallback':
    'Bienvenidos a {church} en {city}, {country}. Horarios de culto, avisos comunitarios y velas de oración gratuitas.',
  'share.whatsappInvite':
    '¡Acompáñanos en {church} ({city})! Horarios de culto, avisos y muro de oración: {url}',

  // Utility bar & countdown
  'utility.sundayLocation': 'Culto Dominical · {city}, {country}',
  'countdown.today': 'Culto Hoy · ¡Bienvenidos!',
  'countdown.tomorrow': 'Próximo Culto: Mañana',
  'countdown.inDays.one': 'Próximo culto en {n} día',
  'countdown.inDays.other': 'Próximo culto en {n} días',

  // Liturgical seasons
  'season.easter.label': '¡Ha Resucitado! · Tiempo de Pascua',
  'season.easter.sub': 'Celebremos juntos la Resurrección y la comunión fraterna',
  'season.christmas.label': 'Adviento y Navidad',
  'season.christmas.sub': 'Celebrando el nacimiento de Cristo — todas las familias bienvenidas',
  'season.harvest.label': 'Cosecha y Acción de Gracias',
  'season.harvest.sub': 'Dando gracias juntos por la fidelidad de Dios',
  'season.fasting.label': '21 Días de Ayuno y Oración',
  'season.fasting.sub': 'Buscando a Dios unidos en oración y Escritura',
  'season.revival.label': 'Semana de Avivamiento y Juventud',
  'season.revival.sub': 'Cultos especiales por la tarde — invita a un amigo o vecino',

  // Navigation & header
  'nav.ariaLabel': 'Navegación de la iglesia',
  'nav.services': 'Cultos',
  'nav.noticeboard': 'Avisos',
  'nav.ministries': 'Ministerios',
  'nav.ourFather': 'Padre Nuestro',
  'nav.prayerCandles': 'Oración',
  'nav.findUs': 'Ubicación',
  'nav.planVisit': 'Planear Visita',
  'nav.planVisitArrow': 'Planear Visita →',
  'brand.logoAlt': 'Logo de {church}',

  // Hero
  'hero.welcomeFallback':
    'Bienvenidos a {church} en {city}. Si nos visitas por primera vez o buscas una familia en la fe, aquí tienes tu hogar.',
  'hero.planFirstVisit': 'Planear Primera Visita',
  'hero.whatsappChurch': 'Escribir por WhatsApp',
  'hero.callChurch': 'Llamar a la Iglesia',
  'hero.saveSunday': 'Guardar Domingo',
  'hero.primaryServiceFallback': 'Culto Dominical · Todos Bienvenidos',
  'hero.factGathering': 'Reunión Principal',
  'hero.factNeighbourhood': 'Barrio',
  'hero.factPrayerWall': 'Muro de Oración',
  'hero.candlesBurning.one': '{n} vela encendida',
  'hero.candlesBurning.other': '{n} velas encendidas',

  // Pastor desk & Scripture of the Week
  'spotlight.pastorEyebrow': 'Mensaje Pastoral',
  'spotlight.thisWeekAt': 'Esta Semana en {church}',
  'spotlight.announcementFallback':
    'Acompáñanos este domingo para adorar, escuchar la Palabra y compartir en comunidad. Todos los vecinos son bienvenidos.',
  'spotlight.audioFallbackTitle': 'Mensaje de Voz Semanal del Pastor',
  'spotlight.scriptureEyebrow': 'Versículo de la Semana',
  'spotlight.scriptureCanvasHeading': 'VERSÍCULO DE LA SEMANA',
  'spotlight.downloadVerseCard': 'Descargar Tarjeta del Versículo (WhatsApp)',

  // Weekly services & calm first-visit steps
  'services.eyebrow': 'Adora con Nosotros',
  'services.title': 'Horarios de Culto',
  'services.lead':
    'Ven tal como eres. Nuestras reuniones son alegres, centradas en las Escrituras y abiertas a familias, jóvenes, mayores y visitantes.',
  'services.cardNote':
    'Abrimos puertas 20 minutos antes. Familias, niños y visitantes por primera vez son recibidos con cariño.',
  'services.fallbackTitle': 'Culto Dominical',
  'services.fallbackTime': 'Horarios actualizados cada semana por el Pastor',
  'services.fallbackNote':
    'Llama o escribe por WhatsApp para confirmar el horario de este domingo.',
  'services.step1Title': 'Ven tal como eres',
  'services.step1Body': 'No hace falta vestimenta formal — solo ven con el corazón dispuesto.',
  'services.step2Title': 'Bienvenida en la entrada',
  'services.step2Body': 'Nuestro equipo te recibirá y ayudará a tu familia a encontrar asiento.',
  'services.step3Title': 'Comunión después del culto',
  'services.step3Body': 'Quédate unos minutos al terminar para saludar al Pastor y a los vecinos.',

  // Monthly Village Noticeboard & Sermons
  'notices.eyebrow': 'Boletín Comunitario',
  'notices.sectionTitle': 'Avisos del Mes y Predicaciones',
  'notices.sectionLead':
    'Consulta actividades mensuales, ensayos del coro, jornadas solidarias y notas recientes de los mensajes dominicales.',
  'notices.upcomingEyebrow': 'Próximas Actividades',
  'notices.panelTitle': 'Tablón Mensual de la Iglesia',
  'notices.empty':
    'Aún no hay avisos publicados. El Pastor puede añadir actividades desde su teléfono.',
  'notices.viewArchive': 'Ver todos los avisos →',
  'sermons.eyebrow': 'Mensajes Dominicales',
  'sermons.panelTitle': 'Notas de Predicación',
  'sermons.listenWatch': 'Escuchar / Ver →',
  'sermons.empty':
    'Los bosquejos y pasajes bíblicos de las predicaciones aparecerán aquí.',

  // Ministries & Fellowships
  'ministries.eyebrow': 'Pertenecer y Servir',
  'ministries.title': 'Ministerios y Grupos',
  'ministries.lead':
    'La iglesia es familia toda la semana. Únete a un grupo para crecer en la fe y servir juntos a nuestra comunidad.',
  'ministries.openToAll': 'Abierto a todos los miembros y vecinos.',
  'ministries.default1.name': 'Alabanza y Coro',
  'ministries.default1.schedule': 'Domingos',
  'ministries.default1.desc': 'Alabanza congregacional, ministerio coral y gratitud.',
  'ministries.default2.name': 'Jóvenes y Universitarios',
  'ministries.default2.schedule': 'Sábados',
  'ministries.default2.desc': 'Estudio bíblico, mentoría, música y amistad sana.',
  'ministries.default3.name': 'Grupos de Mujeres y Hombres',
  'ministries.default3.schedule': 'Entre semana',
  'ministries.default3.desc': 'Círculos de oración, apoyo familiar y ayuda vecinal.',
  'ministries.default4.name': 'Niños y Escuela Dominical',
  'ministries.default4.schedule': 'Durante el culto',
  'ministries.default4.desc': 'Historias bíblicas y cantos para niños en un entorno seguro.',

  // Pray the Our Father (UI chrome only — prayer texts come from our-father.json)
  'ourFather.eyebrow': 'Ora con Todo el Mundo',
  'ourFather.title': 'Reza el Padre Nuestro',
  'ourFather.liteTitle': 'REZA EL PADRE NUESTRO',
  'ourFather.lead':
    'La oración que Jesús enseñó, rezada cada día en todas las naciones. Órala con {church} y pulsa Amén.',
  'ourFather.fallbackNote':
    'Aún no tenemos una versión revisada para {country}; aquí se muestra en inglés.',
  'ourFather.toggleEnglish': 'Mostrar inglés debajo de cada línea',
  'ourFather.reviewNote': 'Este texto espera revisión de un hablante nativo.',
  'ourFather.thanks': 'Amén. Gracias por orar con {church}.',
  'ourFather.amenBtn': 'Amén — la recé',
  'ourFather.amenBtnLite': 'Amén - la recé',
  'ourFather.globeLink': 'Orar con todo el mundo →',
  'ourFather.globeLinkLite': 'Orar con todo el mundo',
  'ourFather.prayed.zero': 'Sé el primero en orarla hoy a través de esta iglesia.',
  'ourFather.prayed.one': 'Orada una vez a través de esta iglesia.',
  'ourFather.prayed.other': 'Orada {n} veces a través de esta iglesia.',

  // Prayer Candle Sanctuary
  'prayer.eyebrow': 'Muro Gratuito de Oración',
  'prayer.title': 'Enciende una Vela de Oración',
  'prayer.lead':
    'Cualquier persona — en {city} o lejos de casa — puede encender gratis una vela aquí. Nuestra congregación lee estas peticiones y ora unida.',
  'prayer.candleLitLabel.one': 'Vela Encendida',
  'prayer.candleLitLabel.other': 'Velas Encendidas',
  'prayer.emptyHint': 'Sé el primero en encender una vela por tu familia hoy.',
  'prayer.litInPrayer': 'encendió una vela en oración',
  'prayer.formEyebrow': 'Comparte una Petición',
  'prayer.formTitle': 'Añade Tu Vela al Altar',
  'prayer.litBanner': 'Tu vela de oración está encendida. Que la paz de Dios te acompañe.',
  'prayer.firstNameLabel': 'Nombre (opcional)',
  'prayer.firstNamePlaceholder': 'ej. Gracia o Anónimo',
  'prayer.intentionLabel': 'Petición Breve de Oración (opcional)',
  'prayer.intentionPlaceholder': 'ej. Paz, salud o gratitud por nuestra familia',
  'prayer.submitBtn': 'Encender Vela Gratuita',

  // Custom church blocks
  'customBlocks.eyebrow': 'Iniciativas de la Iglesia',
  'customBlocks.title': 'Proyectos y Vida Comunitaria',
  'customBlocks.lead': 'Programas especiales y acciones solidarias compartidos por {church}.',
  'customBlocks.defaultBadge': 'Destacado',

  // Congregation photo gallery
  'gallery.eyebrow': 'Vida en Comunidad',
  'gallery.title': 'Momentos de Nuestra Congregación',
  'gallery.leadWithPhotos': 'Toca cualquier foto para ampliarla.',
  'gallery.leadEmpty':
    'Fotos reales de nuestra familia espiritual — subidas por el Pastor, sin imágenes de archivo.',
  'gallery.slot1.label': '01 · Templo y Coro',
  'gallery.slot1.title': 'Adoración Dominical',
  'gallery.slot1.desc': 'Foto real del templo, el coro o la congregación reunida.',
  'gallery.slot2.label': '02 · Fraternidad',
  'gallery.slot2.title': 'Convivencia Tras el Culto',
  'gallery.slot2.desc': 'Familias, mayores y jóvenes saludándose al finalizar el servicio.',
  'gallery.slot3.label': '03 · Servicio Vecinal',
  'gallery.slot3.title': 'Sirviendo a Nuestros Vecinos',
  'gallery.slot3.desc': 'Jornadas solidarias, encuentros juveniles y apoyo en el barrio.',

  // Plan a Visit & Private Message to Pastor
  'visit.eyebrow': 'Aquí Eres Bienvenido',
  'visit.sectionTitle': 'Planea una Visita o Escribe al Pastor',
  'visit.sectionLead':
    'Avísanos que vienes para recibirte personalmente en la puerta, o envía un mensaje confidencial al Pastor.',
  'visit.guestsEyebrow': 'Primera Visita',
  'visit.title': 'Planea Tu Primer Domingo',
  'visit.lead': 'Déjanos tu nombre y prepararemos una cálida bienvenida para ti y tu familia.',
  'visit.okBanner':
    '¡Gracias! El Pastor recibió tu aviso de visita y te espera con alegría.',
  'visit.nameLabel': 'Tu Nombre',
  'visit.namePlaceholder': 'Nombre completo',
  'visit.phoneLabel': 'Teléfono / WhatsApp (opcional)',
  'visit.phonePlaceholder': '+52 / +57 ...',
  'visit.dateLabel': '¿Qué domingo?',
  'visit.datePlaceholder': 'ej. Este domingo',
  'visit.guestsLabel': 'Personas',
  'visit.notesLabel': '¿Algo que debamos saber? (opcional)',
  'visit.notesPlaceholder': 'ej. Vamos con 2 niños para escuela dominical',
  'visit.submitBtn': 'Confirmar Mi Visita',

  'care.eyebrow': 'Cuidado Pastoral',
  'care.title': 'Mensaje Privado al Pastor',
  'care.lead':
    '¿Necesitas oración confidencial, consulta sobre boda o bautismo, consuelo en duelo o visita al hospital? Solo el Pastor lee este mensaje.',
  'care.okBanner': 'Tu mensaje privado fue entregado al buzón del Pastor.',
  'care.namePlaceholder': 'Tu nombre',
  'care.topicLabel': '¿Cómo puede ayudarte el Pastor?',
  'care.topic1': 'Oración y Consejería Privada',
  'care.topic2': 'Boda y Bendición Matrimonial',
  'care.topic3': 'Bautismo / Presentación de Niños',
  'care.topic4': 'Funeral y Apoyo en Duelo',
  'care.topic5': 'Visita a Hospital o Domicilio',
  'care.topic6': 'Bendición de Hogar / Acción de Gracias',
  'care.topic7': 'Unirse a un Ministerio / Nuevo Miembro',
  'care.messageLabel': 'Mensaje Privado o Petición de Oración',
  'care.messagePlaceholder': 'Escribe tu mensaje confidencial al Pastor...',
  'care.submitBtn': 'Enviar Mensaje Privado',

  // Testimonies & 5-Star Google Review
  'testimonies.eyebrow': 'Historias de Fe',
  'testimonies.title': 'Alabanza y Testimonios',
  'testimonies.empty':
    'Sé el primero en compartir un testimonio breve o una oración contestada.',
  'testimonies.praiseBtn': 'Gloria a Dios',
  'testimonies.okBanner': '¡Gloria a Dios! Tu testimonio fue compartido con la congregación.',
  'testimonies.firstNameLabel': 'Tu Nombre (opcional)',
  'testimonies.firstNamePlaceholder': 'ej. María',
  'testimonies.bodyLabel': 'Comparte un Motivo de Gratitud',
  'testimonies.bodyPlaceholder': 'Comparte por qué das gracias a Dios esta semana...',
  'testimonies.submitBtn': 'Compartir Testimonio',

  'review.eyebrow': 'Ayuda a Otros Vecinos a Encontrarnos',
  'review.starsAria': '5 de 5 estrellas',
  'review.title': '¿Bendecido por {church}?',
  'review.lead':
    'Una reseña de 5 estrellas en Google Maps ayuda a nuevas familias, estudiantes y viajeros en {city} a encontrar una iglesia acogedora.',
  'review.leaveReviewBtn': 'Dejar Reseña en Google →',
  'review.inviteFriendBtn': 'Invitar a un Amigo',

  // Find Us, Giving & Stay Connected
  'findUs.eyebrow': 'Ubicación y Contacto',
  'findUs.title': 'Cómo Encontrarnos',
  'findUs.openMapsBtn': 'Abrir en Google Maps',
  'findUs.saveContactBtn': 'Guardar Contacto',

  'giving.eyebrow': 'Apoyar el Ministerio',
  'giving.title': 'Ofrendas y Diezmos ({method})',
  'giving.lead':
    'Ofrenda directamente a la iglesia mediante {method}. Sin intermediarios ni comisiones de este sitio.',
  'giving.paybillLabel': 'Cuenta / Número {method}',
  'giving.accountLabel': 'Referencia / Concepto',
  'giving.projectReached': '{pct}% alcanzado',
  'giving.projectProgress': '{currency} {raised} reunidos de la meta de {currency} {goal}',
  'giving.unableInPerson': '¿No puedes asistir en persona?',
  'giving.openLivestreamArrow': 'Ver Transmisión en Vivo →',

  'connect.eyebrow': 'Mantente Conectado',
  'connect.title': 'Guardar y Compartir',
  'connect.lead':
    'Guarda nuestro número en tus contactos, añade el culto a tu calendario o invita a un vecino por WhatsApp.',
  'connect.addSundayBtn': 'Añadir al Calendario',
  'connect.shareWhatsappBtn': 'Compartir en WhatsApp',
  'connect.watchOnline': 'Ver en Línea',

  // Footer, Mobile Dock & Lightbox
  'draft.unclaimedNotice':
    'Vista previa sin reclamar — datos confirmados por la iglesia antes de publicar.',
  'footer.tagline': '{location} · Sin anuncios · Sitio gratuito para iglesias',
  'footer.monthlyNoticeboard': 'Avisos del Mes',
  'footer.downloadHtml': 'Descargar HTML',
  'dock.ariaLabel': 'Acciones rápidas',
  'dock.call': 'Llamar',
  'dock.findUs': 'Mapa',
  'dock.notices': 'Avisos',
  'dock.prayer': 'Oración',
  'dock.visit': 'Visita',
  'lightbox.ariaLabel': 'Vista de foto',
  'lightbox.closeAria': 'Cerrar foto',

  // Old Nokia / Opera Mini Lite View
  'lite.servicesPending': 'El pastor confirmará pronto los horarios.',
  'lite.noticesHeading': 'AVISOS DEL MES',
  'lite.viewAllNotices': 'Todos los avisos',
  'lite.mobileMoneyDefault': 'Transferencia',
  'lite.projectLabel': 'PROYECTO:',
  'lite.givingHeading': 'OFRENDAS ({method})',
  'lite.paybillLabel': 'Cuenta:',
  'lite.accountLabel': 'Ref.:',
  'lite.watchHeading': 'VER EN LÍNEA',
  'lite.openLivestream': 'Abrir transmisión',
  'lite.candleHeading': 'ENCIENDE UNA VELA GRATIS',
  'lite.candleLitBanner': 'Vela encendida. La paz sea contigo.',
  'lite.candlesBurning.one': '{n} vela encendida en {church}.',
  'lite.candlesBurning.other': '{n} velas encendidas en {church}.',
  'lite.firstNameLabel': 'Nombre (opcional):',
  'lite.shortPrayerLabel': 'Petición (opcional):',
  'lite.lightCandleBtn': 'Encender Vela',
  'lite.litACandle': 'encendió una vela',
  'lite.amenCount': 'Amén ({n})',
  'lite.seasonBanner': 'TIEMPO: {season}',
  'lite.metaStamp': 'Ligera · Act. {date}',
  'lite.thisWeek': 'ESTA SEMANA:',
  'lite.servicesHeading': 'CULTOS',
  'lite.findUsHeading': 'UBICACIÓN',
  'lite.callHeading': 'LLAMAR A LA IGLESIA',
  'lite.callBtn': 'Llamar {phone}',
  'lite.imagesSkipped': 'Sin imágenes para ahorrar datos.',
  'lite.fullView': 'Vista smartphone'
};

export const es: LocaleBundle = {
  code: 'es',
  endonym: 'Español',
  englishName: 'Spanish',
  dir: 'ltr',
  review: 'needs-review',
  messages: ES_MESSAGES
};

import type { Catalog, LocaleBundle } from './types';

/**
 * Portuguese (`pt`) UI chrome catalog for Brazil, Angola, Mozambique & Lusophone churches.
 * Marked `'needs-review'` per the honesty rule until checked by a native speaker.
 * Prayer texts NEVER live here — they come strictly from `src/data/our-father.json`.
 */
export const PT_MESSAGES: Catalog = {
  // Shared labels & defaults
  'common.anonymous': 'Anônimo',
  'common.churchMember': 'Membro da Igreja',
  'common.communityChurch': 'Igreja Comunitária',
  'common.christianFellowship': 'Comunidade Cristã',
  'common.fellowship': 'Comunhão',
  'common.welcomeHome': 'Seja bem-vindo',
  'common.updated': 'Atualizado em {date}',
  'common.hymnsLessons': 'Hinos e Estudos',
  'common.oldNokiaLite': 'Versão Nokia',
  'common.oldNokiaLiteView': 'Versão leve Nokia',
  'common.a4Poster': 'Cartaz A4',
  'common.printPoster': 'Imprimir Cartaz A4',
  'common.pastorLogin': 'Acesso do Pastor',
  'common.whatsapp': 'WhatsApp',
  'common.copy': 'Copiar',
  'common.copied': 'Copiado',
  'common.amen': 'Amém',

  // Meta & SEO fallbacks
  'meta.descriptionFallback':
    'Bem-vindo à {church} em {city}, {country}. Horários de culto, avisos da comunidade e velas de oração gratuitas.',
  'share.whatsappInvite':
    'Participe conosco na {church} em {city}! Horários de culto, avisos e mural de oração: {url}',

  // Utility bar & countdown
  'utility.sundayLocation': 'Culto de Domingo · {city}, {country}',
  'countdown.today': 'Culto Hoje · Seja bem-vindo!',
  'countdown.tomorrow': 'Próximo Culto: Amanhã',
  'countdown.inDays.one': 'Próximo culto em {n} dia',
  'countdown.inDays.other': 'Próximo culto em {n} dias',

  // Liturgical seasons
  'season.easter.label': 'Ele Ressuscitou · Tempo de Páscoa',
  'season.easter.sub': 'Celebre conosco a Ressurreição e a comunhão fraterna',
  'season.christmas.label': 'Advento e Natal',
  'season.christmas.sub': 'Celebrando o nascimento de Cristo — todas as famílias são bem-vindas',
  'season.harvest.label': 'Colheita e Ação de Graças',
  'season.harvest.sub': 'Agradecendo juntos pela fidelidade de Deus',
  'season.fasting.label': '21 Dias de Jejum e Oração',
  'season.fasting.sub': 'Buscando a Deus juntos em oração, Palavra e unidade',
  'season.revival.label': 'Semana de Avivamento e Juventude',
  'season.revival.sub': 'Cultos especiais à noite — convide um amigo ou vizinho',

  // Navigation & header
  'nav.ariaLabel': 'Navegação da igreja',
  'nav.services': 'Cultos',
  'nav.noticeboard': 'Avisos',
  'nav.ministries': 'Ministérios',
  'nav.ourFather': 'Pai Nosso',
  'nav.prayerCandles': 'Orações',
  'nav.findUs': 'Endereço',
  'nav.planVisit': 'Planejar Visita',
  'nav.planVisitArrow': 'Planejar Visita →',
  'brand.logoAlt': 'Logotipo de {church}',

  // Hero
  'hero.welcomeFallback':
    'Seja bem-vindo à {church} em {city}. Se esta é sua primeira visita ou se procura uma família de fé, há um lugar para você aqui.',
  'hero.planFirstVisit': 'Planejar Primeira Visita',
  'hero.whatsappChurch': 'Falar no WhatsApp',
  'hero.callChurch': 'Ligar para a Igreja',
  'hero.saveSunday': 'Salvar Domingo',
  'hero.primaryServiceFallback': 'Culto de Domingo · Todos Bem-vindos',
  'hero.factGathering': 'Reunião Principal',
  'hero.factNeighbourhood': 'Bairro',
  'hero.factPrayerWall': 'Mural de Oração',
  'hero.candlesBurning.one': '{n} vela acesa',
  'hero.candlesBurning.other': '{n} velas acesas',

  // Pastor desk & Scripture of the Week
  'spotlight.pastorEyebrow': 'Palavra Pastoral',
  'spotlight.thisWeekAt': 'Esta Semana em {church}',
  'spotlight.announcementFallback':
    'Participe conosco neste domingo para louvor, Palavra e comunhão acolhedora. Toda a vizinhança é bem-vinda.',
  'spotlight.audioFallbackTitle': 'Mensagem de Voz Semanal do Pastor',
  'spotlight.scriptureEyebrow': 'Versículo da Semana',
  'spotlight.scriptureCanvasHeading': 'VERSÍCULO DA SEMANA',
  'spotlight.downloadVerseCard': 'Baixar Cartão do Versículo (WhatsApp)',

  // Weekly services & calm first-visit steps
  'services.eyebrow': 'Adore Conosco',
  'services.title': 'Horários dos Cultos',
  'services.lead':
    'Venha como está. Nossos cultos são alegres, centrados nas Escrituras e acolhedores para famílias, jovens, idosos e visitantes.',
  'services.cardNote':
    'Portas abertas 20 minutos antes. Famílias, crianças e visitantes de primeira vez são muito bem-vindos.',
  'services.fallbackTitle': 'Culto Dominical',
  'services.fallbackTime': 'Horários confirmados semanalmente pelo Pastor',
  'services.fallbackNote':
    'Ligue ou envie mensagem pelo WhatsApp para confirmar o horário deste domingo.',
  'services.step1Title': 'Venha como você está',
  'services.step1Body': 'Não exigimos traje formal — venha apenas de coração aberto.',
  'services.step2Title': 'Acolhida fraterna na entrada',
  'services.step2Body': 'Nossa equipe recebe sua família com carinho e ajuda a encontrar lugares.',
  'services.step3Title': 'Comunhão após o culto',
  'services.step3Body': 'Fique alguns minutos após o culto para conhecer o Pastor e os irmãos.',

  // Monthly Village Noticeboard & Sermons
  'notices.eyebrow': 'Mural Comunitário',
  'notices.sectionTitle': 'Avisos do Mês e Mensagens',
  'notices.sectionLead':
    'Acompanhe eventos da comunidade, ensaios do coral, ações sociais e resumos das mensagens de domingo.',
  'notices.upcomingEyebrow': 'Próximos Eventos',
  'notices.panelTitle': 'Mural Mensal da Igreja',
  'notices.empty':
    'Nenhum aviso publicado ainda. O Pastor pode publicar eventos pelo celular no Estúdio Pastoral.',
  'notices.viewArchive': 'Ver todos os avisos →',
  'sermons.eyebrow': 'Mensagens de Domingo',
  'sermons.panelTitle': 'Notas de Pregação',
  'sermons.listenWatch': 'Ouvir / Assistir →',
  'sermons.empty':
    'Esboços das mensagens e referências bíblicas aparecerão aqui quando publicados.',

  // Ministries & Fellowships
  'ministries.eyebrow': 'Pertencer e Servir',
  'ministries.title': 'Ministérios e Grupos',
  'ministries.lead':
    'A igreja é família durante toda a semana. Participe de um grupo para crescer na fé e servir nossa comunidade.',
  'ministries.openToAll': 'Aberto a todos os membros e vizinhos.',
  'ministries.default1.name': 'Louvor e Coral',
  'ministries.default1.schedule': 'Domingos',
  'ministries.default1.desc': 'Louvor congregacional, ministério de música e gratidão.',
  'ministries.default2.name': 'Jovens e Universitários',
  'ministries.default2.schedule': 'Sábados',
  'ministries.default2.desc': 'Estudo bíblico, mentoria, música e amizade saudável.',
  'ministries.default3.name': 'Grupos de Mulheres e Homens',
  'ministries.default3.schedule': 'Durante a semana',
  'ministries.default3.desc': 'Rodas de oração, fortalecimento familiar e apoio mútuo.',
  'ministries.default4.name': 'Crianças e Escola Dominical',
  'ministries.default4.schedule': 'Durante o culto',
  'ministries.default4.desc': 'Histórias bíblicas e cânticos em ambiente seguro e alegre.',

  // Pray the Our Father (UI chrome only — prayer texts come from our-father.json)
  'ourFather.eyebrow': 'Ore com o Mundo Inteiro',
  'ourFather.title': 'Reze o Pai Nosso',
  'ourFather.liteTitle': 'REZE O PAI NOSSO',
  'ourFather.lead':
    'A oração que Jesus ensinou, rezada todos os dias em todas as nações. Ore com {church} e toque em Amém.',
  'ourFather.fallbackNote':
    'Ainda não temos uma versão revisada no idioma de {country}; apresentamos o texto em inglês.',
  'ourFather.toggleEnglish': 'Mostrar inglês abaixo de cada linha',
  'ourFather.reviewNote': 'Este texto aguarda revisão de um falante nativo.',
  'ourFather.thanks': 'Amém. Obrigado por orar com {church}.',
  'ourFather.amenBtn': 'Amém — eu orei',
  'ourFather.amenBtnLite': 'Amém - eu orei',
  'ourFather.globeLink': 'Orar com o mundo inteiro →',
  'ourFather.globeLinkLite': 'Orar com o mundo inteiro',
  'ourFather.prayed.zero': 'Seja o primeiro a orar por meio desta igreja hoje.',
  'ourFather.prayed.one': 'Orada uma vez por meio desta igreja.',
  'ourFather.prayed.other': 'Orada {n} vezes por meio desta igreja.',

  // Prayer Candle Sanctuary
  'prayer.eyebrow': 'Mural Gratuito de Oração',
  'prayer.title': 'Acenda uma Vela de Oração',
  'prayer.lead':
    'Qualquer pessoa — em {city} ou longe de casa — pode acender gratuitamente uma vela aqui. Nossa igreja lê os pedidos e ora unida.',
  'prayer.candleLitLabel.one': 'Vela Acesa',
  'prayer.candleLitLabel.other': 'Velas Acesas',
  'prayer.emptyHint': 'Seja o primeiro a acender uma vela por sua família hoje.',
  'prayer.litInPrayer': 'acendeu uma vela em oração',
  'prayer.formEyebrow': 'Compartilhe um Pedido',
  'prayer.formTitle': 'Acender Sua Vela no Altar',
  'prayer.litBanner': 'Sua vela de oração está acesa. Que a paz de Deus esteja com você.',
  'prayer.firstNameLabel': 'Primeiro Nome (opcional)',
  'prayer.firstNamePlaceholder': 'ex. Graça ou Anônimo',
  'prayer.intentionLabel': 'Pedido Breve de Oração (opcional)',
  'prayer.intentionPlaceholder': 'ex. Paz, saúde ou gratidão pela nossa família',
  'prayer.submitBtn': 'Acender Vela Gratuita',

  // Custom church blocks
  'customBlocks.eyebrow': 'Projetos da Igreja',
  'customBlocks.title': 'Destaques da Comunidade',
  'customBlocks.lead': 'Programas especiais e ações solidárias compartilhados por {church}.',
  'customBlocks.defaultBadge': 'Destaque',

  // Congregation photo gallery
  'gallery.eyebrow': 'Vida em Comunidade',
  'gallery.title': 'Momentos da Nossa Igreja',
  'gallery.leadWithPhotos': 'Toque em qualquer foto para ampliar.',
  'gallery.leadEmpty':
    'Fotos reais da nossa família de fé — enviadas pelo Pastor, sem imagens genéricas.',
  'gallery.slot1.label': '01 · Templo e Coral',
  'gallery.slot1.title': 'Culto de Domingo',
  'gallery.slot1.desc': 'Foto real do templo, coral ou igreja reunida em adoração.',
  'gallery.slot2.label': '02 · Comunhão',
  'gallery.slot2.title': 'Encontro Após o Culto',
  'gallery.slot2.desc': 'Famílias, idosos e jovens conversando após a celebração.',
  'gallery.slot3.label': '03 · Ação Social',
  'gallery.slot3.title': 'Servindo Nossos Vizinhos',
  'gallery.slot3.desc': 'Momentos de solidariedade, juventude e visitas no bairro.',

  // Plan a Visit & Private Message to Pastor
  'visit.eyebrow': 'Você é Bem-vindo Aqui',
  'visit.sectionTitle': 'Planeje uma Visita ou Fale com o Pastor',
  'visit.sectionLead':
    'Avise que você vem para prepararmos sua recepção, ou envie uma mensagem confidencial diretamente ao Pastor.',
  'visit.guestsEyebrow': 'Primeira Visita',
  'visit.title': 'Planeje Sua Visita de Domingo',
  'visit.lead': 'Deixe seu nome e prepararemos uma recepção calorosa para você e sua família.',
  'visit.okBanner':
    'Obrigado! O Pastor recebeu seu aviso de visita e espera por você com alegria.',
  'visit.nameLabel': 'Seu Nome',
  'visit.namePlaceholder': 'Nome completo',
  'visit.phoneLabel': 'Telefone / WhatsApp (opcional)',
  'visit.phonePlaceholder': '+55 / +244 ...',
  'visit.dateLabel': 'Qual domingo?',
  'visit.datePlaceholder': 'ex. Neste domingo',
  'visit.guestsLabel': 'Pessoas',
  'visit.notesLabel': 'Alguma observação? (opcional)',
  'visit.notesPlaceholder': 'ex. Levando 2 crianças para a escolinha',
  'visit.submitBtn': 'Confirmar Minha Visita',

  'care.eyebrow': 'Cuidado Pastoral',
  'care.title': 'Mensagem Privada ao Pastor',
  'care.lead':
    'Precisa de oração reservada, informações sobre batismo ou casamento, apoio em luto ou visita hospitalar? Somente o Pastor lê esta mensagem.',
  'care.okBanner': 'Sua mensagem privada foi entregue ao Pastor.',
  'care.namePlaceholder': 'Seu nome',
  'care.topicLabel': 'Como o Pastor pode ajudar?',
  'care.topic1': 'Oração e Aconselhamento',
  'care.topic2': 'Casamento e Bênção Matrimonial',
  'care.topic3': 'Batismo / Apresentação de Criança',
  'care.topic4': 'Apoio em Luto e Funeral',
  'care.topic5': 'Visita Hospitalar ou Domiciliar',
  'care.topic6': 'Bênção do Lar / Ação de Graças',
  'care.topic7': 'Participar de Ministério / Novo Membro',
  'care.messageLabel': 'Mensagem Privada ou Pedido de Oração',
  'care.messagePlaceholder': 'Escreva sua mensagem confidencial ao Pastor...',
  'care.submitBtn': 'Enviar Mensagem Privada',

  // Testimonies & 5-Star Google Review
  'testimonies.eyebrow': 'Histórias de Fé',
  'testimonies.title': 'Louvor e Testemunhos',
  'testimonies.empty':
    'Seja o primeiro a compartilhar um testemunho ou uma oração respondida.',
  'testimonies.praiseBtn': 'Glória a Deus',
  'testimonies.okBanner': 'Glória a Deus! Seu testemunho foi compartilhado com a igreja.',
  'testimonies.firstNameLabel': 'Seu Primeiro Nome (opcional)',
  'testimonies.firstNamePlaceholder': 'ex. Maria',
  'testimonies.bodyLabel': 'Compartilhe um Motivo de Gratidão',
  'testimonies.bodyPlaceholder': 'Conte pelo que você agradece a Deus esta semana...',
  'testimonies.submitBtn': 'Compartilhar Testemunho',

  'review.eyebrow': 'Ajude Vizinhos a Nos Encontrar',
  'review.starsAria': '5 de 5 estrelas',
  'review.title': 'Abençoado por {church}?',
  'review.lead':
    'Uma avaliação 5 estrelas no Google Maps ajuda novas famílias, estudantes e visitantes em {city} a encontrar uma igreja acolhedora.',
  'review.leaveReviewBtn': 'Avaliar no Google →',
  'review.inviteFriendBtn': 'Convidar um Amigo',

  // Find Us, Giving & Stay Connected
  'findUs.eyebrow': 'Localização e Contato',
  'findUs.title': 'Como Chegar',
  'findUs.openMapsBtn': 'Abrir no Google Maps',
  'findUs.saveContactBtn': 'Salvar Contato',

  'giving.eyebrow': 'Apoie a Obra',
  'giving.title': 'Dízimos e Ofertas ({method})',
  'giving.lead':
    'Contribua diretamente para a igreja via {method}. Sem intermediários e sem taxas deste site.',
  'giving.paybillLabel': 'Chave / Número {method}',
  'giving.accountLabel': 'Conta / Identificação',
  'giving.projectReached': '{pct}% alcançado',
  'giving.projectProgress': '{currency} {raised} arrecadados da meta de {currency} {goal}',
  'giving.unableInPerson': 'Não pode estar presente?',
  'giving.openLivestreamArrow': 'Assistir Transmissão ao Vivo →',

  'connect.eyebrow': 'Fique Conectado',
  'connect.title': 'Salvar e Compartilhar',
  'connect.lead':
    'Salve nosso telefone nos contatos, adicione o culto à sua agenda ou convide um vizinho pelo WhatsApp.',
  'connect.addSundayBtn': 'Adicionar à Agenda',
  'connect.shareWhatsappBtn': 'Compartilhar no WhatsApp',
  'connect.watchOnline': 'Assistir Online',

  // Footer, Mobile Dock & Lightbox
  'draft.unclaimedNotice':
    'Prévia não reivindicada — dados confirmados pela igreja antes da publicação.',
  'footer.tagline': '{location} · Sem anúncios · Site gratuito para a igreja',
  'footer.monthlyNoticeboard': 'Mural do Mês',
  'footer.downloadHtml': 'Baixar HTML',
  'dock.ariaLabel': 'Ações rápidas',
  'dock.call': 'Ligar',
  'dock.findUs': 'Mapa',
  'dock.notices': 'Avisos',
  'dock.prayer': 'Oração',
  'dock.visit': 'Visita',
  'lightbox.ariaLabel': 'Visualizar foto',
  'lightbox.closeAria': 'Fechar foto',

  // Old Nokia / Opera Mini Lite View
  'lite.servicesPending': 'Horários serão confirmados em breve pelo pastor.',
  'lite.noticesHeading': 'MURAL DE AVISOS',
  'lite.viewAllNotices': 'Todos os avisos',
  'lite.mobileMoneyDefault': 'Oferta Digital',
  'lite.projectLabel': 'PROJETO:',
  'lite.givingHeading': 'OFERTAS ({method})',
  'lite.paybillLabel': 'Chave:',
  'lite.accountLabel': 'Conta:',
  'lite.watchHeading': 'ASSISTIR ONLINE',
  'lite.openLivestream': 'Abrir transmissão',
  'lite.candleHeading': 'ACENDA UMA VELA DE ORAÇÃO',
  'lite.candleLitBanner': 'Vela acesa. A paz esteja com você.',
  'lite.candlesBurning.one': '{n} vela acesa em {church}.',
  'lite.candlesBurning.other': '{n} velas acesas em {church}.',
  'lite.firstNameLabel': 'Nome (opcional):',
  'lite.shortPrayerLabel': 'Pedido (opcional):',
  'lite.lightCandleBtn': 'Acender Vela',
  'lite.litACandle': 'acendeu uma vela',
  'lite.amenCount': 'Amém ({n})',
  'lite.seasonBanner': 'TEMPO: {season}',
  'lite.metaStamp': 'Leve · Atual. {date}',
  'lite.thisWeek': 'ESTA SEMANA:',
  'lite.servicesHeading': 'CULTOS',
  'lite.findUsHeading': 'COMO CHEGAR',
  'lite.callHeading': 'LIGAR',
  'lite.callBtn': 'Ligar {phone}',
  'lite.imagesSkipped': 'Sem imagens para economizar dados.',
  'lite.fullView': 'Vista smartphone'
};

export const pt: LocaleBundle = {
  code: 'pt',
  endonym: 'Português',
  englishName: 'Portuguese',
  dir: 'ltr',
  review: 'needs-review',
  messages: PT_MESSAGES
};

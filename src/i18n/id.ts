import type { Catalog, LocaleBundle } from './types';

/**
 * Indonesian (`id`) UI chrome catalog for churches across Indonesia & Bahasa Indonesia congregations.
 * Marked `'needs-review'` per the honesty rule until checked by a native speaker.
 * Prayer texts NEVER live here — they come strictly from `src/data/our-father.json`.
 */
export const ID_MESSAGES: Catalog = {
  // Shared labels & defaults
  'common.anonymous': 'Anonim',
  'common.churchMember': 'Warga Jemaat',
  'common.communityChurch': 'Gereja Jemaat',
  'common.christianFellowship': 'Persekutuan Kristen',
  'common.fellowship': 'Persekutuan',
  'common.welcomeHome': 'Selamat Datang',
  'common.updated': 'Diperbarui {date}',
  'common.hymnsLessons': 'Kidung & Bacaan',
  'common.oldNokiaLite': 'Versi Ringan',
  'common.oldNokiaLiteView': 'Versi Ringan (Nokia)',
  'common.a4Poster': 'Poster A4',
  'common.printPoster': 'Cetak Poster A4',
  'common.pastorLogin': 'Akses Pendeta',
  'common.whatsapp': 'WhatsApp',
  'common.copy': 'Salin',
  'common.copied': 'Tersalin',
  'common.amen': 'Amin',

  // Meta & SEO fallbacks
  'meta.descriptionFallback':
    'Selamat datang di {church} di {city}, {country}. Jadwal ibadah, warta jemaat bulanan, dan lilin doa gratis.',
  'share.whatsappInvite':
    'Mari beribadah bersama di {church} ({city})! Jadwal ibadah, warta & dinding doa: {url}',

  // Utility bar & countdown
  'utility.sundayLocation': 'Ibadah Minggu · {city}, {country}',
  'countdown.today': 'Ibadah Minggu Hari Ini · Selamat Datang!',
  'countdown.tomorrow': 'Ibadah Minggu Berikutnya: Besok',
  'countdown.inDays.one': 'Ibadah Minggu dalam {n} hari',
  'countdown.inDays.other': 'Ibadah Minggu dalam {n} hari',

  // Liturgical seasons
  'season.easter.label': 'Kristus Telah Bangkit · Masa Paskah',
  'season.easter.sub': 'Mari bersekutu dalam Ibadah Kebangkitan bersama seluruh jemaat',
  'season.christmas.label': 'Masa Adven & Natal',
  'season.christmas.sub': 'Merayakan Kelahiran Kristus — Seluruh Keluarga Disambut Hangat',
  'season.harvest.label': 'Masa Syukur & Panen',
  'season.harvest.sub': 'Mengucap Syukur Bersama atas Kesetiaan Tuhan',
  'season.fasting.label': '21 Hari Doa & Puasa',
  'season.fasting.sub': 'Mencari Tuhan Bersama dalam Doa, Firman & Kesatuan Hati',
  'season.revival.label': 'Pekan Kebangunan & Pemuda',
  'season.revival.sub': 'Ibadah Malam Khusus — Undang Sahabat dan Tetangga',

  // Navigation & header
  'nav.ariaLabel': 'Navigasi gereja',
  'nav.services': 'Ibadah',
  'nav.noticeboard': 'Warta',
  'nav.ministries': 'Pelayanan',
  'nav.ourFather': 'Doa Bapa Kami',
  'nav.prayerCandles': 'Lilin Doa',
  'nav.findUs': 'Lokasi',
  'nav.planVisit': 'Rencanakan Kunjungan',
  'nav.planVisitArrow': 'Rencanakan Kunjungan →',
  'brand.logoAlt': 'Logo {church}',

  // Hero
  'hero.welcomeFallback':
    'Selamat datang di {church} di {city}. Baik Anda baru pertama kali hadir maupun sedang mencari rumah rohani, selalu ada tempat bagi Anda di sini.',
  'hero.planFirstVisit': 'Rencanakan Kunjungan Pertama',
  'hero.whatsappChurch': 'WhatsApp Gereja',
  'hero.callChurch': 'Hubungi Gereja',
  'hero.saveSunday': 'Simpan Jadwal',
  'hero.primaryServiceFallback': 'Ibadah Minggu · Terbuka untuk Umum',
  'hero.factGathering': 'Ibadah Utama',
  'hero.factNeighbourhood': 'Lingkungan',
  'hero.factPrayerWall': 'Dinding Doa',
  'hero.candlesBurning.one': '{n} Lilin Menyala',
  'hero.candlesBurning.other': '{n} Lilin Menyala',

  // Pastor desk & Scripture of the Week
  'spotlight.pastorEyebrow': 'Sapaan Gembala',
  'spotlight.thisWeekAt': 'Minggu Ini di {church}',
  'spotlight.announcementFallback':
    'Mari bergabung hari Minggu ini dalam pujian, pembacaan Firman, dan persekutuan yang hangat. Seluruh warga sekitar disambut dengan sukacita.',
  'spotlight.audioFallbackTitle': 'Pesan Suara Mingguan Pendeta',
  'spotlight.scriptureEyebrow': 'Ayat Minggu Ini',
  'spotlight.scriptureCanvasHeading': 'AYAT MINGGU INI',
  'spotlight.downloadVerseCard': 'Unduh Kartu Ayat (Status WhatsApp)',

  // Weekly services & calm first-visit steps
  'services.eyebrow': 'Beribadah Bersama Kami',
  'services.title': 'Jadwal Ibadah Mingguan',
  'services.lead':
    'Datanglah sebagaimana adanya Anda. Ibadah kami penuh sukacita, berpusat pada Firman Tuhan, dan ramah bagi keluarga, mahasiswa, lansia, serta tamu baru.',
  'services.cardNote':
    'Pintu dibuka 20 menit lebih awal. Keluarga, anak-anak, dan tamu baru disambut dengan hangat.',
  'services.fallbackTitle': 'Ibadah Raya Minggu',
  'services.fallbackTime': 'Jadwal diperbarui setiap minggu oleh Pendeta',
  'services.fallbackNote':
    'Hubungi atau kirim pesan WhatsApp ke gereja untuk memastikan jam ibadah Minggu ini.',
  'services.step1Title': 'Hadir dengan hati terbuka',
  'services.step1Body': 'Tidak ada aturan pakaian kaku — datanglah dengan tulus dan nyaman.',
  'services.step2Title': 'Sambutan hangat di pintu',
  'services.step2Body': 'Penyambut jemaat kami siap menyapa dan membantu keluarga Anda mendapatkan tempat duduk.',
  'services.step3Title': 'Ramah tamah seusai ibadah',
  'services.step3Body': 'Luangkan beberapa menit seusai ibadah untuk berkenalan dengan Pendeta dan jemaat.',

  // Monthly Village Noticeboard & Sermons
  'notices.eyebrow': 'Warta Jemaat',
  'notices.sectionTitle': 'Warta Bulanan & Catatan Khotbah',
  'notices.sectionLead':
    'Ikuti kegiatan jemaat bulanan, latihan paduan suara, pelayanan kasih, dan ringkasan khotbah Minggu — nyaman dibaca di setiap ponsel.',
  'notices.upcomingEyebrow': 'Kegiatan Mendatang',
  'notices.panelTitle': 'Papan Warta Bulanan',
  'notices.empty':
    'Belum ada warta bulanan yang diterbitkan. Pendeta dapat membagikan jadwal kegiatan langsung dari ponsel.',
  'notices.viewArchive': 'Lihat Arsip Warta Lengkap →',
  'sermons.eyebrow': 'Pesan Hari Minggu',
  'sermons.panelTitle': 'Catatan Khotbah Mingguan',
  'sermons.listenWatch': 'Dengar / Tonton Rekaman →',
  'sermons.empty':
    'Pokok khotbah mingguan dan bacaan Alkitab akan tampil di sini setelah dibagikan.',

  // Ministries & Fellowships
  'ministries.eyebrow': 'Bersekutu & Melayani',
  'ministries.title': 'Komisi & Persekutuan',
  'ministries.lead':
    'Gereja adalah keluarga sepanjang minggu. Bergabunglah dalam kelompok persekutuan untuk bertumbuh dalam iman dan melayani sesama.',
  'ministries.openToAll': 'Terbuka bagi seluruh warga jemaat dan tetangga sekitar.',
  'ministries.default1.name': 'Ibadah Minggu & Paduan Suara',
  'ministries.default1.schedule': 'Setiap Minggu',
  'ministries.default1.desc': 'Ibadah jemaat, pelayanan paduan suara, dan pujian syukur.',
  'ministries.default2.name': 'Pemuda & Remaja',
  'ministries.default2.schedule': 'Setiap Sabtu',
  'ministries.default2.desc': 'Pendalaman Alkitab, pembinaan, musik, dan persahabatan.',
  'ministries.default3.name': 'Persekutuan Kaum Ibu & Bapak',
  'ministries.default3.schedule': 'Tengah Minggu',
  'ministries.default3.desc': 'Doa bersama, penguatan keluarga, dan kepedulian lingkungan.',
  'ministries.default4.name': 'Anak & Sekolah Minggu',
  'ministries.default4.schedule': 'Saat Ibadah',
  'ministries.default4.desc': 'Cerita Alkitab dan pujian anak dalam suasana aman dan sukacita.',

  // Pray the Our Father (UI chrome only — prayer texts come from our-father.json)
  'ourFather.eyebrow': 'Berdoa Bersama Seluruh Dunia',
  'ourFather.title': 'Doa Bapa Kami',
  'ourFather.liteTitle': 'DOA BAPA KAMI',
  'ourFather.lead':
    'Doa yang diajarkan Tuhan Yesus, didoakan setiap hari oleh umat Kristen di segala bangsa. Doakan bersama {church} — lalu ketuk Amin.',
  'ourFather.fallbackNote':
    'Kami belum memiliki naskah terperiksa dalam bahasa {country}, sehingga ditampilkan dalam bahasa Inggris.',
  'ourFather.toggleEnglish': 'Tampilkan bahasa Inggris di bawah tiap baris',
  'ourFather.reviewNote': 'Naskah ini sedang menunggu pemeriksaan penutur asli.',
  'ourFather.thanks': 'Amin. Terima kasih telah berdoa bersama {church}.',
  'ourFather.amenBtn': 'Amin — saya telah berdoa',
  'ourFather.amenBtnLite': 'Amin - saya telah berdoa',
  'ourFather.globeLink': 'Berdoa bersama seluruh dunia →',
  'ourFather.globeLinkLite': 'Berdoa bersama seluruh dunia',
  'ourFather.prayed.zero': 'Jadilah yang pertama berdoa melalui gereja ini hari ini.',
  'ourFather.prayed.one': 'Didoakan satu kali melalui gereja ini.',
  'ourFather.prayed.other': 'Didoakan {n} kali melalui gereja ini.',

  // Prayer Candle Sanctuary
  'prayer.eyebrow': 'Dinding Doa Digital Gratis',
  'prayer.title': 'Nyalakan Lilin Doa Gratis',
  'prayer.lead':
    'Siapa pun — baik di {city} maupun di perantauan — dapat menyalakan lilin doa gratis di sini. Jemaat kami turut mendoakan setiap pokok doa.',
  'prayer.candleLitLabel.one': 'Lilin Menyala',
  'prayer.candleLitLabel.other': 'Lilin Menyala',
  'prayer.emptyHint': 'Jadilah yang pertama menyalakan lilin doa bagi keluarga atau lingkungan Anda hari ini.',
  'prayer.litInPrayer': 'menyalakan lilin dalam doa',
  'prayer.formEyebrow': 'Bagikan Pokok Doa',
  'prayer.formTitle': 'Tambahkan Lilin Doa Anda',
  'prayer.litBanner': 'Lilin doa Anda telah menyala. Kiranya damai sejahtera Tuhan menyertai Anda.',
  'prayer.firstNameLabel': 'Nama Depan (opsional)',
  'prayer.firstNamePlaceholder': 'mis. Hana atau Anonim',
  'prayer.intentionLabel': 'Pokok Doa Singkat (opsional)',
  'prayer.intentionPlaceholder': 'mis. Damai sejahtera, kesembuhan, atau ucapan syukur keluarga',
  'prayer.submitBtn': 'Nyalakan Lilin Doa Gratis',

  // Custom church blocks
  'customBlocks.eyebrow': 'Kegiatan Pelayanan',
  'customBlocks.title': 'Pelayanan & Kasih Jemaat',
  'customBlocks.lead': 'Program khusus, diakonia, dan kegiatan pelayanan dari {church}.',
  'customBlocks.defaultBadge': 'Kegiatan Gereja',

  // Congregation photo gallery
  'gallery.eyebrow': 'Hidup Bersekutu',
  'gallery.title': 'Momen Kebersamaan Jemaat',
  'gallery.leadWithPhotos': 'Ketuk foto untuk melihat ukuran penuh.',
  'gallery.leadEmpty':
    'Foto asli keluarga jemaat dan lingkungan kami — diunggah langsung oleh Pendeta tanpa gambar stok buatan.',
  'gallery.slot1.label': '01 · Ruang Ibadah & Paduan Suara',
  'gallery.slot1.title': 'Suasana Ibadah Minggu',
  'gallery.slot1.desc': 'Tambahkan foto asli ruang ibadah, paduan suara, atau jemaat yang beribadah.',
  'gallery.slot2.label': '02 · Ramah Tamah',
  'gallery.slot2.title': 'Kebersamaan Seusai Ibadah',
  'gallery.slot2.desc': 'Tampilkan keluarga, lansia, dan pemuda yang saling menyapa di halaman gereja.',
  'gallery.slot3.label': '03 · Diakonia & Masyarakat',
  'gallery.slot3.title': 'Melayani Sesama',
  'gallery.slot3.desc': 'Bagikan momen bakti sosial, kegiatan pemuda, atau kunjungan kasih.',

  // Plan a Visit & Private Message to Pastor
  'visit.eyebrow': 'Anda Disambut Hangat',
  'visit.sectionTitle': 'Rencanakan Kunjungan atau Hubungi Pendeta',
  'visit.sectionLead':
    'Beri tahu kedatangan Anda agar kami dapat menyambut di pintu gereja, atau kirim pesan pribadi kepada Pendeta.',
  'visit.guestsEyebrow': 'Tamu Pertama Kali',
  'visit.title': 'Rencanakan Kunjungan Minggu Pertama Anda',
  'visit.lead': 'Tinggalkan nama Anda dan kami akan menyiapkan sambutan hangat bagi Anda sekeluarga.',
  'visit.okBanner':
    'Terima kasih! Pendeta telah menerima kabar kunjungan Anda dan menantikan kehadiran Anda.',
  'visit.nameLabel': 'Nama Anda',
  'visit.namePlaceholder': 'Nama lengkap',
  'visit.phoneLabel': 'Telepon / WhatsApp (opsional)',
  'visit.phonePlaceholder': '+62 ...',
  'visit.dateLabel': 'Minggu Kapan?',
  'visit.datePlaceholder': 'mis. Minggu Ini',
  'visit.guestsLabel': 'Jumlah Orang',
  'visit.notesLabel': 'Catatan tambahan (opsional)',
  'visit.notesPlaceholder': 'mis. Membawa 2 anak untuk Sekolah Minggu',
  'visit.submitBtn': 'Konfirmasi Kunjungan',

  'care.eyebrow': 'Pelayanan Pastoral',
  'care.title': 'Pesan Pribadi kepada Pendeta',
  'care.lead':
    'Membutuhkan doa pribadi, pertanyaan pemberkatan nikah atau baptisan, penghiburan kedukaan, atau kunjungan rumah sakit? Hanya Pendeta yang membaca pesan ini.',
  'care.okBanner': 'Pesan pribadi Anda telah terkirim kepada Pendeta.',
  'care.namePlaceholder': 'Nama Anda',
  'care.topicLabel': 'Bagaimana Pendeta Dapat Membantu?',
  'care.topic1': 'Doa & Konseling Pribadi',
  'care.topic2': 'Pemberkatan Pernikahan',
  'care.topic3': 'Baptisan / Penyerahan Anak',
  'care.topic4': 'Pelayanan Kedukaan & Penghiburan',
  'care.topic5': 'Kunjungan Rumah Sakit atau Rumah',
  'care.topic6': 'Ibadah Syukur Keluarga',
  'care.topic7': 'Bergabung dalam Pelayanan / Jemaat Baru',
  'care.messageLabel': 'Pesan Pribadi atau Pokok Doa',
  'care.messagePlaceholder': 'Tuliskan pesan rahasia Anda kepada Pendeta...',
  'care.submitBtn': 'Kirim Pesan Pribadi',

  // Testimonies & 5-Star Google Review
  'testimonies.eyebrow': 'Kisah Iman',
  'testimonies.title': 'Ucapan Syukur & Kesaksian Jemaat',
  'testimonies.empty':
    'Jadilah yang pertama membagikan pokok ucapan syukur atau kesaksian jawaban doa.',
  'testimonies.praiseBtn': 'Puji Tuhan',
  'testimonies.okBanner': 'Puji Tuhan! Kesaksian Anda telah dibagikan kepada keluarga jemaat.',
  'testimonies.firstNameLabel': 'Nama Depan (opsional)',
  'testimonies.firstNamePlaceholder': 'mis. Marta',
  'testimonies.bodyLabel': 'Bagikan Ucapan Syukur',
  'testimonies.bodyPlaceholder': 'Ceritakan berkat yang Anda syukuri minggu ini...',
  'testimonies.submitBtn': 'Bagikan Kesaksian',

  'review.eyebrow': 'Bantu Sesama Menemukan Kami',
  'review.starsAria': '5 dari 5 bintang',
  'review.title': 'Diberkati melalui {church}?',
  'review.lead':
    'Ulasan singkat bintang 5 di Google Maps membantu keluarga baru, mahasiswa, dan pendatang di {city} menemukan gereja yang hangat.',
  'review.leaveReviewBtn': 'Tulis Ulasan Google →',
  'review.inviteFriendBtn': 'Undang Sahabat',

  // Find Us, Giving & Stay Connected
  'findUs.eyebrow': 'Lokasi & Kontak',
  'findUs.title': 'Cara Menemukan Kami',
  'findUs.openMapsBtn': 'Buka di Google Maps',
  'findUs.saveContactBtn': 'Simpan Kontak Gereja',

  'giving.eyebrow': 'Mendukung Pelayanan',
  'giving.title': 'Persembahan & Diakonia ({method})',
  'giving.lead':
    'Salurkan persembahan langsung ke gereja melalui {method} resmi. Tanpa perantara dan tanpa potongan biaya dari situs ini.',
  'giving.paybillLabel': 'Nomor / Rekening {method}',
  'giving.accountLabel': 'Atas Nama / Keterangan',
  'giving.projectReached': '{pct}% tercapai',
  'giving.projectProgress': '{currency} {raised} terkumpul dari target {currency} {goal}',
  'giving.unableInPerson': 'Belum dapat hadir langsung?',
  'giving.openLivestreamArrow': 'Buka Siaran Langsung Gereja →',

  'connect.eyebrow': 'Tetap Terhubung',
  'connect.title': 'Simpan & Bagikan Informasi Gereja',
  'connect.lead':
    'Simpan nomor telepon gereja, tambahkan jadwal ibadah Minggu ke kalender, atau undang tetangga lewat WhatsApp.',
  'connect.addSundayBtn': 'Tambahkan ke Kalender',
  'connect.shareWhatsappBtn': 'Bagikan di WhatsApp',
  'connect.watchOnline': 'Tonton Daring',

  // Footer, Mobile Dock & Lightbox
  'draft.unclaimedNotice':
    'Pratinjau belum diklaim — rincian akan dikonfirmasi pihak gereja sebelum diterbitkan.',
  'footer.tagline': '{location} · Tanpa iklan · Situs web gereja gratis',
  'footer.monthlyNoticeboard': 'Warta Bulanan',
  'footer.downloadHtml': 'Unduh HTML',
  'dock.ariaLabel': 'Tindakan cepat',
  'dock.call': 'Telepon',
  'dock.findUs': 'Peta',
  'dock.notices': 'Warta',
  'dock.prayer': 'Doa',
  'dock.visit': 'Kunjungan',
  'lightbox.ariaLabel': 'Pratinjau foto',
  'lightbox.closeAria': 'Tutup foto',

  // Old Nokia / Opera Mini Lite View
  'lite.servicesPending': 'Jadwal ibadah segera dikonfirmasi oleh pendeta.',
  'lite.noticesHeading': 'WARTA JEMAAT BULANAN',
  'lite.viewAllNotices': 'Lihat Semua Warta',
  'lite.mobileMoneyDefault': 'Transfer / QRIS',
  'lite.projectLabel': 'PROYEK:',
  'lite.givingHeading': 'PERSEMBAHAN ({method})',
  'lite.paybillLabel': 'Nomor/Rek.:',
  'lite.accountLabel': 'Keterangan:',
  'lite.watchHeading': 'SIARAN DARING',
  'lite.openLivestream': 'Buka Siaran Langsung',
  'lite.candleHeading': 'NYALAKAN LILIN DOA GRATIS',
  'lite.candleLitBanner': 'Lilin doa telah menyala. Damai menyertai Anda.',
  'lite.candlesBurning.one': '{n} lilin menyala di {church}.',
  'lite.candlesBurning.other': '{n} lilin menyala di {church}.',
  'lite.firstNameLabel': 'Nama Depan (opsional):',
  'lite.shortPrayerLabel': 'Doa Singkat (opsional):',
  'lite.lightCandleBtn': 'Nyalakan Lilin',
  'lite.litACandle': 'menyalakan lilin',
  'lite.amenCount': 'Amin ({n})',
  'lite.seasonBanner': 'MASA: {season}',
  'lite.metaStamp': 'Ringan · {date}',
  'lite.thisWeek': 'MINGGU INI:',
  'lite.servicesHeading': 'JADWAL IBADAH',
  'lite.findUsHeading': 'LOKASI GEREJA',
  'lite.callHeading': 'HUBUNGI GEREJA',
  'lite.callBtn': 'Telepon {phone}',
  'lite.imagesSkipped': 'Gambar dilewati untuk menghemat kuota data.',
  'lite.fullView': 'Tampilan Smartphone'
};

export const id: LocaleBundle = {
  code: 'id',
  endonym: 'Bahasa Indonesia',
  englishName: 'Indonesian',
  dir: 'ltr',
  review: 'needs-review',
  messages: ID_MESSAGES
};

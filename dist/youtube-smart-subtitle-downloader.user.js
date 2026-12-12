// ==UserScript==
// @name         YouTube Smart Subtitle Downloader
// @name:ru      YouTube Smart Subtitle Downloader
// @namespace    https://github.com/OlyoshaOlyosha
// @description  Compact subtitle list for YouTube videos and Shorts with TXT/SRT download, PoToken capture and support for captions from the VOT voice-translation script.
// @description:ru Компактный список субтитров для видео и Shorts на YouTube со скачиванием в TXT/SRT, перехватом PoToken и поддержкой субтитров из скрипта голосового перевода VOT.
// @author       OlyoshaOlyosha
// @version      1.2.0
// @license      MIT
// @icon         https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/img/icon.svg
// @homepageURL  https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader
// @supportURL   https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/issues
// @updateURL    https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js
// @downloadURL  https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js
// @match        *://*.youtube.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_notification
// @grant        GM_registerMenuCommand
// @run-at       document-start
// @connect      youtube.com
// @connect      googlevideo.com
// @connect      sponsor.ajay.app
// ==/UserScript==
(() => {
  // src/state.js
  var state = {
    nativeCaptions: [],
    votCaptions: [],
    uiContainer: null
  };

  // src/locales/en.js
  var en_default = {
    "app.shortName": "Subtitles",
    "captions.vot": "VOT (Translation)",
    "captions.votSrt": "VOT (SRT)",
    "captions.votShort": "VOT",
    "captions.autoSuffix": " (auto)",
    "ui.subtitles": "Subtitles:",
    "ui.collapse": "▲ Collapse",
    "ui.more": "▼ More ({count})",
    "notify.saved": "File saved as .{ext}",
    "notify.fileError": "File processing error: {message}",
    "notify.noToken": "No token received ({reason}). Enable subtitles manually and click the language again.",
    "notify.noTokenNoButton": "caption button not found",
    "notify.noTokenNotIntercepted": "subtitles are on but the request was not intercepted",
    "notify.captionsUnavailable": "this video has no captions available",
    "notify.empty": "Empty response. Enable subtitles manually and try again.",
    "notify.httpError": "HTTP error: {status}",
    "notify.rateLimited": "YouTube is rate-limiting caption requests ({seconds}s left). Wait and try again.",
    "settings.menu": "⚙️ Subtitle settings",
    "settings.title": "⚙️ Subtitle settings",
    "settings.placement": "Placement",
    "settings.placementLikes": "Left of the likes (dropdown)",
    "settings.placementMiddle": "Under the channel name",
    "settings.colors": "Colors",
    "settings.colorManual": "Blue",
    "settings.colorManualDesc": "manual",
    "settings.colorAuto": "Gray",
    "settings.colorAutoDesc": "auto",
    "settings.colorVot": "Orange",
    "settings.colorVotDesc": "VOT",
    "settings.language": "Language",
    "settings.devMode": "Developer mode",
    "settings.devModeHint": "Show diagnostics on the page",
    "settings.diagnostics": "Diagnostics",
    "settings.copyDiagnostics": "Copy diagnostics",
    "settings.reportIssue": "Report an issue",
    "notify.copied": "Diagnostics copied - paste them into the issue",
    "notify.copyFailed": "Could not copy the diagnostics",
    "settings.sbHint": "Skip SponsorBlock segments when downloading (native captions only)",
    "sb.cat.sponsor": "Sponsor",
    "sb.cat.selfpromo": "Self-promotion",
    "sb.cat.exclusive_access": "Exclusive access",
    "sb.cat.interaction": "Interaction",
    "sb.cat.intro": "Intro",
    "sb.cat.outro": "Outro",
    "sb.cat.preview": "Preview",
    "sb.cat.hook": "Hook",
    "sb.cat.filler": "Filler",
    "sb.cat.music_offtopic": "Music off-topic"
  };

  // src/locales/ru.js
  var ru_default = {
    "app.shortName": "Субтитры",
    "captions.vot": "VOT (Перевод)",
    "captions.votSrt": "VOT (SRT)",
    "captions.votShort": "VOT",
    "captions.autoSuffix": " (авто)",
    "ui.subtitles": "Субтитры:",
    "ui.collapse": "▲ Свернуть",
    "ui.more": "▼ Ещё ({count})",
    "notify.saved": "Файл сохранён как .{ext}",
    "notify.fileError": "Ошибка обработки файла: {message}",
    "notify.noToken": "Токен не получен ({reason}). Включи субтитры вручную и нажми язык снова.",
    "notify.noTokenNoButton": "кнопка субтитров не найдена",
    "notify.noTokenNotIntercepted": "субтитры включены, но запрос не перехвачен",
    "notify.captionsUnavailable": "у этого видео нет доступных субтитров",
    "notify.empty": "Пустой ответ. Включите субтитры вручную и попробуйте снова.",
    "notify.httpError": "Ошибка HTTP: {status}",
    "notify.rateLimited": "YouTube ограничил запросы к субтитрам (осталось {seconds} с). Подожди и попробуй снова.",
    "settings.menu": "⚙️ Настройки субтитров",
    "settings.title": "⚙️ Настройки субтитров",
    "settings.placement": "Расположение",
    "settings.placementLikes": "Слева от лайков (Dropdown)",
    "settings.placementMiddle": "Под названием канала",
    "settings.colors": "Цвета",
    "settings.colorManual": "Синий",
    "settings.colorManualDesc": "ручные",
    "settings.colorAuto": "Серый",
    "settings.colorAutoDesc": "авто",
    "settings.colorVot": "Оранжевый",
    "settings.colorVotDesc": "VOT",
    "settings.language": "Язык",
    "settings.devMode": "Режим разработчика",
    "settings.devModeHint": "Показывать диагностику на странице",
    "settings.diagnostics": "Диагностика",
    "settings.copyDiagnostics": "Скопировать диагностику",
    "settings.reportIssue": "Сообщить о проблеме",
    "notify.copied": "Диагностика скопирована — вставь её в issue",
    "notify.copyFailed": "Не удалось скопировать диагностику",
    "settings.sbHint": "Пропускать сегменты SponsorBlock при скачивании (только родные субтитры)",
    "sb.cat.sponsor": "Спонсор",
    "sb.cat.selfpromo": "Самореклама",
    "sb.cat.exclusive_access": "Эксклюзив",
    "sb.cat.interaction": "Взаимодействие",
    "sb.cat.intro": "Интро",
    "sb.cat.outro": "Аутро",
    "sb.cat.preview": "Превью",
    "sb.cat.hook": "Хук",
    "sb.cat.filler": "Фиоллер",
    "sb.cat.music_offtopic": "Музыка"
  };

  // src/locales/es.js
  var es_default = {
    "app.shortName": "Subtítulos",
    "captions.vot": "VOT (Traducción)",
    "captions.votSrt": "VOT (SRT)",
    "captions.votShort": "VOT",
    "captions.autoSuffix": " (auto)",
    "ui.subtitles": "Subtítulos:",
    "ui.collapse": "▲ Contraer",
    "ui.more": "▼ Más ({count})",
    "notify.saved": "Archivo guardado como .{ext}",
    "notify.fileError": "Error al procesar el archivo: {message}",
    "notify.noToken": "No se recibió el token ({reason}). Activa los subtítulos manualmente y vuelve a pulsar el idioma.",
    "notify.noTokenNoButton": "botón de subtítulos no encontrado",
    "notify.noTokenNotIntercepted": "los subtítulos están activados pero la petición no se interceptó",
    "notify.captionsUnavailable": "este vídeo no tiene subtítulos disponibles",
    "notify.empty": "Respuesta vacía. Activa los subtítulos manualmente e inténtalo de nuevo.",
    "notify.httpError": "Error HTTP: {status}",
    "notify.rateLimited": "YouTube está limitando las peticiones de subtítulos (quedan {seconds} s). Espera e inténtalo de nuevo.",
    "settings.menu": "⚙️ Ajustes de subtítulos",
    "settings.title": "⚙️ Ajustes de subtítulos",
    "settings.placement": "Ubicación",
    "settings.placementLikes": "A la izquierda de los me gusta (desplegable)",
    "settings.placementMiddle": "Debajo del nombre del canal",
    "settings.colors": "Colores",
    "settings.colorManual": "Azul",
    "settings.colorManualDesc": "manuales",
    "settings.colorAuto": "Gris",
    "settings.colorAutoDesc": "automáticos",
    "settings.colorVot": "Naranja",
    "settings.colorVotDesc": "VOT",
    "settings.language": "Idioma",
    "settings.devMode": "Modo desarrollador",
    "settings.devModeHint": "Mostrar diagnóstico en la página",
    "settings.diagnostics": "Diagnóstico",
    "settings.copyDiagnostics": "Copiar diagnóstico",
    "settings.reportIssue": "Informar de un problema",
    "notify.copied": "Diagnóstico copiado: pégalo en la incidencia",
    "notify.copyFailed": "No se pudo copiar el diagnóstico",
    "settings.sbHint": "Omitir segmentos de SponsorBlock al descargar (solo subtítulos nativos)",
    "sb.cat.sponsor": "Patrocinio",
    "sb.cat.selfpromo": "Autopromoción",
    "sb.cat.exclusive_access": "Acceso exclusivo",
    "sb.cat.interaction": "Interacción",
    "sb.cat.intro": "Intro",
    "sb.cat.outro": "Outro",
    "sb.cat.preview": "Vista previa",
    "sb.cat.hook": "Gancho",
    "sb.cat.filler": "Relleno",
    "sb.cat.music_offtopic": "Música fuera de tema"
  };

  // src/locales/pt.js
  var pt_default = {
    "app.shortName": "Legendas",
    "captions.vot": "VOT (Tradução)",
    "captions.votSrt": "VOT (SRT)",
    "captions.votShort": "VOT",
    "captions.autoSuffix": " (auto)",
    "ui.subtitles": "Legendas:",
    "ui.collapse": "▲ Recolher",
    "ui.more": "▼ Mais ({count})",
    "notify.saved": "Arquivo salvo como .{ext}",
    "notify.fileError": "Erro ao processar o arquivo: {message}",
    "notify.noToken": "Token não recebido ({reason}). Ative as legendas manualmente e clique no idioma novamente.",
    "notify.noTokenNoButton": "botão de legendas não encontrado",
    "notify.noTokenNotIntercepted": "as legendas estão ativas, mas a requisição não foi interceptada",
    "notify.captionsUnavailable": "este vídeo não tem legendas disponíveis",
    "notify.empty": "Resposta vazia. Ative as legendas manualmente e tente novamente.",
    "notify.httpError": "Erro HTTP: {status}",
    "notify.rateLimited": "O YouTube está limitando as requisições de legendas ({seconds} s restantes). Aguarde e tente novamente.",
    "settings.menu": "⚙️ Configurações de legendas",
    "settings.title": "⚙️ Configurações de legendas",
    "settings.placement": "Posição",
    "settings.placementLikes": "À esquerda dos gostei (menu suspenso)",
    "settings.placementMiddle": "Abaixo do nome do canal",
    "settings.colors": "Cores",
    "settings.colorManual": "Azul",
    "settings.colorManualDesc": "manuais",
    "settings.colorAuto": "Cinza",
    "settings.colorAutoDesc": "automáticas",
    "settings.colorVot": "Laranja",
    "settings.colorVotDesc": "VOT",
    "settings.language": "Idioma",
    "settings.devMode": "Modo desenvolvedor",
    "settings.devModeHint": "Mostrar diagnóstico na página",
    "settings.diagnostics": "Diagnóstico",
    "settings.copyDiagnostics": "Copiar diagnóstico",
    "settings.reportIssue": "Reportar um problema",
    "notify.copied": "Diagnóstico copiado: cole na issue",
    "notify.copyFailed": "Não foi possível copiar o diagnóstico",
    "settings.sbHint": "Pular segmentos do SponsorBlock ao baixar (somente legendas nativas)",
    "sb.cat.sponsor": "Patrocínio",
    "sb.cat.selfpromo": "Autopromoção",
    "sb.cat.exclusive_access": "Acesso exclusivo",
    "sb.cat.interaction": "Interação",
    "sb.cat.intro": "Intro",
    "sb.cat.outro": "Outro",
    "sb.cat.preview": "Prévia",
    "sb.cat.hook": "Gancho",
    "sb.cat.filler": "Enchimento",
    "sb.cat.music_offtopic": "Música fora do tema"
  };

  // src/locales/hi.js
  var hi_default = {
    "app.shortName": "सबटाइटल",
    "captions.vot": "VOT (अनुवाद)",
    "captions.votSrt": "VOT (SRT)",
    "captions.votShort": "VOT",
    "captions.autoSuffix": " (ऑटो)",
    "ui.subtitles": "सबटाइटल:",
    "ui.collapse": "▲ छोटा करें",
    "ui.more": "▼ और ({count})",
    "notify.saved": "फ़ाइल .{ext} के रूप में सहेजी गई",
    "notify.fileError": "फ़ाइल प्रोसेस करने में त्रुटि: {message}",
    "notify.noToken": "टोकन नहीं मिला ({reason}). सबटाइटल मैन्युअली चालू करें और भाषा पर फिर क्लिक करें।",
    "notify.noTokenNoButton": "सबटाइटल बटन नहीं मिला",
    "notify.noTokenNotIntercepted": "सबटाइटल चालू हैं, लेकिन अनुरोध पकड़ा नहीं गया",
    "notify.captionsUnavailable": "इस वीडियो में सबटाइटल उपलब्ध नहीं हैं",
    "notify.empty": "खाली जवाब। सबटाइटल मैन्युअली चालू करें और फिर कोशिश करें।",
    "notify.httpError": "HTTP त्रुटि: {status}",
    "notify.rateLimited": "YouTube सबटाइटल अनुरोध सीमित कर रहा है ({seconds} सेकंड बाकी)। प्रतीक्षा करें और फिर कोशिश करें।",
    "settings.menu": "⚙️ सबटाइटल सेटिंग्स",
    "settings.title": "⚙️ सबटाइटल सेटिंग्स",
    "settings.placement": "स्थान",
    "settings.placementLikes": "लाइक के बाईं ओर (ड्रॉपडाउन)",
    "settings.placementMiddle": "चैनल नाम के नीचे",
    "settings.colors": "रंग",
    "settings.colorManual": "नीला",
    "settings.colorManualDesc": "मैन्युअल",
    "settings.colorAuto": "धूसर",
    "settings.colorAutoDesc": "ऑटो",
    "settings.colorVot": "नारंगी",
    "settings.colorVotDesc": "VOT",
    "settings.language": "भाषा",
    "settings.devMode": "डेवलपर मोड",
    "settings.devModeHint": "पेज पर डायग्नोस्टिक्स दिखाएँ",
    "settings.diagnostics": "डायग्नोस्टिक्स",
    "settings.copyDiagnostics": "डायग्नोस्टिक्स कॉपी करें",
    "settings.reportIssue": "समस्या की रिपोर्ट करें",
    "notify.copied": "डायग्नोस्टिक्स कॉपी हो गया - इसे issue में पेस्ट करें",
    "notify.copyFailed": "डायग्नोस्टिक्स कॉपी नहीं हो सका",
    "settings.sbHint": "डाउनलोड करते समय SponsorBlock सेगमेंट छोड़ें (केवल मूल सबटाइटल)",
    "sb.cat.sponsor": "स्पॉन्सर",
    "sb.cat.selfpromo": "स्व-प्रचार",
    "sb.cat.exclusive_access": "विशेष एक्सेस",
    "sb.cat.interaction": "इंटरैक्शन",
    "sb.cat.intro": "इंट्रो",
    "sb.cat.outro": "आउट्रो",
    "sb.cat.preview": "प्रीव्यू",
    "sb.cat.hook": "हुक",
    "sb.cat.filler": "भराव",
    "sb.cat.music_offtopic": "असंबद्ध संगीत"
  };

  // src/locales/id.js
  var id_default = {
    "app.shortName": "Subtitle",
    "captions.vot": "VOT (Terjemahan)",
    "captions.votSrt": "VOT (SRT)",
    "captions.votShort": "VOT",
    "captions.autoSuffix": " (otomatis)",
    "ui.subtitles": "Subtitle:",
    "ui.collapse": "▲ Ringkas",
    "ui.more": "▼ Lainnya ({count})",
    "notify.saved": "Berkas disimpan sebagai .{ext}",
    "notify.fileError": "Gagal memproses berkas: {message}",
    "notify.noToken": "Token tidak diterima ({reason}). Aktifkan subtitle secara manual lalu klik bahasanya lagi.",
    "notify.noTokenNoButton": "tombol subtitle tidak ditemukan",
    "notify.noTokenNotIntercepted": "subtitle aktif tetapi permintaan tidak tertangkap",
    "notify.captionsUnavailable": "video ini tidak punya subtitle",
    "notify.empty": "Respons kosong. Aktifkan subtitle secara manual lalu coba lagi.",
    "notify.httpError": "Kesalahan HTTP: {status}",
    "notify.rateLimited": "YouTube membatasi permintaan subtitle ({seconds} dtk tersisa). Tunggu lalu coba lagi.",
    "settings.menu": "⚙️ Pengaturan subtitle",
    "settings.title": "⚙️ Pengaturan subtitle",
    "settings.placement": "Posisi",
    "settings.placementLikes": "Di kiri tombol suka (dropdown)",
    "settings.placementMiddle": "Di bawah nama kanal",
    "settings.colors": "Warna",
    "settings.colorManual": "Biru",
    "settings.colorManualDesc": "manual",
    "settings.colorAuto": "Abu-abu",
    "settings.colorAutoDesc": "otomatis",
    "settings.colorVot": "Oranye",
    "settings.colorVotDesc": "VOT",
    "settings.language": "Bahasa",
    "settings.devMode": "Mode pengembang",
    "settings.devModeHint": "Tampilkan diagnostik di halaman",
    "settings.diagnostics": "Diagnostik",
    "settings.copyDiagnostics": "Salin diagnostik",
    "settings.reportIssue": "Laporkan masalah",
    "notify.copied": "Diagnostik disalin - tempel ke issue",
    "notify.copyFailed": "Gagal menyalin diagnostik",
    "settings.sbHint": "Lewati segmen SponsorBlock saat mengunduh (hanya subtitle asli)",
    "sb.cat.sponsor": "Sponsor",
    "sb.cat.selfpromo": "Promosi diri",
    "sb.cat.exclusive_access": "Akses eksklusif",
    "sb.cat.interaction": "Interaksi",
    "sb.cat.intro": "Intro",
    "sb.cat.outro": "Outro",
    "sb.cat.preview": "Pratinjau",
    "sb.cat.hook": "Hook",
    "sb.cat.filler": "Pengisi",
    "sb.cat.music_offtopic": "Musik di luar topik"
  };

  // src/locales/de.js
  var de_default = {
    "app.shortName": "Untertitel",
    "captions.vot": "VOT (Übersetzung)",
    "captions.votSrt": "VOT (SRT)",
    "captions.votShort": "VOT",
    "captions.autoSuffix": " (auto)",
    "ui.subtitles": "Untertitel:",
    "ui.collapse": "▲ Einklappen",
    "ui.more": "▼ Mehr ({count})",
    "notify.saved": "Datei gespeichert als .{ext}",
    "notify.fileError": "Fehler bei der Dateiverarbeitung: {message}",
    "notify.noToken": "Kein Token erhalten ({reason}). Untertitel manuell einschalten und die Sprache erneut anklicken.",
    "notify.noTokenNoButton": "Untertitel-Schaltfläche nicht gefunden",
    "notify.noTokenNotIntercepted": "Untertitel sind an, aber die Anfrage wurde nicht abgefangen",
    "notify.captionsUnavailable": "für dieses Video sind keine Untertitel verfügbar",
    "notify.empty": "Leere Antwort. Untertitel manuell einschalten und erneut versuchen.",
    "notify.httpError": "HTTP-Fehler: {status}",
    "notify.rateLimited": "YouTube begrenzt Untertitel-Anfragen ({seconds} s übrig). Warten und erneut versuchen.",
    "settings.menu": "⚙️ Untertitel-Einstellungen",
    "settings.title": "⚙️ Untertitel-Einstellungen",
    "settings.placement": "Position",
    "settings.placementLikes": "Links neben den Likes (Dropdown)",
    "settings.placementMiddle": "Unter dem Kanalnamen",
    "settings.colors": "Farben",
    "settings.colorManual": "Blau",
    "settings.colorManualDesc": "manuell",
    "settings.colorAuto": "Grau",
    "settings.colorAutoDesc": "automatisch",
    "settings.colorVot": "Orange",
    "settings.colorVotDesc": "VOT",
    "settings.language": "Sprache",
    "settings.devMode": "Entwicklermodus",
    "settings.devModeHint": "Diagnose auf der Seite anzeigen",
    "settings.diagnostics": "Diagnose",
    "settings.copyDiagnostics": "Diagnose kopieren",
    "settings.reportIssue": "Problem melden",
    "notify.copied": "Diagnose kopiert - in das Issue einfügen",
    "notify.copyFailed": "Diagnose konnte nicht kopiert werden",
    "settings.sbHint": "SponsorBlock-Abschnitte beim Herunterladen überspringen (nur native Untertitel)",
    "sb.cat.sponsor": "Sponsor",
    "sb.cat.selfpromo": "Eigenwerbung",
    "sb.cat.exclusive_access": "Exklusiver Zugang",
    "sb.cat.interaction": "Interaktion",
    "sb.cat.intro": "Intro",
    "sb.cat.outro": "Outro",
    "sb.cat.preview": "Vorschau",
    "sb.cat.hook": "Hook",
    "sb.cat.filler": "Füller",
    "sb.cat.music_offtopic": "Musik off-topic"
  };

  // src/locales/fr.js
  var fr_default = {
    "app.shortName": "Sous-titres",
    "captions.vot": "VOT (Traduction)",
    "captions.votSrt": "VOT (SRT)",
    "captions.votShort": "VOT",
    "captions.autoSuffix": " (auto)",
    "ui.subtitles": "Sous-titres :",
    "ui.collapse": "▲ Réduire",
    "ui.more": "▼ Plus ({count})",
    "notify.saved": "Fichier enregistré en .{ext}",
    "notify.fileError": "Erreur lors du traitement du fichier : {message}",
    "notify.noToken": "Jeton non reçu ({reason}). Activez les sous-titres manuellement et cliquez à nouveau sur la langue.",
    "notify.noTokenNoButton": "bouton des sous-titres introuvable",
    "notify.noTokenNotIntercepted": "les sous-titres sont activés mais la requête n’a pas été interceptée",
    "notify.captionsUnavailable": "cette vidéo n’a pas de sous-titres disponibles",
    "notify.empty": "Réponse vide. Activez les sous-titres manuellement et réessayez.",
    "notify.httpError": "Erreur HTTP : {status}",
    "notify.rateLimited": "YouTube limite les requêtes de sous-titres ({seconds} s restantes). Attendez et réessayez.",
    "settings.menu": "⚙️ Paramètres des sous-titres",
    "settings.title": "⚙️ Paramètres des sous-titres",
    "settings.placement": "Emplacement",
    "settings.placementLikes": "À gauche des « J’aime » (menu déroulant)",
    "settings.placementMiddle": "Sous le nom de la chaîne",
    "settings.colors": "Couleurs",
    "settings.colorManual": "Bleu",
    "settings.colorManualDesc": "manuels",
    "settings.colorAuto": "Gris",
    "settings.colorAutoDesc": "automatiques",
    "settings.colorVot": "Orange",
    "settings.colorVotDesc": "VOT",
    "settings.language": "Langue",
    "settings.devMode": "Mode développeur",
    "settings.devModeHint": "Afficher les diagnostics sur la page",
    "settings.diagnostics": "Diagnostic",
    "settings.copyDiagnostics": "Copier le diagnostic",
    "settings.reportIssue": "Signaler un problème",
    "notify.copied": "Diagnostic copié - collez-le dans l’issue",
    "notify.copyFailed": "Impossible de copier le diagnostic",
    "settings.sbHint": "Ignorer les segments SponsorBlock au téléchargement (sous-titres natifs uniquement)",
    "sb.cat.sponsor": "Sponsor",
    "sb.cat.selfpromo": "Auto-promotion",
    "sb.cat.exclusive_access": "Accès exclusif",
    "sb.cat.interaction": "Interaction",
    "sb.cat.intro": "Intro",
    "sb.cat.outro": "Outro",
    "sb.cat.preview": "Aperçu",
    "sb.cat.hook": "Accroche",
    "sb.cat.filler": "Remplissage",
    "sb.cat.music_offtopic": "Musique hors sujet"
  };

  // src/i18n.js
  var locales = { en: en_default, ru: ru_default, es: es_default, pt: pt_default, hi: hi_default, id: id_default, de: de_default, fr: fr_default };
  var languageNames = {
    en: "English",
    ru: "Русский",
    es: "Español",
    pt: "Português (BR)",
    hi: "हिन्दी",
    id: "Bahasa Indonesia",
    de: "Deutsch",
    fr: "Français"
  };
  function detectLanguage() {
    const nav = (navigator.language || "en").slice(0, 2).toLowerCase();
    return locales[nav] ? nav : "en";
  }
  var storedLanguage = GM_getValue("language", "");
  var language = locales[storedLanguage] ? storedLanguage : detectLanguage();
  var getLanguage = () => language;
  function setLanguage(value) {
    language = locales[value] ? value : "en";
    GM_setValue("language", language);
  }
  function t(key, vars) {
    const dict = locales[language] || en_default;
    let text = dict[key] ?? en_default[key] ?? key;
    if (vars) {
      for (const [name, value] of Object.entries(vars)) {
        text = text.split(`{${name}}`).join(String(value));
      }
    }
    return text;
  }

  // src/settings.js
  var SB_CATEGORIES = [
    "sponsor",
    "selfpromo",
    "exclusive_access",
    "interaction",
    "intro",
    "outro",
    "preview",
    "hook",
    "filler",
    "music_offtopic"
  ];
  var DEFAULT_SB_CATEGORIES = ["sponsor", "selfpromo", "intro", "outro"];
  var readSbCategories = () => {
    try {
      const stored = JSON.parse(GM_getValue("sbCategories", "null"));
      return Array.isArray(stored) ? stored : DEFAULT_SB_CATEGORIES;
    } catch {
      return DEFAULT_SB_CATEGORIES;
    }
  };
  var config = {
    format: GM_getValue("subFormat", "txt"),
    placement: GM_getValue("subPlacement", "likes"),
    devMode: GM_getValue("devMode", false),
    sbEnabled: GM_getValue("sbEnabled", false),
    sbCategories: readSbCategories(),
    expanded: false
  };
  function saveFormat(value) {
    config.format = value;
    GM_setValue("subFormat", value);
  }
  function savePlacement(value) {
    config.placement = value;
    GM_setValue("subPlacement", value);
  }
  function saveDevMode(value) {
    config.devMode = value;
    GM_setValue("devMode", value);
  }
  function saveSbEnabled(value) {
    config.sbEnabled = value;
    GM_setValue("sbEnabled", value);
  }
  function saveSbCategories(list) {
    config.sbCategories = list;
    GM_setValue("sbCategories", JSON.stringify(list));
  }

  // src/diagnostics.js
  var MAX_LINES = 30;
  var buffer = [];
  var logLine = (msg) => {
    if (config.devMode) console.log("[Sub]", msg);
    buffer.push(String(msg));
    if (buffer.length > MAX_LINES) buffer.shift();
  };
  var sanitize = (text) => text.replace(/([?&]pot=)[^&\s]+/g, "$1***").replace(/([?&]signature=)[^&\s]+/g, "$1***");
  var getDiagnostics = () => sanitize([
    `${GM_info.script.name} ${GM_info.script.version}`,
    `${GM_info.scriptHandler} ${GM_info.scriptHandlerVersion || ""}`.trim(),
    navigator.userAgent,
    `Page: ${location.href}`,
    "",
    ...buffer
  ].join("\n"));
  var copyDiagnostics = async () => {
    const text = getDiagnostics();
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.cssText = "position: fixed; opacity: 0;";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    }
  };

  // src/intercept.js
  var timedTextUrls = /* @__PURE__ */ new Map();
  var votChangeHandler = () => {
  };
  var originalCreateObjectURL = null;
  var getTimedTextUrl = (videoId) => timedTextUrls.get(videoId)?.url || null;
  var getTimedTextRequest = (videoId) => timedTextUrls.get(videoId) || null;
  var getTimedTextVideoIds = () => [...timedTextUrls.keys()];
  var clearTimedTextUrls = () => timedTextUrls.clear();
  var setVotChangeHandler = (fn) => {
    votChangeHandler = fn;
  };
  var getOriginalCreateObjectURL = () => originalCreateObjectURL;
  var extractPot = (url) => {
    try {
      return new URL(url).searchParams.get("pot");
    } catch {
      return null;
    }
  };
  function installInterceptors() {
    const origOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function(method, url) {
      if (url && url.includes("/api/timedtext")) {
        try {
          const urlStr = typeof url === "string" ? url : url.toString();
          const urlObj = new URL(urlStr, window.location.origin);
          const videoId = urlObj.searchParams.get("v");
          if (videoId) {
            const entry = { url: urlStr, method: (method || "GET").toUpperCase(), body: null };
            timedTextUrls.set(videoId, entry);
            this.__subTimedText = entry;
            logLine("Intercepted PoToken URL (XHR) for video: " + videoId + " method: " + entry.method);
          }
        } catch (e) {
          console.error("[Sub] XHR URL parse error:", e);
        }
      }
      return origOpen.apply(this, arguments);
    };
    const origSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.send = function(body) {
      if (this.__subTimedText) this.__subTimedText.body = body;
      return origSend.apply(this, arguments);
    };
    const origFetch = window.fetch;
    window.fetch = function(...args) {
      let url = args[0];
      if (url instanceof Request) url = url.url;
      if (typeof url === "string" && url.includes("/api/timedtext")) {
        try {
          const urlObj = new URL(url, window.location.origin);
          const videoId = urlObj.searchParams.get("v");
          if (videoId) {
            timedTextUrls.set(videoId, { url });
            logLine("Intercepted PoToken URL (fetch) for video: " + videoId);
          }
        } catch (e) {
          console.error("[Sub] Fetch URL parse error:", e);
        }
      }
      return origFetch.apply(this, args);
    };
    originalCreateObjectURL = URL.createObjectURL;
    URL.createObjectURL = function(blob) {
      if (blob instanceof Blob && blob.type && blob.type.indexOf("text") !== -1) {
        blob.text().then((text) => {
          let parsed = null;
          try {
            if (text.trim().startsWith("{")) {
              const j = JSON.parse(text);
              if (j.subtitles) {
                parsed = { name: t("captions.vot"), fullName: t("captions.vot"), shortName: t("captions.votShort"), data: j, type: "json", isVot: true };
              }
            } else if (text.includes("-->")) {
              parsed = { name: t("captions.votSrt"), fullName: t("captions.votSrt"), shortName: t("captions.votShort"), data: text, type: "srt", isVot: true };
            }
          } catch {
          }
          if (parsed && !state.votCaptions.find((v) => v.name === parsed.name)) {
            state.votCaptions.push(parsed);
            votChangeHandler();
          }
        });
      }
      return originalCreateObjectURL.apply(this, arguments);
    };
  }

  // src/youtube.js
  var isShortsPage = () => window.location.pathname.startsWith("/shorts/");
  var getCurrentVideoId = () => {
    if (isShortsPage()) {
      return window.location.pathname.split("/shorts/")[1]?.split(/[?/#]/)[0] || null;
    }
    return new URLSearchParams(window.location.search).get("v");
  };
  function getPlayerResponse() {
    if (isShortsPage()) {
      const shortsPlayer = document.querySelector("#shorts-player") || document.querySelector("ytd-player#shorts-player") || document.querySelector("ytd-player");
      if (shortsPlayer && typeof shortsPlayer.getPlayerResponse === "function") {
        const r = shortsPlayer.getPlayerResponse();
        if (r && r.captions) return r;
      }
    }
    const player = document.getElementById("movie_player");
    if (player && typeof player.getPlayerResponse === "function") {
      const r = player.getPlayerResponse();
      if (r && r.captions) return r;
    }
    return window.ytInitialPlayerResponse || null;
  }

  // src/native-captions.js
  function fetchNativeCaptions() {
    state.nativeCaptions = [];
    const response = getPlayerResponse();
    const currentId = getCurrentVideoId();
    const responseId = response?.videoDetails?.videoId;
    if (responseId && currentId && responseId !== currentId) {
      console.log("[Sub] Player response is for", responseId, "not", currentId, "- skipping caption fetch");
      return;
    }
    if (!response || !response.captions || !response.captions.playerCaptionsTracklistRenderer) return;
    const tracks = response.captions.playerCaptionsTracklistRenderer.captionTracks;
    if (!tracks) return;
    tracks.forEach((track) => {
      if (track.vssId && track.vssId.includes("--")) return;
      const rawName = track.name?.simpleText || track.name?.runs?.[0]?.text || track.languageCode || "";
      const isAuto = track.kind === "asr" || rawName.includes("автоматически") || rawName.includes("auto");
      const langCode = track.languageCode ? track.languageCode.toUpperCase() : "??";
      let cleanName = rawName.replace(/\s*\(создано автоматически\)/gi, "").replace(/\s*\(auto\)/gi, "").trim();
      if (isAuto) cleanName += t("captions.autoSuffix");
      const shortName = langCode !== "??" ? langCode : cleanName.substring(0, 3).toUpperCase();
      state.nativeCaptions.push({
        name: cleanName,
        fullName: cleanName,
        shortName,
        url: track.baseUrl,
        isAuto,
        isVot: false,
        langCode: track.languageCode
      });
    });
  }

  // src/parsers.js
  function parseJSON3(text) {
    try {
      const data = JSON.parse(text);
      const events = data.events || [];
      const lines = [];
      events.forEach((e) => {
        if (e.segs) {
          const str = e.segs.map((s) => s.utf8).join("").replace(/\n/g, " ").trim();
          if (str) {
            lines.push({ start: (e.tStartMs || 0) / 1e3, dur: (e.dDurationMs || 0) / 1e3, text: str });
          }
        }
      });
      return lines;
    } catch (err) {
      console.error("JSON3 parse error", err);
      return [];
    }
  }
  function formatTimeSRT(seconds) {
    const date = new Date(seconds * 1e3);
    const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
    const m = String(date.getUTCMinutes()).padStart(2, "0");
    const s = String(date.getUTCSeconds()).padStart(2, "0");
    const ms = String(date.getUTCMilliseconds()).padStart(3, "0");
    return `${h}:${m}:${s},${ms}`;
  }
  var parseTimestamp = (value) => {
    const parts = value.split(":").map(parseFloat);
    while (parts.length < 3) parts.unshift(0);
    const [h, m, s] = parts;
    return h * 3600 + m * 60 + s;
  };
  function parseXML(xmlText) {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, "text/xml");
    const texts = xmlDoc.getElementsByTagName("text");
    const lines = [];
    for (let i = 0; i < texts.length; i++) {
      const start = parseFloat(texts[i].getAttribute("start"));
      const dur = parseFloat(texts[i].getAttribute("dur")) || 0;
      const content = texts[i].textContent.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
      if (!content.trim()) continue;
      lines.push({ start, dur, text: content });
    }
    return lines;
  }
  function parseVTT(text) {
    const lines = [];
    const blocks = text.replace(/\r/g, "").split(/\n{2,}/);
    for (const block of blocks) {
      const rows = block.split("\n").filter((row) => row.trim());
      const timeIndex = rows.findIndex((row) => row.includes("-->"));
      if (timeIndex === -1) continue;
      const [from, to] = rows[timeIndex].split("-->").map((part) => part.trim().split(/\s+/)[0]);
      const start = parseTimestamp(from);
      const end = parseTimestamp(to);
      const content = rows.slice(timeIndex + 1).join(" ").replace(/<[^>]+>/g, "").trim();
      if (content) lines.push({ start, dur: Math.max(0, end - start), text: content });
    }
    return lines;
  }
  var linesToTXT = (lines) => lines.map((line) => line.text).join("\n");
  var linesToSRT = (lines) => lines.map((line, i) => `${i + 1}
${formatTimeSRT(line.start)} --> ${formatTimeSRT(line.start + line.dur)}
${line.text}`).join("\n\n");
  function cleanToTXT(text, type) {
    let rawLines = [];
    if (type === "vtt" || type === "srt") {
      rawLines = text.split("\n").filter((line) => {
        const t2 = line.trim();
        if (t2 === "") return false;
        if (/^\d+$/.test(t2)) return false;
        if (/^\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->/.test(t2)) return false;
        if (t2.startsWith("WEBVTT")) return false;
        return true;
      });
    }
    const cleanLines = rawLines.map((line) => line.replace(/<[^>]+>/g, "").trim()).filter(Boolean);
    const result = [];
    for (let i = 0; i < cleanLines.length; i++) {
      if (i === 0 || cleanLines[i] !== cleanLines[i - 1]) result.push(cleanLines[i]);
    }
    return result.join("\n");
  }

  // src/toast.js
  function showToast(message) {
    const toast = document.createElement("div");
    toast.style.cssText = "position:fixed;left:16px;bottom:16px;z-index:2147483647;background:#212121;color:#fff;padding:10px 14px;border-radius:8px;font:13px/1.4 Roboto,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.6);max-width:360px;";
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 8e3);
  }

  // src/sponsorblock.js
  var cache = /* @__PURE__ */ new Map();
  var sha256Hex = async (text) => {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  };
  async function fetchSegments(videoId) {
    const categories = config.sbCategories;
    if (!videoId || categories.length === 0) return [];
    const cacheKey = `${videoId}|${categories.join(",")}`;
    if (cache.has(cacheKey)) return cache.get(cacheKey);
    const prefix = (await sha256Hex(videoId)).slice(0, 4);
    const params = new URLSearchParams({
      categories: JSON.stringify(categories),
      actionTypes: JSON.stringify(["skip", "mute"])
    });
    const url = `https://sponsor.ajay.app/api/skipSegments/${prefix}?${params}`;
    const segments = await new Promise((resolve) => {
      GM_xmlhttpRequest({
        method: "GET",
        url,
        onload: (response) => {
          try {
            const videos = JSON.parse(response.responseText || "[]");
            const own = videos.filter((video) => video.videoID === videoId);
            resolve(own.flatMap((video) => video.segments.map((segment) => ({
              category: segment.category,
              start: segment.segment[0],
              end: segment.segment[1]
            }))));
          } catch {
            resolve([]);
          }
        },
        onerror: () => resolve([])
      });
    });
    cache.set(cacheKey, segments);
    logLine(`SponsorBlock: ${segments.length} segments for ${videoId} (${categories.join(",")})`);
    return segments;
  }
  var overlapsSegment = (line, segment) => line.dur ? line.start < segment.end && line.start + line.dur > segment.start : line.start >= segment.start && line.start <= segment.end;
  var filterLines = (lines, segments) => segments.length === 0 ? lines : lines.filter((line) => !segments.some((segment) => overlapsSegment(line, segment)));

  // src/download.js
  var notify = (msg) => {
    showToast(msg);
    GM_notification({ text: msg, title: t("app.shortName"), timeout: 3e3 });
  };
  var debug = (msg) => {
    logLine(msg);
    if (config.devMode) showToast("[dev] " + msg);
  };
  var findCaptionsButton = () => document.querySelector(".ytp-subtitles-button") || document.querySelector('button[aria-keyshortcuts="c"]') || document.querySelector('button[aria-label*="убтитр" i]') || document.querySelector('button[aria-label*="caption" i]');
  var captionsOn = (btn) => {
    const pressed = btn.getAttribute("aria-pressed");
    if (pressed !== null) return pressed === "true";
    return btn.classList.contains("ytp-button-active");
  };
  var rateLimitedUntil = 0;
  async function processAndDownload(captionObj, btnElement) {
    const originalText = btnElement.textContent;
    btnElement.textContent = "⏳";
    btnElement.disabled = true;
    const resetBtn = () => {
      btnElement.textContent = originalText;
      btnElement.disabled = false;
    };
    const finishDownload = (text, type, segments = []) => {
      try {
        let finalText = "";
        const ext = config.format;
        if (type === "xml") {
          const kept = filterLines(parseXML(text), segments);
          if (kept.length === 0) throw new Error("Empty subtitles");
          finalText = config.format === "txt" ? linesToTXT(kept) : linesToSRT(kept);
        } else if (type === "vtt") {
          if (segments.length) {
            const kept = filterLines(parseVTT(text), segments);
            if (kept.length === 0) throw new Error("Empty subtitles");
            finalText = config.format === "txt" ? linesToTXT(kept) : linesToSRT(kept);
          } else {
            finalText = config.format === "txt" ? cleanToTXT(text, "vtt") : text;
          }
        } else if (type === "json") {
          if (typeof captionObj.data === "object" && captionObj.data.subtitles) {
            const parsed = captionObj.data.subtitles;
            if (config.format === "txt") {
              finalText = parsed.map((p) => p.text).join("\n");
            } else {
              finalText = parsed.map((p, i) => `${i + 1}
00:00:00,000 --> 00:00:05,000
${p.text}`).join("\n\n");
            }
          } else {
            const parsed = parseJSON3(text);
            if (parsed.length === 0) throw new Error("Empty subtitles");
            const kept = filterLines(parsed, segments);
            if (kept.length === 0) throw new Error("Empty subtitles");
            finalText = config.format === "txt" ? linesToTXT(kept) : linesToSRT(kept);
          }
        } else {
          finalText = text;
        }
        const blob = new Blob([finalText], { type: "text/plain;charset=utf-8" });
        const url = getOriginalCreateObjectURL().call(URL, blob);
        const videoTitle = document.title.replace(" - YouTube", "").trim();
        const safeTitle = videoTitle.replace(/[\\/:*?"<>|]/g, "_");
        const langLabel = captionObj.shortName || "unknown";
        const a = document.createElement("a");
        a.href = url;
        a.download = `${safeTitle} - ${langLabel}.${ext}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 2e3);
        notify(t("notify.saved", { ext }));
      } catch (e) {
        console.error(e);
        notify(t("notify.fileError", { message: e.message }));
      } finally {
        resetBtn();
      }
    };
    if (captionObj.isVot) {
      finishDownload(captionObj.data, captionObj.type);
      return;
    }
    if (Date.now() < rateLimitedUntil) {
      notify(t("notify.rateLimited", { seconds: Math.ceil((rateLimitedUntil - Date.now()) / 1e3) }));
      resetBtn();
      return;
    }
    const videoId = getCurrentVideoId();
    const playerRequest = videoId ? getTimedTextRequest(videoId) : null;
    let pot = playerRequest ? extractPot(playerRequest.url) : null;
    debug(`Video: ${videoId}, timedtext ids: ${getTimedTextVideoIds().join(", ") || "none"}, pot: ${pot ? pot.substring(0, 10) + "..." : "none"}, player method: ${playerRequest ? playerRequest.method : "none"}`);
    if (!pot) {
      logLine("PoToken missing. Attempting to auto-enable subtitles to capture it...");
      const ccBtn = findCaptionsButton();
      const wasOn = ccBtn ? captionsOn(ccBtn) : false;
      const ccLabel = ccBtn ? ccBtn.getAttribute("aria-label") || "" : "";
      const unavailable = /недоступн|unavailable/i.test(ccLabel);
      if (ccBtn) {
        if (wasOn) {
          ccBtn.click();
          await new Promise((r) => setTimeout(r, 500));
        }
        ccBtn.click();
        const start = Date.now();
        while (Date.now() - start < 2e3) {
          pot = videoId ? extractPot(getTimedTextUrl(videoId) || "") : null;
          if (pot) break;
          await new Promise((r) => setTimeout(r, 100));
        }
        if (!wasOn) ccBtn.click();
      }
      if (!pot) {
        const reason = !ccBtn ? t("notify.noTokenNoButton") : unavailable ? t("notify.captionsUnavailable") : t("notify.noTokenNotIntercepted");
        console.warn("[Sub] PoToken not captured:", reason, "CC button:", ccBtn, "label:", ccLabel);
        notify(t("notify.noToken", { reason }));
      }
    }
    let fetchUrl = captionObj.url;
    if (fetchUrl.includes("fmt=")) {
      fetchUrl = fetchUrl.replace(/fmt=[^&]+/, "fmt=json3");
    } else {
      fetchUrl += "&fmt=json3";
    }
    if (fetchUrl.includes("pot=")) {
      fetchUrl = fetchUrl.replace(/pot=[^&]+/, `pot=${pot}`);
    } else if (pot) {
      fetchUrl += `&pot=${pot}`;
    }
    if (!fetchUrl.includes("fromExt=")) fetchUrl += "&fromExt=true";
    if (!fetchUrl.includes("c=WEB")) fetchUrl += "&c=WEB";
    if (pot) {
      logLine("Appended PoToken to URL: " + pot.substring(0, 10) + "...");
    } else {
      console.warn("[Sub] PoToken still not found. Fetching baseUrl (may be empty).");
    }
    logLine("Fetching URL: " + fetchUrl);
    const fetchCaptionText = (url, method = "GET", body = null) => new Promise((resolve) => {
      GM_xmlhttpRequest({
        method,
        url,
        ...typeof body === "string" && body ? { data: body } : {},
        headers: {
          "Referer": "https://www.youtube.com/",
          "Origin": "https://www.youtube.com"
        },
        onload: (response) => resolve({ status: response.status, text: response.responseText || "" }),
        onerror: (err) => {
          console.error("[Sub] Network error:", err);
          resolve({ status: 0, text: "" });
        }
      });
    });
    let result = await fetchCaptionText(fetchUrl);
    debug(`Response: ${result.status}, length ${result.text.length}`);
    if (result.status === 200 && !result.text.trim() && playerRequest) {
      logLine("Empty body. Retrying exactly like the player: " + playerRequest.method + " " + playerRequest.url);
      result = await fetchCaptionText(playerRequest.url, playerRequest.method, playerRequest.body);
      debug(`Retry like the player: ${result.status}, length ${result.text.length}`);
    }
    if (result.status === 429) {
      rateLimitedUntil = Date.now() + 6e4;
      notify(t("notify.rateLimited", { seconds: 60 }));
      resetBtn();
      return;
    }
    if (result.status === 200) {
      if (!result.text.trim()) {
        notify(t("notify.empty"));
        resetBtn();
        return;
      }
      let type = "xml";
      if (result.text.trim().startsWith("WEBVTT")) type = "vtt";
      else if (result.text.trim().startsWith("{")) type = "json";
      const segments = config.sbEnabled ? await fetchSegments(videoId) : [];
      finishDownload(result.text, type, segments);
    } else {
      notify(t("notify.httpError", { status: result.status }));
      resetBtn();
    }
  }

  // src/ui.js
  var ISSUE_URL = "https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/issues/new?template=bug_report.yml";
  function renderUI() {
    if (state.uiContainer) state.uiContainer.remove();
    const oldModal = document.getElementById("yt-sub-settings-modal");
    if (oldModal) oldModal.remove();
    const allCaps = [...state.votCaptions, ...state.nativeCaptions];
    if (allCaps.length === 0) return;
    if (isShortsPage() && !document.querySelector("ytd-structured-description-content-renderer #items")) {
      return;
    }
    allCaps.sort((a, b) => {
      const score = (cap) => {
        if (cap.isVot) return 0;
        const code = cap.shortName;
        if (code === "RU") return 1;
        if (code === "EN") return 2;
        return 3;
      };
      return score(a) - score(b);
    });
    const container = document.createElement("div");
    container.id = "yt-smart-sub-ui";
    container.setAttribute("translate", "no");
    container.classList.add("notranslate");
    container.style.fontFamily = "'YouTube Sans', 'Roboto', sans-serif";
    container.style.color = "#f1f1f1";
    container.style.position = "relative";
    state.uiContainer = container;
    const leftControls = document.createElement("div");
    leftControls.style.cssText = "display: flex; align-items: center; gap: 6px; flex-shrink: 0;";
    const label = document.createElement("span");
    label.textContent = t("ui.subtitles");
    label.setAttribute("translate", "no");
    label.classList.add("notranslate");
    label.style.cssText = "font-size: 13px; color: #aaa;";
    const formatSelect = document.createElement("select");
    formatSelect.style.cssText = `background: transparent; color: #fff; border: 1px solid #555; border-radius: 4px; padding: 2px 4px; font-size: 12px; cursor: pointer; outline: none;`;
    for (const value of ["txt", "srt"]) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value.toUpperCase();
      formatSelect.appendChild(option);
    }
    formatSelect.value = config.format;
    formatSelect.onchange = (e) => saveFormat(e.target.value);
    const settingsBtn = document.createElement("button");
    settingsBtn.textContent = "⚙️";
    settingsBtn.title = t("settings.menu");
    settingsBtn.style.cssText = `background: none; border: none; color: #aaa; cursor: pointer; font-size: 14px; padding: 0;`;
    settingsBtn.onclick = openSettingsModal;
    leftControls.appendChild(label);
    leftControls.appendChild(formatSelect);
    leftControls.appendChild(settingsBtn);
    const maxCollapsed = 2;
    const isOverflowing = allCaps.length > maxCollapsed;
    const toggleBtn = document.createElement("button");
    toggleBtn.setAttribute("translate", "no");
    toggleBtn.classList.add("notranslate");
    if (isOverflowing) {
      toggleBtn.textContent = config.expanded ? t("ui.collapse") : t("ui.more", { count: allCaps.length - maxCollapsed });
      toggleBtn.style.cssText = `background: none; border: none; color: #3ea6ff; font-size: 12px; cursor: pointer; padding: 0; font-weight: 500;`;
      toggleBtn.onclick = () => {
        config.expanded = !config.expanded;
        renderUI();
      };
    }
    const buttonsWrapper = document.createElement("div");
    if (isShortsPage()) {
      container.style.display = "flex";
      container.style.flexDirection = "column";
      container.style.alignItems = "flex-start";
      container.style.gap = "8px";
      container.style.width = "100%";
      container.style.marginTop = "12px";
      container.style.paddingTop = "12px";
      container.style.borderTop = "1px solid #333";
      const topRow = document.createElement("div");
      topRow.style.cssText = "display: flex; align-items: center; gap: 12px; flex-wrap: wrap;";
      topRow.appendChild(leftControls);
      if (isOverflowing) topRow.appendChild(toggleBtn);
      container.appendChild(topRow);
      buttonsWrapper.style.cssText = "display: flex; flex-wrap: wrap; gap: 6px; width: 100%;";
      container.appendChild(buttonsWrapper);
    } else if (config.expanded) {
      if (config.placement === "likes") {
        container.style.display = "flex";
        container.style.flexDirection = "row";
        container.style.alignItems = "center";
        container.style.gap = "12px";
        container.appendChild(leftControls);
        if (isOverflowing) container.appendChild(toggleBtn);
        buttonsWrapper.style.cssText = `
                position: absolute; top: 100%; left: 0; margin-top: 8px;
                background: #212121; border: 1px solid #333; border-radius: 8px;
                padding: 10px; display: grid; grid-template-columns: repeat(auto-fill, minmax(45px, 1fr)); gap: 6px;
                z-index: 9999; box-shadow: 0 10px 30px rgba(0,0,0,0.8);
                width: max-content; max-width: 320px;
            `;
        container.appendChild(buttonsWrapper);
      } else {
        container.style.display = "flex";
        container.style.flexDirection = "column";
        container.style.alignItems = "flex-start";
        container.style.gap = "8px";
        const topRow = document.createElement("div");
        topRow.style.cssText = "display: flex; align-items: center; gap: 12px;";
        topRow.appendChild(leftControls);
        if (isOverflowing) topRow.appendChild(toggleBtn);
        container.appendChild(topRow);
        buttonsWrapper.style.cssText = `
                display: flex; flex-wrap: wrap; gap: 6px;
                width: 100%; max-height: 140px; overflow-y: auto;
            `;
        container.appendChild(buttonsWrapper);
      }
    } else {
      container.style.display = "flex";
      container.style.flexDirection = "row";
      container.style.flexWrap = "wrap";
      container.style.alignItems = "center";
      container.style.gap = "8px";
      container.appendChild(leftControls);
      buttonsWrapper.style.cssText = "display: flex; flex-wrap: wrap; gap: 6px; align-items: center;";
      container.appendChild(buttonsWrapper);
      if (isOverflowing) container.appendChild(toggleBtn);
    }
    allCaps.forEach((cap, index) => {
      const shouldHide = !config.expanded && index >= maxCollapsed;
      if (shouldHide) return;
      const btn = document.createElement("button");
      btn.textContent = cap.shortName;
      btn.title = cap.fullName;
      btn.setAttribute("translate", "no");
      btn.classList.add("notranslate");
      let bgColor, textColor, borderColor;
      if (cap.isVot) {
        bgColor = "#ff9800";
        textColor = "#000";
        borderColor = "#ff9800";
      } else if (cap.isAuto) {
        bgColor = "#272727";
        textColor = "#fff";
        borderColor = "#444";
      } else {
        bgColor = "#3ea6ff";
        textColor = "#000";
        borderColor = "#3ea6ff";
      }
      btn.style.cssText = `
            background: ${bgColor}; color: ${textColor}; border: 1px solid ${borderColor};
            border-radius: 4px; padding: 4px 8px; font-size: 12px; font-weight: 500;
            cursor: pointer; transition: opacity 0.2s; text-align: center;
            white-space: nowrap; flex: 0 0 auto;
        `;
      btn.onmouseenter = () => btn.style.opacity = "0.8";
      btn.onmouseleave = () => btn.style.opacity = "1";
      btn.addEventListener("click", () => processAndDownload(cap, btn));
      buttonsWrapper.appendChild(btn);
    });
    if (isShortsPage()) {
      const itemsContainer = document.querySelector("ytd-structured-description-content-renderer #items");
      if (!itemsContainer) {
        state.uiContainer = null;
        return;
      }
      const descBody = itemsContainer.querySelector("ytd-expandable-video-description-body-renderer");
      if (descBody) {
        descBody.insertAdjacentElement("afterend", container);
      } else {
        itemsContainer.appendChild(container);
      }
    } else if (config.placement === "likes") {
      const topRow = document.querySelector("#top-row");
      const actions = document.querySelector("#actions");
      if (topRow && actions) {
        container.style.marginRight = "16px";
        container.style.alignSelf = "center";
        container.style.marginTop = "4px";
        topRow.insertBefore(container, actions);
      }
    } else {
      const middleRow = document.querySelector("#middle-row");
      if (middleRow) {
        container.style.width = "100%";
        middleRow.appendChild(container);
      }
    }
  }
  function openSettingsModal() {
    if (document.getElementById("yt-sub-settings-modal")) return;
    const overlay = document.createElement("div");
    overlay.id = "yt-sub-settings-modal";
    overlay.setAttribute("translate", "no");
    overlay.classList.add("notranslate");
    overlay.style.cssText = `position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.7); z-index: 9999999; display: flex; align-items: center; justify-content: center; font-family: 'Roboto', sans-serif; color: #fff;`;
    const modal = document.createElement("div");
    modal.style.cssText = `background: #212121; border-radius: 12px; padding: 20px; width: 340px; box-shadow: 0 20px 60px rgba(0,0,0,0.6); max-height: 90vh; overflow-y: auto;`;
    const make = (tag, style, text) => {
      const node = document.createElement(tag);
      if (style) node.style.cssText = style;
      if (text != null) node.textContent = text;
      return node;
    };
    const sectionTitle = (text) => make("h3", "font-size: 12px; color: #aaa; text-transform: uppercase; margin: 20px 0 8px;", text);
    const row = (extra = "") => make("label", "display: flex; align-items: center; gap: 8px; cursor: pointer;" + extra);
    const actionButton = (id, text) => {
      const node = make("button", "background: #181818; color: #fff; border: 1px solid #444; border-radius: 6px; padding: 6px 10px; font-size: 13px; cursor: pointer;", text);
      node.id = id;
      return node;
    };
    const header = make("div", "display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;");
    header.appendChild(make("h2", "margin: 0; font-size: 16px; font-weight: 500;", t("settings.title")));
    const closeBtn = make("button", "background: none; border: none; color: #aaa; font-size: 18px; cursor: pointer;", "✖");
    closeBtn.id = "yt-sub-close";
    header.appendChild(closeBtn);
    modal.appendChild(header);
    modal.appendChild(make("h3", "font-size: 12px; color: #aaa; text-transform: uppercase; margin: 12px 0 8px;", t("settings.placement")));
    for (const [value, label, margin] of [
      ["likes", t("settings.placementLikes"), "margin-bottom: 8px;"],
      ["middle", t("settings.placementMiddle"), ""]
    ]) {
      const line = row(margin);
      const radio = make("input");
      radio.type = "radio";
      radio.name = "placement";
      radio.value = value;
      radio.checked = config.placement === value;
      line.appendChild(radio);
      line.appendChild(make("span", "font-size: 14px;", label));
      modal.appendChild(line);
    }
    modal.appendChild(sectionTitle(t("settings.language")));
    const langSelect = make("select", "background: #181818; color: #fff; border: 1px solid #444; border-radius: 6px; padding: 6px 8px; width: 100%; font-size: 14px;");
    langSelect.id = "yt-sub-language";
    for (const code of Object.keys(locales)) {
      const option = make("option", "", languageNames[code] || code);
      option.value = code;
      option.selected = getLanguage() === code;
      langSelect.appendChild(option);
    }
    modal.appendChild(langSelect);
    modal.appendChild(sectionTitle(t("settings.devMode")));
    const devLine = row();
    const devBox = make("input");
    devBox.type = "checkbox";
    devBox.id = "yt-sub-devmode";
    devBox.checked = config.devMode;
    devLine.appendChild(devBox);
    devLine.appendChild(make("span", "font-size: 14px;", t("settings.devModeHint")));
    modal.appendChild(devLine);
    modal.appendChild(sectionTitle("SponsorBlock"));
    const sbLine = row();
    const sbBox = make("input");
    sbBox.type = "checkbox";
    sbBox.id = "yt-sub-sb";
    sbBox.checked = config.sbEnabled;
    sbLine.appendChild(sbBox);
    sbLine.appendChild(make("span", "font-size: 14px;", t("settings.sbHint")));
    modal.appendChild(sbLine);
    const categoryGrid = make("div", "display: grid; grid-template-columns: 1fr 1fr; gap: 4px 12px; margin-top: 8px;");
    for (const category of SB_CATEGORIES) {
      const categoryLine = row();
      const categoryBox = make("input");
      categoryBox.type = "checkbox";
      categoryBox.dataset.category = category;
      categoryBox.checked = config.sbCategories.includes(category);
      categoryBox.disabled = !config.sbEnabled;
      categoryLine.appendChild(categoryBox);
      categoryLine.appendChild(make("span", "font-size: 13px;", t("sb.cat." + category)));
      categoryGrid.appendChild(categoryLine);
    }
    modal.appendChild(categoryGrid);
    modal.appendChild(sectionTitle(t("settings.diagnostics")));
    const diagnostics = make("div", "display: flex; gap: 8px; flex-wrap: wrap;");
    diagnostics.appendChild(actionButton("yt-sub-copy", t("settings.copyDiagnostics")));
    diagnostics.appendChild(actionButton("yt-sub-report", t("settings.reportIssue")));
    modal.appendChild(diagnostics);
    modal.appendChild(sectionTitle(t("settings.colors")));
    const colors = make("div", "font-size: 12px; color: #aaa; line-height: 1.6;");
    const colorLine = (color, name, desc) => {
      if (colors.childNodes.length) colors.appendChild(document.createElement("br"));
      colors.appendChild(make("span", `color: ${color}; font-weight: bold;`, name));
      colors.appendChild(document.createTextNode(` — ${desc}`));
    };
    colorLine("#3ea6ff", t("settings.colorManual"), t("settings.colorManualDesc"));
    colorLine("#fff", t("settings.colorAuto"), t("settings.colorAutoDesc"));
    colorLine("#ff9800", t("settings.colorVot"), t("settings.colorVotDesc"));
    modal.appendChild(colors);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    const closeModal = () => overlay.remove();
    document.getElementById("yt-sub-close").onclick = closeModal;
    overlay.onclick = (e) => {
      if (e.target === overlay) closeModal();
    };
    modal.querySelectorAll('input[name="placement"]').forEach((radio) => {
      radio.onchange = (e) => {
        savePlacement(e.target.value);
        config.expanded = false;
        renderUI();
        closeModal();
      };
    });
    document.getElementById("yt-sub-language").onchange = (e) => {
      setLanguage(e.target.value);
      renderUI();
      openSettingsModal();
    };
    document.getElementById("yt-sub-devmode").onchange = (e) => saveDevMode(e.target.checked);
    sbBox.onchange = (e) => {
      saveSbEnabled(e.target.checked);
      categoryGrid.querySelectorAll("input").forEach((box) => {
        box.disabled = !e.target.checked;
      });
    };
    categoryGrid.querySelectorAll("input").forEach((box) => {
      box.onchange = () => {
        const selected = [...categoryGrid.querySelectorAll("input:checked")].map((checked) => checked.dataset.category);
        saveSbCategories(selected);
      };
    });
    document.getElementById("yt-sub-copy").onclick = async () => {
      const ok = await copyDiagnostics();
      showToast(t(ok ? "notify.copied" : "notify.copyFailed"));
    };
    document.getElementById("yt-sub-report").onclick = async () => {
      await copyDiagnostics();
      window.open(ISSUE_URL, "_blank", "noopener");
    };
  }

  // src/main.js
  var safe = (label, fn) => {
    try {
      return fn();
    } catch (e) {
      logLine(`${label} failed: ${e.message}`);
      showToast(`${label} failed: ${e.message}`);
    }
  };
  installInterceptors();
  setVotChangeHandler(() => {
    if (state.uiContainer) renderUI();
  });
  GM_registerMenuCommand(t("settings.menu"), () => safe("settings", openSettingsModal));
  var shortsObserver = null;
  var shortsDebounce = null;
  var lastShortsId = null;
  function handleShortsMutation() {
    if (!isShortsPage()) return;
    const currentId = getCurrentVideoId();
    if (!currentId) return;
    const itemsExist = !!document.querySelector("ytd-structured-description-content-renderer #items");
    if (currentId !== lastShortsId) {
      lastShortsId = currentId;
      if (state.uiContainer) {
        state.uiContainer.remove();
        state.uiContainer = null;
      }
      state.votCaptions = [];
      config.expanded = false;
      let attempts = 0;
      const tryFetch = () => {
        if (!isShortsPage() || getCurrentVideoId() !== currentId) return;
        const resp = getPlayerResponse();
        if (resp && (!resp.videoDetails || resp.videoDetails.videoId === currentId) && resp.captions) {
          fetchNativeCaptions();
          if (document.querySelector("ytd-structured-description-content-renderer #items")) {
            renderUI();
          }
        } else if (attempts++ < 15) {
          setTimeout(tryFetch, 300);
        }
      };
      tryFetch();
    } else if (itemsExist && !document.getElementById("yt-smart-sub-ui")) {
      fetchNativeCaptions();
      renderUI();
    }
  }
  function observeShortsNavigation() {
    if (!isShortsPage()) {
      if (shortsObserver) {
        shortsObserver.disconnect();
        shortsObserver = null;
      }
      return;
    }
    if (shortsObserver) return;
    shortsObserver = new MutationObserver(() => {
      clearTimeout(shortsDebounce);
      shortsDebounce = setTimeout(handleShortsMutation, 200);
    });
    shortsObserver.observe(document.body, { childList: true, subtree: true });
    handleShortsMutation();
  }
  function init() {
    clearTimedTextUrls();
    setTimeout(() => {
      safe("captions", fetchNativeCaptions);
      safe("ui", renderUI);
      observeShortsNavigation();
    }, 1500);
  }
  document.addEventListener("yt-navigate-finish", () => {
    if (state.uiContainer) state.uiContainer.remove();
    state.uiContainer = null;
    state.votCaptions = [];
    config.expanded = false;
    lastShortsId = null;
    if (shortsObserver) {
      shortsObserver.disconnect();
      shortsObserver = null;
    }
    init();
  });
  window.addEventListener("load", init);
})();

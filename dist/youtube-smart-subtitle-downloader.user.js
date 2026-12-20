// ==UserScript==
// @name         YouTube Smart Subtitle Downloader
// @name:ru      YouTube Smart Subtitle Downloader
// @namespace    https://github.com/OlyoshaOlyosha
// @description  Download YouTube subtitles and captions as TXT or SRT (videos and Shorts), with PoToken capture, SponsorBlock filtering and VOT voice-translation support.
// @description:ru Скачивание субтитров YouTube в TXT или SRT (видео и Shorts), с перехватом PoToken, фильтром SponsorBlock и поддержкой голосового перевода VOT.
// @author       OlyoshaOlyosha
// @version      1.7.0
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
// @grant        GM_setClipboard
// @grant        GM_deleteValue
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
    "ui.selectedDownload": "Download selected ({count})",
    "ui.selectedCopy": "Copy selected ({count})",
    "notify.saved": "File saved as .{ext}",
    "notify.fileError": "File processing error: {message}",
    "notify.noToken": "No token received ({reason}). Enable subtitles manually and click the language again.",
    "notify.noTokenNoButton": "caption button not found",
    "notify.noTokenNotIntercepted": "subtitles are on but the request was not intercepted",
    "notify.captionsUnavailable": "this video has no captions available",
    "notify.empty": "Empty response from YouTube. Try again in a moment - or check that captions play in the player.",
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
    "settings.sectionInterface": "Interface",
    "settings.sectionText": "Text cleanup",
    "settings.copyOnClick": "Copy subtitles instead of downloading",
    "settings.cleanAnnotations": "Remove sound annotations like [music]",
    "settings.annotationsHint": "Drops sound labels like [music], (applause) or ♪ … ♪",
    "settings.regexFiltersHint": "Your own patterns, applied in order after the annotations",
    "settings.regexFilters": "Custom regex filters",
    "settings.cleanHint": "Applies to the saved or copied text, line by line",
    "settings.filtersSummary": "Active filters: {count}",
    "settings.configureFilters": "Configure…",
    "settings.back": "Back",
    "settings.addFilter": "Add filter",
    "settings.resetAll": "Reset all settings",
    "settings.resetAllConfirm": "Reset every setting to its default? This cannot be undone.",
    "settings.customFilterPlaceholder": "Custom filter (regex), e.g. \\[.*?\\]",
    "settings.customFilterMatch": "Remove matched text only",
    "settings.customFilterLine": "Remove entire matching lines",
    "settings.multiSelect": "Multi-select subtitles",
    "settings.suggestIdea": "Suggest an idea",
    "settings.devMode": "Developer mode",
    "settings.devModeHint": "Show diagnostics on the page",
    "settings.diagnostics": "Diagnostics",
    "settings.copyDiagnostics": "Copy diagnostics",
    "settings.reportIssue": "Report an issue",
    "notify.copied": "Diagnostics copied - paste them into the issue",
    "notify.copyFailed": "Could not copy the diagnostics",
    "notify.copiedSubs": "Subtitles copied to the clipboard",
    "notify.copySubsFailed": "Could not copy the subtitles",
    "settings.sbHint": "Skip SponsorBlock segments when downloading (only tracks with timings, i.e. native YouTube captions)",
    "sb.cat.sponsor": "Sponsor",
    "sb.cat.selfpromo": "Unpaid/Self Promotion",
    "sb.cat.exclusive_access": "Exclusive Access",
    "sb.cat.interaction": "Interaction Reminder (Subscribe)",
    "sb.cat.intro": "Intermission/Intro Animation",
    "sb.cat.outro": "Endcards/Credits",
    "sb.cat.preview": "Preview/Recap",
    "sb.cat.hook": "Hook/Greetings",
    "sb.cat.filler": "Tangents/Jokes",
    "sb.cat.music_offtopic": "Music: Non-Music Section",
    "sb.desc.sponsor": "Paid ads and sponsor deals",
    "sb.desc.selfpromo": "Promotion of the creator's own stuff",
    "sb.desc.exclusive_access": "Showcase of free or sponsored access",
    "sb.desc.interaction": "Asks to like, subscribe or turn on notifications",
    "sb.desc.intro": "Intro animation without real content",
    "sb.desc.outro": "Credits and end screen",
    "sb.desc.preview": "Recap or preview of what comes next",
    "sb.desc.hook": "Greeting and hook",
    "sb.desc.filler": "Jokes and tangents not needed for the point",
    "sb.desc.music_offtopic": "Non-music part of a music video"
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
    "ui.selectedDownload": "Скачать выбранные ({count})",
    "ui.selectedCopy": "Скопировать выбранные ({count})",
    "notify.saved": "Файл сохранён как .{ext}",
    "notify.fileError": "Ошибка обработки файла: {message}",
    "notify.noToken": "Токен не получен ({reason}). Включи субтитры вручную и нажми язык снова.",
    "notify.noTokenNoButton": "кнопка субтитров не найдена",
    "notify.noTokenNotIntercepted": "субтитры включены, но запрос не перехвачен",
    "notify.captionsUnavailable": "у этого видео нет доступных субтитров",
    "notify.empty": "YouTube вернул пустой ответ. Попробуйте ещё раз через минуту — или проверьте, показываются ли субтитры в плеере.",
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
    "settings.sectionInterface": "Интерфейс",
    "settings.sectionText": "Очистка текста",
    "settings.copyOnClick": "Копировать субтитры вместо скачивания",
    "settings.cleanAnnotations": "Убирать пометки вроде [музыка]",
    "settings.annotationsHint": "Убирает пометки звуков: [музыка], (аплодисменты), ♪ … ♪",
    "settings.regexFiltersHint": "Свои шаблоны, применяются по порядку после аннотаций",
    "settings.regexFilters": "Свои regex-фильтры",
    "settings.cleanHint": "Применяется к сохранённому или скопированному тексту, построчно",
    "settings.filtersSummary": "Активных фильтров: {count}",
    "settings.configureFilters": "Настроить…",
    "settings.back": "Назад",
    "settings.addFilter": "Добавить фильтр",
    "settings.resetAll": "Сбросить все настройки",
    "settings.resetAllConfirm": "Сбросить все настройки по умолчанию? Это нельзя отменить.",
    "settings.customFilterPlaceholder": "Свой фильтр (regex), напр. \\[.*?\\]",
    "settings.customFilterMatch": "Удалить только совпавший текст",
    "settings.customFilterLine": "Удалить строки целиком",
    "settings.multiSelect": "Выбор нескольких субтитров",
    "settings.suggestIdea": "Предложить идею",
    "settings.devMode": "Режим разработчика",
    "settings.devModeHint": "Показывать диагностику на странице",
    "settings.diagnostics": "Диагностика",
    "settings.copyDiagnostics": "Скопировать диагностику",
    "settings.reportIssue": "Сообщить о проблеме",
    "notify.copied": "Диагностика скопирована — вставь её в issue",
    "notify.copyFailed": "Не удалось скопировать диагностику",
    "notify.copiedSubs": "Субтитры скопированы в буфер обмена",
    "notify.copySubsFailed": "Не удалось скопировать субтитры",
    "settings.sbHint": "Пропускать сегменты SponsorBlock при скачивании (только дорожки с таймингами, то есть родные субтитры YouTube)",
    "sb.cat.sponsor": "Спонсор",
    "sb.cat.selfpromo": "Безвозмездная или самореклама",
    "sb.cat.exclusive_access": "Эксклюзивный доступ",
    "sb.cat.interaction": "Напоминание о взаимодействии (подписка)",
    "sb.cat.intro": "Пауза/интро",
    "sb.cat.outro": "Конечная заставка/титры",
    "sb.cat.preview": "Предпросмотр/краткое содержание",
    "sb.cat.hook": "Завязка/приветствие",
    "sb.cat.filler": "Отвлечённые темы/шутки",
    "sb.cat.music_offtopic": "Музыка: Сегмент без музыки",
    "sb.desc.sponsor": "Платная реклама и спонсорские интеграции",
    "sb.desc.selfpromo": "Реклама своих товаров, канала, мерча",
    "sb.desc.exclusive_access": "Демонстрация бесплатного или субсидированного доступа",
    "sb.desc.interaction": "Просьбы лайкнуть, подписаться, включить уведомления",
    "sb.desc.intro": "Вступление без полезного содержания",
    "sb.desc.outro": "Титры и конечная заставка",
    "sb.desc.preview": "Повтор или предпросмотр будущих моментов",
    "sb.desc.hook": "Приветствие и завязка",
    "sb.desc.filler": "Шутки и отвлечения, без которых смысл понятен",
    "sb.desc.music_offtopic": "Фрагмент клипа без музыки"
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
    "ui.selectedDownload": "Descargar seleccionados ({count})",
    "ui.selectedCopy": "Copiar seleccionados ({count})",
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
    "settings.sectionInterface": "Interfaz",
    "settings.sectionText": "Limpieza de texto",
    "settings.copyOnClick": "Copiar subtítulos en lugar de descargar",
    "settings.cleanAnnotations": "Quitar anotaciones de sonido como [música]",
    "settings.annotationsHint": "Elimina etiquetas de sonido como [música], (aplausos) o ♪ … ♪",
    "settings.regexFiltersHint": "Tus propios patrones, aplicados en orden después de las anotaciones",
    "settings.regexFilters": "Filtros regex propios",
    "settings.cleanHint": "Se aplica al texto guardado o copiado, línea por línea",
    "settings.filtersSummary": "Filtros activos: {count}",
    "settings.configureFilters": "Configurar…",
    "settings.back": "Atrás",
    "settings.addFilter": "Añadir filtro",
    "settings.resetAll": "Restablecer todos los ajustes",
    "settings.resetAllConfirm": "¿Restablecer todos los ajustes a sus valores por defecto? No se puede deshacer.",
    "settings.customFilterPlaceholder": "Filtro propio (regex), p. ej. \\[.*?\\]",
    "settings.customFilterMatch": "Eliminar solo el texto coincidente",
    "settings.customFilterLine": "Eliminar las líneas coincidentes enteras",
    "settings.multiSelect": "Selección múltiple de subtítulos",
    "settings.suggestIdea": "Sugerir una idea",
    "settings.devMode": "Modo desarrollador",
    "settings.devModeHint": "Mostrar diagnóstico en la página",
    "settings.diagnostics": "Diagnóstico",
    "settings.copyDiagnostics": "Copiar diagnóstico",
    "settings.reportIssue": "Informar de un problema",
    "notify.copied": "Diagnóstico copiado: pégalo en la incidencia",
    "notify.copyFailed": "No se pudo copiar el diagnóstico",
    "notify.copiedSubs": "Subtítulos copiados al portapapeles",
    "notify.copySubsFailed": "No se pudieron copiar los subtítulos",
    "settings.sbHint": "Omitir segmentos de SponsorBlock al descargar (solo pistas con marcas de tiempo, es decir, subtítulos nativos de YouTube)",
    "sb.cat.sponsor": "Patrocinador",
    "sb.cat.selfpromo": "Promoción Propia/No Remunerada",
    "sb.cat.exclusive_access": "Acceso Exclusivo",
    "sb.cat.interaction": "Recordatorio de Interacción (Suscribir)",
    "sb.cat.intro": "Intermisión/Animación de Introducción",
    "sb.cat.outro": "Tarjetas/Créditos",
    "sb.cat.preview": "Vista previa/Recapitulación",
    "sb.cat.hook": "Gancho/Saludos",
    "sb.cat.filler": "Desvíos/Bromas",
    "sb.cat.music_offtopic": "Música: Sección sin musica",
    "sb.desc.sponsor": "Anuncios pagados y patrocinios",
    "sb.desc.selfpromo": "Promoción de lo propio del creador",
    "sb.desc.exclusive_access": "Muestra de acceso gratuito o patrocinado",
    "sb.desc.interaction": "Peticiones de like, suscripción o campana",
    "sb.desc.intro": "Introducción sin contenido real",
    "sb.desc.outro": "Créditos y pantalla final",
    "sb.desc.preview": "Resumen o avance de lo que viene",
    "sb.desc.hook": "Saludo y gancho",
    "sb.desc.filler": "Chistes y desvíos sin valor para el tema",
    "sb.desc.music_offtopic": "Parte no musical de un videoclip"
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
    "ui.selectedDownload": "Baixar selecionadas ({count})",
    "ui.selectedCopy": "Copiar selecionadas ({count})",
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
    "settings.sectionInterface": "Interface",
    "settings.sectionText": "Limpeza de texto",
    "settings.copyOnClick": "Copiar legendas em vez de baixar",
    "settings.cleanAnnotations": "Remover anotações de som como [música]",
    "settings.annotationsHint": "Remove rótulos de som como [música], (aplausos) ou ♪ … ♪",
    "settings.regexFiltersHint": "Seus próprios padrões, aplicados em ordem após as anotações",
    "settings.regexFilters": "Filtros regex próprios",
    "settings.cleanHint": "Aplica-se ao texto salvo ou copiado, linha a linha",
    "settings.filtersSummary": "Filtros ativos: {count}",
    "settings.configureFilters": "Configurar…",
    "settings.back": "Voltar",
    "settings.addFilter": "Adicionar filtro",
    "settings.resetAll": "Redefinir todas as configurações",
    "settings.resetAllConfirm": "Redefinir todas as configurações para o padrão? Isso não pode ser desfeito.",
    "settings.customFilterPlaceholder": "Filtro personalizado (regex), ex. \\[.*?\\]",
    "settings.customFilterMatch": "Remover somente o texto correspondente",
    "settings.customFilterLine": "Remover as linhas correspondentes inteiras",
    "settings.multiSelect": "Seleção múltipla de legendas",
    "settings.suggestIdea": "Sugerir uma ideia",
    "settings.devMode": "Modo desenvolvedor",
    "settings.devModeHint": "Mostrar diagnóstico na página",
    "settings.diagnostics": "Diagnóstico",
    "settings.copyDiagnostics": "Copiar diagnóstico",
    "settings.reportIssue": "Reportar um problema",
    "notify.copied": "Diagnóstico copiado: cole na issue",
    "notify.copyFailed": "Não foi possível copiar o diagnóstico",
    "notify.copiedSubs": "Legendas copiadas para a área de transferência",
    "notify.copySubsFailed": "Não foi possível copiar as legendas",
    "settings.sbHint": "Pular segmentos do SponsorBlock ao baixar (somente faixas com marcação de tempo, ou seja, legendas nativas do YouTube)",
    "sb.cat.sponsor": "Patrocinador",
    "sb.cat.selfpromo": "Não-pago/Autopromoção",
    "sb.cat.exclusive_access": "Acesso exclusivo",
    "sb.cat.interaction": "Lembrete de interação (inscrever-se)",
    "sb.cat.intro": "Intervalo/Vinheta de abertura",
    "sb.cat.outro": "Finalização/Créditos",
    "sb.cat.preview": "Prévia/Recapitulação",
    "sb.cat.hook": "Gancho/Saudações",
    "sb.cat.filler": "Enrolação/Piadas",
    "sb.cat.music_offtopic": "Música: trecho sem música",
    "sb.desc.sponsor": "Anúncios pagos e patrocínios",
    "sb.desc.selfpromo": "Promoção do próprio criador",
    "sb.desc.exclusive_access": "Demonstração de acesso gratuito ou patrocinado",
    "sb.desc.interaction": "Pedidos de like, inscrição ou sino",
    "sb.desc.intro": "Introdução sem conteúdo real",
    "sb.desc.outro": "Créditos e tela final",
    "sb.desc.preview": "Recapitulação ou prévia do que vem",
    "sb.desc.hook": "Saudação e gancho",
    "sb.desc.filler": "Piadas e desvios sem importância para o tema",
    "sb.desc.music_offtopic": "Parte sem música de um clipe"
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
    "ui.selectedDownload": "चुने हुए डाउनलोड करें ({count})",
    "ui.selectedCopy": "चुने हुए कॉपी करें ({count})",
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
    "settings.sectionInterface": "इंटरफ़ेस",
    "settings.sectionText": "टेक्स्ट सफ़ाई",
    "settings.copyOnClick": "डाउनलोड करने के बजाय सबटाइटल कॉपी करें",
    "settings.cleanAnnotations": "[music] जैसी ध्वनि टिप्पणियाँ हटाएँ",
    "settings.annotationsHint": "[music], (तालियाँ) या ♪ … ♪ जैसे ध्वनि संकेत हटाता है",
    "settings.regexFiltersHint": "आपके अपने पैटर्न, एनोटेशन के बाद क्रम से लागू होते हैं",
    "settings.regexFilters": "कस्टम रेगेक्स फ़िल्टर",
    "settings.cleanHint": "सहेजे या कॉपी किए गए टेक्स्ट पर, पंक्ति दर पंक्ति लागू होता है",
    "settings.filtersSummary": "सक्रिय फ़िल्टर: {count}",
    "settings.configureFilters": "कॉन्फ़िगर करें…",
    "settings.back": "वापस",
    "settings.addFilter": "फ़िल्टर जोड़ें",
    "settings.resetAll": "सभी सेटिंग्स रीसेट करें",
    "settings.resetAllConfirm": "सभी सेटिंग्स को डिफ़ॉल्ट पर रीसेट करें? इसे पूर्ववत नहीं किया जा सकता।",
    "settings.customFilterPlaceholder": "कस्टम फ़िल्टर (regex), जैसे \\[.*?\\]",
    "settings.customFilterMatch": "केवल मेल खाता टेक्स्ट हटाएँ",
    "settings.customFilterLine": "मेल खाती पूरी पंक्तियाँ हटाएँ",
    "settings.multiSelect": "एक से अधिक सबटाइटल चुनें",
    "settings.suggestIdea": "आइडिया सुझाएँ",
    "settings.devMode": "डेवलपर मोड",
    "settings.devModeHint": "पेज पर डायग्नोस्टिक्स दिखाएँ",
    "settings.diagnostics": "डायग्नोस्टिक्स",
    "settings.copyDiagnostics": "डायग्नोस्टिक्स कॉपी करें",
    "settings.reportIssue": "समस्या की रिपोर्ट करें",
    "notify.copied": "डायग्नोस्टिक्स कॉपी हो गया - इसे issue में पेस्ट करें",
    "notify.copyFailed": "डायग्नोस्टिक्स कॉपी नहीं हो सका",
    "notify.copiedSubs": "सबटाइटल क्लिपबोर्ड पर कॉपी हो गए",
    "notify.copySubsFailed": "सबटाइटल कॉपी नहीं हो सके",
    "settings.sbHint": "डाउनलोड करते समय SponsorBlock सेगमेंट छोड़ें (केवल टाइमस्टैम्प वाली ट्रैक, यानी YouTube के मूल सबटाइटल)",
    "sb.cat.sponsor": "प्रायोजक",
    "sb.cat.selfpromo": "अवैतनिक/स्व-प्रचार",
    "sb.cat.exclusive_access": "विशेष पहुँच",
    "sb.cat.interaction": "इंटरैक्शन अनुस्मारक (सब्सक्राइब)",
    "sb.cat.intro": "अंतराल/इंट्रो एनिमेशन",
    "sb.cat.outro": "एंडकार्ड/क्रेडिट",
    "sb.cat.preview": "पूर्वावलोकन/पुनर्कथन",
    "sb.cat.hook": "हुक/अभिवादन",
    "sb.cat.filler": "अप्रासंगिक विषय/चुटकुले",
    "sb.cat.music_offtopic": "संगीत: गैर-संगीत अनुभाग",
    "sb.desc.sponsor": "पेड विज्ञापन और प्रायोजक समझौते",
    "sb.desc.selfpromo": "क्रिएटर के अपने सामान का प्रचार",
    "sb.desc.exclusive_access": "मुफ़्त या प्रायोजित पहुँच का प्रदर्शन",
    "sb.desc.interaction": "लाइक, सब्सक्राइब या बेल के लिए अनुरोध",
    "sb.desc.intro": "बिना असली सामग्री का इंट्रो",
    "sb.desc.outro": "क्रेडिट और अंतिम स्क्रीन",
    "sb.desc.preview": "आगे आने वाले हिस्सों का सार या झलक",
    "sb.desc.hook": "अभिवादन और हुक",
    "sb.desc.filler": "मज़ाक और भटकाव जो विषय के लिए ज़रूरी नहीं",
    "sb.desc.music_offtopic": "म्यूज़िक वीडियो का गैर-म्यूज़िक हिस्सा"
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
    "ui.selectedDownload": "Unduh yang dipilih ({count})",
    "ui.selectedCopy": "Salin yang dipilih ({count})",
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
    "settings.sectionInterface": "Antarmuka",
    "settings.sectionText": "Pembersihan teks",
    "settings.copyOnClick": "Salin subtitle alih-alih mengunduh",
    "settings.cleanAnnotations": "Hapus anotasi suara seperti [musik]",
    "settings.annotationsHint": "Menghapus label suara seperti [musik], (tepuk tangan) atau ♪ … ♪",
    "settings.regexFiltersHint": "Pola Anda sendiri, diterapkan berurutan setelah anotasi",
    "settings.regexFilters": "Filter regex sendiri",
    "settings.cleanHint": "Berlaku untuk teks yang disimpan atau disalin, baris demi baris",
    "settings.filtersSummary": "Filter aktif: {count}",
    "settings.configureFilters": "Konfigurasi…",
    "settings.back": "Kembali",
    "settings.addFilter": "Tambah filter",
    "settings.resetAll": "Setel ulang semua pengaturan",
    "settings.resetAllConfirm": "Setel ulang semua pengaturan ke bawaan? Ini tidak bisa dibatalkan.",
    "settings.customFilterPlaceholder": "Filter khusus (regex), mis. \\[.*?\\]",
    "settings.customFilterMatch": "Hapus hanya teks yang cocok",
    "settings.customFilterLine": "Hapus seluruh baris yang cocok",
    "settings.multiSelect": "Pilih beberapa subtitle",
    "settings.suggestIdea": "Usulkan ide",
    "settings.devMode": "Mode pengembang",
    "settings.devModeHint": "Tampilkan diagnostik di halaman",
    "settings.diagnostics": "Diagnostik",
    "settings.copyDiagnostics": "Salin diagnostik",
    "settings.reportIssue": "Laporkan masalah",
    "notify.copied": "Diagnostik disalin - tempel ke issue",
    "notify.copyFailed": "Gagal menyalin diagnostik",
    "notify.copiedSubs": "Subtitle disalin ke papan klip",
    "notify.copySubsFailed": "Gagal menyalin subtitle",
    "settings.sbHint": "Lewati segmen SponsorBlock saat mengunduh (hanya jalur dengan penanda waktu, yaitu subtitle asli YouTube)",
    "sb.cat.sponsor": "Sponsor",
    "sb.cat.selfpromo": "Promosi Diri Sendiri/Tidak Dibayar",
    "sb.cat.exclusive_access": "Akses Eksklusif",
    "sb.cat.interaction": "Pengingat Interaksi (Berlangganan)",
    "sb.cat.intro": "Jeda/Animasi Intro",
    "sb.cat.outro": "Kartu Akhir/Kredit",
    "sb.cat.preview": "Preview/Recap",
    "sb.cat.hook": "Hook/Greetings",
    "sb.cat.filler": "Candaan atau bagian yang menyimpang dari isi cerita",
    "sb.cat.music_offtopic": "Musik: Bagian Non-Musik",
    "sb.desc.sponsor": "Iklan berbayar dan kerja sama sponsor",
    "sb.desc.selfpromo": "Promosi barang milik kreator sendiri",
    "sb.desc.exclusive_access": "Demo akses gratis atau bersponsor",
    "sb.desc.interaction": "Permintaan like, subscribe, atau lonceng",
    "sb.desc.intro": "Intro tanpa isi sungguhan",
    "sb.desc.outro": "Kredit dan layar akhir",
    "sb.desc.preview": "Rangkuman atau cuplikan yang akan datang",
    "sb.desc.hook": "Sapaan dan pembuka",
    "sb.desc.filler": "Lelucon dan sisipan yang tak perlu untuk topik",
    "sb.desc.music_offtopic": "Bagian non-musik dari video musik"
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
    "ui.selectedDownload": "Ausgewählte herunterladen ({count})",
    "ui.selectedCopy": "Ausgewählte kopieren ({count})",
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
    "settings.sectionInterface": "Oberfläche",
    "settings.sectionText": "Textbereinigung",
    "settings.copyOnClick": "Untertitel kopieren statt herunterladen",
    "settings.cleanAnnotations": "Geräusch-Anmerkungen wie [Musik] entfernen",
    "settings.annotationsHint": "Entfernt Geräuschetiketten wie [Musik], (Applaus) oder ♪ … ♪",
    "settings.regexFiltersHint": "Eigene Muster, der Reihe nach nach den Annotationen angewendet",
    "settings.regexFilters": "Eigene Regex-Filter",
    "settings.cleanHint": "Gilt für den gespeicherten oder kopierten Text, Zeile für Zeile",
    "settings.filtersSummary": "Aktive Filter: {count}",
    "settings.configureFilters": "Konfigurieren…",
    "settings.back": "Zurück",
    "settings.addFilter": "Filter hinzufügen",
    "settings.resetAll": "Alle Einstellungen zurücksetzen",
    "settings.resetAllConfirm": "Alle Einstellungen auf die Standardwerte zurücksetzen? Das lässt sich nicht rückgängig machen.",
    "settings.customFilterPlaceholder": "Eigener Filter (Regex), z. B. \\[.*?\\]",
    "settings.customFilterMatch": "Nur den Treffer entfernen",
    "settings.customFilterLine": "Ganze passende Zeilen entfernen",
    "settings.multiSelect": "Mehrere Untertitel auswählen",
    "settings.suggestIdea": "Idee vorschlagen",
    "settings.devMode": "Entwicklermodus",
    "settings.devModeHint": "Diagnose auf der Seite anzeigen",
    "settings.diagnostics": "Diagnose",
    "settings.copyDiagnostics": "Diagnose kopieren",
    "settings.reportIssue": "Problem melden",
    "notify.copied": "Diagnose kopiert - in das Issue einfügen",
    "notify.copyFailed": "Diagnose konnte nicht kopiert werden",
    "notify.copiedSubs": "Untertitel in die Zwischenablage kopiert",
    "notify.copySubsFailed": "Untertitel konnten nicht kopiert werden",
    "settings.sbHint": "SponsorBlock-Abschnitte beim Herunterladen überspringen (nur Spuren mit Zeitangaben, also native YouTube-Untertitel)",
    "sb.cat.sponsor": "Sponsor",
    "sb.cat.selfpromo": "Unbezahlt/Eigenwerbung",
    "sb.cat.exclusive_access": "Exklusiver Zugriff",
    "sb.cat.interaction": "Interaktions-Erinnerung (Abonnieren usw.)",
    "sb.cat.intro": "Unterbrechung/Intro-Animation",
    "sb.cat.outro": "Endkarten/Quellen/Anerkennungen",
    "sb.cat.preview": "Vorschau/Rückblick",
    "sb.cat.hook": "Hook/Begrüßungen",
    "sb.cat.filler": "Nebensachen/Witze",
    "sb.cat.music_offtopic": "Musik: Nicht-Musik-Abschnitt",
    "sb.desc.sponsor": "Bezahlte Werbung und Sponsorings",
    "sb.desc.selfpromo": "Werbung für eigene Produkte oder den Kanal",
    "sb.desc.exclusive_access": "Vorstellung von kostenlosem oder gesponsertem Zugang",
    "sb.desc.interaction": "Bitten um Like, Abo oder Glocke",
    "sb.desc.intro": "Intro ohne echten Inhalt",
    "sb.desc.outro": "Abspann und Endkarten",
    "sb.desc.preview": "Rückblick oder Vorschau auf Kommendes",
    "sb.desc.hook": "Begrüßung und Einstieg",
    "sb.desc.filler": "Witze und Abschweifungen ohne Wert fürs Thema",
    "sb.desc.music_offtopic": "Nicht-musikalischer Teil eines Musikvideos"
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
    "ui.selectedDownload": "Télécharger la sélection ({count})",
    "ui.selectedCopy": "Copier la sélection ({count})",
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
    "settings.sectionInterface": "Interface",
    "settings.sectionText": "Nettoyage du texte",
    "settings.copyOnClick": "Copier les sous-titres au lieu de les télécharger",
    "settings.cleanAnnotations": "Supprimer les annotations sonores comme [musique]",
    "settings.annotationsHint": "Retire les mentions de son comme [musique], (applaudissements) ou ♪ … ♪",
    "settings.regexFiltersHint": "Vos propres motifs, appliqués dans l’ordre après les annotations",
    "settings.regexFilters": "Filtres regex personnalisés",
    "settings.cleanHint": "S’applique au texte enregistré ou copié, ligne par ligne",
    "settings.filtersSummary": "Filtres actifs : {count}",
    "settings.configureFilters": "Configurer…",
    "settings.back": "Retour",
    "settings.addFilter": "Ajouter un filtre",
    "settings.resetAll": "Réinitialiser tous les réglages",
    "settings.resetAllConfirm": "Réinitialiser tous les réglages aux valeurs par défaut ? Irréversible.",
    "settings.customFilterPlaceholder": "Filtre personnalisé (regex), p. ex. \\[.*?\\]",
    "settings.customFilterMatch": "Supprimer uniquement le texte trouvé",
    "settings.customFilterLine": "Supprimer les lignes entières trouvées",
    "settings.multiSelect": "Sélection multiple de sous-titres",
    "settings.suggestIdea": "Proposer une idée",
    "settings.devMode": "Mode développeur",
    "settings.devModeHint": "Afficher les diagnostics sur la page",
    "settings.diagnostics": "Diagnostic",
    "settings.copyDiagnostics": "Copier le diagnostic",
    "settings.reportIssue": "Signaler un problème",
    "notify.copied": "Diagnostic copié - collez-le dans l’issue",
    "notify.copyFailed": "Impossible de copier le diagnostic",
    "notify.copiedSubs": "Sous-titres copiés dans le presse-papiers",
    "notify.copySubsFailed": "Impossible de copier les sous-titres",
    "settings.sbHint": "Ignorer les segments SponsorBlock au téléchargement (seulement les pistes horodatées, c’est-à-dire les sous-titres natifs de YouTube)",
    "sb.cat.sponsor": "Message sponsorisé",
    "sb.cat.selfpromo": "Non rémunéré/autopromotion",
    "sb.cat.exclusive_access": "Accès exclusif",
    "sb.cat.interaction": "Rappel d'interaction (abonnement)",
    "sb.cat.intro": "Entracte/Animation d'introduction",
    "sb.cat.outro": "Écrans de fin/Crédits",
    "sb.cat.preview": "Aperçu/Résumé",
    "sb.cat.hook": "Accroche/Salutations",
    "sb.cat.filler": "Digressions/Blagues",
    "sb.cat.music_offtopic": "Musique : Segment non musical",
    "sb.desc.sponsor": "Publicités payantes et partenariats",
    "sb.desc.selfpromo": "Promotion de ses propres produits ou de sa chaîne",
    "sb.desc.exclusive_access": "Présentation d'un accès gratuit ou sponsorisé",
    "sb.desc.interaction": "Demandes de like, d'abonnement ou de cloche",
    "sb.desc.intro": "Intro sans contenu réel",
    "sb.desc.outro": "Générique et écran de fin",
    "sb.desc.preview": "Résumé ou aperçu de la suite",
    "sb.desc.hook": "Salutation et accroche",
    "sb.desc.filler": "Blagues et digressions sans intérêt pour le sujet",
    "sb.desc.music_offtopic": "Partie non musicale d'un clip"
  };

  // src/i18n.js
  var locales = { en: en_default, es: es_default, pt: pt_default, hi: hi_default, id: id_default, de: de_default, fr: fr_default, ru: ru_default };
  var languageNames = {
    en: "English",
    es: "Español",
    pt: "Português (BR)",
    hi: "हिन्दी",
    id: "Bahasa Indonesia",
    de: "Deutsch",
    fr: "Français",
    ru: "Русский"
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
  function stripAnnotations(text) {
    let result = text;
    let previous;
    do {
      previous = result;
      result = result.replace(/\([^()]*\)|\[[^[\]]*\]|\{[^{}]*\}/g, "");
      result = result.replace(/♪[^♪]*♪/g, "");
    } while (result !== previous);
    return result.replace(/\s+/g, " ").trim();
  }
  function applyRegexFilter(text, pattern, mode = "match") {
    if (!pattern) return text;
    try {
      if (mode === "line") return new RegExp(pattern).test(text) ? "" : text;
      return text.replace(new RegExp(pattern, "g"), "");
    } catch {
      return text;
    }
  }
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
    const cleanLines2 = rawLines.map((line) => line.replace(/<[^>]+>/g, "").trim()).filter(Boolean);
    const result = [];
    for (let i = 0; i < cleanLines2.length; i++) {
      if (i === 0 || cleanLines2[i] !== cleanLines2[i - 1]) result.push(cleanLines2[i]);
    }
    return result.join("\n");
  }

  // src/filters.js
  var ANNOTATIONS_ID = "annotations";
  var defaultFilters = () => [{ id: ANNOTATIONS_ID, kind: "annotations", enabled: false }];
  function normalizeFilters(raw, legacy = {}) {
    let list = raw;
    if (typeof list === "string") {
      try {
        list = JSON.parse(list);
      } catch {
        list = null;
      }
    }
    if (!Array.isArray(list)) {
      const migrated = defaultFilters();
      migrated[0].enabled = !!legacy.cleanAnnotations;
      if (legacy.customFilter) {
        migrated.push({
          id: "f1",
          kind: "regex",
          pattern: String(legacy.customFilter),
          mode: legacy.customFilterMode === "line" ? "line" : "match",
          enabled: true
        });
      }
      return migrated;
    }
    const ids = /* @__PURE__ */ new Set();
    let hasAnnotations = false;
    return list.filter((entry) => entry && typeof entry === "object").map((entry) => ({
      id: String(entry.id || ""),
      kind: entry.kind === "annotations" ? "annotations" : "regex",
      pattern: entry.kind === "annotations" ? void 0 : String(entry.pattern || ""),
      mode: entry.mode === "line" ? "line" : "match",
      enabled: !!entry.enabled
    })).filter((entry) => {
      if (!entry.id || ids.has(entry.id)) return false;
      if (entry.kind === "annotations") {
        if (hasAnnotations) return false;
        hasAnnotations = true;
      }
      ids.add(entry.id);
      return true;
    });
  }
  var nextFilterId = (list) => {
    const max = list.reduce((acc, entry) => {
      const match = /^f(\d+)$/.exec(entry.id);
      return match ? Math.max(acc, Number(match[1])) : acc;
    }, 0);
    return "f" + (max + 1);
  };
  var filtersActive = (filters, regexEnabled = true) => filters.some((entry) => entry.enabled && (entry.kind === "annotations" || regexEnabled));
  function applyFilters(text, filters, regexEnabled = true) {
    let result = text;
    for (const entry of filters) {
      if (!entry.enabled) continue;
      if (entry.kind === "regex" && !regexEnabled) continue;
      result = entry.kind === "annotations" ? stripAnnotations(result) : applyRegexFilter(result, entry.pattern, entry.mode);
    }
    return result;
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
  var STORAGE_KEYS = [
    "subFormat",
    "subPlacement",
    "language",
    "devMode",
    "sbEnabled",
    "sbCategories",
    "copyOnClick",
    "multiSelect",
    "cleanAnnotations",
    "customFilter",
    "customFilterMode",
    "filters",
    "regexFilters"
  ];
  var readFilters = () => normalizeFilters(GM_getValue("filters", null), {
    cleanAnnotations: GM_getValue("cleanAnnotations", false),
    customFilter: GM_getValue("customFilter", ""),
    customFilterMode: GM_getValue("customFilterMode", "match")
  });
  var config = {
    format: GM_getValue("subFormat", "txt"),
    placement: GM_getValue("subPlacement", "likes"),
    devMode: GM_getValue("devMode", false),
    sbEnabled: GM_getValue("sbEnabled", false),
    sbCategories: readSbCategories(),
    copyOnClick: GM_getValue("copyOnClick", false),
    regexFilters: GM_getValue("regexFilters", false),
    multiSelect: GM_getValue("multiSelect", false),
    filters: readFilters(),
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
  function saveCopyOnClick(value) {
    config.copyOnClick = value;
    GM_setValue("copyOnClick", value);
  }
  function saveFilters(list) {
    config.filters = list;
    GM_setValue("filters", JSON.stringify(list));
  }
  function saveRegexFilters(value) {
    config.regexFilters = value;
    GM_setValue("regexFilters", value);
  }
  function resetSettings() {
    for (const key of STORAGE_KEYS) GM_deleteValue(key);
  }
  function saveMultiSelect(value) {
    config.multiSelect = value;
    GM_setValue("multiSelect", value);
  }

  // src/diagnostics.js
  var MAX_LINES = 30;
  var buffer = [];
  var push = (msg) => {
    buffer.push(String(msg));
    if (buffer.length > MAX_LINES) buffer.shift();
  };
  var logLine = (msg) => {
    if (config.devMode) console.log("[Sub]", msg);
    push(msg);
  };
  var logWarn = (msg) => {
    console.warn("[Sub]", msg);
    push("WARN " + msg);
  };
  var logError = (msg) => {
    console.error("[Sub]", msg);
    push("ERROR " + msg);
  };
  var sanitize = (text) => text.replace(/([?&]pot=)[^&\s]+/g, "$1***").replace(/([?&]signature=)[^&\s]+/g, "$1***");
  var tracksLine = () => {
    const tracks = [
      ...state.votCaptions.map((caption) => caption.shortName || "VOT"),
      ...state.nativeCaptions.map((track) => `${track.shortName}${track.isAuto ? " (auto)" : ""}`)
    ];
    return `Captions: ${[...new Set(tracks)].join(", ") || "none"}`;
  };
  var getDiagnostics = () => sanitize([
    `${GM_info.script.name} ${GM_info.script.version}`,
    `${GM_info.scriptHandler} ${GM_info.scriptHandlerVersion || ""}`.trim(),
    navigator.userAgent,
    `Page: ${location.href}`,
    tracksLine(),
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
  var transcriptRequest = null;
  var getTimedTextUrl = (videoId) => timedTextUrls.get(videoId)?.url || null;
  var getTimedTextRequest = (videoId) => timedTextUrls.get(videoId) || null;
  var getTimedTextVideoIds = () => [...timedTextUrls.keys()];
  var clearTimedTextUrls = () => timedTextUrls.clear();
  var setVotChangeHandler = (fn) => {
    votChangeHandler = fn;
  };
  var getOriginalCreateObjectURL = () => originalCreateObjectURL;
  var getTranscriptRequest = () => transcriptRequest;
  var clearTranscriptRequest = () => {
    transcriptRequest = null;
  };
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
      if (url && String(url).includes("/youtubei/v1/get_transcript")) {
        this.__subTranscript = { url: String(url), method: (method || "POST").toUpperCase(), body: null };
      }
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
          logError("XHR URL parse error: " + e.message);
        }
      }
      return origOpen.apply(this, arguments);
    };
    const origSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.send = function(body) {
      if (this.__subTimedText) this.__subTimedText.body = body;
      if (this.__subTranscript) {
        this.__subTranscript.body = body;
        transcriptRequest = this.__subTranscript;
        logLine("Captured get_transcript request");
      }
      return origSend.apply(this, arguments);
    };
    const origFetch = window.fetch;
    window.fetch = function(...args) {
      let url = args[0];
      if (url instanceof Request) url = url.url;
      if (typeof url === "string" && url.includes("/youtubei/v1/get_transcript")) {
        transcriptRequest = { url, method: "POST", body: args[1]?.body ?? null };
        logLine("Captured get_transcript request (fetch)");
      }
      if (typeof url === "string" && url.includes("/api/timedtext")) {
        try {
          const urlObj = new URL(url, window.location.origin);
          const videoId = urlObj.searchParams.get("v");
          if (videoId) {
            timedTextUrls.set(videoId, { url });
            logLine("Intercepted PoToken URL (fetch) for video: " + videoId);
          }
        } catch (e) {
          logError("Fetch URL parse error: " + e.message);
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
  function getPlayerElement() {
    if (isShortsPage()) {
      const shortsPlayer = document.querySelector("#shorts-player") || document.querySelector("ytd-player#shorts-player") || document.querySelector("ytd-player");
      if (shortsPlayer) return shortsPlayer;
    }
    return document.getElementById("movie_player");
  }
  function getPlayerResponse() {
    const player = getPlayerElement();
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

  // src/transcript.js
  var collectSegments = (node, out = []) => {
    if (!node || typeof node !== "object") return out;
    if (node.transcriptSegmentRenderer) out.push(node.transcriptSegmentRenderer);
    for (const value of Object.values(node)) collectSegments(value, out);
    return out;
  };
  var findParams = (root2) => {
    if (!root2 || typeof root2 !== "object") return null;
    if (root2.getTranscriptEndpoint?.params) return root2.getTranscriptEndpoint.params;
    for (const value of Object.values(root2)) {
      const found = findParams(value);
      if (found) return found;
    }
    return null;
  };
  var extractJsonFromHtml = (html, marker) => {
    const markerIndex = html.indexOf(marker);
    if (markerIndex === -1) return null;
    const start = html.indexOf("{", markerIndex);
    if (start === -1) return null;
    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let i = start; i < html.length; i++) {
      const char = html[i];
      if (inString) {
        if (escaped) escaped = false;
        else if (char === "\\") escaped = true;
        else if (char === '"') inString = false;
      } else if (char === '"') {
        inString = true;
      } else if (char === "{") {
        depth++;
      } else if (char === "}") {
        depth--;
        if (depth === 0) {
          try {
            return JSON.parse(html.slice(start, i + 1));
          } catch {
            return null;
          }
        }
      }
    }
    return null;
  };
  var fetchWatchPage = (videoId) => new Promise((resolve) => {
    GM_xmlhttpRequest({
      method: "GET",
      url: `https://www.youtube.com/watch?v=${videoId}`,
      headers: { "Accept-Language": "en" },
      onload: (response) => resolve(response.responseText || ""),
      onerror: () => resolve("")
    });
  });
  var buildRequest = async (videoId) => {
    const captured = getTranscriptRequest();
    if (captured?.body) return captured;
    const html = await fetchWatchPage(videoId);
    const params = findParams(extractJsonFromHtml(html, "ytInitialData"));
    const context = extractJsonFromHtml(html, "INNERTUBE_CONTEXT");
    if (!params || !context) {
      logLine(`Transcript fallback: no params (html ${html.length} bytes, params ${params ? "yes" : "no"}, context ${context ? "yes" : "no"})`);
      return null;
    }
    const visitorData = context?.client?.visitorData;
    return {
      url: "https://www.youtube.com/youtubei/v1/get_transcript",
      method: "POST",
      body: JSON.stringify({ context, params }),
      headers: {
        "Content-Type": "application/json",
        ...visitorData ? { "X-Goog-Visitor-Id": visitorData } : {}
      }
    };
  };
  async function fetchTranscriptLines(videoId) {
    const request = await buildRequest(videoId);
    if (!request) return [];
    const response = await new Promise((resolve) => {
      GM_xmlhttpRequest({
        method: request.method,
        url: request.url,
        data: request.body,
        headers: request.headers || { "Content-Type": "application/json" },
        onload: (result) => resolve({ status: result.status, text: result.responseText || "" }),
        onerror: () => resolve({ status: 0, text: "" })
      });
    });
    logLine(`Transcript fallback: HTTP ${response.status}, ${response.text.length} bytes`);
    try {
      const data = JSON.parse(response.text);
      const lines = collectSegments(data).map((segment) => ({
        start: Number(segment.startMs) / 1e3,
        dur: Math.max(0, (Number(segment.endMs) - Number(segment.startMs)) / 1e3),
        text: (segment.snippet?.runs || []).map((run) => run.text).join("").trim()
      })).filter((line) => line.text);
      if (lines.length === 0) {
        const error = data.error ? `error ${data.error.code}: ${data.error.message}` : `keys ${Object.keys(data).join(",")}`;
        logLine("Transcript fallback: no segments, " + error);
      }
      logLine(`Transcript fallback: ${lines.length} lines`);
      return lines;
    } catch {
      logLine("Transcript fallback: unparseable response");
      return [];
    }
  }

  // src/download.js
  var notify = (msg) => {
    showToast(msg);
    if (document.hidden) GM_notification({ text: msg, title: t("app.shortName"), timeout: 3e3 });
  };
  var devShown = /* @__PURE__ */ new Map();
  var debug = (msg) => {
    logLine(msg);
    if (!config.devMode) return;
    const videoId = getCurrentVideoId() || "";
    const shown = devShown.get(videoId) || /* @__PURE__ */ new Set();
    if (shown.has(msg)) return;
    shown.add(msg);
    devShown.set(videoId, shown);
    showToast("[dev] " + msg);
  };
  var findCaptionsButton = () => document.querySelector(".ytp-subtitles-button") || document.querySelector('button[aria-keyshortcuts="c"]') || document.querySelector('button[aria-label*="убтитр" i]') || document.querySelector('button[aria-label*="caption" i]');
  var captionsOn = (btn) => {
    const pressed = btn.getAttribute("aria-pressed");
    if (pressed !== null) return pressed === "true";
    return btn.classList.contains("ytp-button-active");
  };
  var rateLimitedUntil = 0;
  var copyToClipboard = async (text) => {
    try {
      if (typeof GM_setClipboard === "function") {
        GM_setClipboard(text, "text");
        return true;
      }
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      logError("Clipboard: " + e.message);
      return false;
    }
  };
  var cleanLine = (text) => applyFilters(text, config.filters, config.regexFilters).trim();
  var cleanLines = (lines) => filtersActive(config.filters, config.regexFilters) ? lines.map((line) => ({ ...line, text: cleanLine(line.text) })).filter((line) => line.text) : lines;
  var cleanText = (text) => filtersActive(config.filters, config.regexFilters) ? text.split("\n").map(cleanLine).filter(Boolean).join("\n") : text;
  function buildCaptionText(captionObj, text, type, segments = []) {
    if (type === "xml") {
      const kept = cleanLines(filterLines(parseXML(text), segments));
      if (kept.length === 0) throw new Error("Empty subtitles");
      return config.format === "txt" ? linesToTXT(kept) : linesToSRT(kept);
    }
    if (type === "vtt") {
      if (segments.length) {
        const kept = cleanLines(filterLines(parseVTT(text), segments));
        if (kept.length === 0) throw new Error("Empty subtitles");
        return config.format === "txt" ? linesToTXT(kept) : linesToSRT(kept);
      }
      const plain = config.format === "txt" ? cleanToTXT(text, "vtt") : text;
      return cleanText(plain);
    }
    if (type === "json") {
      if (typeof captionObj.data === "object" && captionObj.data.subtitles) {
        const parsed2 = captionObj.data.subtitles.map((p) => ({ text: cleanLine(p.text) })).filter((p) => p.text);
        if (config.format === "txt") return parsed2.map((p) => p.text).join("\n");
        return parsed2.map((p, i) => `${i + 1}
00:00:00,000 --> 00:00:05,000
${p.text}`).join("\n\n");
      }
      const parsed = parseJSON3(text);
      if (parsed.length === 0) throw new Error("Empty subtitles");
      const kept = cleanLines(filterLines(parsed, segments));
      if (kept.length === 0) throw new Error("Empty subtitles");
      return config.format === "txt" ? linesToTXT(kept) : linesToSRT(kept);
    }
    return cleanText(text);
  }
  async function processAndDownload(captionObj, btnElement, collect = null) {
    const originalText = btnElement.textContent;
    btnElement.textContent = "⏳";
    btnElement.disabled = true;
    const resetBtn = () => {
      btnElement.textContent = originalText;
      btnElement.disabled = false;
    };
    const finishDownload = (text, type, segments = []) => {
      try {
        const finalText = buildCaptionText(captionObj, text, type, segments);
        const ext = config.format;
        const langLabel = captionObj.shortName || "unknown";
        if (collect) {
          collect.push({ lang: langLabel, text: finalText });
          return;
        }
        if (config.copyOnClick) {
          copyToClipboard(finalText).then((ok) => notify(t(ok ? "notify.copiedSubs" : "notify.copySubsFailed")));
          return;
        }
        const blob = new Blob([finalText], { type: "text/plain;charset=utf-8" });
        const url = getOriginalCreateObjectURL().call(URL, blob);
        const videoTitle = document.title.replace(" - YouTube", "").trim();
        const safeTitle = videoTitle.replace(/[\\/:*?"<>|]/g, "_");
        const a = document.createElement("a");
        a.href = url;
        a.download = `${safeTitle} - ${langLabel}.${ext}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 2e3);
        notify(t("notify.saved", { ext }));
      } catch (e) {
        logError("File processing: " + e.message);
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
    let capturedRequest = playerRequest;
    debug(`Video: ${videoId}, timedtext ids: ${getTimedTextVideoIds().join(", ") || "none"}, pot: ${pot ? pot.substring(0, 10) + "..." : "none"}, player method: ${playerRequest ? playerRequest.method : "none"}`);
    const player = getPlayerElement();
    const hasLang = (url, code) => new RegExp(`[?&]lang=${code}(&|$)`).test(url);
    let previousTrack;
    try {
      previousTrack = player?.getOption?.("captions", "track") || null;
    } catch {
      previousTrack = null;
    }
    if (player?.setOption && captionObj.langCode) {
      try {
        player.setOption("captions", "track", {
          languageCode: captionObj.langCode,
          kind: captionObj.isAuto ? "asr" : ""
        });
        const start = Date.now();
        while (Date.now() - start < 1500) {
          const request = videoId ? getTimedTextRequest(videoId) : null;
          if (request && hasLang(request.url, captionObj.langCode)) {
            capturedRequest = request;
            pot = extractPot(request.url);
            break;
          }
          await new Promise((r) => setTimeout(r, 50));
        }
      } catch (e) {
        logLine("Track switch failed: " + e.message);
      } finally {
        try {
          player.setOption("captions", "track", previousTrack?.languageCode ? previousTrack : {});
          if (!previousTrack?.languageCode) {
            const ccButton = findCaptionsButton();
            if (ccButton && captionsOn(ccButton)) ccButton.click();
          }
        } catch (e) {
          logLine("Track restore failed: " + e.message);
        }
      }
    }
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
        logWarn(`PoToken not captured: ${reason} (CC button: ${ccBtn ? "found" : "missing"}, label: ${ccLabel})`);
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
      logWarn("PoToken still not found. Fetching baseUrl (may be empty).");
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
          logError("Network error: " + (err?.error || err));
          resolve({ status: 0, text: "" });
        }
      });
    });
    let result = await fetchCaptionText(fetchUrl);
    debug(`Response: ${result.status}, length ${result.text.length}`);
    const currentPlayerRequest = capturedRequest || (videoId ? getTimedTextRequest(videoId) : null);
    if (result.status === 200 && !result.text.trim() && currentPlayerRequest) {
      logLine("Empty body. Retrying exactly like the player: " + currentPlayerRequest.method + " " + currentPlayerRequest.url);
      result = await fetchCaptionText(currentPlayerRequest.url, currentPlayerRequest.method, currentPlayerRequest.body);
      debug(`Retry like the player: ${result.status}, length ${result.text.length}`);
    }
    if (result.status === 200 && !result.text.trim()) {
      for (const fmt of ["srv3", "vtt"]) {
        const alternative = fetchUrl.replace("fmt=json3", `fmt=${fmt}`);
        const attempt = await fetchCaptionText(alternative);
        logLine(`Trying fmt=${fmt}: ${attempt.status}, length ${attempt.text.length}`);
        if (attempt.status === 200 && attempt.text.trim()) {
          result = attempt;
          break;
        }
      }
    }
    if (result.status === 429) {
      rateLimitedUntil = Date.now() + 6e4;
      notify(t("notify.rateLimited", { seconds: 60 }));
      resetBtn();
      return;
    }
    if (result.status === 200) {
      if (!result.text.trim()) {
        const lines = await fetchTranscriptLines(videoId);
        if (lines.length) {
          finishDownload(config.format === "txt" ? linesToTXT(lines) : linesToSRT(lines), "plain");
          return;
        }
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

  // src/icons.js
  var SVG_NS = "http://www.w3.org/2000/svg";
  var ICONS = {
    github: {
      fill: true,
      shapes: [
        ["path", { d: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" }]
      ]
    },
    bug: {
      shapes: [
        ["path", { d: "M12 20v-9" }],
        ["path", { d: "M14 7a4 4 0 0 1 4 4v3a6 6 0 0 1-12 0v-3a4 4 0 0 1 4-4z" }],
        ["path", { d: "M14.12 3.88 16 2" }],
        ["path", { d: "M21 21a4 4 0 0 0-3.81-4" }],
        ["path", { d: "M21 5a4 4 0 0 1-3.55 3.97" }],
        ["path", { d: "M22 13h-4" }],
        ["path", { d: "M3 21a4 4 0 0 1 3.81-4" }],
        ["path", { d: "M3 5a4 4 0 0 0 3.55 3.97" }],
        ["path", { d: "M6 13H2" }],
        ["path", { d: "m8 2 1.88 1.88" }],
        ["path", { d: "M9 7.13V6a3 3 0 1 1 6 0v1.13" }]
      ]
    },
    lightbulb: {
      shapes: [
        ["path", { d: "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" }],
        ["path", { d: "M9 18h6" }],
        ["path", { d: "M10 22h4" }]
      ]
    },
    clipboard: {
      shapes: [
        ["rect", { width: "8", height: "4", x: "8", y: "2", rx: "1", ry: "1" }],
        ["path", { d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" }]
      ]
    },
    globe: {
      shapes: [
        ["circle", { cx: "12", cy: "12", r: "10" }],
        ["path", { d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" }],
        ["path", { d: "M2 12h20" }]
      ]
    },
    skipForward: {
      shapes: [
        ["path", { d: "M21 4v16" }],
        ["path", { d: "M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z" }]
      ]
    },
    externalLink: {
      shapes: [
        ["path", { d: "M15 3h6v6" }],
        ["path", { d: "M10 14 21 3" }],
        ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" }]
      ]
    },
    filter: {
      shapes: [
        ["path", { d: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z" }]
      ]
    },
    arrowLeft: {
      shapes: [
        ["path", { d: "m12 19-7-7 7-7" }],
        ["path", { d: "M19 12H5" }]
      ]
    },
    trash: {
      shapes: [
        ["path", { d: "M3 6h18" }],
        ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }],
        ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }],
        ["path", { d: "M10 11v6" }],
        ["path", { d: "M14 11v6" }]
      ]
    },
    plus: {
      shapes: [
        ["path", { d: "M5 12h14" }],
        ["path", { d: "M12 5v14" }]
      ]
    }
  };
  var createIcon = (name, size = 16) => {
    const icon = ICONS[name];
    if (!icon) return null;
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", size);
    svg.setAttribute("height", size);
    svg.setAttribute("aria-hidden", "true");
    svg.style.flexShrink = "0";
    if (icon.fill) {
      svg.setAttribute("fill", "currentColor");
    } else {
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "2");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
    }
    for (const [tag, attrs] of icon.shapes) {
      const shape = document.createElementNS(SVG_NS, tag);
      for (const [key, value] of Object.entries(attrs)) shape.setAttribute(key, value);
      svg.appendChild(shape);
    }
    return svg;
  };

  // src/ui.js
  var ISSUE_URL = "https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/issues/new?template=bug_report.yml";
  var IDEA_URL = "https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/issues/new?template=feature_request.yml";
  var theme = () => {
    const dark = document.documentElement.hasAttribute("dark") || !!document.querySelector("ytd-app[dark]");
    return dark ? {
      text: "#f1f1f1",
      muted: "#aaa",
      subtle: "#8a8a8a",
      bg: "#1c1c1c",
      card: "#141414",
      border: "#2a2a2a",
      control: "#272727",
      controlText: "#f1f1f1",
      controlBorder: "#3f3f3f",
      chip: "#272727",
      chipText: "#fff",
      chipBorder: "#444"
    } : {
      text: "#0f0f0f",
      muted: "#606060",
      subtle: "#606060",
      bg: "#ffffff",
      card: "#f9f9f9",
      border: "#e5e5e5",
      control: "#f2f2f2",
      controlText: "#0f0f0f",
      controlBorder: "#d9d9d9",
      chip: "#e5e5e5",
      chipText: "#0f0f0f",
      chipBorder: "#cccccc"
    };
  };
  var selectedCaps = /* @__PURE__ */ new Set();
  var capKey = (cap) => cap.url || cap.shortName;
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
    const c = theme();
    container.style.color = c.text;
    container.style.position = "relative";
    state.uiContainer = container;
    const leftControls = document.createElement("div");
    leftControls.style.cssText = "display: flex; align-items: center; gap: 6px; flex-shrink: 0;";
    const label = document.createElement("span");
    label.textContent = t("ui.subtitles");
    label.setAttribute("translate", "no");
    label.classList.add("notranslate");
    label.style.cssText = `font-size: 13px; color: ${c.muted};`;
    const formatSelect = document.createElement("select");
    formatSelect.style.cssText = `background: ${c.bg}; color: ${c.text}; border: 1px solid ${c.border}; border-radius: 4px; padding: 2px 4px; font-size: 12px; cursor: pointer; outline: none;`;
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
    settingsBtn.style.cssText = `background: none; border: none; color: ${c.muted}; cursor: pointer; font-size: 14px; padding: 0;`;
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
                background: ${c.bg}; border: 1px solid ${c.border}; border-radius: 8px;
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
    const trackButtons = /* @__PURE__ */ new Map();
    const paintChip = (btn, cap) => {
      const on = selectedCaps.has(capKey(cap));
      btn.style.opacity = on ? "1" : ".55";
      btn.style.outline = on ? `1px solid ${c.text}` : "none";
      btn.style.outlineOffset = "1px";
    };
    let selectedBtn = null;
    const updateSelectedButton = () => {
      if (!selectedBtn) {
        selectedBtn = document.createElement("button");
        selectedBtn.setAttribute("translate", "no");
        selectedBtn.classList.add("notranslate");
        selectedBtn.style.cssText = `background: none; border: 1px dashed ${c.border}; color: #3ea6ff; border-radius: 4px; padding: 4px 8px; font-size: 12px; font-weight: 500; cursor: pointer;`;
        selectedBtn.onclick = runSelection;
        buttonsWrapper.appendChild(selectedBtn);
      }
      selectedBtn.style.display = selectedCaps.size ? "" : "none";
      selectedBtn.textContent = t(config.copyOnClick ? "ui.selectedCopy" : "ui.selectedDownload", { count: selectedCaps.size });
    };
    const runSelection = async () => {
      const chosen = allCaps.filter((cap) => selectedCaps.has(capKey(cap)) && trackButtons.has(capKey(cap)));
      selectedBtn.disabled = true;
      const collected = [];
      for (const [i, cap] of chosen.entries()) {
        selectedBtn.textContent = `⏳ ${i + 1}/${chosen.length}`;
        await processAndDownload(cap, trackButtons.get(capKey(cap)), collected);
      }
      if (config.copyOnClick && collected.length) {
        const merged = collected.map(({ lang, text }) => `# ${lang}
${text}`).join("\n\n");
        const ok = await copyToClipboard(merged);
        showToast(t(ok ? "notify.copiedSubs" : "notify.copySubsFailed"));
      }
      selectedBtn.disabled = false;
      updateSelectedButton();
    };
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
        bgColor = c.chip;
        textColor = c.chipText;
        borderColor = c.chipBorder;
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
      btn.onmouseleave = () => {
        if (config.multiSelect) paintChip(btn, cap);
        else btn.style.opacity = "1";
      };
      btn.addEventListener("click", () => {
        if (config.multiSelect) {
          const key = capKey(cap);
          if (selectedCaps.has(key)) selectedCaps.delete(key);
          else selectedCaps.add(key);
          paintChip(btn, cap);
          updateSelectedButton();
          return;
        }
        processAndDownload(cap, btn);
      });
      trackButtons.set(capKey(cap), btn);
      buttonsWrapper.appendChild(btn);
      if (config.multiSelect) paintChip(btn, cap);
    });
    if (config.multiSelect) {
      for (const key of selectedCaps) if (!trackButtons.has(key)) selectedCaps.delete(key);
      updateSelectedButton();
    }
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
    const c = theme();
    const overlay = document.createElement("div");
    overlay.id = "yt-sub-settings-modal";
    overlay.setAttribute("translate", "no");
    overlay.classList.add("notranslate");
    overlay.style.cssText = `position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.7); z-index: 9999999; display: flex; align-items: center; justify-content: center; font-family: 'Roboto', sans-serif; color: ${c.text};`;
    const modal = document.createElement("div");
    modal.style.cssText = `background: ${c.bg}; color: ${c.text}; border: 1px solid ${c.border}; border-radius: 14px; padding: 18px 18px 14px; width: min(520px, 94vw); box-shadow: 0 24px 70px rgba(0,0,0,0.7); max-height: 88vh; overflow-y: auto;`;
    const make = (tag, style, text) => {
      const node = document.createElement(tag);
      if (style) node.style.cssText = style;
      if (text != null) node.textContent = text;
      return node;
    };
    const card = (title, iconName) => {
      const box = make("div", `background: ${c.card}; border: 1px solid ${c.border}; border-radius: 10px; padding: 12px 14px;`);
      if (title) {
        const head = make("h3", `display: flex; align-items: center; gap: 6px; margin: 0 0 8px; font-size: 11px; font-weight: 600; letter-spacing: .08em; color: ${c.subtle}; text-transform: uppercase;`);
        const icon = iconName ? createIcon(iconName, 13) : null;
        if (icon) head.appendChild(icon);
        head.appendChild(document.createTextNode(title));
        box.appendChild(head);
      }
      return box;
    };
    const row = (extra = "") => make("label", "display: flex; align-items: center; gap: 8px; cursor: pointer; padding: 3px 0;" + extra);
    const checkbox = (id, checked) => {
      const box = make("input", "accent-color: #3ea6ff; cursor: pointer;");
      box.type = "checkbox";
      if (id) box.id = id;
      box.checked = checked;
      return box;
    };
    const toggle = (id, checked) => {
      const box = make("input", "appearance: none; -webkit-appearance: none; margin: 0; width: 36px; height: 20px; border-radius: 10px; cursor: pointer; flex: 0 0 auto; transition: background .15s;");
      box.type = "checkbox";
      if (id) box.id = id;
      box.checked = checked;
      const paint = () => {
        box.style.background = box.checked ? "#3ea6ff" : "#666";
        box.style.backgroundImage = `radial-gradient(circle at ${box.checked ? "26px" : "10px"} center, #fff 0 6px, transparent 6.5px)`;
      };
      paint();
      box.addEventListener("change", paint);
      return box;
    };
    const actionButton = (id, text, iconName, external = false) => {
      const node = make("button", `display: inline-flex; align-items: center; justify-content: center; gap: 5px; flex: 1 1 auto; background: ${c.control}; color: ${c.controlText}; border: 1px solid ${c.controlBorder}; border-radius: 8px; padding: 7px 10px; font: 500 12.5px Roboto, sans-serif; cursor: pointer; white-space: nowrap;`, null);
      const icon = iconName ? createIcon(iconName) : null;
      if (icon) node.appendChild(icon);
      node.appendChild(make("span", "", text));
      if (external) {
        const arrow = createIcon("externalLink", 12);
        if (arrow) {
          arrow.style.opacity = "0.6";
          node.appendChild(arrow);
        }
      }
      node.id = id;
      return node;
    };
    const header = make("div", "display: flex; align-items: center; gap: 10px;");
    const backBtn = make("button", `display: none; align-items: center; background: ${c.control}; color: ${c.controlText}; border: 1px solid ${c.controlBorder}; border-radius: 8px; padding: 7px 9px; cursor: pointer;`, null);
    const backIcon = createIcon("arrowLeft", 16);
    if (backIcon) backBtn.appendChild(backIcon);
    backBtn.id = "yt-sub-filters-back";
    backBtn.title = t("settings.back");
    const headerTitle = make("h2", "margin: 0; flex: 1 1 auto; font-size: 17px; font-weight: 500;");
    const renderHeaderTitle = (sub) => {
      headerTitle.textContent = "";
      if (!sub) {
        headerTitle.textContent = t("settings.title");
        return;
      }
      const parent = make("span", `color: ${c.muted}; font-weight: 400; cursor: pointer;`, t("settings.title"));
      parent.onclick = () => showFiltersPage(false);
      headerTitle.append(parent, document.createTextNode(" › "), make("span", "", t("settings.sectionText")));
    };
    renderHeaderTitle(false);
    const closeBtn = make("button", `background: none; border: none; color: ${c.muted}; font-size: 18px; cursor: pointer; padding: 0 4px;`, "✖");
    closeBtn.id = "yt-sub-close";
    header.append(backBtn, headerTitle, closeBtn);
    modal.appendChild(header);
    const interfaceCard = card(t("settings.sectionInterface"), "globe");
    const langSelect = make("select", `width: 100%; background: ${c.control}; color: ${c.controlText}; border: 1px solid ${c.controlBorder}; border-radius: 8px; padding: 7px 9px; font: 14px Roboto, sans-serif;`);
    langSelect.id = "yt-sub-language";
    for (const code of Object.keys(locales)) {
      const option = make("option", "", languageNames[code] || code);
      option.value = code;
      option.selected = getLanguage() === code;
      langSelect.appendChild(option);
    }
    interfaceCard.appendChild(langSelect);
    interfaceCard.appendChild(make("div", `font-size: 12px; color: ${c.subtle}; margin: 10px 0 2px;`, t("settings.placement")));
    for (const [value, label] of [
      ["likes", t("settings.placementLikes")],
      ["middle", t("settings.placementMiddle")]
    ]) {
      const line = row();
      const radio = make("input", "accent-color: #3ea6ff; cursor: pointer;");
      radio.type = "radio";
      radio.name = "placement";
      radio.value = value;
      radio.checked = config.placement === value;
      line.appendChild(radio);
      line.appendChild(make("span", "font-size: 13px;", label));
      interfaceCard.appendChild(line);
    }
    const copyLine = row();
    copyLine.style.marginTop = "10px";
    const copyBox = toggle("yt-sub-copyonclick", config.copyOnClick);
    copyLine.appendChild(copyBox);
    copyLine.appendChild(make("span", "font-size: 13px;", t("settings.copyOnClick")));
    interfaceCard.appendChild(copyLine);
    const multiLine = row();
    multiLine.style.marginTop = "6px";
    const multiBox = toggle("yt-sub-multiselect", config.multiSelect);
    multiLine.appendChild(multiBox);
    multiLine.appendChild(make("span", "font-size: 13px;", t("settings.multiSelect")));
    interfaceCard.appendChild(multiLine);
    const legend = make("div", `display: flex; gap: 12px; flex-wrap: wrap; align-items: center; margin-top: 8px; padding-top: 8px; border-top: 1px solid ${c.border}; font-size: 12px; color: ${c.subtle};`);
    const legendItem = (color, label) => {
      const item = make("span", "display: inline-flex; align-items: center; gap: 5px;");
      item.appendChild(make("span", `width: 9px; height: 9px; border-radius: 50%; background: ${color};`));
      item.appendChild(document.createTextNode(label));
      return item;
    };
    legend.appendChild(legendItem("#3ea6ff", t("settings.colorManualDesc")));
    legend.appendChild(legendItem("#fff", t("settings.colorAutoDesc")));
    legend.appendChild(legendItem("#ff9800", t("settings.colorVotDesc")));
    interfaceCard.appendChild(legend);
    const textCard = card(t("settings.sectionText"), "filter");
    textCard.style.display = "flex";
    textCard.style.flexDirection = "column";
    textCard.appendChild(make("div", `font-size: 12px; color: ${c.subtle}; margin: 0 0 6px;`, t("settings.cleanHint")));
    const gates = make("div", "display: flex; flex-direction: column;");
    const annLine = row();
    const annToggle = toggle("yt-sub-annotations", config.filters.find((f) => f.kind === "annotations")?.enabled ?? false);
    annLine.append(annToggle, make("span", "font-size: 13px;", t("settings.cleanAnnotations")));
    gates.appendChild(annLine);
    gates.appendChild(make("div", `font-size: 12px; color: ${c.subtle}; margin: 0 0 10px 44px;`, t("settings.annotationsHint")));
    const regexLine = row();
    const regexToggle = toggle("yt-sub-regexfilters", config.regexFilters);
    regexLine.append(regexToggle, make("span", "font-size: 13px;", t("settings.regexFilters")));
    gates.appendChild(regexLine);
    gates.appendChild(make("div", `font-size: 12px; color: ${c.subtle}; margin: 0 0 0 44px;`, t("settings.regexFiltersHint")));
    textCard.appendChild(gates);
    const summaryLine = make("div", "display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: auto; padding-top: 6px;");
    const summaryText = make("span", "font-size: 13px;");
    const openFiltersBtn = make("button", `flex: 0 0 auto; background: ${c.control}; color: ${c.controlText}; border: 1px solid ${c.controlBorder}; border-radius: 8px; padding: 8px 12px; font: 500 12.5px Roboto, sans-serif; cursor: pointer;`, t("settings.configureFilters"));
    openFiltersBtn.id = "yt-sub-open-filters";
    summaryLine.append(summaryText, openFiltersBtn);
    textCard.appendChild(summaryLine);
    const filterPage = make("div", "display: none;");
    filterPage.appendChild(make("div", `font-size: 12px; color: ${c.subtle}; margin: 8px 0 10px;`, t("settings.cleanHint")));
    const listWrap = make("div", "position: relative;");
    const filterList = make("div", `display: flex; flex-direction: column; gap: 8px; max-height: 320px; overflow-y: auto; border: 1px solid ${c.border}; border-radius: 8px; padding: 8px 18px 8px 8px; background: rgba(128,128,128,.05); scrollbar-width: none;`);
    filterList.id = "yt-sub-filter-list";
    const filterThumb = make("div", "position: absolute; right: 4px; width: 12px; border-radius: 6px; background: #999; cursor: grab; opacity: .8; display: none;");
    listWrap.append(filterList, filterThumb);
    filterPage.appendChild(listWrap);
    const scrollStyle = make("style");
    scrollStyle.textContent = `#yt-sub-filter-list::-webkit-scrollbar { display: none; }`;
    modal.appendChild(scrollStyle);
    const saveList = () => saveFilters(config.filters.map((entry) => ({ ...entry })));
    const trashButton = (action) => {
      const node = make("button", `display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; width: 24px; height: 24px; padding: 0; background: none; border: none; border-radius: 6px; cursor: pointer; color: ${c.muted};`);
      const icon = createIcon("trash", 14);
      if (icon) node.appendChild(icon);
      node.onclick = action;
      return node;
    };
    const updateScrollHint = () => {
      const overflowing = filterList.scrollHeight > filterList.clientHeight + 1;
      const atBottom = filterList.scrollTop + filterList.clientHeight >= filterList.scrollHeight - 1;
      filterList.style.boxShadow = overflowing && !atBottom ? "inset 0 -20px 14px -14px rgba(0,0,0,.35)" : "none";
      if (!overflowing) {
        filterThumb.style.display = "none";
        return;
      }
      const track = filterList.clientHeight - 8;
      const thumbHeight = Math.max(20, Math.round(track * filterList.clientHeight / filterList.scrollHeight));
      const maxTop = track - thumbHeight;
      const top = maxTop * (filterList.scrollTop / (filterList.scrollHeight - filterList.clientHeight));
      filterThumb.style.display = "block";
      filterThumb.style.height = thumbHeight + "px";
      filterThumb.style.top = 4 + top + "px";
    };
    filterList.addEventListener("scroll", updateScrollHint);
    let dragStart = null;
    filterThumb.addEventListener("pointerdown", (e) => {
      dragStart = { y: e.clientY, scrollTop: filterList.scrollTop };
      filterThumb.setPointerCapture(e.pointerId);
      filterThumb.style.cursor = "grabbing";
      e.preventDefault();
    });
    filterThumb.addEventListener("pointermove", (e) => {
      if (!dragStart) return;
      const maxTop = filterList.clientHeight - 8 - filterThumb.offsetHeight;
      if (maxTop <= 0) return;
      const ratio = (filterList.scrollHeight - filterList.clientHeight) / maxTop;
      filterList.scrollTop = dragStart.scrollTop + (e.clientY - dragStart.y) * ratio;
    });
    const endDrag = () => {
      dragStart = null;
      filterThumb.style.cursor = "grab";
    };
    filterThumb.addEventListener("pointerup", endDrag);
    filterThumb.addEventListener("pointercancel", endDrag);
    const renderFilterList = () => {
      filterList.textContent = "";
      if (!config.filters.some((f) => f.kind === "regex")) {
        config.filters.push({ id: nextFilterId(config.filters), kind: "regex", pattern: "", mode: "match", enabled: true });
        saveList();
      }
      for (const entry of config.filters.filter((f) => f.kind === "regex")) {
        const box = make("div", `border: 1px solid ${c.border}; border-radius: 8px; padding: 6px 8px;`);
        const gated = !config.regexFilters && entry.pattern;
        if (gated) box.style.opacity = ".45";
        const head = row();
        head.style.gap = "6px";
        const entryToggle = toggle(null, entry.enabled);
        entryToggle.disabled = gated;
        entryToggle.onchange = (e) => {
          entry.enabled = e.target.checked;
          saveList();
          updateFilterSummary();
        };
        head.appendChild(entryToggle);
        const input = make("input", `flex: 1 1 auto; min-width: 0; box-sizing: border-box; background: ${c.control}; color: ${c.controlText}; border: 1px solid ${c.controlBorder}; border-radius: 6px; padding: 4px 6px; font: 12px Roboto, sans-serif;`);
        input.placeholder = t("settings.customFilterPlaceholder");
        input.value = entry.pattern;
        input.dataset.id = entry.id;
        input.oninput = () => {
          entry.pattern = input.value;
          if (input.value && !config.regexFilters) {
            saveRegexFilters(true);
            updateFilterSummary();
          }
          let valid = true;
          try {
            new RegExp(input.value);
          } catch {
            valid = false;
          }
          input.style.borderColor = input.value && !valid ? "#f44336" : c.controlBorder;
          if (input.value && !head.querySelector("button")) head.appendChild(trashButton(removeRow));
          saveList();
        };
        head.appendChild(input);
        const removeRow = () => {
          config.filters = config.filters.filter((item) => item.id !== entry.id);
          saveList();
          renderFilterList();
          updateFilterSummary();
        };
        if (entry.pattern) head.appendChild(trashButton(removeRow));
        box.appendChild(head);
        const mode = make("select", `width: 100%; margin-top: 6px; background: ${c.control}; color: ${c.controlText}; border: 1px solid ${c.controlBorder}; border-radius: 6px; padding: 3px 4px; font: 12px Roboto, sans-serif;`);
        for (const [value, label] of [
          ["match", t("settings.customFilterMatch")],
          ["line", t("settings.customFilterLine")]
        ]) {
          const option = make("option", "", label);
          option.value = value;
          option.selected = entry.mode === value;
          mode.appendChild(option);
        }
        mode.onchange = (e) => {
          entry.mode = e.target.value;
          saveList();
        };
        box.appendChild(mode);
        filterList.appendChild(box);
      }
      updateScrollHint();
    };
    const addFilterBtn = make("button", `display: inline-flex; align-items: center; gap: 5px; margin-top: 8px; background: none; border: 1px dashed ${c.controlBorder}; color: ${c.controlText}; border-radius: 8px; padding: 5px 10px; font: 500 12.5px Roboto, sans-serif; cursor: pointer;`);
    const plusIcon = createIcon("plus", 16);
    if (plusIcon) addFilterBtn.appendChild(plusIcon);
    addFilterBtn.appendChild(make("span", "", t("settings.addFilter")));
    addFilterBtn.onclick = () => {
      const empty = config.filters.find((f) => f.kind === "regex" && !f.pattern);
      if (empty) {
        filterList.querySelector(`input[data-id="${empty.id}"]`)?.focus();
        return;
      }
      if (!config.regexFilters) saveRegexFilters(true);
      config.filters.push({ id: nextFilterId(config.filters), kind: "regex", pattern: "", mode: "match", enabled: true });
      saveList();
      renderFilterList();
      const inputs = [...filterList.querySelectorAll('input:not([type="checkbox"])')];
      inputs[inputs.length - 1]?.focus();
      updateFilterSummary();
    };
    filterPage.appendChild(addFilterBtn);
    renderFilterList();
    const updateFilterSummary = () => {
      const ann = config.filters.find((f) => f.kind === "annotations");
      summaryText.textContent = t("settings.filtersSummary", {
        count: config.regexFilters ? config.filters.filter((f) => f.enabled && f.kind === "regex" && f.pattern).length : 0
      });
      annToggle.checked = ann ? ann.enabled : false;
      regexToggle.checked = config.regexFilters;
    };
    updateFilterSummary();
    annToggle.onchange = (e) => {
      const ann = config.filters.find((f) => f.kind === "annotations");
      if (!ann) return;
      ann.enabled = e.target.checked;
      saveList();
      renderFilterList();
      updateFilterSummary();
    };
    regexToggle.onchange = (e) => {
      saveRegexFilters(e.target.checked);
      renderFilterList();
      updateFilterSummary();
    };
    const sbCard = card("SponsorBlock", "skipForward");
    sbCard.style.gridColumn = "1 / -1";
    const sbLine = row();
    const sbBox = toggle("yt-sub-sb", config.sbEnabled);
    sbLine.appendChild(sbBox);
    sbLine.appendChild(make("span", "font-size: 13px; line-height: 1.35;", t("settings.sbHint")));
    sbCard.appendChild(sbLine);
    const categoryGrid = make("div", "display: grid; grid-template-columns: 1fr 1fr; gap: 0 12px; margin-top: 6px;");
    for (const category of SB_CATEGORIES) {
      const categoryLine = row();
      const categoryBox = checkbox(null, config.sbCategories.includes(category));
      categoryBox.dataset.category = category;
      categoryBox.disabled = !config.sbEnabled;
      categoryBox.style.opacity = config.sbEnabled ? "1" : ".45";
      categoryLine.appendChild(categoryBox);
      categoryLine.appendChild(make("span", "font-size: 13px;", t("sb.cat." + category)));
      categoryLine.title = t("sb.desc." + category);
      categoryGrid.appendChild(categoryLine);
    }
    sbCard.appendChild(categoryGrid);
    const diagCard = card(t("settings.diagnostics"), "github");
    diagCard.style.gridColumn = "1 / -1";
    diagCard.firstChild.appendChild(make("span", `margin-left: auto; font-size: 10px; font-weight: 400; letter-spacing: normal; text-transform: none;`, "v" + GM_info.script.version));
    const devLine = row();
    const devBox = toggle("yt-sub-devmode", config.devMode);
    devLine.appendChild(devBox);
    devLine.appendChild(make("span", "font-size: 13px; font-weight: 500;", t("settings.devMode")));
    diagCard.appendChild(devLine);
    diagCard.appendChild(make("div", `font-size: 12px; color: ${c.subtle}; margin: 2px 0 0 24px;`, t("settings.devModeHint")));
    const diagnostics = make("div", "display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 10px;");
    diagnostics.appendChild(actionButton("yt-sub-copy", t("settings.copyDiagnostics"), "clipboard"));
    diagnostics.appendChild(actionButton("yt-sub-report", t("settings.reportIssue"), "bug", true));
    diagnostics.appendChild(actionButton("yt-sub-idea", t("settings.suggestIdea"), "lightbulb", true));
    const resetBtn = actionButton("yt-sub-reset", t("settings.resetAll"), "trash");
    resetBtn.style.color = "#f44336";
    diagnostics.appendChild(resetBtn);
    diagCard.appendChild(diagnostics);
    const grid = make("div", "display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 10px;");
    grid.append(interfaceCard, textCard, sbCard, diagCard);
    modal.appendChild(grid);
    modal.appendChild(filterPage);
    const showFiltersPage = (show) => {
      grid.style.display = show ? "none" : "grid";
      filterPage.style.display = show ? "" : "none";
      backBtn.style.display = show ? "inline-flex" : "none";
      renderHeaderTitle(show);
      if (show) updateScrollHint();
      else updateFilterSummary();
    };
    openFiltersBtn.onclick = () => showFiltersPage(true);
    backBtn.onclick = () => showFiltersPage(false);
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
        openSettingsModal();
      };
    });
    document.getElementById("yt-sub-language").onchange = (e) => {
      setLanguage(e.target.value);
      renderUI();
      openSettingsModal();
    };
    document.getElementById("yt-sub-devmode").onchange = (e) => saveDevMode(e.target.checked);
    copyBox.onchange = (e) => saveCopyOnClick(e.target.checked);
    multiBox.onchange = (e) => {
      saveMultiSelect(e.target.checked);
      renderUI();
      openSettingsModal();
    };
    sbBox.onchange = (e) => {
      saveSbEnabled(e.target.checked);
      categoryGrid.querySelectorAll("input").forEach((box) => {
        box.disabled = !e.target.checked;
        box.style.opacity = e.target.checked ? "1" : ".45";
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
    document.getElementById("yt-sub-idea").onclick = () => {
      window.open(IDEA_URL, "_blank", "noopener");
    };
    document.getElementById("yt-sub-reset").onclick = () => {
      if (!confirm(t("settings.resetAllConfirm"))) return;
      resetSettings();
      location.reload();
    };
  }

  // src/main.js
  var GUARD_ATTR = "ytSubLoaded";
  var root = document.documentElement;
  var alreadyLoaded = root ? root.dataset[GUARD_ATTR] === "1" : false;
  if (root && !alreadyLoaded) root.dataset[GUARD_ATTR] = "1";
  if (!alreadyLoaded) {
    let handleShortsMutation = function() {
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
    }, observeShortsNavigation = function() {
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
    }, init = function() {
      clearTimedTextUrls();
      clearTranscriptRequest();
      setTimeout(() => {
        safe("captions", fetchNativeCaptions);
        safe("ui", renderUI);
        observeShortsNavigation();
      }, 1500);
    };
    const safe = (label, fn) => {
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
    let shortsObserver = null;
    let shortsDebounce = null;
    let lastShortsId = null;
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
  }
})();

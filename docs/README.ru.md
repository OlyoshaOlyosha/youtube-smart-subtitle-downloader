# YouTube Smart Subtitle Downloader

[English](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader#readme) | [Español](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.es.md) | [Português (BR)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.pt.md) | [हिन्दी](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.hi.md) | [Bahasa Indonesia](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.id.md) | [Deutsch](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.de.md) | [Français](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.fr.md) | [Русский](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.ru.md)

[![Firefox](https://img.shields.io/badge/Firefox-supported-d9480f.svg?logo=firefox&logoColor=white)](#)
[![Chrome](https://img.shields.io/badge/Chrome-supported-1a73e8.svg?logo=googlechrome&logoColor=white)](#)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-2e7d32.svg?logo=tampermonkey&logoColor=white)](https://www.tampermonkey.net/)
[![GreasyFork installs](https://img.shields.io/greasyfork/dt/610376?color=1a7f37&logo=greasyfork&logoColor=white)](https://greasyfork.org/en/scripts/610376-youtube-smart-subtitle-downloader)
[![GreasyFork version](https://img.shields.io/greasyfork/v/610376?logo=greasyfork&logoColor=white)](https://greasyfork.org/en/scripts/610376-youtube-smart-subtitle-downloader)
[![Release](https://img.shields.io/github/v/release/OlyoshaOlyosha/youtube-smart-subtitle-downloader?logo=github&logoColor=white)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/LICENSE)

Tampermonkey-юзерскрипт, который добавляет на YouTube панель субтитров и позволяет скачать любой доступный трек в **TXT** или **SRT** — включая субтитры от скрипта голосового перевода VOT, которые YouTube сам никогда не отдаёт, с опциональным фильтром [SponsorBlock](https://sponsor.ajay.app/).

Работает на обычных видео и в Shorts.

![Панель субтитров на видео YouTube](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/img/panel.png)

## Возможности

- Скачивание субтитров YouTube одним кликом
- TXT (простой текст) или SRT (субтитры с таймингами)
- Показываются все треки: ручные субтитры (синие), автоматические (серые), перевод VOT (оранжевый)
- Перехватывает PoToken из запросов самого плеера, поэтому скачивание работает даже там, где URL субтитров без токена отдаёт пустой ответ
- Переживает SPA-навигацию YouTube и работает в Shorts
- Интерфейс на английском, русском, испанском, португальском, хинди, индонезийском, немецком и французском: определяется по браузеру, переключается в настройках
- Необязательный режим копирования: клик по языку копирует субтитры в буфер обмена вместо скачивания файла
- Опциональный фильтр [SponsorBlock](https://sponsor.ajay.app/): пропускать спонсорские вставки, интро, аутро и другие сегменты при скачивании родных субтитров (выключено по умолчанию, категории выбираются)
- Необязательный мультивыбор: отметьте несколько треков и скачайте или скопируйте их разом
- Необязательная чистка текста в настройках: список фильтров для пометок вроде [музыка] или (аплодисменты) и свои regex-фильтры

## Установка

[![Установить](https://img.shields.io/badge/Install-Tampermonkey-green.svg?style=flat-square)](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js)

1. Установите [Tampermonkey](https://www.tampermonkey.net/) или [Violentmonkey](https://violentmonkey.github.io/) в браузер - один менеджер, не оба сразу.
2. Откройте файл скрипта и подтвердите установку:

   https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js

> **После установки или обновления сделайте жёсткую перезагрузку страницы YouTube: Ctrl+Shift+R (на Mac Cmd+Shift+R).** Обычная перезагрузка или кнопка перезагрузки в плеере может оставить старую версию из кэша - новый скрипт гарантированно появится только после жёсткой перезагрузки.

По этому же URL Tampermonkey проверяет обновления.

> **Chrome, Edge, Brave (Tampermonkey 5.2+, MV3):** включите «Режим разработчика» на `chrome://extensions`, а на Chrome 138+ ещё и «Разрешить пользовательские скрипты» в сведениях расширения — иначе скрипт вообще не запустится.

## Использование

Откройте видео на YouTube (или Short). Под видео появится компактная панель — `Субтитры:` с выбором формата и кнопкой на каждый язык.

- Клик по языку скачивает этот трек.
- При включённом режиме копирования в настройках клик копирует текст в буфер обмена.
- `TXT` / `SRT` переключает формат.
- Шестерёнка открывает настройки: расположение панели, язык интерфейса, фильтр SponsorBlock, легенда цветов и диагностика.

Режим разработчика в настройках выводит лог `[Sub]` в консоль браузера; кнопка **Скопировать диагностику** собирает его (с маскировкой PoToken и signature) без открытия консоли.

![Настройки загрузчика субтитров: формат, расположение, фильтр SponsorBlock, язык и диагностика](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/img/settings.png)

Файлы сохраняются как `<название видео> - <язык>.<ext>`.

## Форматы

| Формат | Содержимое |
|---|---|
| TXT | Простой текст, одна реплика в строке |
| SRT | Нумерованные блоки с таймингами `ЧЧ:ММ:СС,ммм --> ЧЧ:ММ:СС,ммм` |

## Как это работает

1. Скрипт запускается на `document-start` и оборачивает три API браузера: `XMLHttpRequest.open`, `fetch` и `URL.createObjectURL`.
2. Когда плеер YouTube запрашивает субтитры (`/api/timedtext`), обёртка запоминает этот URL — в нём есть **PoToken**, который YouTube теперь требует; без него эндпоинт отвечает `200` с пустым телом.
3. Список треков берётся из player response (`ytInitialPlayerResponse` / `getPlayerResponse()`) — у каждого трека есть подписанный base URL.
4. По клику на язык скрипт пересобирает URL (`fmt=json3` + пойманный токен), скачивает его через `GM_xmlhttpRequest`, парсит XML / VTT / JSON3 и сохраняет TXT или SRT.
5. В Shorts всё то же самое внутри шортс-плеера; защита игнорирует треки предзагруженного следующего ролика.

Второй перехват (`URL.createObjectURL`) и делает возможной интеграцию с VOT: скрипт голосового перевода создаёт субтитры как Blob в памяти, и мы читаем их раньше, чем они исчезнут.

## Интеграция с VOT

Если активен юзерскрипт [VOT (voice-over-translation)](https://github.com/ilyhalight/voice-over-translation), его субтитры подхватываются автоматически и появляются оранжевой кнопкой `VOT`. Интеграция работает через перехват blob-URL, которые создаёт тот скрипт, — общий API или настройка не нужны.

## Частые вопросы

### Как скачать субтитры с YouTube?
Откройте видео, найдите панель под ним, выберите TXT или SRT и нажмите на язык. Браузер сохранит файл в папку загрузок.

### Работает ли в YouTube Shorts?
Да. В Shorts панель находится в описании видео, поэтому сначала откройте его. Там тот же эндпоинт субтитров, что и у обычных видео.

### Почему скачанный файл пустой?
YouTube ограничивает частоту запросов к субтитрам (`HTTP 429`). Скрипт показывает оставшийся кулдаун — подождите и повторите; частые попытки продлевают лимит. Если плеер YouTube сам не показывает субтитры, скачивать нечего.

### Можно ли скачать авто-субтитры или перевод?
Да: авто-субтитры идут отдельным серым треком, а субтитры от скрипта голосового перевода VOT появляются оранжевым треком VOT.

### Почему нет панели?
Перезагрузите страницу. В браузерах на Chromium включите «Режим разработчика» и «Разрешить пользовательские скрипты» (см. Установку). В Shorts откройте описание.

### Применяется ли фильтр SponsorBlock к скачиванию?
Опционально: включите его и выберите категории в настройках; фильтруются только родные субтитры с таймингами.

### Кликнул по языку, а файл не сохранился
Проверьте переключатель режима копирования в настройках (⚙️): когда он включён, клик копирует субтитры в буфер обмена вместо сохранения файла.

## Участие в разработке

Issues и pull requests приветствуются.

- **Баг-репорт** — откройте [issue](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/issues), укажите браузер и версию Tampermonkey, ссылку на видео или Short и лог консоли (строки `[Sub]`). Режим разработчика в настройках показывает ту же диагностику на странице.
- **Код** — правьте только `src/`, `dist/` генерируется. `npm install`, вносите изменение, затем `npm test` и `npm run lint`, пересборка через `npm run build`.
- **Pull requests** — маленькими и по одной задаче; код, комментарии и сообщения коммитов на английском (Conventional Commits).

Подробнее — в [CONTRIBUTING.md](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/CONTRIBUTING.md).

## Разработка

```bash
npm install
npm run build   # src/ -> dist/youtube-smart-subtitle-downloader.user.js
npm run watch   # пересборка при изменениях
npm test        # тесты парсеров на node:test
npm run lint    # eslint
```

Исходники лежат в `src/` как ES-модули; единственный артефакт для пользователя — собранный файл в `dist/`. Шапка UserScript хранится в `src/header.txt`, её `@version` берётся из `package.json`.

## Лицензия

MIT — см. [LICENSE](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/LICENSE).

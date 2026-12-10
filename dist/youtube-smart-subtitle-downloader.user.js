// ==UserScript==
// @name         YouTube Smart Subtitle Downloader
// @namespace    https://github.com/OlyoshaOlyosha
// @version      1.0.1
// @icon         https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/img/icon.svg
// @description  Compact subtitle list for YouTube videos and Shorts with TXT/SRT download, PoToken capture and support for captions from the VOT voice-translation script.
// @author       OlyoshaOlyosha
// @match        *://*.youtube.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_notification
// @grant        GM_registerMenuCommand
// @connect      youtube.com
// @connect      googlevideo.com
// @run-at       document-start
// @homepageURL  https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader
// @supportURL   https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/issues
// @updateURL    https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js
// @downloadURL  https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js
// @license      MIT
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
    "settings.devModeHint": "Show diagnostics on the page"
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
    "settings.devModeHint": "Показывать диагностику на странице"
  };

  // src/i18n.js
  var locales = { en: en_default, ru: ru_default };
  function detectLanguage() {
    const nav = (navigator.language || "en").slice(0, 2).toLowerCase();
    return locales[nav] ? nav : "en";
  }
  var language = GM_getValue("language", "") || detectLanguage();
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
            console.log("[Sub] Intercepted PoToken URL (XHR) for video:", videoId, "method:", entry.method);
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
            console.log("[Sub] Intercepted PoToken URL (fetch) for video:", videoId);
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

  // src/settings.js
  var config = {
    format: GM_getValue("subFormat", "txt"),
    placement: GM_getValue("subPlacement", "middle"),
    devMode: GM_getValue("devMode", false),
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
  function parseXML(xmlText) {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, "text/xml");
    const texts = xmlDoc.getElementsByTagName("text");
    let srt = "";
    let txt = "";
    for (let i = 0; i < texts.length; i++) {
      const start = parseFloat(texts[i].getAttribute("start"));
      const dur = parseFloat(texts[i].getAttribute("dur"));
      const content = texts[i].textContent.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
      if (!content.trim()) continue;
      srt += `${i + 1}
${formatTimeSRT(start)} --> ${formatTimeSRT(start + dur)}
${content}

`;
      txt += `${content}
`;
    }
    return { srt, txt };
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

  // src/download.js
  var notify = (msg) => {
    showToast(msg);
    GM_notification({ text: msg, title: t("app.shortName"), timeout: 3e3 });
  };
  var debug = (msg) => {
    console.log("[Sub]", msg);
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
    const finishDownload = (text, type) => {
      try {
        let finalText = "";
        const ext = config.format;
        if (type === "xml") {
          const { srt, txt } = parseXML(text);
          if (!srt) throw new Error("Empty subtitles");
          finalText = config.format === "txt" ? txt : srt;
        } else if (type === "vtt") {
          finalText = config.format === "txt" ? cleanToTXT(text, "vtt") : text;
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
            if (config.format === "txt") {
              finalText = parsed.map((p) => p.text).join("\n");
            } else {
              finalText = parsed.map((p, i) => `${i + 1}
${formatTimeSRT(p.start)} --> ${formatTimeSRT(p.start + p.dur)}
${p.text}`).join("\n\n");
            }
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
      console.log("[Sub] PoToken missing. Attempting to auto-enable subtitles to capture it...");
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
      console.log("[Sub] Appended PoToken to URL:", pot.substring(0, 10) + "...");
    } else {
      console.warn("[Sub] PoToken still not found. Fetching baseUrl (may be empty).");
    }
    console.log("[Sub] Fetching URL:", fetchUrl);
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
      console.log("[Sub] Empty body. Retrying exactly like the player:", playerRequest.method, playerRequest.url);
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
      finishDownload(result.text, type);
    } else {
      notify(t("notify.httpError", { status: result.status }));
      resetBtn();
    }
  }

  // src/ui.js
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
    formatSelect.innerHTML = '<option value="txt">TXT</option><option value="srt">SRT</option>';
    formatSelect.value = config.format;
    formatSelect.onchange = (e) => saveFormat(e.target.value);
    const settingsBtn = document.createElement("button");
    settingsBtn.innerHTML = "⚙️";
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
    overlay.style.cssText = `position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.7); z-index: 9999999; display: flex; align-items: center; justify-content: center; font-family: 'Roboto', sans-serif; color: #fff;`;
    const modal = document.createElement("div");
    modal.style.cssText = `background: #212121; border-radius: 12px; padding: 20px; width: 340px; box-shadow: 0 20px 60px rgba(0,0,0,0.6);`;
    modal.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
            <h2 style="margin: 0; font-size: 16px; font-weight: 500;">${t("settings.title")}</h2>
            <button id="yt-sub-close" style="background: none; border: none; color: #aaa; font-size: 18px; cursor: pointer;">✖</button>
        </div>
        <h3 style="font-size: 12px; color: #aaa; text-transform: uppercase; margin: 12px 0 8px;">${t("settings.placement")}</h3>
        <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; margin-bottom: 8px;">
            <input type="radio" name="placement" value="likes" ${config.placement === "likes" ? "checked" : ""}>
            <span style="font-size: 14px;">${t("settings.placementLikes")}</span>
        </label>
        <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
            <input type="radio" name="placement" value="middle" ${config.placement === "middle" ? "checked" : ""}>
            <span style="font-size: 14px;">${t("settings.placementMiddle")}</span>
        </label>
        <h3 style="font-size: 12px; color: #aaa; text-transform: uppercase; margin: 20px 0 8px;">${t("settings.language")}</h3>
        <select id="yt-sub-language" style="background: #181818; color: #fff; border: 1px solid #444; border-radius: 6px; padding: 6px 8px; width: 100%; font-size: 14px;">
            ${Object.keys(locales).map((code) => `<option value="${code}" ${getLanguage() === code ? "selected" : ""}>${code.toUpperCase()}</option>`).join("")}
        </select>
        <h3 style="font-size: 12px; color: #aaa; text-transform: uppercase; margin: 20px 0 8px;">${t("settings.devMode")}</h3>
        <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
            <input type="checkbox" id="yt-sub-devmode" ${config.devMode ? "checked" : ""}>
            <span style="font-size: 14px;">${t("settings.devModeHint")}</span>
        </label>
        <h3 style="font-size: 12px; color: #aaa; text-transform: uppercase; margin: 20px 0 8px;">${t("settings.colors")}</h3>
        <div style="font-size: 12px; color: #aaa; line-height: 1.6;">
            <span style="color: #3ea6ff; font-weight: bold;">${t("settings.colorManual")}</span> — ${t("settings.colorManualDesc")}<br>
            <span style="color: #fff; font-weight: bold;">${t("settings.colorAuto")}</span> — ${t("settings.colorAutoDesc")}<br>
            <span style="color: #ff9800; font-weight: bold;">${t("settings.colorVot")}</span> — ${t("settings.colorVotDesc")}
        </div>
    `;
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
      closeModal();
      renderUI();
    };
    document.getElementById("yt-sub-devmode").onchange = (e) => saveDevMode(e.target.checked);
  }

  // src/main.js
  installInterceptors();
  setVotChangeHandler(() => {
    if (state.uiContainer) renderUI();
  });
  GM_registerMenuCommand(t("settings.menu"), openSettingsModal);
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
      fetchNativeCaptions();
      renderUI();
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

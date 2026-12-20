# YouTube Smart Subtitle Downloader

[English](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader#readme) | [Español](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.es.md) | [Português (BR)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.pt.md) | [हिन्दी](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.hi.md) | [Bahasa Indonesia](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.id.md) | [Deutsch](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.de.md) | [Français](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.fr.md) | [Русский](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.ru.md)

[![Firefox](https://img.shields.io/badge/Firefox-supported-d9480f.svg?logo=firefox&logoColor=white)](#)
[![Chrome](https://img.shields.io/badge/Chrome-supported-1a73e8.svg?logo=googlechrome&logoColor=white)](#)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-2e7d32.svg?logo=tampermonkey&logoColor=white)](https://www.tampermonkey.net/)
[![GreasyFork installs](https://img.shields.io/greasyfork/dt/610376?color=1a7f37&logo=greasyfork&logoColor=white)](https://greasyfork.org/en/scripts/610376-youtube-smart-subtitle-downloader)
[![GreasyFork version](https://img.shields.io/greasyfork/v/610376?logo=greasyfork&logoColor=white)](https://greasyfork.org/en/scripts/610376-youtube-smart-subtitle-downloader)
[![Release](https://img.shields.io/github/v/release/OlyoshaOlyosha/youtube-smart-subtitle-downloader?logo=github&logoColor=white)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/LICENSE)

YouTube पर सबटाइटल पैनल जोड़ने वाला एक Tampermonkey userscript, जो किसी भी उपलब्ध कैप्शन ट्रैक को **TXT** या **SRT** के रूप में डाउनलोड करने देता है - VOT वॉइस-ट्रांसलेशन स्क्रिप्ट से बने कैप्शन भी, जिन्हें YouTube खुद कभी नहीं दिखाता - साथ में वैकल्पिक [SponsorBlock](https://sponsor.ajay.app/) फ़िल्टर।

सामान्य वीडियो और Shorts दोनों पर काम करता है।

![Subtitle panel on a YouTube video](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/img/panel.png)

## विशेषताएँ

- एक क्लिक में YouTube सबटाइटल / कैप्शन डाउनलोड करें
- TXT (सादा टेक्स्ट) या SRT (टाइमिंग वाले सबटाइटल)
- हर कैप्शन ट्रैक सूची में आता है: मैनुअल कैप्शन (नीला), ऑटोमैटिक कैप्शन (ग्रे), VOT वॉइस ट्रांसलेशन (नारंगी)
- प्लेयर की अपनी रिक्वेस्ट से PoToken पकड़ता है, इसलिए साधारण कैप्शन URL के खाली जवाब देने पर भी डाउनलोड काम करता है
- YouTube के SPA नेविगेशन में टिका रहता है और Shorts पर काम करता है
- इंटरफ़ेस अंग्रेज़ी, रूसी, स्पेनिश, पुर्तगाली, हिन्दी, इंडोनेशियाई, जर्मन और फ़्रेंच में: ब्राउज़र से अपने आप पहचाना जाता है, सेटिंग्स में बदला जा सकता है
- वैकल्पिक कॉपी मोड: भाषा पर क्लिक करने से फ़ाइल डाउनलोड होने की जगह सबटाइटल क्लिपबोर्ड पर कॉपी हो जाते हैं
- वैकल्पिक [SponsorBlock](https://sponsor.ajay.app/) फ़िल्टर: नेटिव कैप्शन डाउनलोड करते समय स्पॉन्सर, इंट्रो, आउट्रो और अन्य सेगमेंट छोड़ दें (डिफ़ॉल्ट रूप से बंद, श्रेणियाँ चुनने योग्य)
- वैकल्पिक मल्टी-सेलेक्ट: कई ट्रैक चुनें और उन्हें एक साथ डाउनलोड या कॉपी करें
- सेटिंग्स में वैकल्पिक टेक्स्ट सफ़ाई: [music] या (applause) जैसी टिप्पणियों के लिए फ़िल्टर सूची और अपने regex फ़िल्टर

## इंस्टॉल

[![Install](https://img.shields.io/badge/Install-Tampermonkey-green.svg)](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js)

1. अपने ब्राउज़र में [Tampermonkey](https://www.tampermonkey.net/) या [Violentmonkey](https://violentmonkey.github.io/) इंस्टॉल करें - एक ही मैनेजर, दोनों नहीं।
2. स्क्रिप्ट फ़ाइल खोलें और इंस्टॉल की पुष्टि करें:

   https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js

> **इंस्टॉल या अपडेट के बाद YouTube पेज को हार्ड-रीलोड करें: Ctrl+Shift+R (Mac पर Cmd+Shift+R)।** सामान्य रीलोड या प्लेयर का रीलोड बटन पुराना वर्ज़न कैश से रख सकता है - नया स्क्रिप्ट सिर्फ़ हार्ड रीलोड से पक्का दिखेगा।

Tampermonkey अपडेट के लिए उसी URL की जाँच करता है।

> **Chrome, Edge, Brave (Tampermonkey 5.2+, MV3):** `chrome://extensions` पर डेवलपर मोड चालू करें, और Chrome 138+ पर एक्सटेंशन विवरण में «Allow user scripts» भी चालू करें - वरना स्क्रिप्ट चल ही नहीं सकती।

## उपयोग

कोई YouTube वीडियो (या Short) खोलें। वीडियो के नीचे एक छोटा पैनल दिखता है - `सबटाइटल:`के साथ फ़ॉर्मैट चयनकर्ता और हर भाषा के लिए एक बटन।

- उस ट्रैक को डाउनलोड करने के लिए भाषा बटन पर क्लिक करें।
- सेटिंग्स में कॉपी मोड चालू होने पर क्लिक टेक्स्ट को क्लिपबोर्ड पर कॉपी करता है।
- `TXT` / `SRT` आउटपुट फ़ॉर्मैट बदलता है।
- गियर सेटिंग्स खोलता है: पैनल की जगह, इंटरफ़ेस भाषा, SponsorBlock फ़िल्टर, रंग संकेत और डायग्नोस्टिक्स।

सेटिंग्स में डेवलपर मोड `[Sub]` लॉग ब्राउज़र कंसोल में छापता है; **डायग्नोस्टिक्स कॉपी करें** उसे (PoToken और सिग्नेचर मान छिपाकर) कंसोल खोले बिना इकट्ठा करता है।

![Subtitle download settings: format, placement, SponsorBlock filter, language and diagnostics](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/img/settings.png)

फ़ाइलें `<वीडियो शीर्षक> - <भाषा>.<ext>` के रूप में सहेजी जाती हैं।

## फ़ॉर्मैट

| फ़ॉर्मैट | सामग्री |
|---|---|
| TXT | सादा टेक्स्ट, हर पंक्ति में एक सबटाइटल लाइन |
| SRT | `HH:MM:SS,mmm --> HH:MM:SS,mmm` टाइमिंग के साथ क्रमांकित cues |

## यह कैसे काम करता है

1. स्क्रिप्ट `document-start` पर चलती है और तीन ब्राउज़र API लपेटती है: `XMLHttpRequest.open`, `fetch` और `URL.createObjectURL`।
2. जब YouTube प्लेयर कैप्शन माँगता है (`/api/timedtext`), रैपर वह URL याद रखता है - उसमें **PoToken** होता है, जो YouTube अब अनिवार्य करता है; उसके बिना कैप्शन एंडपॉइंट खाली जवाब के साथ `200` लौटाता है।
3. ट्रैक की सूची प्लेयर के जवाब से आती है (`ytInitialPlayerResponse` / `getPlayerResponse()`) - हर ट्रैक का एक साइन किया हुआ बेस URL होता है।
4. भाषा पर क्लिक करने से स्क्रिप्ट वह URL फिर बनाती है (`fmt=json3` + पकड़ा गया टोकन), उसे `GM_xmlhttpRequest` से डाउनलोड करती है, XML / VTT / JSON3 पार्स करती है और TXT या SRT सहेजती है।
5. Shorts में यही Shorts प्लेयर के अंदर होता है; एक गार्ड उन ट्रैक्स को अनदेखा करता है जो पहले से लोड हुए अगले वीडियो के हैं।

दूसरा इंटरसेप्शन (`URL.createObjectURL`) ही VOT इंटीग्रेशन को संभव बनाता है: वॉइस-ट्रांसलेशन स्क्रिप्ट अपने कैप्शन मेमोरी में Blob के रूप में बनाती है, और यह स्क्रिप्ट उन्हें गायब होने से पहले पढ़ लेती है।

## VOT इंटीग्रेशन

अगर [VOT (voice-over-translation)](https://github.com/ilyhalight/voice-over-translation) userscript सक्रिय है, तो उसके सबटाइटल अपने आप पकड़े जाते हैं और नारंगी `VOT` बटन के रूप में दिखते हैं। यह इंटीग्रेशन उस स्क्रिप्ट के बनाए blob URLs को इंटरसेप्ट करके काम करता है - किसी साझा API या कॉन्फ़िगरेशन की ज़रूरत नहीं।

## सामान्य प्रश्न

### YouTube वीडियो से सबटाइटल कैसे डाउनलोड करें?
वीडियो खोलें, उसके नीचे पैनल ढूँढें, TXT या SRT चुनें और भाषा पर क्लिक करें। ब्राउज़र फ़ाइल को डाउनलोड फ़ोल्डर में सहेजता है।

### क्या यह YouTube Shorts पर काम करता है?
हाँ। Shorts में पैनल वीडियो के विवरण के अंदर होता है, इसलिए पहले उसे खोलें। Shorts सामान्य वीडियो के जैसा ही कैप्शन एंडपॉइंट इस्तेमाल करते हैं।

### डाउनलोड की गई फ़ाइल खाली क्यों है?
YouTube कैप्शन रिक्वेस्ट को सीमित करता है (`HTTP 429`)। स्क्रिप्ट बाकी कूलडाउन दिखाती है - प्रतीक्षा करें और फिर कोशिश करें; बार-बार प्रयास सीमा बढ़ा देते हैं। अगर YouTube का अपना प्लेयर ही वीडियो के कैप्शन नहीं दिखा सकता, तो डाउनलोड करने के लिए कुछ नहीं है।

### क्या मैं ऑटो-जनरेटेड या अनुवादित कैप्शन डाउनलोड कर सकता हूँ?
हाँ: ऑटो कैप्शन अलग ग्रे ट्रैक होते हैं, और VOT वॉइस-ट्रांसलेशन स्क्रिप्ट के कैप्शन नारंगी VOT ट्रैक के रूप में दिखते हैं।

### पैनल क्यों नहीं दिख रहा?
पेज रीलोड करें। Chromium ब्राउज़र में सुनिश्चित करें कि डेवलपर मोड और «Allow user scripts» चालू हैं (इंस्टॉल देखें)। Shorts में विवरण खोलें।

### क्या SponsorBlock फ़िल्टर डाउनलोड पर लागू होता है?
वैकल्पिक रूप से: इसे सेटिंग्स में चालू करें और श्रेणियाँ चुनें; सिर्फ़ टाइमिंग वाले नेटिव कैप्शन फ़िल्टर होते हैं।

### भाषा पर क्लिक करने के बाद कोई फ़ाइल सेव नहीं हुई
सेटिंग्स (⚙️) में कॉपी मोड का स्विच देखें: चालू होने पर क्लिक फ़ाइल सहेजने की जगह सबटाइटल क्लिपबोर्ड पर कॉपी करता है।

## योगदान

Issues और pull requests का स्वागत है।

- **बग रिपोर्ट** - ब्राउज़र, Tampermonkey संस्करण, वीडियो या Short का लिंक और कंसोल लॉग (`[Sub]` पंक्तियाँ) के साथ [issue](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/issues) खोलें। सेटिंग्स का डेवलपर मोड वही डायग्नोस्टिक्स पेज पर दिखाता है।
- **कोड** - सिर्फ़ `src/` संपादित करें, `dist/` जनरेट होता है। `npm install` चलाएँ, बदलाव करें, फिर `npm test` और `npm run lint`, और `npm run build` से फिर से बनाएँ।
- **Pull requests** - छोटे और केंद्रित रखें; कोड, टिप्पणियाँ और commit संदेश अंग्रेज़ी में (Conventional Commits)।

अधिक जानकारी [CONTRIBUTING.md](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/CONTRIBUTING.md) में।

## विकास

```bash
npm install
npm run build   # bundle src/ -> dist/youtube-smart-subtitle-downloader.user.js
npm run watch   # rebuild on change
npm test        # node:test suites for the parsers
npm run lint    # eslint
```

सोर्स `src/` में ES मॉड्यूल के रूप में रहता है; बंडल की गई `dist/` फ़ाइल ही एकमात्र आर्टिफ़ैक्ट है जो उपयोगकर्ता इंस्टॉल करते हैं। UserScript मेटाडेटा हेडर `src/header.txt` है और उसका `@version` `package.json` से आता है।

## लाइसेंस

MIT - देखें [LICENSE](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/LICENSE).

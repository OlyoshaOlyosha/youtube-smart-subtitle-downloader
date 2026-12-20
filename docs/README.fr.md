# YouTube Smart Subtitle Downloader

[English](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader#readme) | [Español](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.es.md) | [Português (BR)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.pt.md) | [हिन्दी](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.hi.md) | [Bahasa Indonesia](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.id.md) | [Deutsch](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.de.md) | [Français](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.fr.md) | [Русский](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.ru.md)

[![Firefox](https://img.shields.io/badge/Firefox-supported-d9480f.svg?logo=firefox&logoColor=white)](#)
[![Chrome](https://img.shields.io/badge/Chrome-supported-1a73e8.svg?logo=googlechrome&logoColor=white)](#)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-2e7d32.svg?logo=tampermonkey&logoColor=white)](https://www.tampermonkey.net/)
[![GreasyFork installs](https://img.shields.io/greasyfork/dt/610376?color=1a7f37&logo=greasyfork&logoColor=white)](https://greasyfork.org/en/scripts/610376-youtube-smart-subtitle-downloader)
[![GreasyFork version](https://img.shields.io/greasyfork/v/610376?logo=greasyfork&logoColor=white)](https://greasyfork.org/en/scripts/610376-youtube-smart-subtitle-downloader)
[![Release](https://img.shields.io/github/v/release/OlyoshaOlyosha/youtube-smart-subtitle-downloader?logo=github&logoColor=white)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/LICENSE)

Un userscript Tampermonkey qui ajoute un panneau de sous-titres à YouTube et permet de télécharger n'importe quelle piste de sous-titres disponible en **TXT** ou **SRT** - y compris les sous-titres produits par le script de traduction vocale VOT, que YouTube ne fournit jamais lui-même - avec un filtre [SponsorBlock](https://sponsor.ajay.app/) optionnel.

Fonctionne sur les vidéos classiques et sur les Shorts.

![Subtitle panel on a YouTube video](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/img/panel.png)

## Fonctionnalités

- Télécharger les sous-titres YouTube en un clic
- TXT (texte brut) ou SRT (sous-titres horodatés)
- Toutes les pistes sont listées : sous-titres manuels (bleu), automatiques (gris), traduction vocale VOT (orange)
- Capture le PoToken depuis les requêtes du lecteur lui-même, donc le téléchargement marche même quand une simple URL de sous-titres renvoie une réponse vide
- Survit à la navigation SPA de YouTube et fonctionne sur les Shorts
- Interface en anglais, russe, espagnol, portugais, hindi, indonésien, allemand et français : détectée depuis le navigateur, changeable dans les réglages
- Mode copie optionnel : un clic sur une langue copie les sous-titres dans le presse-papiers au lieu de télécharger un fichier
- Filtre [SponsorBlock](https://sponsor.ajay.app/) optionnel : sauter les segments sponsor, intro, outro et autres lors du téléchargement des sous-titres natifs (désactivé par défaut, catégories au choix)
- Sélection multiple facultative : cochez plusieurs pistes et téléchargez-les ou copiez-les d'un coup
- Nettoyage facultatif du texte dans les réglages : une liste de filtres pour les annotations comme [musique] ou (applaudissements) et vos propres filtres regex

## Installation

[![Install](https://img.shields.io/badge/Install-Tampermonkey-green.svg)](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js)

1. Installe [Tampermonkey](https://www.tampermonkey.net/) ou [Violentmonkey](https://violentmonkey.github.io/) dans ton navigateur - un seul gestionnaire, pas les deux.
2. Ouvre le fichier du script et confirme l'installation :

   https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js

> **Après l'installation ou une mise à jour, recharge la page YouTube en forçant : Ctrl+Shift+R (Cmd+Shift+R sur Mac).** Un rechargement normal ou le bouton de rechargement du lecteur peut garder l'ancienne version en cache - seul le rechargement forcé garantit le nouveau script.

Tampermonkey vérifie la même URL pour les mises à jour.

> **Chrome, Edge, Brave (Tampermonkey 5.2+, MV3) :** active le mode développeur sur `chrome://extensions` et, sur Chrome 138+, aussi « Allow user scripts » dans les détails de l'extension - sinon le script ne peut pas s'exécuter du tout.

## Utilisation

Ouvre une vidéo YouTube (ou un Short). Un panneau compact apparaît sous la vidéo - `Sous-titres :` avec un sélecteur de format et un bouton par langue.

- Clique sur une langue pour télécharger cette piste.
- Avec le mode copie activé dans les réglages, le clic copie le texte dans le presse-papiers.
- `TXT` / `SRT` change le format de sortie.
- L'engrenage ouvre les réglages : position du panneau, langue de l'interface, filtre SponsorBlock, légende des couleurs et diagnostic.

Le mode développeur dans les réglages affiche le journal `[Sub]` dans la console du navigateur ; **Copier le diagnostic** le rassemble (avec les valeurs PoToken et signature masquées) sans ouvrir la console.

![Subtitle download settings: format, placement, SponsorBlock filter, language and diagnostics](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/img/settings.png)

Les fichiers sont enregistrés sous `<titre de la vidéo> - <langue>.<ext>`.

## Formats

| Format | Contenu |
|---|---|
| TXT | Texte brut, une ligne de sous-titre par ligne |
| SRT | Cues numérotées avec horodatages `HH:MM:SS,mmm --> HH:MM:SS,mmm` |

## Comment ça marche

1. Le script s'exécute à `document-start` et enveloppe trois API du navigateur : `XMLHttpRequest.open`, `fetch` et `URL.createObjectURL`.
2. Quand le lecteur YouTube demande des sous-titres (`/api/timedtext`), l'enveloppe retient cette URL - elle contient le **PoToken**, désormais exigé par YouTube ; sans lui, l'endpoint répond `200` avec un corps vide.
3. La liste des pistes vient de la réponse du lecteur (`ytInitialPlayerResponse` / `getPlayerResponse()`) - chaque piste a une URL de base signée.
4. Un clic sur une langue reconstruit cette URL (`fmt=json3` + le token capturé), la télécharge avec `GM_xmlhttpRequest`, analyse XML / VTT / JSON3 et enregistre TXT ou SRT.
5. Sur les Shorts, la même chose se passe dans le lecteur Shorts ; une vérification ignore les pistes qui appartiennent à la prochaine vidéo préchargée.

La deuxième interception (`URL.createObjectURL`) rend possible l'intégration VOT : le script de traduction vocale crée ses sous-titres sous forme de Blobs en mémoire, et ce script les lit avant qu'ils disparaissent.

## Intégration VOT

Si l'userscript [VOT (voice-over-translation)](https://github.com/ilyhalight/voice-over-translation) est actif, ses sous-titres sont capturés automatiquement et apparaissent comme un bouton orange `VOT`. L'intégration fonctionne en interceptant les URL blob que ce script crée dans la page - aucune API ni configuration partagée n'est nécessaire.

## Questions fréquentes

### Comment télécharger les sous-titres d'une vidéo YouTube ?
Ouvre la vidéo, trouve le panneau en dessous, choisis TXT ou SRT et clique sur la langue. Le navigateur enregistre le fichier dans ton dossier de téléchargements.

### Est-ce que ça marche sur YouTube Shorts ?
Oui. Sur les Shorts, le panneau est dans la description de la vidéo, ouvre-la d'abord. Les Shorts utilisent le même endpoint de sous-titres que les vidéos classiques.

### Pourquoi le fichier téléchargé est-il vide ?
YouTube limite les requêtes de sous-titres (`HTTP 429`). Le script affiche le temps d'attente restant - attends et réessaie ; les tentatives répétées prolongent la limite. Si le lecteur de YouTube lui-même n'affiche pas de sous-titres pour la vidéo, il n'y a rien à télécharger.

### Puis-je télécharger les sous-titres automatiques ou traduits ?
Oui : les sous-titres automatiques sont une piste grise séparée, et les sous-titres du script de traduction vocale VOT apparaissent comme une piste orange VOT.

### Pourquoi le panneau n'apparaît-il pas ?
Recharge la page. Sur les navigateurs Chromium, vérifie que le mode développeur et « Allow user scripts » sont activés (voir Installation). Sur les Shorts, ouvre la description.

### Le filtre SponsorBlock s'applique-t-il aux téléchargements ?
En option : active-le et choisis les catégories dans les réglages ; seuls les sous-titres natifs horodatés sont filtrés.

### Aucun fichier n'a été enregistré après un clic sur une langue
Vérifie l'interrupteur du mode copie dans les réglages (⚙️) : quand il est activé, le clic copie les sous-titres dans le presse-papiers au lieu d'enregistrer un fichier.

## Contribuer

Les issues et pull requests sont les bienvenues.

- **Bugs** - ouvre une [issue](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/issues) avec le navigateur, la version de Tampermonkey, le lien de la vidéo ou du Short et le journal de la console (lignes `[Sub]`). Le mode développeur dans les réglages affiche le même diagnostic sur la page.
- **Code** - modifie uniquement `src/`, `dist/` est généré. Lance `npm install`, fais la modification, puis `npm test` et `npm run lint`, et reconstruis avec `npm run build`.
- **Pull requests** - petites et ciblées ; code, commentaires et messages de commit en anglais (Conventional Commits).

Plus de détails dans [CONTRIBUTING.md](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/CONTRIBUTING.md).

## Développement

```bash
npm install
npm run build   # bundle src/ -> dist/youtube-smart-subtitle-downloader.user.js
npm run watch   # rebuild on change
npm test        # node:test suites for the parsers
npm run lint    # eslint
```

Le code source vit dans `src/` sous forme de modules ES ; le fichier empaqueté dans `dist/` est le seul artefact que les utilisateurs installent. L'en-tête de métadonnées UserScript est `src/header.txt` et sa `@version` vient de `package.json`.

## Licence

MIT - voir [LICENSE](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/LICENSE).

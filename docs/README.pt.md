# YouTube Smart Subtitle Downloader

[English](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader#readme) | [Español](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.es.md) | [Português (BR)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.pt.md) | [हिन्दी](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.hi.md) | [Bahasa Indonesia](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.id.md) | [Deutsch](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.de.md) | [Français](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.fr.md) | [Русский](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.ru.md)

[![Firefox](https://img.shields.io/badge/Firefox-supported-d9480f.svg?logo=firefox&logoColor=white)](#)
[![Chrome](https://img.shields.io/badge/Chrome-supported-1a73e8.svg?logo=googlechrome&logoColor=white)](#)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-2e7d32.svg?logo=tampermonkey&logoColor=white)](https://www.tampermonkey.net/)
[![GreasyFork installs](https://img.shields.io/greasyfork/dt/610376?color=1a7f37&logo=greasyfork&logoColor=white)](https://greasyfork.org/en/scripts/610376-youtube-smart-subtitle-downloader)
[![GreasyFork version](https://img.shields.io/greasyfork/v/610376?logo=greasyfork&logoColor=white)](https://greasyfork.org/en/scripts/610376-youtube-smart-subtitle-downloader)
[![Release](https://img.shields.io/github/v/release/OlyoshaOlyosha/youtube-smart-subtitle-downloader?logo=github&logoColor=white)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/LICENSE)

Um userscript do Tampermonkey que adiciona um painel de legendas ao YouTube e permite baixar qualquer faixa de legenda disponível como **TXT** ou **SRT** - incluindo as legendas geradas pelo script de tradução de voz VOT, que o próprio YouTube nunca expõe - com um filtro opcional do [SponsorBlock](https://sponsor.ajay.app/).

Funciona em vídeos normais e em Shorts.

![Subtitle panel on a YouTube video](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/img/panel.png)

## Recursos

- Baixa as legendas do YouTube com um clique
- TXT (texto simples) ou SRT (legendas com tempos)
- Todas as faixas são listadas: legendas manuais (azul), automáticas (cinza) e tradução de voz VOT (laranja)
- Captura o PoToken das próprias requisições do player, então o download funciona mesmo quando uma URL de legenda simples retorna uma resposta vazia
- Sobrevive à navegação SPA do YouTube e funciona em Shorts
- Interface em inglês, russo, espanhol, português, hindi, indonésio, alemão e francês: detectada pelo navegador, trocável nas configurações
- Modo copiar opcional: o clique em um idioma copia as legendas para a área de transferência em vez de baixar um arquivo
- Filtro opcional do [SponsorBlock](https://sponsor.ajay.app/): pula patrocínios, intro, outro e outros trechos ao baixar legendas nativas (desativado por padrão, categorias selecionáveis)
- Seleção múltipla opcional: marque várias faixas e baixe ou copie todas de uma vez
- Limpeza opcional do texto nas configurações: uma lista de filtros para anotações como [música] ou (aplausos) e seus próprios filtros regex

## Instalação

[![Install](https://img.shields.io/badge/Install-Tampermonkey-green.svg)](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js)

1. Instale o [Tampermonkey](https://www.tampermonkey.net/) ou o [Violentmonkey](https://violentmonkey.github.io/) no seu navegador - um gerenciador só, não os dois.
2. Abra o arquivo do script e confirme a instalação:

   https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js

> **Depois de instalar ou atualizar, faça uma recarga forçada da página do YouTube: Ctrl+Shift+R (Cmd+Shift+R no Mac).** Uma recarga normal ou o botão de recarga do player pode manter a versão antiga em cache - só a recarga forçada garante o script novo.

O Tampermonkey verifica a mesma URL em busca de atualizações.

> **Chrome, Edge, Brave (Tampermonkey 5.2+, MV3):** ative o modo desenvolvedor em `chrome://extensions` e, no Chrome 138+, também «Permitir user scripts» nos detalhes da extensão; sem isso o script não roda.

## Uso

Abra um vídeo do YouTube (ou um Short). Um painel compacto aparece abaixo do vídeo: `Legendas:` com um seletor de formato e um botão por idioma.

- Clique em um idioma para baixar essa faixa.
- Com o modo copiar ativado nas configurações, o clique copia o texto para a área de transferência.
- `TXT` / `SRT` troca o formato de saída.
- A engrenagem abre as configurações: posição do painel, idioma da interface, filtro do SponsorBlock, legenda de cores e diagnóstico.

O modo desenvolvedor nas configurações imprime o log `[Sub]` no console do navegador; **Copiar diagnóstico** o reúne (com valores de PoToken e assinatura mascarados) sem abrir o console.

![Subtitle download settings: format, placement, SponsorBlock filter, language and diagnostics](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/img/settings.png)

Os arquivos são salvos como `<título do vídeo> - <idioma>.<ext>`.

## Formatos

| Formato | Conteúdo |
|---|---|
| TXT | Texto simples, uma linha de legenda por linha |
| SRT | Cues numerados com tempos `HH:MM:SS,mmm --> HH:MM:SS,mmm` |

## Como funciona

1. O script roda em `document-start` e envolve três APIs do navegador: `XMLHttpRequest.open`, `fetch` e `URL.createObjectURL`.
2. Quando o player do YouTube pede legendas (`/api/timedtext`), o wrapper lembra dessa URL - ela carrega o **PoToken**, que o YouTube agora exige; sem ele o endpoint de legendas responde `200` com corpo vazio.
3. A lista de faixas vem da resposta do player (`ytInitialPlayerResponse` / `getPlayerResponse()`) - cada faixa tem uma URL base assinada.
4. Ao clicar em um idioma, o script reconstrói essa URL (`fmt=json3` + o token capturado), baixa com `GM_xmlhttpRequest`, analisa XML / VTT / JSON3 e salva TXT ou SRT.
5. Em Shorts acontece o mesmo dentro do player de Shorts; uma verificação ignora faixas que pertencem ao próximo vídeo pré-carregado.

A segunda interceptação (`URL.createObjectURL`) é o que torna possível a integração com o VOT: o script de tradução de voz cria suas legendas como Blobs na memória, e o script as lê antes de sumirem.

## Integração com o VOT

Se o userscript [VOT (voice-over-translation)](https://github.com/ilyhalight/voice-over-translation) estiver ativo, suas legendas são capturadas automaticamente e aparecem como um botão laranja `VOT`. A integração funciona interceptando as URLs blob que aquele script cria na página - não é preciso API nem configuração compartilhada.

## Perguntas frequentes

### Como baixo as legendas de um vídeo do YouTube?
Abra o vídeo, encontre o painel abaixo, escolha TXT ou SRT e clique no idioma. O navegador salva o arquivo na pasta de downloads.

### Funciona no YouTube Shorts?
Sim. Em Shorts o painel fica dentro da descrição do vídeo, então abra-a primeiro. Shorts usam o mesmo endpoint de legendas dos vídeos normais.

### Por que o arquivo baixado está vazio?
O YouTube limita requisições de legendas (`HTTP 429`). O script mostra o tempo restante - espere e tente de novo; tentativas repetidas estendem o limite. Se o próprio player do YouTube não consegue mostrar legendas do vídeo, não há o que baixar.

### Posso baixar legendas automáticas ou traduzidas?
Sim: as automáticas são uma faixa cinza separada, e as legendas do script de tradução de voz VOT aparecem como uma faixa laranja VOT.

### Por que o painel não aparece?
Recarregue a página. Em navegadores Chromium garanta que o modo desenvolvedor e «Permitir user scripts» estão ativados (veja Instalação). Em Shorts, abra a descrição.

### O filtro do SponsorBlock se aplica aos downloads?
Opcionalmente: ative-o e escolha categorias nas configurações; só legendas nativas com tempos são filtradas.

### Nenhum arquivo foi salvo depois de eu clicar em um idioma
Verifique a chave do modo copiar nas configurações (⚙️): quando está ativada, o clique copia as legendas para a área de transferência em vez de salvar um arquivo.

## Contribuindo

Issues e pull requests são bem-vindos.

- **Bugs** - abra uma [issue](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/issues) com o navegador, a versão do Tampermonkey, o link do vídeo ou Short e o log do console (linhas `[Sub]`). O modo desenvolvedor nas configurações mostra o mesmo diagnóstico na página.
- **Código** - edite apenas `src/`, `dist/` é gerado. Rode `npm install`, faça a mudança, depois `npm test` e `npm run lint`, e reconstrua com `npm run build`.
- **Pull requests** - pequenos e focados; código, comentários e mensagens de commit em inglês (Conventional Commits).

Mais detalhes em [CONTRIBUTING.md](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/CONTRIBUTING.md).

## Desenvolvimento

```bash
npm install
npm run build   # bundle src/ -> dist/youtube-smart-subtitle-downloader.user.js
npm run watch   # rebuild on change
npm test        # node:test suites for the parsers
npm run lint    # eslint
```

O código-fonte fica em `src/` como módulos ES; o arquivo empacotado em `dist/` é o único artefato que os usuários instalam. O cabeçalho de metadados UserScript é `src/header.txt` e seu `@version` vem do `package.json`.

## Licença

MIT - veja [LICENSE](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/LICENSE).

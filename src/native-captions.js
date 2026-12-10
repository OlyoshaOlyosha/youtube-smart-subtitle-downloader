import { state } from './state.js';
import { t } from './i18n.js';
import { getPlayerResponse, getCurrentVideoId } from './youtube.js';

export function fetchNativeCaptions() {
    state.nativeCaptions = [];
    const response = getPlayerResponse();

    // Shorts preload the next video: a mismatched player response means the
    // caption tracks (and their signed URLs) belong to another video, while
    // the PoToken belongs to the current one - the fetch would come back empty.
    const currentId = getCurrentVideoId();
    const responseId = response?.videoDetails?.videoId;
    if (responseId && currentId && responseId !== currentId) {
        console.log('[Sub] Player response is for', responseId, 'not', currentId, '- skipping caption fetch');
        return;
    }

    if (!response || !response.captions || !response.captions.playerCaptionsTracklistRenderer) return;

    const tracks = response.captions.playerCaptionsTracklistRenderer.captionTracks;
    if (!tracks) return;

    tracks.forEach(track => {
        if (track.vssId && track.vssId.includes('--')) return;

        const rawName = track.name?.simpleText || track.name?.runs?.[0]?.text || track.languageCode || '';
        const isAuto = track.kind === 'asr' || rawName.includes('автоматически') || rawName.includes('auto');
        const langCode = track.languageCode ? track.languageCode.toUpperCase() : '??';

        let cleanName = rawName.replace(/\s*\(создано автоматически\)/gi, '').replace(/\s*\(auto\)/gi, '').trim();
        if (isAuto) cleanName += t('captions.autoSuffix');

        const shortName = langCode !== '??' ? langCode : cleanName.substring(0, 3).toUpperCase();

        state.nativeCaptions.push({
            name: cleanName,
            fullName: cleanName,
            shortName: shortName,
            url: track.baseUrl,
            isAuto: isAuto,
            isVot: false,
            langCode: track.languageCode
        });
    });
}

export const isShortsPage = () => window.location.pathname.startsWith('/shorts/');

export const getCurrentVideoId = () => {
    if (isShortsPage()) {
        return window.location.pathname.split('/shorts/')[1]?.split(/[?/#]/)[0] || null;
    }
    return new URLSearchParams(window.location.search).get('v');
};

// Player response is the only place the caption tracklist with signed URLs lives.
export function getPlayerResponse() {
    if (isShortsPage()) {
        const shortsPlayer =
            document.querySelector('#shorts-player') ||
            document.querySelector('ytd-player#shorts-player') ||
            document.querySelector('ytd-player');
        if (shortsPlayer && typeof shortsPlayer.getPlayerResponse === 'function') {
            const r = shortsPlayer.getPlayerResponse();
            if (r && r.captions) return r;
        }
    }
    const player = document.getElementById('movie_player');
    if (player && typeof player.getPlayerResponse === 'function') {
        const r = player.getPlayerResponse();
        if (r && r.captions) return r;
    }
    return window.ytInitialPlayerResponse || null;
}

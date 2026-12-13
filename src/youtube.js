export const isShortsPage = () => window.location.pathname.startsWith('/shorts/');

export const getCurrentVideoId = () => {
    if (isShortsPage()) {
        return window.location.pathname.split('/shorts/')[1]?.split(/[?/#]/)[0] || null;
    }
    return new URLSearchParams(window.location.search).get('v');
};

// The element that exposes the player API (getPlayerResponse, setOption, ...).
export function getPlayerElement() {
    if (isShortsPage()) {
        const shortsPlayer =
            document.querySelector('#shorts-player') ||
            document.querySelector('ytd-player#shorts-player') ||
            document.querySelector('ytd-player');
        if (shortsPlayer) return shortsPlayer;
    }
    return document.getElementById('movie_player');
}

// Player response is the only place the caption tracklist with signed URLs lives.
export function getPlayerResponse() {
    const player = getPlayerElement();
    if (player && typeof player.getPlayerResponse === 'function') {
        const r = player.getPlayerResponse();
        if (r && r.captions) return r;
    }
    return window.ytInitialPlayerResponse || null;
}

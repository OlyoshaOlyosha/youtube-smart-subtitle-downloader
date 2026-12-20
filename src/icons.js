// Inline SVG icons, built with DOM APIs (YouTube's Trusted Types policy rejects
// string HTML in Chrome). Path data from Lucide (ISC) and Simple Icons (CC0).
const SVG_NS = 'http://www.w3.org/2000/svg';

const ICONS = {
    github: {
        fill: true,
        shapes: [
            ['path', { d: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12' }]
        ]
    },
    bug: {
        shapes: [
            ['path', { d: 'M12 20v-9' }],
            ['path', { d: 'M14 7a4 4 0 0 1 4 4v3a6 6 0 0 1-12 0v-3a4 4 0 0 1 4-4z' }],
            ['path', { d: 'M14.12 3.88 16 2' }],
            ['path', { d: 'M21 21a4 4 0 0 0-3.81-4' }],
            ['path', { d: 'M21 5a4 4 0 0 1-3.55 3.97' }],
            ['path', { d: 'M22 13h-4' }],
            ['path', { d: 'M3 21a4 4 0 0 1 3.81-4' }],
            ['path', { d: 'M3 5a4 4 0 0 0 3.55 3.97' }],
            ['path', { d: 'M6 13H2' }],
            ['path', { d: 'm8 2 1.88 1.88' }],
            ['path', { d: 'M9 7.13V6a3 3 0 1 1 6 0v1.13' }]
        ]
    },
    lightbulb: {
        shapes: [
            ['path', { d: 'M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5' }],
            ['path', { d: 'M9 18h6' }],
            ['path', { d: 'M10 22h4' }]
        ]
    },
    clipboard: {
        shapes: [
            ['rect', { width: '8', height: '4', x: '8', y: '2', rx: '1', ry: '1' }],
            ['path', { d: 'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2' }]
        ]
    },
    globe: {
        shapes: [
            ['circle', { cx: '12', cy: '12', r: '10' }],
            ['path', { d: 'M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20' }],
            ['path', { d: 'M2 12h20' }]
        ]
    },
    skipForward: {
        shapes: [
            ['path', { d: 'M21 4v16' }],
            ['path', { d: 'M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z' }]
        ]
    },
    externalLink: {
        shapes: [
            ['path', { d: 'M15 3h6v6' }],
            ['path', { d: 'M10 14 21 3' }],
            ['path', { d: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6' }]
        ]
    },
    filter: {
        shapes: [
            ['path', { d: 'M22 3H2l8 9.46V19l4 2v-8.54L22 3z' }]
        ]
    },
    arrowLeft: {
        shapes: [
            ['path', { d: 'm12 19-7-7 7-7' }],
            ['path', { d: 'M19 12H5' }]
        ]
    },
    trash: {
        shapes: [
            ['path', { d: 'M3 6h18' }],
            ['path', { d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6' }],
            ['path', { d: 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' }],
            ['path', { d: 'M10 11v6' }],
            ['path', { d: 'M14 11v6' }]
        ]
    },
    plus: {
        shapes: [
            ['path', { d: 'M5 12h14' }],
            ['path', { d: 'M12 5v14' }]
        ]
    }
};

export const createIcon = (name, size = 16) => {
    const icon = ICONS[name];
    if (!icon) return null;

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', size);
    svg.setAttribute('height', size);
    svg.setAttribute('aria-hidden', 'true');
    svg.style.flexShrink = '0';

    if (icon.fill) {
        svg.setAttribute('fill', 'currentColor');
    } else {
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '2');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
    }

    for (const [tag, attrs] of icon.shapes) {
        const shape = document.createElementNS(SVG_NS, tag);
        for (const [key, value] of Object.entries(attrs)) shape.setAttribute(key, value);
        svg.appendChild(shape);
    }
    return svg;
};

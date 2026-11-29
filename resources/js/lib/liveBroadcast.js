/**
 * Static YouTube videos for the Live Broadcast page.
 * Not loaded from the database.
 *
 * Set a YouTube video id while a broadcast is on.
 * Leave null to show the coming-soon stage.
 */
export const LIVE_NOW = null;

export const LIVE_VIDEOS = [
    { id: 'FWEA_WG--H0', date: '2026-10-31' },
    { id: 'a3sHmm9DFSs', date: '2026-10-31' },
    { id: '8bBeNTqo2dg', date: '2026-10-31' },
    { id: 'VYcfybe31LE', date: '2026-10-31' },
    { id: 'mYd2hYXj7P4', date: '2026-10-31' },
    { id: 'TcHuWlXvQPY', date: '2026-10-31' },
    { id: 'UJRmjyUH57Q', date: '2026-10-31' },
    { id: 'fGXdJFesgPA', date: '2026-10-31' },
];

export function youtubeEmbed(id) {
    return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1&autoplay=1`;
}

export function youtubePoster(id) {
    return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

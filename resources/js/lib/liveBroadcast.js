/**
 * Static YouTube videos for the Live Broadcast page.
 * Not loaded from the database.
 *
 * Set a YouTube video id while a broadcast is on.
 * Leave null to show the coming-soon stage.
 */
export const LIVE_NOW = null;

export const LIVE_VIDEOS = [
    {
        id: 'FWEA_WG--H0',
        date: '2026-11-11',
        title: '11.11.2026 သတင်း',
        category: 'news',
    },
    {
        id: 'a3sHmm9DFSs',
        date: '2026-11-10',
        title: '10.11.2026 သတင်း',
        category: 'news',
    },
    {
        id: '8bBeNTqo2dg',
        date: '2026-11-04',
        title: '4.11.2026 သတင်း',
        category: 'news',
    },
    {
        id: 'VYcfybe31LE',
        date: '2026-11-02',
        title: '2.11.2026 သတင်း',
        category: 'news',
    },
    {
        id: 'mYd2hYXj7P4',
        date: '2026-10-31',
        title: 'လုပ်ငန်းလိုင်စင်လျှောက်ထားနည်း',
        category: 'guide',
    },
    {
        id: 'TcHuWlXvQPY',
        date: '2026-10-28',
        title: '28.10.2026 သတင်း',
        category: 'news',
    },
    {
        id: 'UJRmjyUH57Q',
        date: '2026-10-31',
        title: 'မိုင်းလားခရိုင်အတွင်းရှိ စာသင်ကျောင်းများ၌ ပညာပေး ဟောပြောပွဲများ ကျင်းပပြုလုပ်',
        category: 'community',
    },
    {
        id: 'fGXdJFesgPA',
        date: '2026-10-06',
        title: '6.10.2026 သတင်း',
        category: 'news',
    },
];

export function youtubeEmbed(
    id,
    { autoplay = true, mute = false, controls = true } = {},
) {
    const params = new URLSearchParams({
        rel: '0',
        modestbranding: '1',
        playsinline: '1',
        autoplay: autoplay ? '1' : '0',
        mute: mute ? '1' : '0',
        controls: controls ? '1' : '0',
    });

    return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
}

export function youtubePoster(id) {
    return `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
}

export function youtubePosterFallback(id) {
    return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

export function youtubePreview(id) {
    return youtubeEmbed(id, { autoplay: true, mute: true, controls: false });
}

import { cx } from '@/lib/cx';
import {
    youtubePoster,
    youtubePosterFallback,
    youtubePreview,
} from '@/lib/liveBroadcast';

export default function LiveVideoTile({
    video,
    index,
    title,
    categoryLabel,
    dateLabel,
    previewing,
    onOpen,
    onPreviewStart,
    onPreviewEnd,
}) {
    const number = String(index + 1).padStart(2, '0');

    return (
        <article className="min-w-0">
            <button
                type="button"
                onClick={() => onOpen(video)}
                onMouseEnter={onPreviewStart}
                onMouseLeave={onPreviewEnd}
                onFocus={onPreviewStart}
                onBlur={onPreviewEnd}
                aria-label={title}
                className={cx(
                    'group relative block w-full overflow-hidden rounded-[10px] bg-navy-950 text-left',
                    'shadow-[0_18px_40px_-24px_rgba(0,51,102,0.55)]',
                    'ring-1 ring-gold-500/45',
                    'transition duration-300 hover:-translate-y-0.5 hover:ring-gold-400',
                    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                )}
            >
                <div className="relative aspect-video overflow-hidden bg-navy-950">
                    <img
                        src={youtubePoster(video.id)}
                        alt=""
                        width={1280}
                        height={720}
                        loading={index < 3 ? 'eager' : 'lazy'}
                        decoding="async"
                        onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src = youtubePosterFallback(
                                video.id,
                            );
                        }}
                        className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                    {previewing ? (
                        <iframe
                            src={youtubePreview(video.id)}
                            title=""
                            tabIndex={-1}
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 h-full w-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            referrerPolicy="strict-origin-when-cross-origin"
                        />
                    ) : null}
                    <span
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/55 via-transparent to-navy-950/10"
                        aria-hidden="true"
                    />
                    <span className="absolute start-2 top-2 inline-flex items-center rounded-[4px] bg-[rgba(12,18,28,0.45)] px-2 pb-1 pt-1.5 text-[12px] font-medium tracking-tight text-white backdrop-blur-md">
                        {number}
                        <span
                            className="mx-1.5 text-white/50"
                            aria-hidden="true"
                        >
                            ·
                        </span>
                        {categoryLabel}
                    </span>
                </div>
            </button>
            <div className="mt-3">
                <h3 className="font-display text-sm font-medium leading-snug tracking-tight text-text">
                    {title}
                </h3>
                <p className="mt-1.5 font-display text-[13px] text-muted">
                    {categoryLabel}
                    <span className="mx-1.5" aria-hidden="true">
                        ,
                    </span>
                    {dateLabel}
                </p>
            </div>
        </article>
    );
}

import { youtubeEmbed } from '@/lib/liveBroadcast';
import { X } from 'lucide-react';
import { useEffect } from 'react';

export default function LiveLightbox({
    video,
    title,
    categoryLabel,
    dateLabel,
    closeLabel,
    onClose,
}) {
    useEffect(() => {
        const onKey = (event) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKey);

        return () => {
            document.body.style.overflow = previous;
            window.removeEventListener('keydown', onKey);
        };
    }, [onClose]);

    if (!video) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(8,8,9,0.86)] p-4 backdrop-blur-[14px]"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onClick={onClose}
        >
            <div
                className="w-full max-w-[1100px]"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="overflow-hidden rounded-[6px] bg-navy-950 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.7)]">
                    <div className="relative aspect-video max-h-[70vh] w-full">
                        <iframe
                            src={youtubeEmbed(video.id)}
                            title={title}
                            className="absolute inset-0 h-full w-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                            referrerPolicy="strict-origin-when-cross-origin"
                        />
                    </div>
                </div>
                <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                        <h2 className="font-display text-[15px] font-medium tracking-tight text-white">
                            {title}
                        </h2>
                        <p className="mt-1 font-display text-[15px] text-white/60">
                            {categoryLabel}
                            <span className="mx-1.5" aria-hidden="true">
                                ,
                            </span>
                            {dateLabel}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex h-[26px] items-center gap-1.5 rounded-full bg-white/10 px-3 text-[12px] font-medium text-white transition-colors hover:bg-white/16 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
                    >
                        <X className="size-3.5" aria-hidden="true" />
                        {closeLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

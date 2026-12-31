import { formatDate } from '@/lib/formatDate';

export default function OverlayNewsCard({
    image,
    date,
    categoryLabel,
    title,
    locale,
}) {
    return (
        <article
            data-news-card
            className="group relative flex h-full min-h-[16rem] flex-col justify-end overflow-hidden rounded-[12px] bg-primary shadow-[0_18px_40px_-24px_rgba(0,51,102,0.45)] transition duration-300 ease-out hover:-translate-y-0.5"
        >
            <img
                src={image}
                alt=""
                width={900}
                height={700}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
            <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary-hover via-primary/70 to-primary/10"
                aria-hidden="true"
            />
            <div className="relative p-4 sm:p-5">
                <p className="text-sm font-medium text-gold-200 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                    <time dateTime={date}>{formatDate(date, locale)}</time>
                    <span className="mx-1.5" aria-hidden="true">
                        ·
                    </span>
                    <span>{categoryLabel}</span>
                </p>
                <h3 className="mt-2 font-display text-lg font-medium leading-snug text-white sm:text-xl">
                    {title}
                </h3>
            </div>
        </article>
    );
}

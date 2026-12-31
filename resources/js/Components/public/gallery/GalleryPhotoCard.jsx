import { cx } from '@/lib/cx';
import { localizedHref } from '@/lib/navigation';
import { Link } from '@inertiajs/react';

export default function GalleryPhotoCard({
    item,
    title,
    locale,
    index = 0,
    current = false,
    className,
}) {
    return (
        <Link
            href={localizedHref(
                locale,
                `/gallery/${item.collection}/${item.id}`,
            )}
            aria-label={title}
            aria-current={current ? 'page' : undefined}
            className={cx(
                'group relative block overflow-hidden rounded-[16px] bg-gradient-to-b from-gold-300 via-gold-500 to-gold-700 p-[3px]',
                'shadow-[0_18px_40px_-24px_rgba(0,51,102,0.55)]',
                'transition duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_22px_44px_-20px_rgba(0,51,102,0.6)]',
                'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                current && 'ring-2 ring-gold-400 ring-offset-2 ring-offset-bg',
                className,
            )}
        >
            <div className="relative overflow-hidden rounded-[13px] bg-navy-950">
                <span
                    className="pointer-events-none absolute inset-[6px] z-10 rounded-[9px] ring-1 ring-white/40"
                    aria-hidden="true"
                />
                <div className="relative aspect-[4/3] overflow-hidden bg-navy-950 sm:aspect-[3/4]">
                    <img
                        src={item.src}
                        alt=""
                        width={item.width}
                        height={item.height}
                        loading={index < 3 ? 'eager' : 'lazy'}
                        decoding="async"
                        className="absolute inset-0 h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
                    />
                    <span
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/45 to-transparent"
                        aria-hidden="true"
                    />
                    <span className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                        <span
                            className="block h-px w-8 bg-gold-400"
                            aria-hidden="true"
                        />
                        <span className="mt-3 block font-display text-base leading-snug tracking-tight text-white sm:text-lg">
                            {title}
                        </span>
                    </span>
                </div>
            </div>
        </Link>
    );
}

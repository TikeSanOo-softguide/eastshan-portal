import AnimatedWords from '@/Components/public/AnimatedWords';
import { cx } from '@/lib/cx';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Portraits-first leaders spotlight — stacked full-bleed backgrounds crossfade
 * as the active avatar changes. Selection is manual; no autoplay or arrows.
 */

export const HOME_LEADERS = [
    {
        id: 1,
        image: '/images/leaders/leader-1.webp',
        nameKey: 'home.ourLeaders.items.0.name',
        roleKey: 'home.ourLeaders.items.0.role',
        quoteKey: 'home.ourLeaders.items.0.quote',
        mark: 'AM',
    },
    {
        id: 2,
        image: '/images/leaders/leader-2.webp',
        nameKey: 'home.ourLeaders.items.1.name',
        roleKey: 'home.ourLeaders.items.1.role',
        quoteKey: 'home.ourLeaders.items.1.quote',
        mark: 'HY',
    },
    {
        id: 3,
        image: '/images/leaders/leader-3.webp',
        nameKey: 'home.ourLeaders.items.2.name',
        roleKey: 'home.ourLeaders.items.2.role',
        quoteKey: 'home.ourLeaders.items.2.quote',
        mark: 'ZL',
    },
    {
        id: 4,
        image: '/images/leaders/leader-4.webp',
        nameKey: 'home.ourLeaders.items.3.name',
        roleKey: 'home.ourLeaders.items.3.role',
        quoteKey: 'home.ourLeaders.items.3.quote',
        mark: 'TO',
    },
    {
        id: 5,
        image: '/images/leaders/leader-5.webp',
        nameKey: 'home.ourLeaders.items.4.name',
        roleKey: 'home.ourLeaders.items.4.role',
        quoteKey: 'home.ourLeaders.items.4.quote',
        mark: 'SH',
    },
    {
        id: 6,
        image: '/images/leaders/leader-6.webp',
        nameKey: 'home.ourLeaders.items.5.name',
        roleKey: 'home.ourLeaders.items.5.role',
        quoteKey: 'home.ourLeaders.items.5.quote',
        mark: 'MT',
    },
    {
        id: 7,
        image: '/images/leaders/leader-7.webp',
        nameKey: 'home.ourLeaders.items.6.name',
        roleKey: 'home.ourLeaders.items.6.role',
        quoteKey: 'home.ourLeaders.items.6.quote',
        mark: 'KS',
    },
    {
        id: 8,
        image: '/images/leaders/leader-8.webp',
        nameKey: 'home.ourLeaders.items.7.name',
        roleKey: 'home.ourLeaders.items.7.role',
        quoteKey: 'home.ourLeaders.items.7.quote',
        mark: 'AK',
    },
];

export default function OurLeaders() {
    const { t, i18n } = useTranslation();
    const locale = i18n.resolvedLanguage || i18n.language || 'en';
    const [activeIndex, setActiveIndex] = useState(0);
    const slide = HOME_LEADERS[activeIndex];
    const activeName = t(slide.nameKey);
    const activeRole = t(slide.roleKey);
    const activeQuote = t(slide.quoteKey);

    return (
        <section
            aria-label={t('home.ourLeaders.eyebrow')}
            className="relative isolate bg-bg"
        >
            {/* Full-bleed portrait spotlight — quote and meta overlay the photo
                as before. Backgrounds are anchored to the top so heads stay in
                frame. */}
            <div className="relative isolate flex min-h-[640px] w-full flex-col overflow-hidden bg-navy-950 font-sans text-white sm:min-h-[720px] lg:h-[min(86svh,860px)] lg:min-h-[660px]">
                <div className="absolute inset-0" aria-hidden="true">
                    {HOME_LEADERS.map((leader, index) => (
                        <div
                            key={leader.id}
                            className={cx(
                                'absolute inset-0 bg-cover bg-top transition-opacity duration-700 ease-out motion-reduce:transition-none',
                                index === activeIndex
                                    ? 'opacity-100'
                                    : 'opacity-0',
                            )}
                            style={{
                                backgroundImage: `url("${leader.image}")`,
                            }}
                        />
                    ))}
                </div>

                <div
                    className="absolute inset-0 bg-gradient-to-b from-navy-950/85 via-navy-950/30 to-navy-950/95"
                    aria-hidden="true"
                />
                <div
                    className="absolute inset-0 bg-gradient-to-r from-navy-950/55 via-transparent to-navy-950/30"
                    aria-hidden="true"
                />

                <div className="relative z-10 mx-auto flex w-full max-w-[1560px] flex-1 flex-col justify-between gap-10 px-6 pb-6 pt-10 sm:px-10 sm:pb-8 sm:pt-14 lg:px-16 lg:pt-16">
                    <div
                        aria-live="polite"
                        className="max-w-xs self-start text-sm font-medium leading-relaxed text-white/80 sm:text-base md:self-end md:pt-2"
                    >
                        <AnimatedWords
                            as="p"
                            key={`quote-${slide.id}-${locale}`}
                            text={activeQuote}
                            locale={locale}
                            delay={80}
                            stagger={24}
                            playOnView={false}
                        />
                    </div>

                    <div className="flex flex-col gap-8">
                        <div
                            role="group"
                            aria-label={t('home.ourLeaders.eyebrow')}
                            className="-mx-1 flex items-end gap-2 overflow-x-auto px-1 pb-1 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:gap-3 sm:overflow-visible sm:px-0 sm:pb-0"
                        >
                            {HOME_LEADERS.map((leader, index) => {
                                const name = t(leader.nameKey);
                                const active = index === activeIndex;

                                return (
                                    <button
                                        key={leader.id}
                                        type="button"
                                        aria-label={t(
                                            'home.ourLeaders.selectLeader',
                                            { name },
                                        )}
                                        aria-pressed={active}
                                        onClick={() => setActiveIndex(index)}
                                        className="group flex shrink-0 flex-col items-center gap-2 focus:outline-none"
                                    >
                                        <span
                                            className={cx(
                                                'h-1 w-1 rounded-full bg-gold-300 transition-opacity duration-300 motion-reduce:transition-none',
                                                active
                                                    ? 'opacity-100'
                                                    : 'opacity-0',
                                            )}
                                            aria-hidden="true"
                                        />
                                        <span
                                            className={cx(
                                                'relative block h-10 w-10 overflow-hidden rounded-full ring-2 ring-offset-2 ring-offset-navy-950 transition duration-300 sm:h-14 sm:w-14',
                                                active
                                                    ? 'ring-gold-300'
                                                    : 'ring-white/25 group-hover:ring-white/60 group-focus-visible:ring-gold-200',
                                            )}
                                        >
                                            <img
                                                src={leader.image}
                                                alt={name}
                                                width={1280}
                                                height={724}
                                                loading={
                                                    index === 0
                                                        ? 'eager'
                                                        : 'lazy'
                                                }
                                                decoding="async"
                                                className="h-full w-full object-cover object-[50%_22%]"
                                            />
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-white/20 pt-5 text-sm font-medium">
                            <AnimatedWords
                                as="p"
                                key={`name-${slide.id}-${locale}`}
                                text={activeName}
                                locale={locale}
                                stagger={40}
                                playOnView={false}
                                className="text-white"
                            />
                            <AnimatedWords
                                as="p"
                                key={`role-${slide.id}-${locale}`}
                                text={activeRole}
                                locale={locale}
                                delay={140}
                                stagger={20}
                                playOnView={false}
                                className="hidden text-white/70 sm:block"
                            />
                            <p className="hidden text-white/70 md:block">
                                {t('home.ourLeaders.tenure')}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

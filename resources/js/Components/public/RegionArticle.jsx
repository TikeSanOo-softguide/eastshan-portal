import FadeIn from '@/Components/public/home/FadeIn';
import {
    motionTransition,
    usePrefersReducedMotion,
} from '@/lib/usePrefersReducedMotion';
import { motion } from 'framer-motion';

const regionImages = {
    landscape: '/images/region/landscape.jpg',
    stupa: '/images/region/stupa.jpg',
    lights: '/images/region/lights.jpg',
};

export default function RegionArticle({ copy }) {
    const reduced = usePrefersReducedMotion();
    const image = regionImages[copy.image];

    return (
        <article>
            {image ? (
                <FadeIn>
                    <div className="relative overflow-hidden rounded-control bg-navy-900">
                        <motion.img
                            src={image}
                            alt=""
                            width={1600}
                            height={800}
                            decoding="async"
                            className="aspect-[16/8] w-full object-cover sm:aspect-[2/1]"
                            initial={reduced ? false : { scale: 1.08 }}
                            animate={{ scale: 1 }}
                            transition={motionTransition(reduced, 1.35)}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-navy-950/15 to-transparent" />
                        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
                            <h1 className="font-display text-3xl font-medium tracking-tight text-white sm:text-5xl">
                                {copy.title}
                            </h1>
                            <span
                                className="mt-4 block h-px w-12 bg-accent"
                                aria-hidden="true"
                            />
                        </div>
                    </div>
                </FadeIn>
            ) : (
                <>
                    <h1 className="font-display text-3xl font-medium tracking-tight text-text sm:text-4xl">
                        {copy.title}
                    </h1>
                    <span
                        className="mt-4 block h-px w-12 bg-accent"
                        aria-hidden="true"
                    />
                </>
            )}

            <div className="mx-auto mt-10 max-w-3xl space-y-10">
                {copy.sections.map((section, index) => (
                    <FadeIn key={section.heading} delay={Math.min(index, 3)}>
                        <section>
                            {section.heading !== copy.title ? (
                                <h2 className="font-display text-2xl font-medium text-text">
                                    {section.heading}
                                </h2>
                            ) : null}
                            <div className="mt-4 space-y-4">
                                {section.paragraphs.map((paragraph) => (
                                    <p
                                        key={paragraph.slice(0, 48)}
                                        className="text-base leading-8 text-text/90"
                                    >
                                        {paragraph}
                                    </p>
                                ))}
                            </div>
                            {section.items?.length ? (
                                <ul className="mt-6 divide-y divide-border border-y border-border">
                                    {section.items.map((item) => (
                                        <li
                                            key={`${item.year}-${item.name}`}
                                            className="grid gap-1 py-4 sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:items-baseline sm:gap-4"
                                        >
                                            <span className="text-sm font-medium text-accent">
                                                {item.year}
                                            </span>
                                            <span className="text-sm text-text">
                                                {item.name}
                                            </span>
                                            <span className="text-sm text-muted">
                                                {item.detail}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : null}
                        </section>
                    </FadeIn>
                ))}
            </div>
        </article>
    );
}

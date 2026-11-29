import { HOME_LEADERS } from '@/Components/public/home/OurLeaders';
import { cx } from '@/lib/cx';
import {
    motionTransition,
    usePrefersReducedMotion,
} from '@/lib/usePrefersReducedMotion';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

const EASE = [0.22, 1, 0.36, 1];

function LeaderCard({ leader, index, delay = 0 }) {
    const reduced = usePrefersReducedMotion();
    const photo =
        HOME_LEADERS[index % HOME_LEADERS.length]?.image ?? leader.photo;

    return (
        <motion.article
            className="group mx-auto flex w-full max-w-56 flex-col items-center px-2 text-center"
            initial={reduced ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.45 }}
            transition={{
                duration: reduced ? 0 : 0.55,
                delay: reduced ? 0 : delay,
                ease: EASE,
            }}
        >
            <motion.div
                className="relative"
                whileHover={reduced ? undefined : { y: -6 }}
                transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            >
                <span
                    className="absolute -inset-1 rounded-full bg-gradient-to-b from-gold-200 via-gold-400 to-gold-700 opacity-90 transition duration-300 group-hover:opacity-100"
                    aria-hidden="true"
                />
                <div className="relative size-28 overflow-hidden rounded-full bg-navy-100 ring-4 ring-white sm:size-36 lg:size-40">
                    <img
                        src={photo}
                        alt=""
                        width={320}
                        height={320}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
                    />
                </div>
            </motion.div>
            <h4 className="mt-5 line-clamp-2 text-sm font-semibold leading-5 tracking-tight text-navy-950">
                {leader.name}
            </h4>
            <p className="mt-1 line-clamp-2 text-xs font-medium leading-5 text-gold-700">
                {leader.position}
            </p>
        </motion.article>
    );
}

function columnCenters(count) {
    return Array.from(
        { length: count },
        (_, index) => ((index + 0.5) / count) * 100,
    );
}

function LevelLinks({ from, to }) {
    const reduced = usePrefersReducedMotion();
    const up = columnCenters(from);
    const down = columnCenters(to);
    const left = Math.min(up[0], down[0]);
    const right = Math.max(up[up.length - 1], down[down.length - 1]);

    return (
        <div className="relative h-20" aria-hidden="true">
            <motion.span
                className="absolute top-1/2 h-px origin-center -translate-y-1/2 bg-gold-400"
                style={{ left: `${left}%`, width: `${right - left}%` }}
                initial={reduced ? false : { scaleX: 0, opacity: 0 }}
                whileInView={{ scaleX: 1, opacity: 1 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: reduced ? 0 : 0.55, ease: EASE }}
            />
            {up.map((position, index) => (
                <motion.span
                    key={`up-${position}`}
                    className="absolute top-4 h-[calc(50%-1rem)] w-px origin-bottom -translate-x-1/2 bg-gold-400"
                    style={{ left: `${position}%` }}
                    initial={reduced ? false : { scaleY: 0, opacity: 0 }}
                    whileInView={{ scaleY: 1, opacity: 1 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{
                        duration: reduced ? 0 : 0.4,
                        delay: reduced ? 0 : index * 0.05,
                        ease: EASE,
                    }}
                />
            ))}
            {down.map((position, index) => (
                <motion.span
                    key={`down-${position}`}
                    className="absolute bottom-4 h-[calc(50%-1rem)] w-px origin-top -translate-x-1/2 bg-gold-400"
                    style={{ left: `${position}%` }}
                    initial={reduced ? false : { scaleY: 0, opacity: 0 }}
                    whileInView={{ scaleY: 1, opacity: 1 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{
                        duration: reduced ? 0 : 0.4,
                        delay: reduced ? 0 : 0.15 + index * 0.05,
                        ease: EASE,
                    }}
                />
            ))}
        </div>
    );
}

function Pyramid({ leaders, photoStart }) {
    const rows = [
        leaders.slice(0, 1),
        leaders.slice(1, 4),
        leaders.slice(4, 9),
    ].filter((row) => row.length > 0);

    return (
        <div className="mt-12 w-full">
            {rows.map((row, rowIndex) => (
                <div key={row[0].id}>
                    {rowIndex > 0 ? (
                        <LevelLinks
                            from={rows[rowIndex - 1].length}
                            to={row.length}
                        />
                    ) : null}
                    <ul
                        className="grid w-full"
                        style={{
                            gridTemplateColumns: `repeat(${row.length}, minmax(0, 1fr))`,
                        }}
                    >
                        {row.map((leader, cardIndex) => (
                            <li key={leader.id} className="min-w-0">
                                <LeaderCard
                                    leader={leader}
                                    index={
                                        photoStart + leaders.indexOf(leader)
                                    }
                                    delay={rowIndex * 0.12 + cardIndex * 0.08}
                                />
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
}

function GroupBlock({ group, depth = 0, photoStart = 0 }) {
    const reduced = usePrefersReducedMotion();
    const { t } = useTranslation();
    const pyramid = depth === 0 && group.institution.slug === 'amber-river';
    const leaders = group.leaders ?? [];

    return (
        <li className="min-w-0">
            <motion.section
                initial={reduced ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={motionTransition(reduced, 0.5)}
                className="text-center"
            >
                <h3
                    className={cx(
                        'font-display font-medium tracking-tight text-text',
                        depth === 0 ? 'text-2xl sm:text-3xl' : 'text-xl',
                    )}
                >
                    {group.institution.name}
                </h3>
                {leaders.length ? (
                    pyramid ? (
                        <Pyramid leaders={leaders} photoStart={photoStart} />
                    ) : (
                        <ul className="mt-12 grid w-full grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-3">
                            {leaders.map((leader, cardIndex) => (
                                <li key={leader.id} className="min-w-0">
                                    <LeaderCard
                                        leader={leader}
                                        index={
                                            photoStart +
                                            leaders.indexOf(leader)
                                        }
                                        delay={cardIndex * 0.08}
                                    />
                                </li>
                            ))}
                        </ul>
                    )
                ) : (
                    <p className="mt-4 text-sm text-muted">
                        {t('leadership.emptyLeaders')}
                    </p>
                )}
            </motion.section>

            {group.children?.length ? (
                <>
                    <motion.div
                        className="mx-auto mt-14 h-8 w-px origin-top bg-gold-400"
                        aria-hidden="true"
                        initial={reduced ? false : { scaleY: 0 }}
                        whileInView={{ scaleY: 1 }}
                        viewport={{ once: true, amount: 0.8 }}
                        transition={{ duration: reduced ? 0 : 0.4, ease: EASE }}
                    />
                    <ul className="mt-6 space-y-16">
                        {group.children.map((child, index) => (
                            <GroupBlock
                                key={child.institution.id}
                                group={child}
                                depth={depth + 1}
                                photoStart={
                                    photoStart +
                                    (pyramid
                                        ? 3
                                        : leaders.length) +
                                    index * (child.leaders?.length ?? 0)
                                }
                            />
                        ))}
                    </ul>
                </>
            ) : null}
        </li>
    );
}

export default function OrgChart({ groups }) {
    if (!groups?.length) {
        return null;
    }

    return (
        <ul data-testid="org-chart" className="space-y-16">
            {groups.map((group, index) => (
                <GroupBlock
                    key={group.institution.id}
                    group={group}
                    photoStart={index * 3}
                />
            ))}
        </ul>
    );
}

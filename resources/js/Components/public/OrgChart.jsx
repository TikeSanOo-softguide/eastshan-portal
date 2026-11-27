import { HOME_LEADERS } from '@/Components/public/home/OurLeaders';
import { cx } from '@/lib/cx';
import {
    motionTransition,
    usePrefersReducedMotion,
} from '@/lib/usePrefersReducedMotion';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

function LeaderCard({ leader, index }) {
    const photo =
        HOME_LEADERS[index % HOME_LEADERS.length]?.image ?? leader.photo;

    return (
        <article className="mx-auto flex w-full max-w-56 flex-col items-center px-2 text-center">
            <div className="size-28 overflow-hidden rounded-full bg-navy-100 ring-4 ring-white sm:size-36 lg:size-44 xl:size-52">
                <img
                    src={photo}
                    alt=""
                    width={320}
                    height={320}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top"
                />
            </div>
            <h4 className="mt-4 line-clamp-2 text-sm font-semibold leading-5 tracking-tight text-text">
                {leader.name}
            </h4>
            <p className="mt-1 line-clamp-1 text-xs leading-5 text-muted">
                {leader.position}
            </p>
        </article>
    );
}

function columnCenters(count) {
    return Array.from(
        { length: count },
        (_, index) => ((index + 0.5) / count) * 100,
    );
}

function LevelLinks({ from, to }) {
    const up = columnCenters(from);
    const down = columnCenters(to);
    const left = Math.min(up[0], down[0]);
    const right = Math.max(up[up.length - 1], down[down.length - 1]);

    return (
        <div className="relative h-20" aria-hidden="true">
            <span
                className="absolute top-1/2 h-px w-auto -translate-y-1/2 bg-navy-300"
                style={{ left: `${left}%`, width: `${right - left}%` }}
            />
            {up.map((position) => (
                <span
                    key={`up-${position}`}
                    className="absolute top-4 h-[calc(50%-1rem)] w-px -translate-x-1/2 bg-navy-300"
                    style={{ left: `${position}%` }}
                />
            ))}
            {down.map((position) => (
                <span
                    key={`down-${position}`}
                    className="absolute bottom-4 h-[calc(50%-1rem)] w-px -translate-x-1/2 bg-navy-300"
                    style={{ left: `${position}%` }}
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
                        {row.map((leader) => (
                            <li key={leader.id} className="min-w-0">
                                <LeaderCard
                                    leader={leader}
                                    index={
                                        photoStart + leaders.indexOf(leader)
                                    }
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
                            {leaders.map((leader) => (
                                <li key={leader.id} className="min-w-0">
                                    <LeaderCard
                                        leader={leader}
                                        index={
                                            photoStart +
                                            leaders.indexOf(leader)
                                        }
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
                    <div
                        className="mx-auto mt-14 h-8 w-px bg-navy-300"
                        aria-hidden="true"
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

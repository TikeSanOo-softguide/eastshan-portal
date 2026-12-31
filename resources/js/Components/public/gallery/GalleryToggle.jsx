import { cx } from '@/lib/cx';
import { useTranslation } from 'react-i18next';

export default function GalleryToggle({
    view = 'gallery',
    onChange,
    tone = 'light',
}) {
    const { t } = useTranslation();
    const onDark = tone === 'dark';

    const buttonClass = (active) =>
        cx(
            'inline-flex min-h-[32px] min-w-[24px] items-center justify-center rounded-full px-3 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors duration-200',
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
            onDark
                ? active
                    ? 'bg-[#F2ECE2] text-[#1F1D24] focus-visible:outline-[#F2ECE2]'
                    : 'text-white/75 hover:text-white focus-visible:outline-[#F2ECE2]'
                : active
                  ? 'bg-primary text-white focus-visible:outline-accent'
                  : 'text-primary/70 hover:text-primary focus-visible:outline-accent',
        );

    return (
        <div
            role="group"
            aria-label={t('gallery.hall.viewLabel')}
            className={cx(
                'inline-flex items-center gap-0.5 rounded-full border p-0.5 backdrop-blur-sm',
                onDark
                    ? 'border-gold-300/40 bg-[#102846]/55'
                    : 'border-primary/20 bg-surface',
            )}
        >
            <button
                type="button"
                className={buttonClass(view === 'gallery')}
                aria-pressed={view === 'gallery'}
                onClick={() => onChange?.('gallery')}
            >
                {t('gallery.hall.galleryView')}
            </button>
            <button
                type="button"
                className={buttonClass(view === 'list')}
                aria-pressed={view === 'list'}
                onClick={() => onChange?.('list')}
            >
                {t('gallery.hall.listView')}
            </button>
        </div>
    );
}

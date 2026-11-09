import { useTranslation } from 'react-i18next';

export default function PublishToggle({ checked, onChange, label }) {
    const { t } = useTranslation();
    return (
        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-border bg-bg p-4">
            <span>
                <span className="block text-label font-medium text-text">{label ?? t('admin.form.publish')}</span>
                <span className="block text-caption text-muted">{checked ? t('admin.form.published') : t('admin.form.draft')}</span>
            </span>
            <input type="checkbox" className="peer sr-only" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)} />
            <span className="relative h-6 w-11 rounded-full bg-muted/30 transition duration-fast ease-standard peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-focus after:absolute after:start-1 after:top-1 after:size-4 after:rounded-full after:bg-white after:transition after:duration-fast after:ease-standard peer-checked:after:translate-x-5 rtl:peer-checked:after:-translate-x-5" />
        </label>
    );
}

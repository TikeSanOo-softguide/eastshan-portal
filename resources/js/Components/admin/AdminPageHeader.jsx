export default function AdminPageHeader({ title, description, actions }) {
    return (
        <div className="mb-6 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
                <h1 className="text-heading-1 font-semibold text-text">{title}</h1>
                {description ? <p className="mt-1 max-w-2xl text-body text-muted">{description}</p> : null}
            </div>
            {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
        </div>
    );
}

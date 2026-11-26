export function UniquePlayerDetailLabel({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <span className="min-w-0">
      <span className="block truncate text-[15px] font-semibold leading-5 text-fpl-ink">
        {title}
      </span>
      <span className="mt-0.5 block truncate text-xs font-medium text-fpl-muted">
        {subtitle}
      </span>
    </span>
  );
}

export function UniquePlayerDetailLabel({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-[3px]">
      <span className="truncate text-[8px] font-bold uppercase tracking-[0.15em] text-muted-foreground">
        {subtitle}
      </span>
      <span className="truncate text-[15px] font-bold leading-5 tracking-[-0.04em] text-foreground">
        {title}
      </span>
    </div>
  );
}

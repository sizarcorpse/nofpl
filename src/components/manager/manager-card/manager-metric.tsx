export function ManagerMetric({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  return (
    <div className="flex min-h-[61px] min-w-0 flex-col justify-center gap-[5px] rounded-[12px] bg-muted px-[6px] pb-[6px] pt-[7px] text-card-foreground">
      <span className="truncate text-[11px] font-extrabold leading-none tracking-[-0.035em]">
        {value}
      </span>
      <span className="truncate text-[7px] font-extrabold tracking-[0.1em] text-muted-foreground">
        {label}
      </span>
    </div>
  );
}

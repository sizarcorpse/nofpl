import type { LiveElementStats } from "@/utils/type";

const LIVE_COLUMNS = [
  { key: "minutes", label: "MIN", title: "Minutes played" },
  { key: "total_points", label: "PTS", title: "Points" },
  { key: "goals_scored", label: "G", title: "Goals" },
  { key: "assists", label: "A", title: "Assists" },
  { key: "bonus", label: "BON", title: "Bonus" },
  { key: "clean_sheets", label: "CS", title: "Clean sheets" },
  {
    key: "defensive_contribution",
    label: "DC",
    title: "Defensive contribution",
  },
] as const satisfies ReadonlyArray<{
  key: keyof LiveElementStats;
  label: string;
  title: string;
}>;

export function UniquePlayerLive({
  live,
  gameweek,
}: {
  live: LiveElementStats;
  gameweek?: number;
}) {
  return (
    <section
      aria-label={`Live statistics${gameweek ? ` for gameweek ${gameweek}` : ""}`}
      className="rounded-[18px] bg-fpl-surface px-3.5 py-3 text-fpl-surface-foreground"
    >
      <h3 className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-fpl-surface-muted">
        Live{gameweek ? ` · Gameweek ${gameweek}` : ""}
      </h3>
      <dl className="grid grid-cols-7 gap-1">
        {LIVE_COLUMNS.map(({ key, label, title }) => (
          <div key={key} className="min-w-0 text-center" title={title}>
            <dd className="truncate text-[22px] font-bold leading-7 text-fpl-lime">
              {live[key]}
            </dd>
            <dt className="truncate text-[9px] font-semibold tracking-[0.12em] text-fpl-surface-muted">
              {label}
            </dt>
          </div>
        ))}
      </dl>
    </section>
  );
}

import { ManagerMetric } from "@/components/manager/manager-card/manager-metric";
import { Badge } from "@/components/ui/badge";
import type { LeagueEntryEventHistory, TeamPlayer } from "@/utils/type";

function getFormation(players: TeamPlayer[]): string {
  const starters = players.filter((player) => player.pick.position <= 11);

  return [2, 3, 4]
    .map(
      (elementType) =>
        starters.filter((player) => player.element_type === elementType).length,
    )
    .join("-");
}

function getAverageOwnership(players: TeamPlayer[]): string {
  if (players.length === 0) {
    return "0.0";
  }

  const ownershipTotal = players.reduce(
    (total, player) =>
      total + (Number.parseFloat(player.selected_by_percent) || 0),
    0,
  );

  return (ownershipTotal / players.length).toFixed(1);
}

export function ManagerOverview({
  manager,
  players,
}: {
  manager: LeagueEntryEventHistory;
  players: TeamPlayer[];
}) {
  const metrics = [
    {
      value: manager.entry_event_history_total_points.toString(),
      label: "POINTS",
    },
    {
      value: manager.entry_event_history_points.toString(),
      label: "GWP",
    },
    {
      value: `£${(manager.value / 10).toFixed(1)}`,
      label: "VALUE",
    },
    { value: getFormation(players), label: "SHAPE" },
    {
      value: `${getAverageOwnership(players)}%`,
      label: "AVG OWN",
    },
  ];

  return (
    <section
      aria-label="Manager overview"
      className="rounded-[20px] border border-border/70 p-[14px] text-card-foreground "
      style={{
        background:
          "radial-gradient(ellipse at 100% 0%, rgb(143 92 205 / 0.11), transparent 50%), var(--fpl-card)",
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[8px] font-extrabold uppercase tracking-[0.14em] text-primary">
          Manager · Latest gameweek
        </span>
        <span className="shrink-0 text-[8px] font-extrabold tracking-[0.1em] text-muted-foreground">
          26/27 SEASON
        </span>
      </div>

      <div className="mt-3 mb-[13px] grid grid-cols-[minmax(0,1fr)_88px] items-center gap-[10px]">
        <div className="min-w-0 flex-1 self-center">
          <h1 className="truncate text-[20px] font-[760] leading-[1.08] tracking-[-0.055em]">
            {manager.player_name || "Manager"}
          </h1>
          <Badge className="mt-[7px] min-h-[23px] max-w-full truncate rounded-full border-primary/30 bg-primary/10 px-[10px] py-1 text-[9px] font-extrabold tracking-[-0.01em] text-primary">
            {manager.entry_name}
          </Badge>
        </div>

        <div className="flex min-h-[110px] w-[88px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[17px] border border-primary/15 bg-muted text-card-foreground">
          <span className="text-[34px] font-black leading-none tracking-[-0.07em] text-primary">
            #{manager.league_entry_rank}
          </span>
          <span className="text-[8px] font-extrabold uppercase tracking-[0.12em] text-muted-foreground">
            League rank
          </span>
        </div>
      </div>

      <div
        aria-label="Manager gameweek statistics"
        className="grid grid-cols-5 gap-[5px]"
      >
        {metrics.map((metric) => (
          <ManagerMetric key={metric.label} {...metric} />
        ))}
      </div>
    </section>
  );
}
